/**
 * Fail-closed Green-Cross, primary-source allowlist, commercial-vendor block,
 * and hirameki G1 / G6 guardrails for `cloud-itonami/app-itonami-hirameki`.
 */

export const HIRAMEKI_ONTOLOGY_API_NAME = "itonami-hirameki";
export const HIRAMEKI_ONTOLOGY_RID = "ri.ontology.yataverse.ontology.itonami-hirameki";

export const MURAKUMO_LOOPBACK_BASE_URL = "http://127.0.0.1:18236/v1";
export const MURAKUMO_LOOPBACK_MODEL = "qwen4-35b-a3b";

export const REVIEWED_TOKKYO_GENSEN_ALLOWLIST = [
  "api.uspto.gov",
  "ops.epo.org",
  "patentscope.wipo.int",
] as const;

export const PROHIBITED_COMMERCIAL_DOMAINS = [
  "derwent.com",
  "derwentinnovation.com",
  "clarivate.com",
  "westlaw.com",
  "legalsolutions.thomsonreuters.com",
  "lexisnexis.com",
  "lexis.com",
  "bloomberglaw.com",
  "wolterskluwer.com",
  "vitallaw.com",
  "cheetah.wklegaledu.com",
] as const;

export const PROHIBITED_COMMERCIAL_TOKENS = [
  "derwent",
  "westlaw",
  "lexisnexis",
  "bloomberg law",
  "bloomberglaw",
  "wolters kluwer",
  "wolterskluwer",
] as const;

export interface HiramekiMurakumoProfile {
  readonly profileId: string;
  readonly provider: "murakumo-loopback";
  readonly baseUrl: typeof MURAKUMO_LOOPBACK_BASE_URL;
  readonly model: typeof MURAKUMO_LOOPBACK_MODEL;
  readonly egressPermitted: false;
  readonly reviewedLoopbackOnly: true;
  readonly fullTextBytesHeld: 0;
  readonly reviewStatus: "unreviewed";
  readonly autoPublishAllowed: false;
  readonly ontologyApiName: typeof HIRAMEKI_ONTOLOGY_API_NAME;
  readonly ontologyRid: typeof HIRAMEKI_ONTOLOGY_RID;
  readonly allowedPrimaryHosts: readonly string[];
}

export const DEFAULT_HIRAMEKI_MURAKUMO_PROFILE: HiramekiMurakumoProfile = Object.freeze({
  profileId: "hirameki-chishiki-shushu",
  provider: "murakumo-loopback",
  baseUrl: MURAKUMO_LOOPBACK_BASE_URL,
  model: MURAKUMO_LOOPBACK_MODEL,
  egressPermitted: false,
  reviewedLoopbackOnly: true,
  fullTextBytesHeld: 0,
  reviewStatus: "unreviewed",
  autoPublishAllowed: false,
  ontologyApiName: HIRAMEKI_ONTOLOGY_API_NAME,
  ontologyRid: HIRAMEKI_ONTOLOGY_RID,
  allowedPrimaryHosts: REVIEWED_TOKKYO_GENSEN_ALLOWLIST,
});

export interface GuardrailVerdict {
  readonly valid: boolean;
  readonly code?: string;
  readonly reason?: string;
}

/**
 * Fail-closed error raised whenever an input attempts a Freedom-to-Operate (FTO),
 * infringement, legal validity, design-around-to-evade, or equity/litigation assertion
 * forbidden by hirameki Gate G1 (`release-map-not-verdict`).
 */
export class HiramekiG1AssertionError extends Error {
  readonly code = "HIRAMEKI_G1_ASSERTION_FORBIDDEN";
  readonly matchedRule: string;

  constructor(matchedRule: string, detail: string) {
    super(`HIRAMEKI_G1_ASSERTION_FORBIDDEN (${matchedRule}): ${detail}`);
    this.name = "HiramekiG1AssertionError";
    this.matchedRule = matchedRule;
  }
}

/** Alias preserving specification symbol spelling. */
export const HiramkeiG1AssertionError = HiramekiG1AssertionError;

const G1_FORBIDDEN_PATTERNS: ReadonlyArray<{ rule: string; pattern: RegExp }> = [
  {
    rule: "unrepresentable-g1-keyword",
    pattern:
      /(?::hirameki\/infringement-verdict|:hirameki\/fto-opinion|:hirameki\/equity-signal|:hirameki\.patent\/design-around|:hirameki\.patent\/imposes-on)/i,
  },
  {
    rule: "fto-opinion-forbidden",
    pattern:
      /(?:\b(?:freedom[\s-]+to[\s-]+operate|fto\s+(?:opinion|clearance|verdict|assessment|analysis)|cleared\s+for\s+fto)\b|FTO\s*(?:意見|鑑定|判定|クリアランス))/i,
  },
  {
    rule: "infringement-verdict-forbidden",
    pattern:
      /(?:\b(?:patent\s+infringement|infringes?\s+(?:claim|patent)|infringement\s+(?:verdict|opinion|determination|liability)|non-infringement\s+opinion|willful\s+infringement)\b|侵害している|侵害と判定|侵害判定|非侵害鑑定|特許侵害が成立)/i,
  },
  {
    rule: "legal-validity-assertion-forbidden",
    pattern:
      /(?:\b(?:patent\s+(?:is\s+)?(?:legally\s+)?(?:valid|invalid)|validity\s+(?:opinion|verdict|determination)|invalidity\s+(?:opinion|verdict|contention)|claim\s+is\s+(?:invalid|unenforceable)|patentability\s+opinion)\b|特許有効性判定|無効と断定|有効と鑑定|特許性鑑定)/i,
  },
  {
    rule: "design-around-evasion-forbidden",
    pattern:
      /(?:\b(?:design[\s-]+around\s+(?:to\s+evade|claim|patent)|circumvent\s+patent)\b|特許回避設計|権利回避の手順)/i,
  },
];

const G6_INVENTOR_PERSON_PATTERNS: ReadonlyArray<RegExp> = [
  /:hirameki\.inventor\/person/i,
  /\binventor_personal_id\b/i,
  /\binventorPerson\b/i,
];

function extractHostnames(raw: string): string[] {
  const hosts = new Set<string>();
  const urlMatches = raw.match(/https?:\/\/([^/\s?#]+)/gi) ?? [];
  for (const m of urlMatches) {
    try {
      const parsed = new URL(m);
      const h = parsed.hostname.toLowerCase().replace(/\.+$/, "");
      if (h) hosts.add(h);
    } catch {
      // fallback below
    }
  }
  const bare = raw.match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi) ?? [];
  for (const b of bare) {
    hosts.add(b.toLowerCase().replace(/\.+$/, ""));
  }
  return Array.from(hosts);
}

function hostMatchesDomain(host: string, domain: string): boolean {
  const h = host.trim().toLowerCase().replace(/\.+$/, "");
  const d = domain.trim().toLowerCase().replace(/\.+$/, "");
  return Boolean(h && d && (h === d || h.endsWith(`.${d}`)));
}

export function validateProhibitedCommercialVendor(raw: unknown): GuardrailVerdict {
  const text = String(raw ?? "");
  const lower = text.toLowerCase();
  for (const host of extractHostnames(text)) {
    for (const denied of PROHIBITED_COMMERCIAL_DOMAINS) {
      if (hostMatchesDomain(host, denied)) {
        return {
          valid: false,
          code: "PROHIBITED_VENDOR_BLOCKED",
          reason: `PROHIBITED_VENDOR_BLOCKED: commercial vendor domain '${host}' (${denied}) is hard-blocked.`,
        };
      }
    }
  }
  for (const token of PROHIBITED_COMMERCIAL_TOKENS) {
    if (lower.includes(token)) {
      return {
        valid: false,
        code: "PROHIBITED_VENDOR_BLOCKED",
        reason: `PROHIBITED_VENDOR_BLOCKED: commercial vendor '${token}' is hard-blocked.`,
      };
    }
  }
  return { valid: true };
}

export function validateReviewedTokkyoGensenUrl(rawUrl: string): GuardrailVerdict {
  const trimmed = rawUrl.trim();
  const vendorCheck = validateProhibitedCommercialVendor(trimmed);
  if (!vendorCheck.valid) return vendorCheck;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      code: "PRIMARY_SOURCE_NOT_ALLOWLISTED",
      reason: `PRIMARY_SOURCE_NOT_ALLOWLISTED: invalid URL '${trimmed}'.`,
    };
  }
  if (parsed.protocol !== "https:") {
    return {
      valid: false,
      code: "PRIMARY_SOURCE_NOT_ALLOWLISTED",
      reason: `PRIMARY_SOURCE_NOT_ALLOWLISTED: primary patent source requires https:// ('${trimmed}').`,
    };
  }
  if (parsed.username || parsed.password || parsed.port) {
    return {
      valid: false,
      code: "PRIMARY_SOURCE_NOT_ALLOWLISTED",
      reason: `PRIMARY_SOURCE_NOT_ALLOWLISTED: userinfo/custom port forbidden ('${trimmed}').`,
    };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, "");
  if (!(REVIEWED_TOKKYO_GENSEN_ALLOWLIST as readonly string[]).includes(host)) {
    return {
      valid: false,
      code: "PRIMARY_SOURCE_NOT_ALLOWLISTED",
      reason: `PRIMARY_SOURCE_NOT_ALLOWLISTED: host '${host}' is outside reviewed allowlist (${REVIEWED_TOKKYO_GENSEN_ALLOWLIST.join(", ")}).`,
    };
  }
  return { valid: true };
}

export function validateMurakumoLoopbackProfile(input: {
  baseUrl: unknown;
  model: unknown;
  egressPermitted?: unknown;
  reviewedLoopbackOnly?: unknown;
  fullTextBytesHeld?: unknown;
  reviewStatus?: unknown;
  autoPublishAllowed?: unknown;
}): GuardrailVerdict {
  if (input.egressPermitted !== false) {
    return {
      valid: false,
      code: "GREEN_CROSS_EGRESS_BLOCKED",
      reason: "GREEN_CROSS_EGRESS_BLOCKED: Green-Cross ADR-2608130100 requires egressPermitted=false by default.",
    };
  }
  if (input.reviewedLoopbackOnly === false) {
    return {
      valid: false,
      code: "GREEN_CROSS_LOOPBACK_REQUIRED",
      reason: "GREEN_CROSS_LOOPBACK_REQUIRED: reviewedLoopbackOnly must remain true.",
    };
  }
  const baseUrl = String(input.baseUrl ?? "").trim().replace(/\/+$/, "");
  if (baseUrl !== MURAKUMO_LOOPBACK_BASE_URL && baseUrl !== "http://[::1]:18236/v1") {
    return {
      valid: false,
      code: "MURAKUMO_LOOPBACK_REQUIRED",
      reason: `MURAKUMO_LOOPBACK_REQUIRED: baseUrl must be '${MURAKUMO_LOOPBACK_BASE_URL}', got '${baseUrl}'.`,
    };
  }
  const model = String(input.model ?? "").trim();
  if (model !== MURAKUMO_LOOPBACK_MODEL) {
    return {
      valid: false,
      code: "MURAKUMO_MODEL_UNREVIEWED",
      reason: `MURAKUMO_MODEL_UNREVIEWED: model must be '${MURAKUMO_LOOPBACK_MODEL}', got '${model}'.`,
    };
  }
  if ("fullTextBytesHeld" in input && Number(input.fullTextBytesHeld) !== 0) {
    return {
      valid: false,
      code: "FULL_TEXT_BYTES_HELD_NONZERO",
      reason: `FULL_TEXT_BYTES_HELD_NONZERO: fullTextBytesHeld must be 0, got '${String(input.fullTextBytesHeld)}'.`,
    };
  }
  if ("autoPublishAllowed" in input && input.autoPublishAllowed !== false) {
    return {
      valid: false,
      code: "AUTO_PUBLISH_FORBIDDEN",
      reason: "AUTO_PUBLISH_FORBIDDEN: autoPublishAllowed must remain false.",
    };
  }
  return { valid: true };
}

export function assertHiramekiG1ObservationOnly(raw: unknown): void {
  const text = typeof raw === "string" ? raw : JSON.stringify(raw ?? "");
  for (const { rule, pattern } of G1_FORBIDDEN_PATTERNS) {
    if (pattern.test(text)) {
      throw new HiramekiG1AssertionError(
        rule,
        "hirameki G1 permits release-clock and citation-graph observation only; FTO, infringement, legal validity, and design-around assertions are forbidden.",
      );
    }
  }
}

export function validateHiramekiRecord(params: Record<string, unknown>, options?: {
  distributionRequested?: boolean;
}): GuardrailVerdict {
  if ("fullTextBytesHeld" in params && Number(params.fullTextBytesHeld) !== 0) {
    return {
      valid: false,
      code: "FULL_TEXT_BYTES_HELD_NONZERO",
      reason: `FULL_TEXT_BYTES_HELD_NONZERO: fullTextBytesHeld=${String(params.fullTextBytesHeld)} is forbidden (must be 0).`,
    };
  }
  if (params.autoPublishAllowed === true) {
    return {
      valid: false,
      code: "AUTO_PUBLISH_FORBIDDEN",
      reason: "AUTO_PUBLISH_FORBIDDEN: autoPublishAllowed=true is strictly refused.",
    };
  }
  const reviewStatus = String(params.reviewStatus ?? "unreviewed").trim().toLowerCase();
  const distGate = String(params.distributionGate ?? "").trim().toLowerCase();
  if ((options?.distributionRequested || distGate === "allowed") && reviewStatus !== "reviewed") {
    return {
      valid: false,
      code: "UNREVIEWED_CONTENT_BLOCKED",
      reason: `UNREVIEWED_CONTENT_BLOCKED: reviewStatus='${reviewStatus}' cannot be distributed or published.`,
    };
  }
  for (const [key, val] of Object.entries(params)) {
    for (const g6 of G6_INVENTOR_PERSON_PATTERNS) {
      if (g6.test(key) || (typeof val === "string" && g6.test(val))) {
        return {
          valid: false,
          code: "HIRAMEKI_G6_PERSON_INVENTOR_FORBIDDEN",
          reason: `HIRAMEKI_G6_PERSON_INVENTOR_FORBIDDEN: personal inventor field/value '${key}' is forbidden (org-only per G6).`,
        };
      }
    }
    if (typeof val === "string") {
      if (val.length > 4096) {
        return {
          valid: false,
          code: "FULL_TEXT_EMBEDDING_FORBIDDEN",
          reason: `FULL_TEXT_EMBEDDING_FORBIDDEN: field '${key}' (${val.length} chars) exceeds 4096; store SHA-256/CIDv1 raw locator only.`,
        };
      }
      const vendor = validateProhibitedCommercialVendor(val);
      if (!vendor.valid) return vendor;
      try {
        assertHiramekiG1ObservationOnly(val);
      } catch (err) {
        return {
          valid: false,
          code: "HIRAMEKI_G1_ASSERTION_FORBIDDEN",
          reason: err instanceof Error ? err.message : String(err),
        };
      }
    }
  }
  if (typeof params.officialUrl === "string" && params.officialUrl.trim().length > 0) {
    const urlCheck = validateReviewedTokkyoGensenUrl(params.officialUrl);
    if (!urlCheck.valid) return urlCheck;
  }
  return { valid: true };
}
