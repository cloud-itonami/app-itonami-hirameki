import { existsSync, readFileSync } from "node:fs";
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
  manifest.ontologyRid !== "ri.ontology.yataverse.ontology.itonami-hirameki" ||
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

console.log("MEASURE\thirameki-chishiki-shushu.full_text_bytes_held\t0");
console.log("MEASURE\thirameki-chishiki-shushu.egress_permitted\t0");
console.log("MEASURE\thirameki-chishiki-shushu.auto_publish_allowed\t0");
console.log("STATUS ok");
