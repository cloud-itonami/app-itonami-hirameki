import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const profileRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const configPath = join(profileRoot, "config.yaml");
const yakuwariPath = join(profileRoot, "yakuwari.edn");

for (const req of [configPath, yakuwariPath]) {
  if (!existsSync(req)) {
    console.log("REFUSED: missing " + req);
    process.exit(1);
  }
}

const configRaw = readFileSync(configPath, "utf8");
if (
  !configRaw.includes("base_url: http://127.0.0.1:18236/v1") ||
  !configRaw.includes("default: qwen4-35b-a3b") ||
  !configRaw.includes("egressPermitted: false") ||
  !configRaw.includes("autoPublishAllowed: false") ||
  !configRaw.includes("fullTextBytesHeld: 0")
) {
  console.log("REFUSED: config.yaml violates Green-Cross Murakumo loopback or hirameki guardrails");
  process.exit(1);
}

console.log("MEASURE\thirameki-chishiki-shushu.full_text_bytes_held\t0");
console.log("MEASURE\thirameki-chishiki-shushu.egress_permitted\t0");
console.log("MEASURE\thirameki-chishiki-shushu.auto_publish_allowed\t0");
console.log("STATUS ok");
