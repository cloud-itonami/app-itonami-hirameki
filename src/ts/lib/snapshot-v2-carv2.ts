/**
 * Pure TypeScript `yataverse.ontology.snapshot/v2` CARv2 (`0x0401` MultihashIndexSorted)
 * encoder, verifier, and indexed range reader for `cloud-itonami/app-itonami-hirameki`.
 *
 * Security & legal invariants:
 *   - `fullTextBytesHeld === 0` strictly enforced (SHA-256 -> CIDv1 raw locators only)
 *   - Commercial vendors (Derwent/Westlaw/LexisNexis/Bloomberg Law/Wolters Kluwer) hard-blocked
 *   - `hirameki` G1 release-clock observation only (FTO/infringement/validity assertions fail closed)
 *   - Every read block validates SHA-256 CID integrity before decoding (`:block/cid-mismatch`)
 */
import { createHash } from "node:crypto";
import { cidFromSha256, digestHexFromCid, isValidSha256 } from "./cid.ts";
import {
  HIRAMEKI_ONTOLOGY_API_NAME,
  HIRAMEKI_ONTOLOGY_RID,
  assertHiramekiG1ObservationOnly,
  validateProhibitedCommercialVendor,
} from "./hirameki-guardrails.ts";

export const SNAPSHOT_V2_SCHEMA = "yataverse.ontology.snapshot/v2";
export const SNAPSHOT_V2_PAGE_AAD_SCHEMA = "yataverse.snapshot-v2.page-aad/v1";
export const CARV2_INDEX_MULTIHASH_SORTED = 0x0401;
export const CARV2_PRAGMA = Uint8Array.from([
  0x0a, 0xa1, 0x67, 0x76, 0x65, 0x72, 0x73, 0x69, 0x6f, 0x6e, 0x02,
]);
export const CARV2_HEADER_LEN = 40;
export const CARV2_DATA_OFFSET = CARV2_PRAGMA.length + CARV2_HEADER_LEN; // 51
const MH_SHA2_256 = 0x12;
const CODEC_RAW = 0x55;
const CODEC_DAG_CBOR = 0x71;
const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

export class CidLink {
  readonly cid: string;
  readonly kind: string;

  constructor(cid: string, kind = ":cid/data-root") {
    this.cid = cid;
    this.kind = kind;
  }
}

export function sha256Bytes(data: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(data).digest());
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, "0");
  return out;
}

export function compareBytes(a: Uint8Array, b: Uint8Array): number {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

export function concatBytes(chunks: readonly Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}

export function encodeUvarint(n: number): Uint8Array {
  if (!Number.isInteger(n) || n < 0) throw new Error(`:car/invalid-varint ${n}`);
  const out: number[] = [];
  let v = n;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v = Math.floor(v / 128);
  }
  out.push(v);
  return Uint8Array.from(out);
}

export function decodeUvarint(buf: Uint8Array, offset: number): { value: number; nextOffset: number } {
  let value = 0;
  let shift = 1;
  let pos = offset;
  for (let i = 0; i < 8; i++) {
    if (pos >= buf.length) throw new Error(":car/truncated-varint unexpected EOF");
    const b = buf[pos++];
    value += (b & 0x7f) * shift;
    if ((b & 0x80) === 0) return { value, nextOffset: pos };
    shift *= 128;
  }
  throw new Error(":car/varint-overflow");
}

function base32Encode(bytes: Uint8Array): string {
  let out = "b";
  let value = 0;
  let bits = 0;
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(cid: string): Uint8Array {
  if (!cid.startsWith("b")) throw new Error(`:car/cidv0-rejected "${cid}"`);
  const body = cid.slice(1);
  let value = 0;
  let bits = 0;
  const out: number[] = [];
  for (const ch of body) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error(`:cid/invalid-base32 "${ch}"`);
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
      value &= (1 << bits) - 1;
    }
  }
  if (value !== 0) throw new Error(`:cid/non-zero-padding "${cid}"`);
  return Uint8Array.from(out);
}

export function cidFromBytes(codec: number, payload: Uint8Array): { cid: string; cidBytes: Uint8Array } {
  const digest = sha256Bytes(payload);
  const cidBytes = new Uint8Array(36);
  cidBytes[0] = 0x01;
  cidBytes[1] = codec;
  cidBytes[2] = MH_SHA2_256;
  cidBytes[3] = 0x20;
  cidBytes.set(digest, 4);
  return { cid: base32Encode(cidBytes), cidBytes };
}

export function cidToBytes(cid: string): Uint8Array {
  const raw = base32Decode(cid);
  if (raw.length !== 36 || raw[0] !== 0x01 || raw[2] !== MH_SHA2_256 || raw[3] !== 0x20) {
    throw new Error(`:cid/unsupported "${cid}"`);
  }
  return raw;
}

export function verifyBlockIntegrity(cid: string, payload: Uint8Array): void {
  const raw = cidToBytes(cid);
  const expectedDigest = raw.subarray(4, 36);
  const actualDigest = sha256Bytes(payload);
  if (compareBytes(expectedDigest, actualDigest) !== 0) {
    throw new Error(
      `:block/cid-mismatch CID ${cid} expected sha256=${bytesToHex(expectedDigest)} got ${bytesToHex(actualDigest)}`,
    );
  }
}

function encodeCborHeader(major: number, arg: number | bigint): Uint8Array {
  const m = major << 5;
  const v = typeof arg === "bigint" ? arg : BigInt(arg);
  if (v < 0n) throw new Error(":cbor/negative-arg");
  if (v < 24n) return Uint8Array.from([m | Number(v)]);
  if (v < 256n) return Uint8Array.from([m | 24, Number(v)]);
  if (v < 65536n) {
    const b = new Uint8Array(3);
    b[0] = m | 25;
    new DataView(b.buffer).setUint16(1, Number(v), false);
    return b;
  }
  if (v < 0x1_0000_0000n) {
    const b = new Uint8Array(5);
    b[0] = m | 26;
    new DataView(b.buffer).setUint32(1, Number(v), false);
    return b;
  }
  const b = new Uint8Array(9);
  b[0] = m | 27;
  new DataView(b.buffer).setBigUint64(1, v, false);
  return b;
}

export function encodeCanonicalDagCbor(value: unknown): Uint8Array {
  if (value === null || value === undefined) return Uint8Array.from([0xf6]);
  if (value === false) return Uint8Array.from([0xf4]);
  if (value === true) return Uint8Array.from([0xf5]);
  if (typeof value === "bigint") {
    return value >= 0n ? encodeCborHeader(0, value) : encodeCborHeader(1, -1n - value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(":ipld/non-finite-f64");
    if (Number.isInteger(value) && Number.isSafeInteger(value)) {
      return value >= 0 ? encodeCborHeader(0, value) : encodeCborHeader(1, -1 - value);
    }
    const b = new Uint8Array(9);
    b[0] = 0xfb;
    new DataView(b.buffer).setFloat64(1, value, false);
    return b;
  }
  if (typeof value === "string") {
    const utf8 = textEncoder.encode(value);
    return concatBytes([encodeCborHeader(3, utf8.length), utf8]);
  }
  if (value instanceof Uint8Array) {
    return concatBytes([encodeCborHeader(2, value.length), value]);
  }
  if (value instanceof CidLink) {
    const cidBytes = cidToBytes(value.cid);
    const taggedBody = new Uint8Array(1 + cidBytes.length);
    taggedBody[0] = 0x00;
    taggedBody.set(cidBytes, 1);
    return concatBytes([encodeCborHeader(6, 42), encodeCborHeader(2, taggedBody.length), taggedBody]);
  }
  if (Array.isArray(value)) {
    const parts: Uint8Array[] = [encodeCborHeader(4, value.length)];
    for (const item of value) parts.push(encodeCanonicalDagCbor(item));
    return concatBytes(parts);
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => ({
        keyBytes: encodeCanonicalDagCbor(k),
        valBytes: encodeCanonicalDagCbor(v),
      }));
    entries.sort((a, b) =>
      a.keyBytes.length !== b.keyBytes.length
        ? a.keyBytes.length - b.keyBytes.length
        : compareBytes(a.keyBytes, b.keyBytes),
    );
    const parts: Uint8Array[] = [encodeCborHeader(5, entries.length)];
    for (const e of entries) parts.push(e.keyBytes, e.valBytes);
    return concatBytes(parts);
  }
  throw new Error(`:cbor/unsupported-value ${typeof value}`);
}

export function decodeCanonicalDagCbor(bytes: Uint8Array): unknown {
  let pos = 0;

  const readArg = (ai: number): bigint => {
    if (ai < 24) return BigInt(ai);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (ai === 24) return BigInt(bytes[pos++]);
    if (ai === 25) {
      const v = dv.getUint16(pos, false);
      pos += 2;
      return BigInt(v);
    }
    if (ai === 26) {
      const v = dv.getUint32(pos, false);
      pos += 4;
      return BigInt(v);
    }
    if (ai === 27) {
      const v = dv.getBigUint64(pos, false);
      pos += 8;
      return v;
    }
    throw new Error(`:cbor/invalid-additional-info ${ai}`);
  };

  const readItem = (): unknown => {
    if (pos >= bytes.length) throw new Error(":cbor/truncated");
    const head = bytes[pos++];
    const major = head >> 5;
    const ai = head & 0x1f;
    if (major === 0) {
      const v = readArg(ai);
      return v <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(v) : v;
    }
    if (major === 1) {
      const v = -1n - readArg(ai);
      return v >= BigInt(Number.MIN_SAFE_INTEGER) ? Number(v) : v;
    }
    if (major === 2) {
      const len = Number(readArg(ai));
      const slice = bytes.slice(pos, pos + len);
      pos += len;
      return slice;
    }
    if (major === 3) {
      const len = Number(readArg(ai));
      const slice = bytes.subarray(pos, pos + len);
      pos += len;
      return textDecoder.decode(slice);
    }
    if (major === 4) {
      const len = Number(readArg(ai));
      const arr: unknown[] = [];
      for (let i = 0; i < len; i++) arr.push(readItem());
      return arr;
    }
    if (major === 5) {
      const len = Number(readArg(ai));
      const obj: Record<string, unknown> = {};
      for (let i = 0; i < len; i++) {
        const k = readItem();
        if (typeof k !== "string") throw new Error(":cbor/non-string-map-key");
        obj[k] = readItem();
      }
      return obj;
    }
    if (major === 6) {
      const tag = Number(readArg(ai));
      if (tag !== 42) throw new Error(`:cbor/unsupported-tag ${tag}`);
      const raw = readItem();
      if (!(raw instanceof Uint8Array) || raw.length < 2 || raw[0] !== 0x00) {
        throw new Error(":cbor/invalid-cid-tag");
      }
      return new CidLink(base32Encode(raw.subarray(1)), ":cid/data-root");
    }
    if (major === 7) {
      if (ai === 20) return false;
      if (ai === 21) return true;
      if (ai === 22) return null;
      if (ai === 27) {
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const f = dv.getFloat64(pos, false);
        pos += 8;
        return f;
      }
    }
    throw new Error(`:cbor/unsupported-major major=${major} ai=${ai}`);
  };

  const result = readItem();
  if (pos !== bytes.length) throw new Error(`:cbor/trailing-bytes ${bytes.length - pos}`);
  return result;
}

export function encodeDagCborBlock(value: unknown): { cid: string; raw: Uint8Array } {
  const raw = encodeCanonicalDagCbor(value);
  const { cid } = cidFromBytes(CODEC_DAG_CBOR, raw);
  return { cid, raw };
}

export function encodeRawBlock(payload: Uint8Array): { cid: string; raw: Uint8Array } {
  const { cid } = cidFromBytes(CODEC_RAW, payload);
  return { cid, raw: payload };
}

export interface CarV2BlockInput {
  cid: string;
  bytes: Uint8Array;
}

export interface PackedCarV2 {
  archiveBytes: Uint8Array;
  dataOffset: number;
  dataSize: number;
  indexOffset: number;
  indexSize: number;
  blockCount: number;
}

export function encodeMultihashIndexSorted0401(
  entries: ReadonlyArray<{ cid: string; payloadOffset: number }>,
): Uint8Array {
  if (entries.length === 0) throw new Error(":car/empty-index");
  const recs = entries.map((e) => ({
    digest: cidToBytes(e.cid).subarray(4, 36),
    offset: e.payloadOffset,
  }));
  recs.sort((a, b) => {
    const cmp = compareBytes(a.digest, b.digest);
    return cmp !== 0 ? cmp : a.offset - b.offset;
  });

  const width = 40;
  const runLen = width * recs.length;
  const numCodesBuf = new Uint8Array(4);
  new DataView(numCodesBuf.buffer).setUint32(0, 1, true);

  const groupHead = new Uint8Array(12);
  const gdv = new DataView(groupHead.buffer);
  gdv.setBigUint64(0, BigInt(MH_SHA2_256), true);
  gdv.setUint32(8, 1, true);

  const widthHead = new Uint8Array(12);
  const wdv = new DataView(widthHead.buffer);
  wdv.setUint32(0, width, true);
  wdv.setBigUint64(4, BigInt(runLen), true);

  const table = new Uint8Array(runLen);
  const tdv = new DataView(table.buffer);
  for (let i = 0; i < recs.length; i++) {
    const base = i * width;
    table.set(recs[i].digest, base);
    tdv.setBigUint64(base + 32, BigInt(recs[i].offset), true);
  }

  return concatBytes([encodeUvarint(CARV2_INDEX_MULTIHASH_SORTED), numCodesBuf, groupHead, widthHead, table]);
}

export function packCarV2(roots: readonly string[], blocks: readonly CarV2BlockInput[]): PackedCarV2 {
  if (roots.length === 0) throw new Error(":car/no-roots");
  const rootLinks = roots.map((r) => new CidLink(r, ":cid/data-root"));
  const hdrCbor = encodeCanonicalDagCbor({ roots: rootLinks, version: 1 });
  const hdrFramed = concatBytes([encodeUvarint(hdrCbor.length), hdrCbor]);

  const v1Parts: Uint8Array[] = [hdrFramed];
  let payloadPos = hdrFramed.length;
  const indexEntries: Array<{ cid: string; payloadOffset: number }> = [];

  for (const blk of blocks) {
    verifyBlockIntegrity(blk.cid, blk.bytes);
    const cidRaw = cidToBytes(blk.cid);
    const frameBodyLen = cidRaw.length + blk.bytes.length;
    const varintPrefix = encodeUvarint(frameBodyLen);
    v1Parts.push(varintPrefix, cidRaw, blk.bytes);
    indexEntries.push({ cid: blk.cid, payloadOffset: payloadPos });
    payloadPos += varintPrefix.length + frameBodyLen;
  }

  const v1Bytes = concatBytes(v1Parts);
  const dataSize = v1Bytes.length;
  const indexOffset = CARV2_DATA_OFFSET + dataSize;
  const indexBytes = encodeMultihashIndexSorted0401(indexEntries);

  const header = new Uint8Array(CARV2_HEADER_LEN);
  const hdv = new DataView(header.buffer);
  hdv.setBigUint64(16, BigInt(CARV2_DATA_OFFSET), true);
  hdv.setBigUint64(24, BigInt(dataSize), true);
  hdv.setBigUint64(32, BigInt(indexOffset), true);

  const archiveBytes = concatBytes([CARV2_PRAGMA, header, v1Bytes, indexBytes]);
  return {
    archiveBytes,
    dataOffset: CARV2_DATA_OFFSET,
    dataSize,
    indexOffset,
    indexSize: indexBytes.length,
    blockCount: blocks.length,
  };
}

export interface HiramekiSnapshotTableEntry {
  blockCid: string;
  primaryKey: string;
  rowCount: number;
}

export interface HiramekiSnapshotV2Manifest {
  schema: typeof SNAPSHOT_V2_SCHEMA;
  adlVersion: number;
  ontologyApiName: typeof HIRAMEKI_ONTOLOGY_API_NAME;
  ontologyRid: typeof HIRAMEKI_ONTOLOGY_RID;
  oacSchemaVersion: "kotoba/oac/v1";
  oacSchemaCid: CidLink;
  rootMode: "single-root";
  fullTextBytesHeld: 0;
  reviewStatus: "unreviewed";
  autoPublishAllowed: false;
  lossDeclarations: Array<{
    code: string;
    source_construct: string;
    target_surface: string;
    description: string;
  }>;
  views: {
    prollySelective: {
      root: CidLink;
      blockCount: number;
      factCount: number;
    };
  };
  packing: {
    format: "carv2";
    indexCodec: number;
    dataOffset: number;
  };
  stats: {
    entityCount: number;
    edgeCount: number;
    factCount: number;
    maxInDegree: number;
    blockCount: number;
  };
  encryption: {
    mode: "none";
    convergentForbidden: true;
    nonceBits: 0;
    aadSchema: typeof SNAPSHOT_V2_PAGE_AAD_SCHEMA;
  };
  tables: Record<string, HiramekiSnapshotTableEntry>;
}

function assertHiramekiMetadataInvariants(
  tableName: string,
  rows: ReadonlyArray<Record<string, unknown>>,
): void {
  for (const row of rows) {
    if ("fullTextBytesHeld" in row && Number(row.fullTextBytesHeld) !== 0) {
      throw new Error(
        `FULL_TEXT_BYTES_HELD_NONZERO: ${tableName} contains fullTextBytesHeld=${String(row.fullTextBytesHeld)}`,
      );
    }
    if (row.autoPublishAllowed === true) {
      throw new Error(`AUTO_PUBLISH_FORBIDDEN: ${tableName} contains autoPublishAllowed=true`);
    }
    for (const [k, v] of Object.entries(row)) {
      if (typeof v === "string") {
        if (v.length > 4096) {
          throw new Error(
            `FULL_TEXT_EMBEDDING_FORBIDDEN: ${tableName}.${k} exceeds 4096 chars (${v.length}); fullTextBytesHeld must remain 0`,
          );
        }
        const vendor = validateProhibitedCommercialVendor(v);
        if (!vendor.valid) throw new Error(vendor.reason);
        assertHiramekiG1ObservationOnly(v);
      }
    }
    const sha = String(row.fullTextSha256 ?? row.sha256 ?? "").trim().toLowerCase();
    const cid = String(row.fullTextCid ?? row.cid ?? "").trim();
    if (sha || cid) {
      if (!isValidSha256(sha)) {
        throw new Error(`INVALID_SHA256_OR_CID: ${tableName} invalid sha256 "${sha}"`);
      }
      const derived = cidFromSha256(sha);
      if (cid && (digestHexFromCid(cid) !== sha || cid !== derived)) {
        throw new Error(`INVALID_SHA256_OR_CID: ${tableName} cid "${cid}" mismatches sha256 "${sha}"`);
      }
    }
  }
}

export interface ExportHiramekiSnapshotV2Result {
  archiveBytes: Uint8Array;
  manifestCid: string;
  oacSchemaCid: string;
  prollyRootCid: string;
  manifest: HiramekiSnapshotV2Manifest;
  packing: Omit<PackedCarV2, "archiveBytes">;
}

export function exportHiramekiSnapshotV2(input: {
  oacSource: string;
  tables: Record<string, Array<Record<string, unknown>>>;
  primaryKeys: Record<string, string>;
}): ExportHiramekiSnapshotV2Result {
  const blocks: CarV2BlockInput[] = [];
  const seenCids = new Set<string>();
  const addBlock = (cid: string, bytes: Uint8Array) => {
    if (!seenCids.has(cid)) {
      seenCids.add(cid);
      blocks.push({ cid, bytes });
    }
  };

  const oacBlock = encodeRawBlock(textEncoder.encode(input.oacSource));
  addBlock(oacBlock.cid, oacBlock.raw);

  const manifestTables: Record<string, HiramekiSnapshotTableEntry> = {};
  let entityCount = 0;
  let edgeCount = 0;
  let factCount = 0;
  const indexKeys: Array<{ table: string; pk: string; blockCid: string }> = [];

  for (const tableName of Object.keys(input.tables).sort()) {
    const rows = input.tables[tableName] ?? [];
    assertHiramekiMetadataInvariants(tableName, rows);
    const pkField = input.primaryKeys[tableName] ?? "id";
    const sortedRows = [...rows].sort((a, b) =>
      String(a[pkField] ?? "").localeCompare(String(b[pkField] ?? "")),
    );
    const tableBlock = encodeDagCborBlock({
      schema: "yataverse.snapshot-v2.table-page/v1",
      table: tableName,
      primaryKey: pkField,
      fullTextBytesHeld: 0,
      rows: sortedRows,
    });
    addBlock(tableBlock.cid, tableBlock.raw);

    manifestTables[tableName] = {
      blockCid: tableBlock.cid,
      primaryKey: pkField,
      rowCount: sortedRows.length,
    };
    entityCount += sortedRows.length;
    if (tableName === "TokkyoInyoHen") edgeCount += sortedRows.length;
    for (const r of sortedRows) {
      factCount += Object.keys(r).length;
      indexKeys.push({ table: tableName, pk: String(r[pkField] ?? ""), blockCid: tableBlock.cid });
    }
  }

  const prollyRoot = encodeDagCborBlock({
    schema: "yataverse.snapshot-v2.prolly-selective/v1",
    ontologyApiName: HIRAMEKI_ONTOLOGY_API_NAME,
    fullTextBytesHeld: 0,
    entryCount: indexKeys.length,
    entries: indexKeys.map((e) => [e.table, e.pk, new CidLink(e.blockCid, ":cid/data-root")]),
  });
  addBlock(prollyRoot.cid, prollyRoot.raw);

  const manifest: HiramekiSnapshotV2Manifest = {
    schema: SNAPSHOT_V2_SCHEMA,
    adlVersion: 1,
    ontologyApiName: HIRAMEKI_ONTOLOGY_API_NAME,
    ontologyRid: HIRAMEKI_ONTOLOGY_RID,
    oacSchemaVersion: "kotoba/oac/v1",
    oacSchemaCid: new CidLink(oacBlock.cid, ":cid/ontology"),
    rootMode: "single-root",
    fullTextBytesHeld: 0,
    reviewStatus: "unreviewed",
    autoPublishAllowed: false,
    lossDeclarations: [
      {
        code: ":runtime-authority-outside-snapshot",
        source_construct: ":hirameki/*",
        target_surface: "osdk:ActionType:*",
        description:
          "Snapshot v2 carries verified patent release-clock metadata and SHA-256/CIDv1 raw locators only; execution authority stays outside the snapshot.",
      },
      {
        code: ":cid-kind-brand-in-metadata",
        source_construct: ":cid/data-root",
        target_surface: "osdk:Property:*Cid",
        description:
          "Branded CIDv1 raw locators serialize as canonical base32 strings on OSDK JSON wire with fullTextBytesHeld=0.",
      },
    ],
    views: {
      prollySelective: {
        root: new CidLink(prollyRoot.cid, ":cid/data-root"),
        blockCount: blocks.length + 1,
        factCount,
      },
    },
    packing: {
      format: "carv2",
      indexCodec: CARV2_INDEX_MULTIHASH_SORTED,
      dataOffset: CARV2_DATA_OFFSET,
    },
    stats: {
      entityCount,
      edgeCount,
      factCount,
      maxInDegree: edgeCount,
      blockCount: blocks.length + 1,
    },
    encryption: {
      mode: "none",
      convergentForbidden: true,
      nonceBits: 0,
      aadSchema: SNAPSHOT_V2_PAGE_AAD_SCHEMA,
    },
    tables: manifestTables,
  };

  const manifestBlock = encodeDagCborBlock(manifest);
  const packed = packCarV2([manifestBlock.cid], [
    { cid: manifestBlock.cid, bytes: manifestBlock.raw },
    ...blocks,
  ]);

  return {
    archiveBytes: packed.archiveBytes,
    manifestCid: manifestBlock.cid,
    oacSchemaCid: oacBlock.cid,
    prollyRootCid: prollyRoot.cid,
    manifest,
    packing: {
      dataOffset: packed.dataOffset,
      dataSize: packed.dataSize,
      indexOffset: packed.indexOffset,
      indexSize: packed.indexSize,
      blockCount: packed.blockCount,
    },
  };
}

export class HiramekiSnapshotV2Reader {
  readonly archiveBytes: Uint8Array;
  readonly dataOffset: number;
  readonly dataSize: number;
  readonly indexOffset: number;
  readonly indexCodec: number;
  readonly roots: string[];
  readonly manifestCid: string;
  readonly manifest: HiramekiSnapshotV2Manifest;
  private readonly sortedTable: Uint8Array;
  private readonly recordCount: number;
  private readonly tableCache = new Map<string, Array<Record<string, unknown>>>();

  private constructor(
    archiveBytes: Uint8Array,
    dataOffset: number,
    dataSize: number,
    indexOffset: number,
    indexCodec: number,
    roots: string[],
    sortedTable: Uint8Array,
    recordCount: number,
    manifest: HiramekiSnapshotV2Manifest,
  ) {
    this.archiveBytes = archiveBytes;
    this.dataOffset = dataOffset;
    this.dataSize = dataSize;
    this.indexOffset = indexOffset;
    this.indexCodec = indexCodec;
    this.roots = roots;
    this.manifestCid = roots[0];
    this.sortedTable = sortedTable;
    this.recordCount = recordCount;
    this.manifest = manifest;
  }

  static open(archiveBytes: Uint8Array): HiramekiSnapshotV2Reader {
    if (archiveBytes.length < CARV2_DATA_OFFSET) throw new Error(":car/truncated-header");
    for (let i = 0; i < CARV2_PRAGMA.length; i++) {
      if (archiveBytes[i] !== CARV2_PRAGMA[i]) throw new Error(":car/invalid-pragma");
    }
    const dv = new DataView(archiveBytes.buffer, archiveBytes.byteOffset, archiveBytes.byteLength);
    const dataOffset = Number(dv.getBigUint64(11 + 16, true));
    const dataSize = Number(dv.getBigUint64(11 + 24, true));
    const indexOffset = Number(dv.getBigUint64(11 + 32, true));
    if (dataOffset !== CARV2_DATA_OFFSET) throw new Error(`:car/invalid-data-offset ${dataOffset}`);
    if (indexOffset !== dataOffset + dataSize || indexOffset >= archiveBytes.length) {
      throw new Error(":car/missing-index");
    }

    const hdrLen = decodeUvarint(archiveBytes, dataOffset);
    const hdrObj = decodeCanonicalDagCbor(
      archiveBytes.subarray(hdrLen.nextOffset, hdrLen.nextOffset + hdrLen.value),
    ) as { version?: number; roots?: CidLink[] };
    if (hdrObj.version !== 1 || !Array.isArray(hdrObj.roots) || hdrObj.roots.length === 0) {
      throw new Error(":car/invalid-v1-header");
    }
    const roots = hdrObj.roots.map((r) => {
      if (!(r instanceof CidLink)) throw new Error(":car/invalid-root-link");
      return r.cid;
    });

    const idxSlice = archiveBytes.subarray(indexOffset);
    const codec = decodeUvarint(idxSlice, 0);
    if (codec.value !== CARV2_INDEX_MULTIHASH_SORTED) {
      throw new Error(`:car/unsupported-index 0x${codec.value.toString(16)}`);
    }
    const idv = new DataView(idxSlice.buffer, idxSlice.byteOffset, idxSlice.byteLength);
    let pos = codec.nextOffset;
    const numCodes = idv.getUint32(pos, true);
    pos += 4;
    if (numCodes !== 1) throw new Error(`:car/unsupported-index numCodes=${numCodes}`);
    const mhCode = Number(idv.getBigUint64(pos, true));
    const numWidths = idv.getUint32(pos + 8, true);
    pos += 12;
    if (mhCode !== MH_SHA2_256 || numWidths !== 1) throw new Error(":car/unsupported-index");
    const width = idv.getUint32(pos, true);
    const runLen = Number(idv.getBigUint64(pos + 4, true));
    pos += 12;
    if (width !== 40 || runLen % 40 !== 0 || pos + runLen !== idxSlice.length) {
      throw new Error(":car/corrupt-index-table");
    }
    const sortedTable = idxSlice.subarray(pos, pos + runLen);
    const recordCount = runLen / 40;
    for (let i = 1; i < recordCount; i++) {
      if (
        compareBytes(
          sortedTable.subarray((i - 1) * 40, (i - 1) * 40 + 32),
          sortedTable.subarray(i * 40, i * 40 + 32),
        ) > 0
      ) {
        throw new Error(`:car/index-unsorted at ${i}`);
      }
    }

    const temp = new HiramekiSnapshotV2Reader(
      archiveBytes,
      dataOffset,
      dataSize,
      indexOffset,
      codec.value,
      roots,
      sortedTable,
      recordCount,
      null as unknown as HiramekiSnapshotV2Manifest,
    );
    const manifest = decodeCanonicalDagCbor(temp.getVerifiedBlock(roots[0])) as HiramekiSnapshotV2Manifest;
    if (manifest.schema !== SNAPSHOT_V2_SCHEMA) {
      throw new Error(`:snapshot-v2/invalid-schema ${String(manifest.schema)}`);
    }
    if (manifest.fullTextBytesHeld !== 0) {
      throw new Error(`FULL_TEXT_BYTES_HELD_NONZERO: ${String(manifest.fullTextBytesHeld)}`);
    }
    return new HiramekiSnapshotV2Reader(
      archiveBytes,
      dataOffset,
      dataSize,
      indexOffset,
      codec.value,
      roots,
      sortedTable,
      recordCount,
      manifest,
    );
  }

  private lookupPayloadOffset(cid: string): number {
    const targetDigest = cidToBytes(cid).subarray(4, 36);
    const tdv = new DataView(this.sortedTable.buffer, this.sortedTable.byteOffset, this.sortedTable.byteLength);
    let lo = 0;
    let hi = this.recordCount - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      const base = mid * 40;
      const cmp = compareBytes(this.sortedTable.subarray(base, base + 32), targetDigest);
      if (cmp === 0) return Number(tdv.getBigUint64(base + 32, true));
      if (cmp < 0) lo = mid + 1;
      else hi = mid - 1;
    }
    throw new Error(`:car/block-not-found ${cid}`);
  }

  getVerifiedBlock(cid: string): Uint8Array {
    const payloadOffset = this.lookupPayloadOffset(cid);
    const fileOffset = this.dataOffset + payloadOffset;
    const frameLen = decodeUvarint(this.archiveBytes, fileOffset);
    const frameStart = frameLen.nextOffset;
    const frameEnd = frameStart + frameLen.value;
    if (frameEnd > this.dataOffset + this.dataSize) throw new Error(":car/frame-out-of-bounds");
    const expectedCidBytes = cidToBytes(cid);
    const frameCidBytes = this.archiveBytes.subarray(frameStart, frameStart + expectedCidBytes.length);
    if (compareBytes(frameCidBytes, expectedCidBytes) !== 0) throw new Error(":car/frame-cid-mismatch");
    const blockBytes = this.archiveBytes.subarray(frameStart + expectedCidBytes.length, frameEnd);
    verifyBlockIntegrity(cid, blockBytes);
    return blockBytes;
  }

  verifyAllBlocks(): number {
    let count = 0;
    this.getVerifiedBlock(this.manifestCid);
    count++;
    this.getVerifiedBlock(this.manifest.oacSchemaCid.cid);
    count++;
    this.getVerifiedBlock(this.manifest.views.prollySelective.root.cid);
    count++;
    for (const entry of Object.values(this.manifest.tables)) {
      this.getVerifiedBlock(entry.blockCid);
      count++;
    }
    return count;
  }

  readOacSource(): string {
    return textDecoder.decode(this.getVerifiedBlock(this.manifest.oacSchemaCid.cid));
  }

  readTableRows(tableName: string): Array<Record<string, unknown>> {
    const cached = this.tableCache.get(tableName);
    if (cached) return cached;
    const entry = this.manifest.tables[tableName];
    if (!entry) throw new Error(`SQL_UNKNOWN_TABLE: "${tableName}"`);
    const decoded = decodeCanonicalDagCbor(this.getVerifiedBlock(entry.blockCid)) as {
      fullTextBytesHeld?: number;
      rows?: Array<Record<string, unknown>>;
    };
    if (decoded.fullTextBytesHeld !== 0) throw new Error(`FULL_TEXT_BYTES_HELD_NONZERO: ${tableName}`);
    const rows = decoded.rows ?? [];
    this.tableCache.set(tableName, rows);
    return rows;
  }
}
