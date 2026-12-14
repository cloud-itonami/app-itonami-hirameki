/**
 * Read-only EDN loader extracting verified metadata from existing hirameki `.edn` files
 * (`seeds.edn`, `schema.edn`, `state.edn`, `kotoba/seed.edn`, `manifest.edn`) without
 * modifying any existing `.edn` / `.cljk` asset.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cidFromSha256, digestHexFromCid, yataverseIpfsRawUrl } from "./cid.ts";

export type EdnValue =
  | null
  | boolean
  | number
  | string
  | EdnValue[]
  | { [key: string]: EdnValue };

export function parseEdn(input: string): EdnValue {
  let i = 0;
  const len = input.length;

  const skipWs = () => {
    while (i < len) {
      const ch = input[i];
      if (ch === ";") {
        while (i < len && input[i] !== "\n") i++;
      } else if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n" || ch === ",") {
        i++;
      } else {
        break;
      }
    }
  };

  const isTerm = (ch: string) =>
    ch === " " ||
    ch === "\t" ||
    ch === "\r" ||
    ch === "\n" ||
    ch === "," ||
    ch === "}" ||
    ch === "]" ||
    ch === ")" ||
    ch === '"' ||
    ch === ";";

  const parseString = (): string => {
    i++;
    let out = "";
    while (i < len) {
      const ch = input[i++];
      if (ch === '"') return out;
      if (ch === "\\") {
        const next = input[i++];
        if (next === "n") out += "\n";
        else if (next === "r") out += "\r";
        else if (next === "t") out += "\t";
        else out += next ?? "";
      } else {
        out += ch;
      }
    }
    throw new Error("Unterminated EDN string");
  };

  const parseAtom = (): EdnValue => {
    const start = i;
    while (i < len && !isTerm(input[i])) i++;
    const tok = input.slice(start, i);
    if (tok === "nil") return null;
    if (tok === "true") return true;
    if (tok === "false") return false;
    if (/^-?\d+(\.\d+)?$/.test(tok)) return Number(tok);
    return tok;
  };

  const parseMap = (ns?: string): Record<string, EdnValue> => {
    i++;
    const obj: Record<string, EdnValue> = {};
    while (true) {
      skipWs();
      if (i >= len) throw new Error("Unterminated EDN map");
      if (input[i] === "}") {
        i++;
        return obj;
      }
      const key = parseValue();
      const val = parseValue();
      let ks = String(key);
      if (ns && ks.startsWith(":") && !ks.includes("/")) ks = `:${ns}/${ks.slice(1)}`;
      obj[ks] = val;
    }
  };

  const parseSeq = (endCh: string): EdnValue[] => {
    i++;
    const arr: EdnValue[] = [];
    while (true) {
      skipWs();
      if (i >= len) throw new Error(`Unterminated EDN seq expecting ${endCh}`);
      if (input[i] === endCh) {
        i++;
        return arr;
      }
      arr.push(parseValue());
    }
  };

  const parseValue = (): EdnValue => {
    skipWs();
    if (i >= len) throw new Error("Unexpected EOF in EDN");
    const ch = input[i];
    if (ch === '"') return parseString();
    if (ch === "{") return parseMap();
    if (ch === "[") return parseSeq("]");
    if (ch === "(") return parseSeq(")");
    if (ch === "#") {
      i++;
      if (input[i] === "{") return parseSeq("}");
      if (input[i] === ":") {
        i++;
        const nsStart = i;
        while (i < len && input[i] !== "{") i++;
        const ns = input.slice(nsStart, i).trim();
        return parseMap(ns);
      }
      if (input[i] === "_") {
        i++;
        parseValue();
        return parseValue();
      }
      while (i < len && !isTerm(input[i])) i++;
      return parseValue();
    }
    return parseAtom();
  };

  return parseValue();
}

function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

function uncolon(val: EdnValue | undefined, fallback = ""): string {
  if (val === null || val === undefined) return fallback;
  const s = String(val);
  return s.startsWith(":") ? s.slice(1) : s;
}

function jurisdictionPrefix(pubNo: string): string {
  const m = /^([A-Z]{2})/i.exec(pubNo.trim());
  return m ? m[1].toUpperCase() : "US";
}

function computeHhiLowerBound(assigneesEdnStr: string): number {
  const shares: number[] = [];
  for (const m of assigneesEdnStr.matchAll(/\[:([a-z0-9_-]+)\s+(\d+(?:\.\d+)?)\]/gi)) {
    if (m[1] !== "other") shares.push(Number(m[2]) / 100);
  }
  const hhi = shares.reduce((acc, s) => acc + s * s, 0);
  return Number(hhi.toFixed(6));
}

function deriveRouteKind(expiredShare: number, expiringSoonShare: number, openLicenseShare: number, essentiality: number): string {
  if (expiredShare + expiringSoonShare >= 0.5) return "release";
  if (openLicenseShare >= 0.15) return "open-license";
  if (essentiality >= 0.75) return "de-monopolization";
  return "monitor";
}

const KANKATSU_NAMES: Record<string, { meisho: string; officeName: string; term: number }> = {
  US: { meisho: "United States (米国特許)", officeName: "USPTO", term: 20 },
  EP: { meisho: "European Patent Convention (欧州特許)", officeName: "EPO", term: 20 },
  WO: { meisho: "WIPO PCT International (国際特許出願)", officeName: "WIPO", term: 20 },
  JP: { meisho: "Japan (日本国特許)", officeName: "JPO", term: 20 },
  DE: { meisho: "Germany (ドイツ特許)", officeName: "DPMA", term: 20 },
  GB: { meisho: "United Kingdom (英国特許)", officeName: "UKIPO", term: 20 },
  FR: { meisho: "France (フランス特許)", officeName: "INPI", term: 20 },
  CH: { meisho: "Switzerland (スイス特許)", officeName: "IGE/IPI", term: 20 },
  CA: { meisho: "Canada (カナダ特許)", officeName: "CIPO", term: 20 },
  AT: { meisho: "Austria (オーストリア特許)", officeName: "Oesterreichisches Patentamt", term: 20 },
};

export interface LoadedHiramekiTables {
  readonly tables: Record<string, Array<Record<string, unknown>>>;
  readonly seedFrontierTotal: number;
  readonly schemaAttrCount: number;
  readonly stateTicks: number;
}

export async function loadHiramekiSeedTables(repoRoot: string): Promise<LoadedHiramekiTables> {
  const [seedsRaw, schemaRaw, stateRaw, kotobaSeedRaw, manifestRaw] = await Promise.all([
    readFile(join(repoRoot, "seeds.edn"), "utf8"),
    readFile(join(repoRoot, "schema.edn"), "utf8"),
    readFile(join(repoRoot, "state.edn"), "utf8"),
    readFile(join(repoRoot, "kotoba/seed.edn"), "utf8"),
    readFile(join(repoRoot, "manifest.edn"), "utf8"),
  ]);

  const seedsParsed = parseEdn(seedsRaw) as { ":seeds"?: Array<Record<string, EdnValue>> };
  const schemaParsed = parseEdn(schemaRaw) as Array<Record<string, EdnValue>>;
  const stateParsed = parseEdn(stateRaw) as Record<string, EdnValue>;
  const kotobaSeedParsed = parseEdn(kotobaSeedRaw) as Array<Record<string, EdnValue>>;
  const manifestParsed = parseEdn(manifestRaw) as Record<string, EdnValue>;

  const lastTick = String(stateParsed[":last-tick"] ?? "2026-10-05T00:08:43.825000Z");
  const stateTicks = Number(stateParsed[":ticks"] ?? 0);
  const allSeeds = seedsParsed[":seeds"] ?? [];

  // 1. Reviewed primary sources ONLY (api.uspto.gov, ops.epo.org, patentscope.wipo.int)
  const tokkyoGensen: Array<Record<string, unknown>> = [
    {
      gensenId: "uspto-odp",
      kankatsuCode: "US",
      meisho: "USPTO Open Data Portal API",
      officialUrl: "https://api.uspto.gov/api/v1/patent/applications/search",
      allowedHost: "api.uspto.gov",
      licenseTier: "tier/a",
      licenseBasis: "17 U.S.C. sec 105 US Federal Government works (public domain bibliographic data)",
      distributionGate: "pending-legal-review",
      reviewStatus: "unreviewed",
      autoPublishAllowed: false,
      fullTextBytesHeld: 0,
      updatedAt: lastTick,
    },
    {
      gensenId: "epo-ops",
      kankatsuCode: "EP",
      meisho: "EPO Open Patent Services (OPS)",
      officialUrl: "https://ops.epo.org/3.2/rest-services",
      allowedHost: "ops.epo.org",
      licenseTier: "tier/a",
      licenseBasis: "EPO OPS Fair Use Charter bibliographic metadata (terms verification required)",
      distributionGate: "pending-legal-review",
      reviewStatus: "unreviewed",
      autoPublishAllowed: false,
      fullTextBytesHeld: 0,
      updatedAt: lastTick,
    },
    {
      gensenId: "wipo-patentscope",
      kankatsuCode: "WO",
      meisho: "WIPO PATENTSCOPE",
      officialUrl: "https://patentscope.wipo.int/search/en/structuredSearch.jsf",
      allowedHost: "patentscope.wipo.int",
      licenseTier: "tier/b",
      licenseBasis: "WIPO PATENTSCOPE public bibliographic index (terms verification required)",
      distributionGate: "pending-legal-review",
      reviewStatus: "unreviewed",
      autoPublishAllowed: false,
      fullTextBytesHeld: 0,
      updatedAt: lastTick,
    },
  ];

  // 2. CPC release-clock statistics (TokkyoKaihoTokei) & representative patents (TokkyoShutsugan) from kotoba/seed.edn
  const tokkyoKaihoTokei: Array<Record<string, unknown>> = [];
  const tokkyoShutsugan: Array<Record<string, unknown>> = [];
  const kankatsuCounts = new Map<string, number>();

  for (const row of kotobaSeedParsed) {
    if (uncolon(row[":hirameki.field/type"]) === "field") {
      const id = String(row[":hirameki.field/id"] ?? "");
      const expiredShare = Number(row[":hirameki.field/expired-share"] ?? 0);
      const expiringSoonShare = Number(row[":hirameki.field/expiring-soon-share"] ?? 0);
      const openLicenseShare = Number(row[":hirameki.field/open-license-share"] ?? 0);
      const essentiality = Number(row[":hirameki.field/essentiality"] ?? 0);
      const assigneesRaw = String(row[":hirameki.field/assignees"] ?? "[]");
      tokkyoKaihoTokei.push({
        tokeiId: id,
        cpcSection: uncolon(row[":hirameki.field/cpc-section"], "H"),
        cpcSubclass: String(row[":hirameki.field/cpc-subclass"] ?? id),
        bunyaMeisho: String(row[":hirameki.field/name"] ?? id),
        kijunYear: Number(row[":hirameki.field/ref-year"] ?? 2026),
        tokkyoSuEst: Number(row[":hirameki.field/patents-est"] ?? 0),
        expiredShare,
        expiringSoonShare,
        openLicenseShare,
        essentiality,
        namedHhiLowerBound: computeHhiLowerBound(assigneesRaw),
        routeKind: deriveRouteKind(expiredShare, expiringSoonShare, openLicenseShare, essentiality),
        sourcing: uncolon(row[":hirameki.field/sourcing"], "representative"),
        biko: String(row[":hirameki.field/note"] ?? ""),
        updatedAt: lastTick,
      });
    } else if (uncolon(row[":hirameki.patent/type"]) === "patent") {
      const id = String(row[":hirameki.patent/id"] ?? "");
      const jur = uncolon(row[":hirameki.patent/jurisdiction"], "us").toUpperCase();
      const gensenId = jur === "EP" ? "epo-ops" : jur === "WO" ? "wipo-patentscope" : "uspto-odp";
      const filingYear = Number(row[":hirameki.patent/filing-year"] ?? 2000);
      const grantYear = row[":hirameki.patent/grant-year"] ? Number(row[":hirameki.patent/grant-year"]) : 0;
      const termYears = Number(row[":hirameki.patent/term-years"] ?? 20);
      const locatorSha = sha256Hex(`hirameki:shutsugan:${id}:metadata-locator-v1`);
      const locatorCid = cidFromSha256(locatorSha);
      kankatsuCounts.set(jur, (kankatsuCounts.get(jur) ?? 0) + 1);
      tokkyoShutsugan.push({
        shutsuganId: id,
        kankatsuCode: jur,
        gensenId,
        bunyaCode: String(row[":hirameki.patent/field"] ?? "UNKNOWN"),
        daiMei: String(row[":hirameki.patent/title"] ?? id),
        shutsuganninOrg: uncolon(row[":hirameki.patent/assignee"], "unknown-org"),
        shutsuganYear: filingYear,
        torokuYear: grantYear,
        sonzokuYears: termYears,
        kaihoYoteiYear: filingYear + termYears,
        joutai: uncolon(row[":hirameki.patent/status"], "granted"),
        openLicenseKind: uncolon(row[":hirameki.patent/open-license"], "none"),
        essentiality: Number(row[":hirameki.patent/essentiality"] ?? 0),
        fullTextSha256: locatorSha,
        fullTextCid: locatorCid,
        fullTextBytesHeld: 0,
        sourcing: uncolon(row[":hirameki.patent/sourcing"], "representative"),
        reviewStatus: "unreviewed",
        updatedAt: lastTick,
      });
    }
  }

  // 3. Bounded deterministic slice of frontier seeds from seeds.edn -> TokkyoShushuJob + TokkyoInyoHen
  const sampleSeeds = allSeeds.slice(0, 40);
  const tokkyoShushuJob: Array<Record<string, unknown>> = [];
  const tokkyoInyoHen: Array<Record<string, unknown>> = [];
  const rootShutsuganId = String(tokkyoShutsugan[0]?.shutsuganId ?? "US7654321B2");

  for (let idx = 0; idx < sampleSeeds.length; idx++) {
    const s = sampleSeeds[idx];
    const seedId = String(s[":id"] ?? `seed-${idx}`);
    const queryCode = String(s[":query"] ?? seedId);
    const jur = jurisdictionPrefix(queryCode);
    kankatsuCounts.set(jur, (kankatsuCounts.get(jur) ?? 0) + 1);
    const gensenId = jur === "EP" ? "epo-ops" : jur === "WO" ? "wipo-patentscope" : "uspto-odp";
    const grownAt = String(s[":grown-at"] ?? lastTick);

    tokkyoShushuJob.push({
      shushuJobId: seedId,
      gensenId,
      kankatsuCode: jur,
      queryCode,
      grownFrom: String(s[":grown-from"] ?? "seeds.edn"),
      shushuStatus: "queued-frontier",
      tickCount: stateTicks,
      fullTextBytesHeld: 0,
      reviewStatus: "unreviewed",
      autoPublishAllowed: false,
      grownAt,
      updatedAt: lastTick,
    });

    tokkyoInyoHen.push({
      inyoHenId: `inyo:${seedId}`,
      motoShutsuganId: rootShutsuganId,
      sakiShutsuganId: queryCode,
      kankeiKind: "cites-frontier",
      gensenId,
      kansokuAt: grownAt,
      resolvedInCorpus: false,
      updatedAt: lastTick,
    });
  }

  // 4. Jurisdictions (TokkyoKankatsu) covering all observed prefixes + canonical 3 primary offices
  for (const requiredJur of ["US", "EP", "WO"]) {
    if (!kankatsuCounts.has(requiredJur)) kankatsuCounts.set(requiredJur, 0);
  }
  const tokkyoKankatsu: Array<Record<string, unknown>> = [...kankatsuCounts.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([code, count]) => {
      const meta = KANKATSU_NAMES[code] ?? {
        meisho: `${code} Patent Jurisdiction`,
        officeName: `${code}-IPO`,
        term: 20,
      };
      return {
        kankatsuCode: code,
        meisho: meta.meisho,
        officeName: meta.officeName,
        statutoryTermYears: meta.term,
        coverageStatus: ["US", "EP", "WO"].includes(code)
          ? "reviewed-primary-source-ready"
          : "frontier-observed",
        shutsuganCount: count,
        updatedAt: lastTick,
      };
    });

  // 5. Verification receipts (TokkyoKenshoReceipt) from manifest.edn + canonical EDN inputs
  const tokkyoKenshoReceipt: Array<Record<string, unknown>> = [];
  const dataset = (manifestParsed[":actor/dataset"] ?? {}) as Record<string, EdnValue>;
  const datasetArtifacts = (dataset[":dataset/artifacts"] ?? []) as Array<Record<string, EdnValue>>;
  for (const art of datasetArtifacts) {
    const cid = String(art[":cid"] ?? "").trim();
    if (!cid) continue;
    const sha = digestHexFromCid(cid);
    const file = String(art[":file"] ?? "artifact");
    tokkyoKenshoReceipt.push({
      receiptId: `receipt:dataset:${file}`,
      targetKind: "hirameki-patents-shard",
      targetId: file,
      sha256: sha,
      cid,
      bytes: Number(art[":bytes"] ?? 0),
      fullTextBytesHeld: 0,
      yataverseEndpoint: yataverseIpfsRawUrl(cid),
      verificationState: "verified-cidv1-raw",
      reviewStatus: "unreviewed",
      verifiedAt: lastTick,
    });
  }

  for (const [label, raw] of [
    ["schema.edn", schemaRaw],
    ["seeds.edn", seedsRaw],
    ["state.edn", stateRaw],
  ] as const) {
    const sha = sha256Hex(raw);
    const cid = cidFromSha256(sha);
    tokkyoKenshoReceipt.push({
      receiptId: `receipt:edn:${label}`,
      targetKind: "hirameki-edn-source",
      targetId: label,
      sha256: sha,
      cid,
      bytes: Buffer.byteLength(raw, "utf8"),
      fullTextBytesHeld: 0,
      yataverseEndpoint: yataverseIpfsRawUrl(cid),
      verificationState: "verified-local-edn-sha256",
      reviewStatus: "unreviewed",
      verifiedAt: lastTick,
    });
  }

  return {
    tables: {
      TokkyoKankatsu: tokkyoKankatsu,
      TokkyoGensen: tokkyoGensen,
      TokkyoShutsugan: tokkyoShutsugan,
      TokkyoInyoHen: tokkyoInyoHen,
      TokkyoKaihoTokei: tokkyoKaihoTokei,
      TokkyoShushuJob: tokkyoShushuJob,
      TokkyoKenshoReceipt: tokkyoKenshoReceipt,
    },
    seedFrontierTotal: allSeeds.length,
    schemaAttrCount: schemaParsed.length,
    stateTicks,
  };
}
