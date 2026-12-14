import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  parseHiramekiOacModule,
  verifyOacOsdkParity,
  verifyOsdkAcceptance,
  type YataverseModelLike,
} from "../lib/oac-parity";
import { HIRAMEKI_ONTOLOGY_API_NAME, HIRAMEKI_ONTOLOGY_RID } from "../lib/hirameki-guardrails";

const ROOT = resolve(process.cwd());

describe("Palantir OSDK Acceptance (itonami-hirameki) & kotoba/oac/v1 1:1 companion parity", () => {
  it("satisfies Yataverse OSDK acceptance rules for apiName itonami-hirameki with zero displayName collisions", () => {
    const ontologyMts = readFileSync(resolve(ROOT, "ontology/ontology.mts"), "utf8");
    const ontologyJson = JSON.parse(readFileSync(resolve(ROOT, "ontology/ontology.json"), "utf8"));
    const yataverseModel = JSON.parse(
      readFileSync(resolve(ROOT, "ontology/yataverse-model.json"), "utf8"),
    ) as YataverseModelLike;

    expect(HIRAMEKI_ONTOLOGY_API_NAME).toBe("itonami-hirameki");
    expect(HIRAMEKI_ONTOLOGY_RID).toBe("ri.ontology.yataverse.ontology.itonami-hirameki");
    expect(yataverseModel.apiName).toBe("itonami-hirameki");
    expect(yataverseModel.rid).toBe("ri.ontology.yataverse.ontology.itonami-hirameki");

    expect(Object.keys(yataverseModel.objectTypes).sort()).toEqual([
      "TokkyoGensen",
      "TokkyoInyoHen",
      "TokkyoKaihoTokei",
      "TokkyoKankatsu",
      "TokkyoKenshoReceipt",
      "TokkyoShushuJob",
      "TokkyoShutsugan",
    ]);

    const errors = verifyOsdkAcceptance(ontologyMts, ontologyJson, "itonami-hirameki");
    expect(errors).toEqual([]);
  });

  it("maintains exact 1:1 parity between ontology/hirameki-chishiki.oac.kotoba and ontology/ontology.mts IR", () => {
    const oacSource = readFileSync(resolve(ROOT, "ontology/hirameki-chishiki.oac.kotoba"), "utf8");
    const yataverseModel = JSON.parse(
      readFileSync(resolve(ROOT, "ontology/yataverse-model.json"), "utf8"),
    ) as YataverseModelLike;

    const parsed = parseHiramekiOacModule(oacSource);
    expect(parsed.schemaVersion).toBe("kotoba/oac/v1");
    expect(parsed.moduleName).toBe("itonami.hirameki");
    expect(parsed.classes.length).toBe(7);
    expect(parsed.relations.length).toBe(7);
    expect(parsed.actions.length).toBe(9);
    expect(parsed.invariants.length).toBe(5);

    const diffs = verifyOacOsdkParity(oacSource, yataverseModel);
    expect(diffs).toEqual([]);
  });

  it("fails closed on OaC drift, reader macros, or forbidden authority sources", () => {
    const oacSource = readFileSync(resolve(ROOT, "ontology/hirameki-chishiki.oac.kotoba"), "utf8");
    const yataverseModel = JSON.parse(
      readFileSync(resolve(ROOT, "ontology/yataverse-model.json"), "utf8"),
    ) as YataverseModelLike;

    const driftedModel: YataverseModelLike = {
      ...yataverseModel,
      objectTypes: Object.fromEntries(
        Object.entries(yataverseModel.objectTypes).filter(([k]) => k !== "TokkyoShutsugan"),
      ),
    };
    expect(verifyOacOsdkParity(oacSource, driftedModel).length).toBeGreaterThan(0);

    expect(() => parseHiramekiOacModule("(ontology bad (:version 1) 'quoted)")).toThrow(
      /:oac\/non-pure-form-syntax/,
    );
  });
});
