import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_HIRAMEKI_MURAKUMO_PROFILE,
  HIRAMEKI_ONTOLOGY_RID,
  MURAKUMO_LOOPBACK_BASE_URL,
  MURAKUMO_LOOPBACK_MODEL,
  REVIEWED_TOKKYO_GENSEN_ALLOWLIST,
} from "../src/ts/lib/hirameki-guardrails.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const PROFILE_ID = DEFAULT_HIRAMEKI_MURAKUMO_PROFILE.profileId;
const BOT_DIR = join(root, "config", "osdk-bots", PROFILE_ID);

function sha256Hex(content: Buffer | string): string {
  return createHash("sha256").update(content).digest("hex");
}

function assertAsciiOnly(text: string, label: string): void {
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) > 0x7f) {
      throw new Error(`Non-ASCII character in ${label} at index ${i}`);
    }
  }
}

const yakuwariEdn = `;; yakuwari.edn - Pure Palantir OSDK + kotoba/oac/v1 authority table for ${PROFILE_ID}
;; ASCII only. Unlisted capabilities are blocked fail-closed.
{:yakuwari/id :${PROFILE_ID}
 :yakuwari/runtime :osdk-oac
 :yakuwari/project "cloud-itonami/app-itonami-hirameki"
 :yakuwari/objective "Observe public patent release clocks and citation graphs across reviewed primary offices (api.uspto.gov, ops.epo.org, patentscope.wipo.int) with fullTextBytesHeld=0, reviewStatus=unreviewed, autoPublishAllowed=false, and G1 non-adjudicating guardrails."
 :yakuwari/ontology "${HIRAMEKI_ONTOLOGY_RID}"
 :yakuwari/oac-companion "ontology/hirameki-chishiki.oac.kotoba"
 :yakuwari/inference {:provider :murakumo-loopback :base-url "${MURAKUMO_LOOPBACK_BASE_URL}" :model "${MURAKUMO_LOOPBACK_MODEL}" :egress-permitted false :reviewed-loopback-only true}
 :yakuwari/capabilities
 [{:capability :read-reviewed-tokkyo-gensen :decision :autonomous
   :note "allowlist-only: api.uspto.gov, ops.epo.org, patentscope.wipo.int"}
  {:capability :write-own-workspace :decision :autonomous
   :note "append verified metadata and SHA-256/CIDv1 raw locators only (fullTextBytesHeld=0)"}
  {:capability :propose-snapshot-v2 :decision :propose
   :note "export yataverse.ontology.snapshot/v2 CARv2 0x0401 pack with reviewStatus=unreviewed and autoPublishAllowed=false"}
  {:capability :ingest-commercial-vendor :decision :blocked
   :note "Derwent, Westlaw, LexisNexis, Bloomberg Law, Wolters Kluwer strictly hard-blocked"}
  {:capability :emit-g1-legal-assertion :decision :blocked
   :note "G1: Freedom-to-Operate (FTO), infringement verdicts, legal validity assertions, equity signals, and design-around evasion forbidden"}
  {:capability :store-person-inventor :decision :blocked
   :note "G6: org-level assignee only; :hirameki.inventor/person stripped and forbidden"}
  {:capability :embed-full-text :decision :blocked
   :note "fullTextBytesHeld must equal 0; store SHA-256 -> CIDv1 raw locators only"}
  {:capability :auto-publish :decision :blocked
   :note "autoPublishAllowed=false; unreviewed artifacts cannot be promoted without explicit review"}
  {:capability :unreviewed-remote-inference :decision :blocked
   :note "Green-Cross ADR-2608130100: egressPermitted=false default; reviewed loopback Murakumo only"}]}
`;
assertAsciiOnly(yakuwariEdn, `${PROFILE_ID}/yakuwari.edn`);

const osdkBotJson =
  JSON.stringify(
    {
      schema: "itonami.osdk-bot-profile.v1",
      runtime: "osdk-oac",
      id: PROFILE_ID,
      project: "cloud-itonami/app-itonami-hirameki",
      ontologyApiName: DEFAULT_HIRAMEKI_MURAKUMO_PROFILE.ontologyApiName,
      ontologyRid: HIRAMEKI_ONTOLOGY_RID,
      oacCompanionPath: "ontology/hirameki-chishiki.oac.kotoba",
      inference: {
        provider: "murakumo-loopback",
        baseUrl: MURAKUMO_LOOPBACK_BASE_URL,
        model: MURAKUMO_LOOPBACK_MODEL,
        apiMode: "chat_completions",
        contextLength: 65536,
        maxTokens: 4096,
        reasoningEffort: "none",
        egressPermitted: false,
        reviewedLoopbackOnly: true,
        allowedLoopbackHosts: ["127.0.0.1", "::1"],
      },
      guardrails: {
        fullTextBytesHeld: 0,
        reviewStatus: "unreviewed",
        autoPublishAllowed: false,
        g1ReleaseClockObservationOnly: true,
        g6NoPersonInventor: true,
        allowedPrimaryHosts: [...REVIEWED_TOKKYO_GENSEN_ALLOWLIST],
        prohibitedCommercialVendors: [
          "Derwent",
          "Westlaw",
          "LexisNexis",
          "Bloomberg Law",
          "Wolters Kluwer",
        ],
      },
      authority: {
        yakuwariPath: "yakuwari.edn",
        yakuwariAsciiOnly: true,
        defaultDecision: "blocked",
      },
    },
    null,
    2,
  ) + "\n";

const soulMd = `# SOUL - ${PROFILE_ID}

hirameki（閃き）公開特許リリース・クロック観測 OSDK bot プロファイル（Pure Palantir OSDK + \`kotoba/oac/v1\`、KOTOBA-262 準拠）。

## 必須ガードレール（fail-closed）
- **G1（解放地図のみ・非鑑定）**: 出願年・存続期間・引用グラフの観測のみを行う。Freedom-to-Operate (FTO) 意見、侵害判定、特許有効性/無効性の法的断定、回避設計、株価/訴訟予測は一切生成・記録しない。
- **G6（発明者個人データ非保持）**: 出願人は組織単位（org）のみを扱い、個人発明者識別子（\`:hirameki.inventor/person\`）は保持しない。
- **一次法源許可リスト**: 審査済み一次ソース（\`${REVIEWED_TOKKYO_GENSEN_ALLOWLIST.join("`, `")}\`）のみ許可。商用ベンダー（Derwent / Westlaw / LexisNexis / Bloomberg Law / Wolters Kluwer）はハード遮断。
- **Green-Cross Murakumo loopback 推論**: \`${MURAKUMO_LOOPBACK_BASE_URL}\`（model \`${MURAKUMO_LOOPBACK_MODEL}\`, \`egressPermitted: false\` 既定、未審査外部フォールバック禁止）。
- **公開・本文境界**: \`fullTextBytesHeld: 0\`、\`reviewStatus: "unreviewed"\`、\`autoPublishAllowed: false\`。
- **OSDK**: \`${HIRAMEKI_ONTOLOGY_RID}\`（\`ontology/ontology.mts\` / \`ontology/hirameki-chishiki.oac.kotoba\`）。
`;

const evidenceMts = `import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const botRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const manifestPath = join(botRoot, "osdk-bot.json");
const yakuwariPath = join(botRoot, "yakuwari.edn");

for (const req of [manifestPath, yakuwariPath]) {
  if (!existsSync(req)) {
    console.log("REFUSED: missing " + req);
    process.exit(1);
  }
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
  runtime?: string;
  ontologyRid?: string;
  inference?: {
    provider?: string;
    baseUrl?: string;
    model?: string;
    egressPermitted?: boolean;
    reviewedLoopbackOnly?: boolean;
  };
  guardrails?: {
    fullTextBytesHeld?: number;
    autoPublishAllowed?: boolean;
  };
};

if (
  manifest.runtime !== "osdk-oac" ||
  manifest.ontologyRid !== "${HIRAMEKI_ONTOLOGY_RID}" ||
  manifest.inference?.provider !== "murakumo-loopback" ||
  manifest.inference?.baseUrl !== "http://127.0.0.1:18236/v1" ||
  manifest.inference?.model !== "qwen4-35b-a3b" ||
  manifest.inference?.egressPermitted !== false ||
  manifest.inference?.reviewedLoopbackOnly !== true ||
  manifest.guardrails?.autoPublishAllowed !== false ||
  manifest.guardrails?.fullTextBytesHeld !== 0
) {
  console.log("REFUSED: osdk-bot.json violates osdk-oac runtime, Green-Cross Murakumo loopback, or hirameki guardrails");
  process.exit(1);
}

console.log("MEASURE\\t${PROFILE_ID}.full_text_bytes_held\\t0");
console.log("MEASURE\\t${PROFILE_ID}.egress_permitted\\t0");
console.log("MEASURE\\t${PROFILE_ID}.auto_publish_allowed\\t0");
console.log("STATUS ok");
`;

await rm(BOT_DIR, { recursive: true, force: true });

const files = [
  { relPath: "SOUL.md", content: soulMd },
  { relPath: "osdk-bot.json", content: osdkBotJson },
  { relPath: "yakuwari.edn", content: yakuwariEdn },
  { relPath: "scripts/evidence.mts", content: evidenceMts },
].sort((a, b) => (a.relPath < b.relPath ? -1 : 1));

const checksumEntries: Array<{ path: string; sha256: string; bytes: number }> = [];
for (const f of files) {
  const abs = join(BOT_DIR, f.relPath);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, f.content, "utf8");
  checksumEntries.push({
    path: f.relPath,
    sha256: sha256Hex(f.content),
    bytes: Buffer.byteLength(f.content, "utf8"),
  });
}

const treeChecksum = `sha256-tree:${sha256Hex(
  checksumEntries.map((e) => `${e.path}\0${e.sha256}\n`).join(""),
)}`;

await mkdir(join(root, "config"), { recursive: true });
await writeFile(
  join(root, "config", "hirameki-murakumo-profile.json"),
  JSON.stringify(
    {
      ...DEFAULT_HIRAMEKI_MURAKUMO_PROFILE,
      runtime: "osdk-oac",
      oacCompanionPath: "ontology/hirameki-chishiki.oac.kotoba",
      profilePath: `config/osdk-bots/${PROFILE_ID}`,
      treeChecksum,
      files: checksumEntries,
    },
    null,
    2,
  ) + "\n",
  "utf8",
);

console.log(`[gen-osdk-bots] ok bot=${PROFILE_ID} checksum=${treeChecksum.slice(0, 27)}`);
