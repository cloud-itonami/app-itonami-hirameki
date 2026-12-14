/**
 * Minimal in-process Foundry v2 OSDK engine for `itonami-hirameki` testing
 * (`VALIDATE_ONLY` -> `VALIDATE_AND_EXECUTE` with G1, G6, allowlist, commercial-vendor,
 * fullTextBytesHeld=0, reviewStatus=unreviewed, and autoPublishAllowed=false enforcement).
 */
import { createClient, type Client } from "@osdk/client";
import ontologyBundle from "../../../ontology/ontology.json" with { type: "json" };
import {
  HIRAMEKI_ONTOLOGY_RID,
  validateHiramekiRecord,
} from "./hirameki-guardrails.ts";

export type HiramekiObjectTypeName =
  | "TokkyoKankatsu"
  | "TokkyoGensen"
  | "TokkyoShutsugan"
  | "TokkyoInyoHen"
  | "TokkyoKaihoTokei"
  | "TokkyoShushuJob"
  | "TokkyoKenshoReceipt";

const PK_FIELDS: Record<HiramekiObjectTypeName, string> = {
  TokkyoKankatsu: "kankatsuCode",
  TokkyoGensen: "gensenId",
  TokkyoShutsugan: "shutsuganId",
  TokkyoInyoHen: "inyoHenId",
  TokkyoKaihoTokei: "tokeiId",
  TokkyoShushuJob: "shushuJobId",
  TokkyoKenshoReceipt: "receiptId",
};

const TITLE_FIELDS: Record<HiramekiObjectTypeName, string> = {
  TokkyoKankatsu: "meisho",
  TokkyoGensen: "meisho",
  TokkyoShutsugan: "daiMei",
  TokkyoInyoHen: "kankeiKind",
  TokkyoKaihoTokei: "bunyaMeisho",
  TokkyoShushuJob: "queryCode",
  TokkyoKenshoReceipt: "cid",
};

const ACTION_ALIASES: Record<string, string> = {
  "register-tokkyo-kankatsu": "register-tokkyo-kankatsu",
  registerTokkyoKankatsu: "register-tokkyo-kankatsu",
  "register-tokkyo-gensen": "register-tokkyo-gensen",
  registerTokkyoGensen: "register-tokkyo-gensen",
  "update-tokkyo-gensen-gate": "update-tokkyo-gensen-gate",
  updateTokkyoGensenGate: "update-tokkyo-gensen-gate",
  "upsert-tokkyo-shutsugan": "upsert-tokkyo-shutsugan",
  upsertTokkyoShutsugan: "upsert-tokkyo-shutsugan",
  "record-tokkyo-inyo-hen": "record-tokkyo-inyo-hen",
  recordTokkyoInyoHen: "record-tokkyo-inyo-hen",
  "record-tokkyo-kaiho-tokei": "record-tokkyo-kaiho-tokei",
  recordTokkyoKaihoTokei: "record-tokkyo-kaiho-tokei",
  "enqueue-tokkyo-shushu-job": "enqueue-tokkyo-shushu-job",
  enqueueTokkyoShushuJob: "enqueue-tokkyo-shushu-job",
  "update-tokkyo-shushu-job-status": "update-tokkyo-shushu-job-status",
  updateTokkyoShushuJobStatus: "update-tokkyo-shushu-job-status",
  "record-tokkyo-kensho-receipt": "record-tokkyo-kensho-receipt",
  recordTokkyoKenshoReceipt: "record-tokkyo-kensho-receipt",
};

const ACTION_TARGET_OBJECT: Record<string, HiramekiObjectTypeName> = {
  "register-tokkyo-kankatsu": "TokkyoKankatsu",
  "register-tokkyo-gensen": "TokkyoGensen",
  "update-tokkyo-gensen-gate": "TokkyoGensen",
  "upsert-tokkyo-shutsugan": "TokkyoShutsugan",
  "record-tokkyo-inyo-hen": "TokkyoInyoHen",
  "record-tokkyo-kaiho-tokei": "TokkyoKaihoTokei",
  "enqueue-tokkyo-shushu-job": "TokkyoShushuJob",
  "update-tokkyo-shushu-job-status": "TokkyoShushuJob",
  "record-tokkyo-kensho-receipt": "TokkyoKenshoReceipt",
};

const MODIFY_ACTIONS = new Set(["update-tokkyo-gensen-gate", "update-tokkyo-shushu-job-status"]);

export class LocalHiramekiFoundryV2Engine {
  private readonly tables: Record<HiramekiObjectTypeName, Array<Record<string, unknown>>>;

  constructor(initial?: Partial<Record<HiramekiObjectTypeName, Array<Record<string, unknown>>>>) {
    this.tables = {
      TokkyoKankatsu: structuredClone(initial?.TokkyoKankatsu ?? []),
      TokkyoGensen: structuredClone(initial?.TokkyoGensen ?? []),
      TokkyoShutsugan: structuredClone(initial?.TokkyoShutsugan ?? []),
      TokkyoInyoHen: structuredClone(initial?.TokkyoInyoHen ?? []),
      TokkyoKaihoTokei: structuredClone(initial?.TokkyoKaihoTokei ?? []),
      TokkyoShushuJob: structuredClone(initial?.TokkyoShushuJob ?? []),
      TokkyoKenshoReceipt: structuredClone(initial?.TokkyoKenshoReceipt ?? []),
    };
  }

  private hydrate(type: HiramekiObjectTypeName, row: Record<string, unknown>) {
    const pk = PK_FIELDS[type];
    const title = TITLE_FIELDS[type];
    return {
      ...row,
      __apiName: type,
      __primaryKey: row[pk],
      __title: String(row[title] ?? row[pk] ?? ""),
    };
  }

  async handleRequest(
    method: string,
    pathname: string,
    body?: Record<string, unknown>,
  ): Promise<{ status: number; body: Record<string, unknown> }> {
    const segments = pathname.split("?")[0].split("/").filter(Boolean);

    if (segments[4] === "actionTypes" && segments[5]) {
      const canonical = ACTION_ALIASES[segments[5]] ?? segments[5];
      const targetType = ACTION_TARGET_OBJECT[canonical] ?? "TokkyoShutsugan";
      const rawOnt = (ontologyBundle as { ontology?: { actionTypes?: Record<string, any> } }).ontology;
      const meta = rawOnt?.actionTypes?.[canonical]?.actionType?.metadata;
      const parameters: Record<string, unknown> = {};
      for (const [paramId, pMeta] of Object.entries<any>(meta?.parameters ?? {})) {
        const isObj = pMeta?.type?.type === "objectReference" || pMeta?.type?.type === "object";
        const refType = pMeta?.type?.objectReference?.objectTypeId ?? targetType;
        parameters[paramId] = {
          displayName: pMeta?.displayMetadata?.displayName ?? paramId,
          description: "",
          required: paramId === "objectToModifyParameter",
          dataType: isObj
            ? { type: "object", objectTypeApiName: refType, objectApiName: refType }
            : { type: pMeta?.type?.type ?? "string" },
          typeClasses: [],
        };
      }
      return {
        status: 200,
        body: {
          apiName: canonical,
          displayName: meta?.displayMetadata?.displayName ?? canonical,
          description: meta?.displayMetadata?.description ?? canonical,
          rid: `ri.actions.yataverse.action-type.itonami-hirameki.${canonical}`,
          status: "ACTIVE",
          parameters,
          operations: [
            MODIFY_ACTIONS.has(canonical)
              ? { type: "modifyObject", objectTypeApiName: targetType }
              : { type: "createObject", objectTypeApiName: targetType },
          ],
        },
      };
    }

    if (segments[4] === "objectTypes" && segments[6] === "fullMetadata") {
      const objectType = segments[5] as HiramekiObjectTypeName;
      const pk = PK_FIELDS[objectType];
      const titleProp = TITLE_FIELDS[objectType];
      const rawOnt = (ontologyBundle as { ontology?: { objectTypes?: Record<string, any> } }).ontology;
      const ot = rawOnt?.objectTypes?.[objectType]?.objectType;
      const properties: Record<string, unknown> = {};
      for (const [k, p] of Object.entries<any>(ot?.propertyTypes ?? {})) {
        properties[k] = {
          displayName: p?.displayMetadata?.displayName ?? k,
          dataType: { type: p?.type?.type ?? "string" },
        };
      }
      return {
        status: 200,
        body: {
          objectType: {
            apiName: objectType,
            displayName: ot?.displayMetadata?.displayName ?? objectType,
            pluralDisplayName: ot?.displayMetadata?.pluralDisplayName ?? `${objectType}s`,
            primaryKey: pk,
            titleProperty: titleProp,
            rid: `ri.ontology.yataverse.object-type.itonami-hirameki.${objectType}`,
            status: "ACTIVE",
            visibility: "NORMAL",
            icon: { type: "blueprint", color: "#0f6b4b", name: "book" },
            properties,
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
      };
    }

    if (segments[4] === "objectSets" && segments[5] === "loadObjects") {
      const os = (body?.objectSet ?? {}) as { objectType?: HiramekiObjectTypeName };
      const objectType = os.objectType as HiramekiObjectTypeName;
      const rows = (this.tables[objectType] ?? []).map((r) => this.hydrate(objectType, r));
      return { status: 200, body: { data: rows } };
    }

    if (method === "POST" && segments[4] === "actions" && segments[6] === "apply") {
      const canonical = ACTION_ALIASES[segments[5]] ?? segments[5];
      const targetType = ACTION_TARGET_OBJECT[canonical];
      const mode = String((body?.options as { mode?: string } | undefined)?.mode ?? "VALIDATE_AND_EXECUTE");
      const params = (body?.parameters ?? {}) as Record<string, unknown>;

      const verdict = validateHiramekiRecord(params);
      if (!verdict.valid) {
        return {
          status: 200,
          body: {
            validation: {
              result: "INVALID",
              submissionCriteria: [{ configuredFailureMessage: verdict.reason, result: "INVALID" }],
              parameters: {},
            },
          },
        };
      }

      if (mode === "VALIDATE_ONLY") {
        return {
          status: 200,
          body: { validation: { result: "VALID", submissionCriteria: [], parameters: {} } },
        };
      }

      const pkField = PK_FIELDS[targetType];
      if (MODIFY_ACTIONS.has(canonical)) {
        const ref = String(params.objectToModifyParameter ?? params[pkField] ?? "");
        const existing = this.tables[targetType].find((r) => String(r[pkField]) === ref);
        if (!existing) {
          return {
            status: 200,
            body: {
              validation: {
                result: "INVALID",
                submissionCriteria: [{ configuredFailureMessage: `OBJECT_NOT_FOUND: ${ref}`, result: "INVALID" }],
                parameters: {},
              },
            },
          };
        }
        for (const [k, v] of Object.entries(params)) {
          if (k !== "objectToModifyParameter" && v !== undefined) existing[k] = v;
        }
      } else {
        this.tables[targetType].push({ ...params, updatedAt: new Date().toISOString() });
      }
      return {
        status: 200,
        body: { validation: { result: "VALID", submissionCriteria: [], parameters: {} } },
      };
    }

    return { status: 404, body: { errorCode: "NOT_FOUND", message: pathname } };
  }

  createFetch(): typeof fetch {
    return async (input, init) => {
      const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const url = new URL(urlStr, "http://127.0.0.1:8788");
      const method = (init?.method ?? "GET").toUpperCase();
      const parsedBody =
        typeof init?.body === "string" && init.body.trim().length > 0
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : undefined;
      const res = await this.handleRequest(method, `${url.pathname}${url.search}`, parsedBody);
      return new Response(JSON.stringify(res.body), {
        status: res.status,
        headers: { "Content-Type": "application/json" },
      });
    };
  }
}

export function createHiramekiOsdkClient(
  initial?: Partial<Record<HiramekiObjectTypeName, Array<Record<string, unknown>>>>,
): { client: Client; engine: LocalHiramekiFoundryV2Engine } {
  const engine = new LocalHiramekiFoundryV2Engine(initial);
  const client = createClient(
    "http://127.0.0.1:8788",
    HIRAMEKI_ONTOLOGY_RID,
    async () => "hirameki-local-token",
    undefined,
    engine.createFetch(),
  );
  return { client, engine };
}
