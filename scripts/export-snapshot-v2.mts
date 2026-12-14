import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadHiramekiSeedTables } from "../src/ts/lib/hirameki-edn-loader.ts";
import {
  CARV2_INDEX_MULTIHASH_SORTED,
  HiramekiSnapshotV2Reader,
  exportHiramekiSnapshotV2,
} from "../src/ts/lib/snapshot-v2-carv2.ts";
import { executeReadOnlyOntologySql } from "../src/ts/lib/ontology-sql-readonly.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

const [oacSource, modelRaw, loaded] = await Promise.all([
  readFile(join(root, "ontology/hirameki-chishiki.oac.kotoba"), "utf8"),
  readFile(join(root, "ontology/yataverse-model.json"), "utf8"),
  loadHiramekiSeedTables(root),
]);

const model = JSON.parse(modelRaw) as {
  objectTypes: Record<string, { primaryKey: string }>;
};
const primaryKeys = Object.fromEntries(
  Object.entries(model.objectTypes).map(([apiName, def]) => [apiName, def.primaryKey]),
);

const exported = exportHiramekiSnapshotV2({
  oacSource,
  tables: loaded.tables,
  primaryKeys,
});

// Mandatory read-back verification of CARv2 0x0401 archive + read-only SQL smoke query
const reader = HiramekiSnapshotV2Reader.open(exported.archiveBytes);
const verifiedBlockCount = reader.verifyAllBlocks();
const smoke = executeReadOnlyOntologySql(
  reader,
  "SELECT COUNT(*) AS tokeiCount FROM TokkyoKaihoTokei",
);
if (smoke.rows[0]?.tokeiCount !== loaded.tables.TokkyoKaihoTokei.length) {
  throw new Error("Snapshot v2 read-only SQL smoke count mismatch");
}

const outCarPath = join(root, "data", "hirameki-snapshot-v2.car");
const outManifestPath = join(root, "data", "hirameki-snapshot-v2.manifest.json");
await mkdir(join(root, "data"), { recursive: true });
await writeFile(outCarPath, exported.archiveBytes);

const manifestSummary = {
  schema: exported.manifest.schema,
  adlVersion: exported.manifest.adlVersion,
  ontologyApiName: exported.manifest.ontologyApiName,
  ontologyRid: exported.manifest.ontologyRid,
  oacSchemaVersion: exported.manifest.oacSchemaVersion,
  oacSchemaCid: exported.oacSchemaCid,
  manifestCid: exported.manifestCid,
  prollyRootCid: exported.prollyRootCid,
  fullTextBytesHeld: exported.manifest.fullTextBytesHeld,
  reviewStatus: exported.manifest.reviewStatus,
  autoPublishAllowed: exported.manifest.autoPublishAllowed,
  sourceMetadata: {
    seedFrontierTotal: loaded.seedFrontierTotal,
    schemaAttrCount: loaded.schemaAttrCount,
    stateTicks: loaded.stateTicks,
  },
  packing: {
    format: exported.manifest.packing.format,
    indexCodec: `0x${CARV2_INDEX_MULTIHASH_SORTED.toString(16).padStart(4, "0")}`,
    dataOffset: exported.packing.dataOffset,
    dataSize: exported.packing.dataSize,
    indexOffset: exported.packing.indexOffset,
    indexSize: exported.packing.indexSize,
    archiveBytes: exported.archiveBytes.byteLength,
    blockCount: exported.packing.blockCount,
    verifiedBlockCount,
  },
  stats: exported.manifest.stats,
  tables: exported.manifest.tables,
};

await writeFile(outManifestPath, JSON.stringify(manifestSummary, null, 2) + "\n", "utf8");

console.log(
  `[export-snapshot-v2] ok manifestCid=${exported.manifestCid} oacCid=${exported.oacSchemaCid} indexCodec=0x0401 blocks=${verifiedBlockCount} bytes=${exported.archiveBytes.byteLength} entities=${exported.manifest.stats.entityCount} fullTextBytesHeld=0`,
);
