import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { generateClientSdkVersionTwoPointZero } from "@osdk/generator";
import { OntologyIrToFullMetadataConverter } from "@osdk/generator-converters.ontologyir";

export const ONTOLOGY_RID = "ri.ontology.yataverse.ontology.itonami-hirameki";
export const ONTOLOGY_API_NAME = "itonami-hirameki";
export const ONTOLOGY_DISPLAY_NAME = "Hirameki Public Patent Release-Clock Observatory Ontology";

type Json = Record<string, any>;
type OntologyIr = Parameters<typeof OntologyIrToFullMetadataConverter.getFullMetadataFromIr>[0];

function wireType(irType: Json): Json {
  const kind = String(irType?.type ?? "string");
  switch (kind) {
    case "array":
      return {
        type: "array",
        subType: wireType(irType.array?.subtype ?? irType.array?.subType ?? { type: "string" }),
      };
    case "objectReference":
      return {
        type: "object",
        objectApiName: irType.objectReference.objectTypeId,
        objectTypeApiName: irType.objectReference.objectTypeId,
      };
    case "objectReferenceList":
      return {
        type: "array",
        subType: {
          type: "object",
          objectApiName: irType.objectReferenceList.objectTypeId,
          objectTypeApiName: irType.objectReferenceList.objectTypeId,
        },
      };
    case "stringList":
      return { type: "array", subType: { type: "string" } };
    case "integerList":
      return { type: "array", subType: { type: "integer" } };
    case "doubleList":
      return { type: "array", subType: { type: "double" } };
    case "booleanList":
      return { type: "array", subType: { type: "boolean" } };
    case "timestampList":
      return { type: "array", subType: { type: "timestamp" } };
    case "date":
      return { type: "date" };
    default:
      return { type: kind };
  }
}

function staticValue(value: Json): unknown {
  const inner = value?.[value?.type];
  if (inner && typeof inner === "object" && value.type in inner) return inner[value.type];
  return inner;
}

function valueSource(value: Json): Json {
  if (value?.type === "parameterId") {
    return { type: "parameterId", parameterId: value.parameterId };
  }
  if (value?.type === "staticValue") {
    return { type: "staticValue", value: staticValue(value.staticValue) };
  }
  throw new Error(`Unsupported logic rule value: ${JSON.stringify(value)}`);
}

const sortRecord = <T,>(rec: Record<string, T>) =>
  Object.fromEntries(Object.entries(rec).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

const root = fileURLToPath(new URL("..", import.meta.url));
const ontologyJsonPath = join(root, "ontology", "ontology.json");
const ontologyMtsPath = join(root, "ontology", "ontology.mts");
const ontologyRaw = await readFile(ontologyJsonPath, "utf8");
const ontologyMtsRaw = await readFile(ontologyMtsPath, "utf8");
const { ontology } = JSON.parse(ontologyRaw) as { ontology: OntologyIr & Json };

const metadata = OntologyIrToFullMetadataConverter.getFullMetadataFromIr(ontology);
metadata.ontology = {
  ...metadata.ontology,
  rid: ONTOLOGY_RID,
  apiName: ONTOLOGY_API_NAME,
  displayName: ONTOLOGY_DISPLAY_NAME,
  description:
    "Palantir Foundry OSDK ontology for hirameki public patent release-clock & citation-graph observations (G1 non-adjudicating, G6 org-only, fullTextBytesHeld=0).",
};

const yataverseObjectTypes: Record<string, Json> = {};
for (const [apiName, block] of Object.entries<Json>(ontology.objectTypes ?? {})) {
  const type = block.objectType;
  const properties: Record<string, Json> = {};
  for (const [name, prop] of Object.entries<Json>(type.propertyTypes ?? {})) {
    properties[name] = {
      dataType: wireType(prop.type),
      ...(prop.displayMetadata?.displayName ? { displayName: prop.displayMetadata.displayName } : {}),
      ...(prop.displayMetadata?.description ? { description: prop.displayMetadata.description } : {}),
    };
  }
  const primaryKey = type.primaryKeys?.[0];
  yataverseObjectTypes[apiName] = {
    apiName,
    displayName: type.displayMetadata?.displayName ?? apiName,
    pluralDisplayName: type.displayMetadata?.pluralDisplayName ?? apiName,
    ...(type.displayMetadata?.description ? { description: type.displayMetadata.description } : {}),
    primaryKey,
    titleProperty: type.titlePropertyTypeRid ?? primaryKey,
    status: String(type.status?.type ?? "experimental").toUpperCase(),
    visibility: type.displayMetadata?.visibility ?? "NORMAL",
    properties: sortRecord(properties),
  };
}

const yataverseLinks: Json[] = [];
for (const [id, block] of Object.entries<Json>(ontology.linkTypes ?? {})) {
  const def = block.linkType.definition;
  if (def.type !== "oneToMany") continue;
  const o = def.oneToMany;
  const mapping = o.oneSidePrimaryKeyToManySidePropertyMapping?.[0];
  if (!mapping) continue;
  const one = o.objectTypeRidOneSide;
  const many = o.objectTypeRidManySide;
  yataverseLinks.push({
    apiName: o.oneToManyLinkMetadata.apiName,
    displayName: o.oneToManyLinkMetadata.displayMetadata?.displayName ?? o.oneToManyLinkMetadata.apiName,
    linkTypeId: id,
    sourceType: one,
    targetType: many,
    cardinality: "MANY",
    sourceKey: mapping.from.apiName,
    targetKey: mapping.to.apiName,
    foreignKeyProperty: mapping.to.apiName,
  });
  yataverseLinks.push({
    apiName: o.manyToOneLinkMetadata.apiName,
    displayName: o.manyToOneLinkMetadata.displayMetadata?.displayName ?? o.manyToOneLinkMetadata.apiName,
    linkTypeId: id,
    sourceType: many,
    targetType: one,
    cardinality: "ONE",
    sourceKey: mapping.to.apiName,
    targetKey: mapping.from.apiName,
    foreignKeyProperty: mapping.to.apiName,
  });
}
yataverseLinks.sort((a, b) =>
  a.sourceType + "\0" + a.apiName < b.sourceType + "\0" + b.apiName ? -1 : 1,
);

const yataverseActions: Record<string, Json> = {};
for (const [apiName, block] of Object.entries<Json>(ontology.actionTypes ?? {})) {
  const at = block.actionType;
  const validations = at.actionTypeLogic?.validation ?? {};
  const parameters: Record<string, Json> = {};
  for (const [id, param] of Object.entries<Json>(at.metadata.parameters ?? {})) {
    const required =
      validations.parameterValidations?.[id]?.defaultValidation?.validation?.required?.type === "required";
    parameters[id] = {
      dataType: wireType(param.type),
      required,
      ...(param.displayMetadata?.displayName ? { displayName: param.displayMetadata.displayName } : {}),
      ...(param.displayMetadata?.description ? { description: param.displayMetadata.description } : {}),
    };
  }
  const objectTypeOfParameter = (id: string) => {
    const dataType = parameters[id]?.dataType;
    return dataType?.type === "object" ? dataType.objectTypeApiName : undefined;
  };
  const rules: Json[] = (at.actionTypeLogic?.logic?.rules ?? []).map((rule: Json) => {
    const body = rule[rule.type];
    const propertyValues = Object.fromEntries(
      Object.entries<Json>(body.propertyValues ?? {}).map(([prop, val]) => [prop, valueSource(val)]),
    );
    if (rule.type === "addObjectRule") {
      return { type: "addObject", objectType: body.objectTypeId, propertyValues };
    }
    if (rule.type === "modifyObjectRule") {
      return {
        type: "modifyObject",
        objectType: objectTypeOfParameter(body.objectToModify),
        objectParameter: body.objectToModify,
        propertyValues,
      };
    }
    return {
      type: "deleteObject",
      objectType: objectTypeOfParameter(body.objectToDelete),
      objectParameter: body.objectToDelete,
      propertyValues: {},
    };
  });
  const criteria = Object.keys(validations.actionTypeLevelValidation?.rules ?? {})
    .sort((a, b) => Number(a) - Number(b))
    .map((key) => validations.actionTypeLevelValidation.rules[key])
    .filter((rule: Json) => rule.condition?.type !== "true")
    .map((rule: Json) => ({
      condition: rule.condition,
      failureMessage: rule.displayMetadata?.failureMessage ?? "",
      origin: "ontology",
    }));

  yataverseActions[apiName] = {
    apiName,
    displayName: at.metadata.displayMetadata?.displayName ?? apiName,
    ...(at.metadata.displayMetadata?.description
      ? { description: at.metadata.displayMetadata.description }
      : {}),
    parameterOrdering: at.metadata.parameterOrdering ?? Object.keys(parameters),
    parameters: sortRecord(parameters),
    rules,
    criteria,
  };
}

const yataverseModel = {
  id: ONTOLOGY_API_NAME,
  apiName: ONTOLOGY_API_NAME,
  rid: ONTOLOGY_RID,
  displayName: ONTOLOGY_DISPLAY_NAME,
  description: metadata.ontology.description,
  source: {
    label: "app-itonami-hirameki",
    path: "ontology/ontology.mts",
    sha256: createHash("sha256").update(ontologyMtsRaw).digest("hex"),
    makerVersion: "0.95.0",
    irSha256: createHash("sha256").update(ontologyRaw).digest("hex"),
    matchesFolderIr: true,
  },
  objectTypes: sortRecord(yataverseObjectTypes),
  links: yataverseLinks,
  actionTypes: sortRecord(yataverseActions),
};

await writeFile(
  join(root, "ontology", "yataverse-model.json"),
  JSON.stringify(yataverseModel, null, 2) + "\n",
  "utf8",
);

const sdkDir = join(root, "ontology", "sdk");
const staged = await mkdtemp(join(root, ".sdk-new-"));
try {
  await generateClientSdkVersionTwoPointZero(
    metadata,
    "@itonami/hirameki-sdk/1",
    {
      async mkdir(path, options) {
        await mkdir(path, options);
      },
      writeFile: async (path, data) => {
        await writeFile(path, data);
      },
      readdir,
    },
    staged,
    "module",
  );
  await promisify(execFile)(process.execPath, [
    join(root, "node_modules/typescript/bin/tsc"),
    "--module",
    "NodeNext",
    "--target",
    "ES2022",
    "--strict",
    "--skipLibCheck",
    "--declaration",
    "--outDir",
    join(staged, "dist"),
    join(staged, "index.ts"),
  ]);

  let previous: string | undefined;
  const current = await lstat(sdkDir).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (current) {
    previous = join(await mkdtemp(join(root, ".sdk-previous-")), "sdk");
    await rename(sdkDir, previous);
  }
  try {
    await rename(staged, sdkDir);
    if (previous) {
      await rm(dirname(previous), { recursive: true, force: true });
    }
  } catch (error) {
    if (previous) await rename(previous, sdkDir);
    throw error;
  }
  console.log(
    `[generate-sdk] ok rid=${ONTOLOGY_RID} objects=${Object.keys(metadata.objectTypes).length} links=${Object.keys(ontology.linkTypes ?? {}).length} actions=${Object.keys(metadata.actionTypes).length}`,
  );
} finally {
  await rm(staged, { recursive: true, force: true });
}
