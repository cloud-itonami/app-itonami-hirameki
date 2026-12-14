import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CARV2_DATA_OFFSET,
  CARV2_INDEX_MULTIHASH_SORTED,
  HiramekiSnapshotV2Reader,
  SNAPSHOT_V2_SCHEMA,
  exportHiramekiSnapshotV2,
} from "../lib/snapshot-v2-carv2";
import { executeReadOnlyOntologySql } from "../lib/ontology-sql-readonly";
import { digestHexFromCid } from "../lib/cid";
import { HiramekiG1AssertionError } from "../lib/hirameki-guardrails";

const ROOT = resolve(process.cwd());

describe("hirameki yataverse.ontology.snapshot/v2 CARv2 (0x0401) & read-only Ontology SQL", () => {
  it("opens and verifies exported data/hirameki-snapshot-v2.car with fullTextBytesHeld=0 and CIDv1 raw locators only", () => {
    const carBytes = new Uint8Array(readFileSync(resolve(ROOT, "data/hirameki-snapshot-v2.car")));
    const manifestJson = JSON.parse(
      readFileSync(resolve(ROOT, "data/hirameki-snapshot-v2.manifest.json"), "utf8"),
    );
    const reader = HiramekiSnapshotV2Reader.open(carBytes);

    expect(reader.dataOffset).toBe(CARV2_DATA_OFFSET);
    expect(reader.indexCodec).toBe(CARV2_INDEX_MULTIHASH_SORTED);
    expect(reader.manifest.schema).toBe(SNAPSHOT_V2_SCHEMA);
    expect(reader.manifest.ontologyApiName).toBe("itonami-hirameki");
    expect(reader.manifest.ontologyRid).toBe("ri.ontology.yataverse.ontology.itonami-hirameki");
    expect(reader.manifest.oacSchemaVersion).toBe("kotoba/oac/v1");
    expect(reader.manifest.fullTextBytesHeld).toBe(0);
    expect(reader.manifest.reviewStatus).toBe("unreviewed");
    expect(reader.manifest.autoPublishAllowed).toBe(false);
    expect(reader.manifestCid).toBe(manifestJson.manifestCid);
    expect(reader.verifyAllBlocks()).toBe(manifestJson.packing.blockCount);
    expect(reader.readOacSource()).toContain("(ontology itonami.hirameki");

    // Verify every TokkyoShutsugan has valid SHA-256 -> CIDv1 raw locator and fullTextBytesHeld=0
    const patents = reader.readTableRows("TokkyoShutsugan");
    expect(patents.length).toBeGreaterThanOrEqual(7);
    for (const row of patents) {
      expect(row.fullTextBytesHeld).toBe(0);
      const sha = String(row.fullTextSha256 ?? "");
      const cid = String(row.fullTextCid ?? "");
      expect(sha).toMatch(/^[0-9a-f]{64}$/);
      expect(digestHexFromCid(cid)).toBe(sha);
    }

    // Tampering any payload byte inside CARv2 fails closed on CID verification
    const tampered = new Uint8Array(carBytes);
    tampered[CARV2_DATA_OFFSET + 96] ^= 0xff;
    expect(() => {
      const r = HiramekiSnapshotV2Reader.open(tampered);
      r.verifyAllBlocks();
    }).toThrow(/:block\/cid-mismatch|:car\/|:cbor\//);
  });

  it("refuses snapshot export fail-closed on non-zero fullTextBytesHeld, commercial vendors, or G1 assertions", () => {
    const oacSource = readFileSync(resolve(ROOT, "ontology/hirameki-chishiki.oac.kotoba"), "utf8");

    expect(() =>
      exportHiramekiSnapshotV2({
        oacSource,
        primaryKeys: { TokkyoShutsugan: "shutsuganId" },
        tables: {
          TokkyoShutsugan: [
            { shutsuganId: "US12345", daiMei: "Bad bytes held", fullTextBytesHeld: 512 },
          ],
        },
      }),
    ).toThrow(/FULL_TEXT_BYTES_HELD_NONZERO/);

    expect(() =>
      exportHiramekiSnapshotV2({
        oacSource,
        primaryKeys: { TokkyoGensen: "gensenId" },
        tables: {
          TokkyoGensen: [
            { gensenId: "bad-derwent", meisho: "Derwent Patent Index", officialUrl: "https://derwentinnovation.com" },
          ],
        },
      }),
    ).toThrow(/PROHIBITED_VENDOR_BLOCKED/);

    expect(() =>
      exportHiramekiSnapshotV2({
        oacSource,
        primaryKeys: { TokkyoKaihoTokei: "tokeiId" },
        tables: {
          TokkyoKaihoTokei: [
            { tokeiId: "G06N", bunyaMeisho: "FTO opinion: patent infringes claim 1" },
          ],
        },
      }),
    ).toThrow(HiramekiG1AssertionError);
  });

  it("passes read-only Ontology SQL SELECT queries (filter, COUNT, GROUP BY, JOIN, ORDER BY, LIMIT) on exported pack", () => {
    const carBytes = new Uint8Array(readFileSync(resolve(ROOT, "data/hirameki-snapshot-v2.car")));
    const reader = HiramekiSnapshotV2Reader.open(carBytes);

    const fields = executeReadOnlyOntologySql(
      reader,
      "SELECT tokeiId, bunyaMeisho, routeKind, expiredShare FROM TokkyoKaihoTokei WHERE cpcSection = 'H' ORDER BY expiredShare DESC LIMIT 5",
    );
    expect(fields.readOnly).toBe(true);
    expect(fields.fullTextBytesHeld).toBe(0);
    expect(fields.rowCount).toBe(3);
    expect(fields.rows[0]?.tokeiId).toBe("H01L");

    const byStatus = executeReadOnlyOntologySql(
      reader,
      "SELECT joutai, COUNT(*) AS cnt FROM TokkyoShutsugan GROUP BY joutai ORDER BY cnt DESC",
    );
    expect(byStatus.rowCount).toBeGreaterThanOrEqual(2);

    const joined = executeReadOnlyOntologySql(
      reader,
      "SELECT s.shutsuganId AS patentId, g.allowedHost AS primaryHost FROM TokkyoShutsugan AS s INNER JOIN TokkyoGensen AS g ON s.gensenId = g.gensenId WHERE g.allowedHost = 'api.uspto.gov' LIMIT 10",
    );
    expect(joined.rowCount).toBeGreaterThanOrEqual(4);
    expect(joined.rows.every((r) => r.primaryHost === "api.uspto.gov")).toBe(true);

    const jobCount = executeReadOnlyOntologySql(
      reader,
      "SELECT COUNT(*) AS jobs FROM TokkyoShushuJob",
    );
    expect(Number(jobCount.rows[0]?.jobs)).toBeGreaterThanOrEqual(40);
  });

  it("fails closed on INSERT, UPDATE, DELETE, DDL, and multi-statement SQL mutations", () => {
    const carBytes = new Uint8Array(readFileSync(resolve(ROOT, "data/hirameki-snapshot-v2.car")));
    const reader = HiramekiSnapshotV2Reader.open(carBytes);

    const forbidden = [
      "INSERT INTO TokkyoKankatsu (kankatsuCode, meisho) VALUES ('ZZ', 'Fake')",
      "UPDATE TokkyoGensen SET autoPublishAllowed = true WHERE gensenId = 'uspto-odp'",
      "DELETE FROM TokkyoShutsugan WHERE shutsuganId = 'US7654321B2'",
      "DROP TABLE TokkyoKaihoTokei",
      "ALTER TABLE TokkyoShutsugan ADD COLUMN fullText TEXT",
      "CREATE TABLE Malicious (id TEXT)",
      "TRUNCATE TABLE TokkyoKenshoReceipt",
      "REPLACE INTO TokkyoKankatsu VALUES ('US', 'Tampered')",
      "SELECT * FROM TokkyoGensen; DELETE FROM TokkyoGensen",
    ];

    for (const sql of forbidden) {
      expect(() => executeReadOnlyOntologySql(reader, sql)).toThrow(/SQL_READ_ONLY_VIOLATION/);
    }
  });
});
