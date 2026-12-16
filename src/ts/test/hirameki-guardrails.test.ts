import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_HIRAMEKI_MURAKUMO_PROFILE,
  HiramkeiG1AssertionError,
  HiramekiG1AssertionError,
  MURAKUMO_LOOPBACK_BASE_URL,
  MURAKUMO_LOOPBACK_MODEL,
  REVIEWED_TOKKYO_GENSEN_ALLOWLIST,
  assertHiramekiG1ObservationOnly,
  validateHiramekiRecord,
  validateMurakumoLoopbackProfile,
  validateProhibitedCommercialVendor,
  validateReviewedTokkyoGensenUrl,
} from "../lib/hirameki-guardrails";
import { createHiramekiOsdkClient } from "../lib/local-foundry-v2";
import {
  TokkyoShutsugan,
  registerTokkyoGensen,
  upsertTokkyoShutsugan,
} from "@itonami/hirameki-sdk";

const ROOT = resolve(process.cwd());

describe("Murakumo loopback (127.0.0.1:18236, qwen4-35b-a3b) & Green-Cross / hirameki G1 guardrails", () => {
  it("generates Pure OSDK + Kotoba OaC reviewed loopback Murakumo bot config with egressPermitted=false, fullTextBytesHeld=0, reviewStatus=unreviewed, autoPublishAllowed=false, and zero Hermes directory (KOTOBA-262)", () => {
    expect(existsSync(resolve(ROOT, "hermes"))).toBe(false);
    expect(existsSync(resolve(ROOT, "scripts/gen-profiles.mts"))).toBe(false);
    expect(existsSync(resolve(ROOT, ".awai/ci.json"))).toBe(true);

    const ciCfg = JSON.parse(readFileSync(resolve(ROOT, ".awai/ci.json"), "utf8")) as {
      schema: string;
      jobs: Array<{ id: string; steps: Array<{ id: string; run: string }> }>;
    };
    expect(ciCfg.schema).toBe("awai-repo-ci.v1");
    expect(ciCfg.jobs.length).toBeGreaterThanOrEqual(1);

    const profileRaw = readFileSync(resolve(ROOT, "config/hirameki-murakumo-profile.json"), "utf8");
    const profileJson = JSON.parse(profileRaw);
    expect(profileJson.runtime).toBe("osdk-oac");
    expect(profileJson.oacCompanionPath).toBe("ontology/hirameki-chishiki.oac.kotoba");
    expect(profileJson.profilePath).toBe("config/osdk-bots/hirameki-chishiki-shushu");
    expect(profileJson.baseUrl).toBe(MURAKUMO_LOOPBACK_BASE_URL);
    expect(profileJson.model).toBe(MURAKUMO_LOOPBACK_MODEL);
    expect(profileJson.egressPermitted).toBe(false);
    expect(profileJson.reviewedLoopbackOnly).toBe(true);
    expect(profileJson.fullTextBytesHeld).toBe(0);
    expect(profileJson.reviewStatus).toBe("unreviewed");
    expect(profileJson.autoPublishAllowed).toBe(false);
    expect(profileRaw.toLowerCase()).not.toContain("hermes");
    expect(validateMurakumoLoopbackProfile(profileJson).valid).toBe(true);
    expect(validateMurakumoLoopbackProfile(DEFAULT_HIRAMEKI_MURAKUMO_PROFILE).valid).toBe(true);

    const manifestRaw = readFileSync(
      resolve(ROOT, "config/osdk-bots/hirameki-chishiki-shushu/osdk-bot.json"),
      "utf8",
    );
    const manifest = JSON.parse(manifestRaw) as {
      schema: string;
      runtime: string;
      inference: { baseUrl: string; model: string; egressPermitted: boolean };
      guardrails: { autoPublishAllowed: boolean; fullTextBytesHeld: number };
    };
    expect(manifest.schema).toBe("itonami.osdk-bot-profile.v1");
    expect(manifest.runtime).toBe("osdk-oac");
    expect(manifest.inference.baseUrl).toBe("http://127.0.0.1:18236/v1");
    expect(manifest.inference.model).toBe("qwen4-35b-a3b");
    expect(manifest.inference.egressPermitted).toBe(false);
    expect(manifest.guardrails.autoPublishAllowed).toBe(false);
    expect(manifest.guardrails.fullTextBytesHeld).toBe(0);
    expect(manifestRaw).not.toContain("openrouter.ai");
    expect(manifestRaw.toLowerCase()).not.toContain("hermes");

    const out = execFileSync(
      process.execPath,
      [resolve(ROOT, "config/osdk-bots/hirameki-chishiki-shushu/scripts/evidence.mts")],
      { encoding: "utf8" },
    );
    expect(out).toContain("STATUS ok");

    // Negative Green-Cross checks
    expect(
      validateMurakumoLoopbackProfile({
        baseUrl: "http://127.0.0.1:18236/v1",
        model: "qwen4-35b-a3b",
        egressPermitted: true,
      }).code,
    ).toBe("GREEN_CROSS_EGRESS_BLOCKED");
    expect(
      validateMurakumoLoopbackProfile({
        baseUrl: "https://api.openai.com/v1",
        model: "qwen4-35b-a3b",
        egressPermitted: false,
      }).code,
    ).toBe("MURAKUMO_LOOPBACK_REQUIRED");
    expect(
      validateMurakumoLoopbackProfile({
        baseUrl: "http://127.0.0.1:18236/v1",
        model: "unreviewed-model",
        egressPermitted: false,
      }).code,
    ).toBe("MURAKUMO_MODEL_UNREVIEWED");
  });

  it("enforces reviewed primary-source allowlist ONLY (api.uspto.gov, ops.epo.org, patentscope.wipo.int) and blocks commercial vendors", () => {
    expect([...REVIEWED_TOKKYO_GENSEN_ALLOWLIST]).toEqual([
      "api.uspto.gov",
      "ops.epo.org",
      "patentscope.wipo.int",
    ]);

    for (const okUrl of [
      "https://api.uspto.gov/api/v1/patent/applications/search",
      "https://ops.epo.org/3.2/rest-services/published-data",
      "https://patentscope.wipo.int/search/en/structuredSearch.jsf",
    ]) {
      expect(validateReviewedTokkyoGensenUrl(okUrl).valid).toBe(true);
    }

    for (const badUrl of [
      "http://api.uspto.gov/api/v1/patent",
      "https://api.uspto.gov.evil.example/patent",
      "https://patents.google.com/patent/US7654321B2",
      "https://unknown-scraper.example/patents",
    ]) {
      expect(validateReviewedTokkyoGensenUrl(badUrl).code).toBe("PRIMARY_SOURCE_NOT_ALLOWLISTED");
    }

    // Hard-block all 5 commercial vendors (Derwent, Westlaw, LexisNexis, Bloomberg Law, Wolters Kluwer)
    for (const vendor of [
      "Derwent World Patents Index",
      "https://www.derwentinnovation.com/patent/1",
      "https://clarivate.com/products/derwent",
      "Westlaw",
      "https://www.westlaw.com/doc",
      "LexisNexis",
      "https://www.lexis.com/research",
      "Bloomberg Law",
      "https://www.bloomberglaw.com/doc",
      "Wolters Kluwer",
      "https://www.wolterskluwer.com/doc",
    ]) {
      expect(validateProhibitedCommercialVendor(vendor).code).toBe("PROHIBITED_VENDOR_BLOCKED");
    }
  });

  it("enforces hirameki G1 invariant fail-closed (rejects FTO, infringement, legal validity, design-around; allows release-clock observations)", () => {
    expect(HiramkeiG1AssertionError).toBe(HiramekiG1AssertionError);

    // Release-clock & citation-graph observations pass
    expect(() =>
      assertHiramekiG1ObservationOnly(
        "US7654321B2 filed 2007, 20-year statutory term expires 2027; cited by 14 downstream applications.",
      ),
    ).not.toThrow();

    // FTO, infringement, legal validity, and design-around assertions fail closed with HiramekiG1AssertionError
    const forbiddenAssertions = [
      "Freedom to Operate clearance confirmed for product X",
      "FTO opinion: no blocking claims found",
      "Product Y infringes claim 1 of US7654321B2",
      "Patent infringement liability confirmed",
      "This patent is legally invalid for lack of novelty",
      "Validity opinion: claim is unenforceable",
      "Design around to evade claim 3",
      "侵害していると判定しました",
      "FTO意見：実施可能と鑑定",
      "特許有効性判定：無効と断定",
      ":hirameki/fto-opinion",
      ":hirameki/infringement-verdict",
    ];

    for (const phrase of forbiddenAssertions) {
      expect(() => assertHiramekiG1ObservationOnly(phrase)).toThrow(HiramekiG1AssertionError);
    }
  });

  it("enforces fullTextBytesHeld=0, reviewStatus=unreviewed, autoPublishAllowed=false, G6 org-only, and OSDK VALIDATE_ONLY -> VALIDATE_AND_EXECUTE", async () => {
    expect(validateHiramekiRecord({ fullTextBytesHeld: 64 }).code).toBe("FULL_TEXT_BYTES_HELD_NONZERO");
    expect(validateHiramekiRecord({ autoPublishAllowed: true }).code).toBe("AUTO_PUBLISH_FORBIDDEN");
    expect(
      validateHiramekiRecord({ reviewStatus: "unreviewed", distributionGate: "allowed" }).code,
    ).toBe("UNREVIEWED_CONTENT_BLOCKED");
    expect(
      validateHiramekiRecord({ inventorPerson: "Alice Example" }).code,
    ).toBe("HIRAMEKI_G6_PERSON_INVENTOR_FORBIDDEN");

    const { client } = createHiramekiOsdkClient();

    // Commercial vendor fails closed via OSDK VALIDATE_ONLY
    const badVendor = await client(registerTokkyoGensen).applyAction(
      {
        gensenId: "bad-derwent",
        kankatsuCode: "US",
        meisho: "Derwent",
        officialUrl: "https://derwentinnovation.com/api",
        allowedHost: "derwentinnovation.com",
        reviewStatus: "unreviewed",
        autoPublishAllowed: false,
        fullTextBytesHeld: 0,
      },
      { $validateOnly: true },
    );
    expect(badVendor.result).toBe("INVALID");

    // G1 FTO assertion fails closed via OSDK VALIDATE_ONLY
    const badG1 = await client(upsertTokkyoShutsugan).applyAction(
      {
        shutsuganId: "US9999999B2",
        kankatsuCode: "US",
        gensenId: "uspto-odp",
        bunyaCode: "G06N",
        daiMei: "FTO opinion: product infringes claim 1",
        shutsuganninOrg: "example-org",
        fullTextBytesHeld: 0,
        reviewStatus: "unreviewed",
      },
      { $validateOnly: true },
    );
    expect(badG1.result).toBe("INVALID");

    // Valid release-clock observation passes VALIDATE_ONLY without mutating store, then commits on VALIDATE_AND_EXECUTE
    const validParams = {
      shutsuganId: "US11000000B2",
      kankatsuCode: "US",
      gensenId: "uspto-odp",
      bunyaCode: "G06N",
      daiMei: "Deterministic patent release-clock observation entry",
      shutsuganninOrg: "example-org",
      shutsuganYear: 2018,
      torokuYear: 2021,
      sonzokuYears: 20,
      kaihoYoteiYear: 2038,
      joutai: "granted",
      openLicenseKind: "pledge",
      essentiality: 0.5,
      fullTextBytesHeld: 0,
      sourcing: "representative",
      reviewStatus: "unreviewed",
    };
    const dry = await client(upsertTokkyoShutsugan).applyAction(validParams, { $validateOnly: true });
    expect(dry.result).toBe("VALID");
    expect((await client(TokkyoShutsugan).fetchPage({ $pageSize: 10 })).data.length).toBe(0);

    await client(upsertTokkyoShutsugan).applyAction(validParams);
    const after = await client(TokkyoShutsugan).fetchPage({ $pageSize: 10 });
    expect(after.data.length).toBe(1);
    expect(after.data[0].shutsuganId).toBe("US11000000B2");
  });
});
