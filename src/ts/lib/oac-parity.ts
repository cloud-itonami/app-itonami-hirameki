/**
 * Pure L0/L1 `kotoba/oac/v1` S-form parser and Palantir OSDK acceptance + 1:1 parity verifier
 * for `cloud-itonami/app-itonami-hirameki` (`itonami-hirameki`).
 */

export type OacNode =
  | null
  | boolean
  | bigint
  | string
  | { readonly tag: "call"; readonly items: OacNode[] }
  | { readonly tag: "sym"; readonly name: string }
  | { readonly tag: "kw"; readonly name: string }
  | { readonly tag: "vec"; readonly items: OacNode[] }
  | { readonly tag: "set"; readonly items: OacNode[] }
  | { readonly tag: "map"; readonly entries: Array<[OacNode, OacNode]> };

const CLOSED_OAC_DECL_HEADS = new Set([
  "datatype",
  "interface",
  "class",
  "property",
  "relation",
  "qualification-state",
  "forbidden-claim",
  "claim",
  "evidence-locator",
  "instance",
  "invariant",
  "action",
  "ruleset",
  "projection",
]);

const FORBIDDEN_AUTHORITY_SOURCES = new Set([
  ":cid-possession",
  ":ontology-membership",
  ":iri-naming",
  ":ambient",
]);

interface Token {
  kind: "lparen" | "rparen" | "lbrack" | "rbrack" | "lbrace" | "rbrace" | "hash_lbrace" | "string" | "atom";
  value: string;
  pos: number;
}

function tokenizePureSForm(source: string): Token[] {
  const tokens: Token[] = [];
  const n = source.length;
  let i = 0;

  while (i < n) {
    const ch = source[i];
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === ",") {
      i++;
      continue;
    }
    if (ch === ";") {
      while (i < n && source[i] !== "\n") i++;
      continue;
    }
    if (ch === "'" || ch === "`" || ch === "~" || ch === "@" || ch === "^" || ch === "\\") {
      throw new Error(`:oac/non-pure-form-syntax forbidden reader macro "${ch}" at offset ${i}`);
    }
    if (ch === "#") {
      if (i + 1 < n && source[i + 1] === "{") {
        tokens.push({ kind: "hash_lbrace", value: "#{", pos: i });
        i += 2;
        continue;
      }
      throw new Error(`:oac/non-pure-form-syntax forbidden dispatch syntax at offset ${i}`);
    }
    if (ch === "(") { tokens.push({ kind: "lparen", value: "(", pos: i++ }); continue; }
    if (ch === ")") { tokens.push({ kind: "rparen", value: ")", pos: i++ }); continue; }
    if (ch === "[") { tokens.push({ kind: "lbrack", value: "[", pos: i++ }); continue; }
    if (ch === "]") { tokens.push({ kind: "rbrack", value: "]", pos: i++ }); continue; }
    if (ch === "{") { tokens.push({ kind: "lbrace", value: "{", pos: i++ }); continue; }
    if (ch === "}") { tokens.push({ kind: "rbrace", value: "}", pos: i++ }); continue; }
    if (ch === '"') {
      const start = i++;
      let out = "";
      let closed = false;
      while (i < n) {
        const c = source[i++];
        if (c === '"') {
          closed = true;
          break;
        }
        if (c === "\\") {
          if (i >= n) throw new Error(`:oac/non-pure-form-syntax unterminated escape at ${start}`);
          const esc = source[i++];
          if (esc === '"') out += '"';
          else if (esc === "\\") out += "\\";
          else if (esc === "n") out += "\n";
          else if (esc === "r") out += "\r";
          else if (esc === "t") out += "\t";
          else throw new Error(`:oac/non-pure-form-syntax unsupported escape \\${esc}`);
        } else {
          out += c;
        }
      }
      if (!closed) throw new Error(`:oac/non-pure-form-syntax unterminated string at ${start}`);
      tokens.push({ kind: "string", value: out, pos: start });
      continue;
    }

    const start = i;
    while (i < n && !/[\s,()[\]{}";'`~@^\\#]/.test(source[i])) i++;
    const atom = source.slice(start, i);
    if (!atom) throw new Error(`:oac/non-pure-form-syntax unexpected char "${ch}" at ${i}`);
    if (
      atom === ".." ||
      (atom.startsWith(".") && !/^\.\d/.test(atom)) ||
      (atom.endsWith(".") && atom.length > 1 && !/^\d+\.$/.test(atom))
    ) {
      throw new Error(`:oac/non-pure-form-syntax forbidden host interop token "${atom}" at ${start}`);
    }
    tokens.push({ kind: "atom", value: atom, pos: start });
  }
  return tokens;
}

export function parsePureSForm(source: string): OacNode[] {
  const tokens = tokenizePureSForm(source);
  let pos = 0;

  const parseOne = (): OacNode => {
    if (pos >= tokens.length) throw new Error(":oac/non-pure-form-syntax unexpected EOF");
    const tok = tokens[pos++];
    if (tok.kind === "string") return tok.value;
    if (tok.kind === "atom") {
      if (tok.value === "nil") return null;
      if (tok.value === "true") return true;
      if (tok.value === "false") return false;
      if (/^-?\d+$/.test(tok.value)) return BigInt(tok.value);
      if (tok.value.startsWith(":")) return { tag: "kw", name: tok.value.slice(1) };
      return { tag: "sym", name: tok.value };
    }
    if (tok.kind === "lparen") {
      const items: OacNode[] = [];
      while (pos < tokens.length && tokens[pos].kind !== "rparen") items.push(parseOne());
      if (pos >= tokens.length) throw new Error(`:oac/non-pure-form-syntax unclosed "(" at ${tok.pos}`);
      pos++;
      return { tag: "call", items };
    }
    if (tok.kind === "lbrack") {
      const items: OacNode[] = [];
      while (pos < tokens.length && tokens[pos].kind !== "rbrack") items.push(parseOne());
      if (pos >= tokens.length) throw new Error(`:oac/non-pure-form-syntax unclosed "[" at ${tok.pos}`);
      pos++;
      return { tag: "vec", items };
    }
    if (tok.kind === "hash_lbrace") {
      const items: OacNode[] = [];
      while (pos < tokens.length && tokens[pos].kind !== "rbrace") items.push(parseOne());
      if (pos >= tokens.length) throw new Error(`:oac/non-pure-form-syntax unclosed "#{" at ${tok.pos}`);
      pos++;
      return { tag: "set", items };
    }
    if (tok.kind === "lbrace") {
      const entries: Array<[OacNode, OacNode]> = [];
      while (pos < tokens.length && tokens[pos].kind !== "rbrace") {
        const k = parseOne();
        if (pos >= tokens.length || tokens[pos].kind === "rbrace") {
          throw new Error(`:oac/non-pure-form-syntax odd map entries at ${tok.pos}`);
        }
        entries.push([k, parseOne()]);
      }
      if (pos >= tokens.length) throw new Error(`:oac/non-pure-form-syntax unclosed "{" at ${tok.pos}`);
      pos++;
      return { tag: "map", entries };
    }
    throw new Error(`:oac/non-pure-form-syntax unexpected token "${tok.value}" at ${tok.pos}`);
  };

  const forms: OacNode[] = [];
  while (pos < tokens.length) forms.push(parseOne());
  return forms;
}

const isCall = (n: OacNode): n is { readonly tag: "call"; readonly items: OacNode[] } =>
  typeof n === "object" && n !== null && "tag" in n && n.tag === "call";
const isSym = (n: OacNode): n is { readonly tag: "sym"; readonly name: string } =>
  typeof n === "object" && n !== null && "tag" in n && n.tag === "sym";
const isKw = (n: OacNode): n is { readonly tag: "kw"; readonly name: string } =>
  typeof n === "object" && n !== null && "tag" in n && n.tag === "kw";
const kwText = (n: OacNode | undefined): string | null => (n && isKw(n) ? `:${n.name}` : null);
const asVecOrSet = (n: OacNode | undefined): OacNode[] =>
  n && typeof n === "object" && "tag" in n && (n.tag === "vec" || n.tag === "set") ? n.items : [];

function extractClauses(items: OacNode[], start: number): Map<string, OacNode[]> {
  const map = new Map<string, OacNode[]>();
  for (let i = start; i < items.length; i++) {
    const c = items[i];
    if (isCall(c) && c.items.length > 0 && isKw(c.items[0])) {
      map.set(`:${c.items[0].name}`, c.items.slice(1));
    }
  }
  return map;
}

function toCamelApiName(kw: string): string {
  const raw = kw.startsWith(":") ? kw.slice(1) : kw;
  const local = raw.includes("/") ? raw.slice(raw.indexOf("/") + 1) : raw;
  return local.replace(/-([a-zA-Z0-9])/g, (_m, c: string) => c.toUpperCase());
}

export interface ParsedOacOntology {
  moduleName: string;
  version: bigint;
  schemaVersion: string;
  iriBase: string;
  classes: Array<{
    keyword: string;
    apiName: string;
    displayName: string;
    pluralDisplayName: string;
    primaryKey: string;
    titleProperty: string;
    required: string[];
    optional: string[];
  }>;
  properties: Array<{
    keyword: string;
    apiName: string;
    domains: string[];
    range: string;
  }>;
  relations: Array<{
    keyword: string;
    apiName: string;
    linkTypeId: string;
    domain: string;
    range: string;
    foreignKey: string;
    sourceKey: string;
    targetKey: string;
    inverseApiName: string;
  }>;
  actions: Array<{
    keyword: string;
    apiName: string;
    displayName: string;
    params: Array<{ name: string; camelName: string; range: string }>;
    effectRow: string[];
    capabilities: string[];
    modes: string[];
    receiptRequired: boolean;
    authoritySource: string;
  }>;
  invariants: Array<{ keyword: string; severity: string; rule: string }>;
}

export function parseHiramekiOacModule(source: string): ParsedOacOntology {
  const forms = parsePureSForm(source);
  if (forms.length !== 1 || !isCall(forms[0]) || forms[0].items.length < 2) {
    throw new Error(":oac/invalid-module-header expected single top-level (ontology ...) form");
  }
  const root = forms[0].items;
  if (!isSym(root[0]) || root[0].name !== "ontology" || !isSym(root[1])) {
    throw new Error(":oac/invalid-module-header root must be (ontology <module-name> ...)");
  }
  const moduleName = root[1].name;
  const headerClauses = extractClauses(root, 2);
  const version = headerClauses.get(":version")?.[0];
  const schemaVersion = headerClauses.get(":schema-version")?.[0];
  const iriBase = headerClauses.get(":iri-base")?.[0];
  if (typeof version !== "bigint" || typeof schemaVersion !== "string" || typeof iriBase !== "string") {
    throw new Error(":oac/invalid-module-header missing :version, :schema-version, or :iri-base");
  }

  const classes: ParsedOacOntology["classes"] = [];
  const properties: ParsedOacOntology["properties"] = [];
  const relations: ParsedOacOntology["relations"] = [];
  const actions: ParsedOacOntology["actions"] = [];
  const invariants: ParsedOacOntology["invariants"] = [];

  for (let i = 2; i < root.length; i++) {
    const form = root[i];
    if (!isCall(form) || form.items.length === 0) continue;
    if (isKw(form.items[0])) continue;
    if (!isSym(form.items[0])) throw new Error(":oac/unknown-declaration-head non-symbol head");
    const head = form.items[0].name;
    if (!CLOSED_OAC_DECL_HEADS.has(head)) {
      throw new Error(`:oac/unknown-declaration-head "${head}" outside closed kotoba/oac/v1 heads`);
    }
    const kw = kwText(form.items[1]);
    if (!kw) throw new Error(`:oac/invalid-decl ${head} requires keyword name`);
    const clauses = extractClauses(form.items, 2);

    if (head === "class") {
      classes.push({
        keyword: kw,
        apiName: String(clauses.get(":api-name")?.[0] ?? ""),
        displayName: String(clauses.get(":display-name")?.[0] ?? ""),
        pluralDisplayName: String(clauses.get(":plural-display-name")?.[0] ?? ""),
        primaryKey: kwText(clauses.get(":primary-key")?.[0]) ?? "",
        titleProperty: kwText(clauses.get(":title-property")?.[0]) ?? "",
        required: asVecOrSet(clauses.get(":required")?.[0]).map(kwText).filter((x): x is string => x !== null),
        optional: asVecOrSet(clauses.get(":optional")?.[0]).map(kwText).filter((x): x is string => x !== null),
      });
    } else if (head === "property") {
      const singleDomain = kwText(clauses.get(":domain")?.[0]);
      const multiDomains = asVecOrSet(clauses.get(":domains")?.[0])
        .map(kwText)
        .filter((x): x is string => x !== null);
      properties.push({
        keyword: kw,
        apiName: String(clauses.get(":api-name")?.[0] ?? toCamelApiName(kw)),
        domains: multiDomains.length > 0 ? multiDomains : singleDomain ? [singleDomain] : [],
        range: kwText(clauses.get(":range")?.[0]) ?? ":kotoba/String",
      });
    } else if (head === "relation") {
      relations.push({
        keyword: kw,
        apiName: String(clauses.get(":api-name")?.[0] ?? ""),
        linkTypeId: String(clauses.get(":link-type-id")?.[0] ?? ""),
        domain: kwText(clauses.get(":domain")?.[0]) ?? "",
        range: kwText(clauses.get(":range")?.[0]) ?? "",
        foreignKey: kwText(clauses.get(":foreign-key")?.[0]) ?? "",
        sourceKey: kwText(clauses.get(":source-key")?.[0]) ?? "",
        targetKey: kwText(clauses.get(":target-key")?.[0]) ?? "",
        inverseApiName: String(clauses.get(":inverse-api-name")?.[0] ?? ""),
      });
    } else if (head === "action") {
      const effectRow = asVecOrSet(clauses.get(":effect-row")?.[0]).map(kwText).filter((x): x is string => x !== null);
      const capabilities = asVecOrSet(clauses.get(":capabilities")?.[0]).map(kwText).filter((x): x is string => x !== null);
      const modes = asVecOrSet(clauses.get(":modes")?.[0]).map(kwText).filter((x): x is string => x !== null);
      const authoritySource = kwText(clauses.get(":authority-source")?.[0]) ?? "";
      const receiptRequired = clauses.get(":receipt-required")?.[0] === true;
      if (FORBIDDEN_AUTHORITY_SOURCES.has(authoritySource)) {
        throw new Error(`:oac/authority-mint-from-cid forbidden authority source ${authoritySource} on ${kw}`);
      }
      if (effectRow.length > 0 && capabilities.length === 0) {
        throw new Error(`:oac/action-missing-capability effectful action ${kw} lacks capabilities`);
      }
      if (modes.includes(":validate-and-execute") && !modes.includes(":validate-only")) {
        throw new Error(`:oac/action-missing-validate-only action ${kw} lacks :validate-only`);
      }
      const params: Array<{ name: string; camelName: string; range: string }> = [];
      for (const pNode of asVecOrSet(clauses.get(":params")?.[0])) {
        const pair = asVecOrSet(pNode);
        const pName = kwText(pair[0]);
        const pRange = kwText(pair[1]);
        if (pName && pRange) {
          params.push({ name: pName, camelName: toCamelApiName(pName), range: pRange });
        }
      }
      actions.push({
        keyword: kw,
        apiName: String(clauses.get(":api-name")?.[0] ?? ""),
        displayName: String(clauses.get(":display-name")?.[0] ?? ""),
        params,
        effectRow,
        capabilities,
        modes,
        receiptRequired,
        authoritySource,
      });
    } else if (head === "invariant") {
      invariants.push({
        keyword: kw,
        severity: kwText(clauses.get(":severity")?.[0]) ?? ":fail-closed",
        rule: String(clauses.get(":rule")?.[0] ?? ""),
      });
    }
  }

  return { moduleName, version, schemaVersion, iriBase, classes, properties, relations, actions, invariants };
}

function oacRangeToOsdkWireType(range: string): { type: string; objectTypeApiName?: string } {
  if (range === ":kotoba/I32") return { type: "integer" };
  if (range === ":kotoba/I64") return { type: "long" };
  if (range === ":kotoba/F64") return { type: "double" };
  if (range === ":kotoba/Bool") return { type: "boolean" };
  if (range === ":kotoba/Iso8601Timestamp") return { type: "timestamp" };
  if (range === ":kotoba/Iso8601Date") return { type: "date" };
  if (range.startsWith(":hirameki/")) {
    return { type: "object", objectTypeApiName: range.slice(":hirameki/".length) };
  }
  return { type: "string" };
}

export interface YataverseModelLike {
  apiName: string;
  rid: string;
  objectTypes: Record<
    string,
    {
      apiName: string;
      displayName: string;
      pluralDisplayName: string;
      primaryKey: string;
      titleProperty: string;
      properties: Record<string, { dataType: { type: string; objectTypeApiName?: string } }>;
    }
  >;
  links: Array<{
    apiName: string;
    linkTypeId: string;
    sourceType: string;
    targetType: string;
    cardinality: "ONE" | "MANY";
    sourceKey: string;
    targetKey: string;
    foreignKeyProperty: string;
  }>;
  actionTypes: Record<
    string,
    {
      apiName: string;
      displayName: string;
      parameterOrdering: string[];
      parameters: Record<string, { dataType: { type: string; objectTypeApiName?: string } }>;
    }
  >;
}

export function verifyOacOsdkParity(oacSource: string, model: YataverseModelLike): string[] {
  const diffs: string[] = [];
  const oac = parseHiramekiOacModule(oacSource);
  if (oac.schemaVersion !== "kotoba/oac/v1") {
    diffs.push(`schemaVersion expected kotoba/oac/v1, got ${oac.schemaVersion}`);
  }
  const propByKw = new Map(oac.properties.map((p) => [p.keyword, p]));
  const classByKw = new Map(oac.classes.map((c) => [c.keyword, c]));

  const oacClassNames = oac.classes.map((c) => c.apiName).sort();
  const osdkClassNames = Object.keys(model.objectTypes).sort();
  if (JSON.stringify(oacClassNames) !== JSON.stringify(osdkClassNames)) {
    diffs.push(`class set mismatch: oac=${oacClassNames.join(",")} vs osdk=${osdkClassNames.join(",")}`);
  }

  for (const cls of oac.classes) {
    const osdkOt = model.objectTypes[cls.apiName];
    if (!osdkOt) {
      diffs.push(`missing OSDK objectType ${cls.apiName}`);
      continue;
    }
    if (cls.displayName !== osdkOt.displayName) diffs.push(`${cls.apiName}.displayName mismatch`);
    if (cls.pluralDisplayName !== osdkOt.pluralDisplayName) diffs.push(`${cls.apiName}.pluralDisplayName mismatch`);
    const pkName = propByKw.get(cls.primaryKey)?.apiName ?? toCamelApiName(cls.primaryKey);
    if (pkName !== osdkOt.primaryKey) diffs.push(`${cls.apiName}.primaryKey mismatch: ${pkName} vs ${osdkOt.primaryKey}`);
    const titleName = propByKw.get(cls.titleProperty)?.apiName ?? toCamelApiName(cls.titleProperty);
    if (titleName !== osdkOt.titleProperty) diffs.push(`${cls.apiName}.titleProperty mismatch`);

    const memberKws = new Set([...cls.required, ...cls.optional, cls.primaryKey, cls.titleProperty]);
    for (const p of oac.properties) {
      if (p.domains.includes(cls.keyword)) memberKws.add(p.keyword);
    }
    const oacPropNames = [...memberKws]
      .map((kw) => propByKw.get(kw)?.apiName ?? toCamelApiName(kw))
      .sort();
    const osdkPropNames = Object.keys(osdkOt.properties).sort();
    if (JSON.stringify(oacPropNames) !== JSON.stringify(osdkPropNames)) {
      diffs.push(`${cls.apiName} properties mismatch: oac=${oacPropNames.join(",")} vs osdk=${osdkPropNames.join(",")}`);
    }
    for (const kw of memberKws) {
      const p = propByKw.get(kw);
      if (!p) {
        diffs.push(`${cls.apiName} references undeclared property ${kw}`);
        continue;
      }
      const osdkProp = osdkOt.properties[p.apiName];
      if (!osdkProp) continue;
      const expected = oacRangeToOsdkWireType(p.range);
      if (expected.type !== osdkProp.dataType.type) {
        diffs.push(`${cls.apiName}.${p.apiName} type mismatch: ${expected.type} vs ${osdkProp.dataType.type}`);
      }
    }
  }

  const oacDirected: string[] = [];
  for (const rel of oac.relations) {
    const src = classByKw.get(rel.domain)?.apiName ?? "";
    const dst = classByKw.get(rel.range)?.apiName ?? "";
    const fk = propByKw.get(rel.foreignKey)?.apiName ?? toCamelApiName(rel.foreignKey);
    const srcKey = propByKw.get(rel.sourceKey)?.apiName ?? fk;
    const dstKey = propByKw.get(rel.targetKey)?.apiName ?? "";
    oacDirected.push(`${rel.linkTypeId}|${rel.apiName}|${src}->${dst}|ONE|${srcKey}->${dstKey}|${fk}`);
    oacDirected.push(`${rel.linkTypeId}|${rel.inverseApiName}|${dst}->${src}|MANY|${dstKey}->${srcKey}|${fk}`);
  }
  const osdkDirected = model.links.map(
    (l) => `${l.linkTypeId}|${l.apiName}|${l.sourceType}->${l.targetType}|${l.cardinality}|${l.sourceKey}->${l.targetKey}|${l.foreignKeyProperty}`,
  );
  oacDirected.sort();
  osdkDirected.sort();
  if (JSON.stringify(oacDirected) !== JSON.stringify(osdkDirected)) {
    diffs.push(`directed links mismatch: oac=${oacDirected.length} vs osdk=${osdkDirected.length}`);
  }

  const oacActionNames = oac.actions.map((a) => a.apiName).sort();
  const osdkActionNames = Object.keys(model.actionTypes).sort();
  if (JSON.stringify(oacActionNames) !== JSON.stringify(osdkActionNames)) {
    diffs.push(`action set mismatch: oac=${oacActionNames.length} vs osdk=${osdkActionNames.length}`);
  }
  for (const act of oac.actions) {
    const osdkAct = model.actionTypes[act.apiName];
    if (!osdkAct) continue;
    if (act.displayName !== osdkAct.displayName) diffs.push(`action ${act.apiName}.displayName mismatch`);
    const oacParamNames = act.params.map((p) => p.camelName);
    if (JSON.stringify(oacParamNames) !== JSON.stringify(osdkAct.parameterOrdering)) {
      diffs.push(`action ${act.apiName} parameterOrdering mismatch`);
    }
    for (const p of act.params) {
      const osdkParam = osdkAct.parameters[p.camelName];
      if (!osdkParam) {
        diffs.push(`action ${act.apiName} missing param ${p.camelName}`);
        continue;
      }
      const expected = oacRangeToOsdkWireType(p.range);
      if (expected.type !== osdkParam.dataType.type) {
        diffs.push(`action ${act.apiName}.${p.camelName} type mismatch`);
      }
      if (expected.type === "object" && expected.objectTypeApiName !== osdkParam.dataType.objectTypeApiName) {
        diffs.push(`action ${act.apiName}.${p.camelName} objectType mismatch`);
      }
    }
  }

  return diffs;
}

const ONTOLOGY_ID_RE = /^[a-z][a-z0-9-]{0,62}$/;
const OBJECT_API_NAME_RE = /^[A-Z][A-Za-z0-9]{0,99}$/;
const ACTION_API_NAME_RE = /^[a-z][a-z0-9-]{0,99}$/;
const PROPERTY_API_NAME_RE = /^[a-z][A-Za-z0-9]{0,99}$/;
const SUPPORTED_SCALARS = new Set(["string", "integer", "long", "double", "boolean", "timestamp", "date"]);

export function verifyOsdkAcceptance(
  ontologyMtsSource: string,
  ontologyIr: { ontology?: Record<string, any> },
  expectedApiName = "itonami-hirameki",
): string[] {
  const errors: string[] = [];

  if (!ONTOLOGY_ID_RE.test(expectedApiName) || !expectedApiName.startsWith("itonami-")) {
    errors.push(`invalid namespace apiName: ${expectedApiName}`);
  }

  const stripped = ontologyMtsSource
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, "$1");
  const literals: string[] = [];
  const masked = stripped.replace(/(['"`])((?:\\[\s\S]|(?!\1)[^\\])*)\1/g, (_, q: string, body: string) => {
    literals.push(body);
    return `${q}\u0000${literals.length - 1}${q}`;
  });
  for (const match of masked.matchAll(/(?<![.\w$])(?:import|export)\s+(?:type\s+)?[^'";]*?\bfrom\s*(['"])\u0000(\d+)\1/g)) {
    const spec = literals[Number(match[2])];
    if (spec !== "@osdk/maker") {
      errors.push(`disallowed import specifier in ontology.mts: ${spec}`);
    }
  }
  if (/(?<![.\w$])(?:import|require)\s*\(/.test(masked)) {
    errors.push("dynamic import() or require() is forbidden in ontology.mts");
  }

  const ont = ontologyIr?.ontology;
  if (!ont || typeof ont !== "object") {
    errors.push("IR missing top-level ontology object");
    return errors;
  }

  const objectTypes = ont.objectTypes ?? {};
  const actionTypes = ont.actionTypes ?? {};
  if (Object.keys(objectTypes).length === 0) errors.push("ontology defines no objectTypes");

  for (const [apiName, block] of Object.entries<any>(objectTypes)) {
    const ot = block?.objectType;
    if (!ot) {
      errors.push(`objectType ${apiName} missing objectType block`);
      continue;
    }
    if (ot.apiName !== apiName) errors.push(`objectType key ${apiName} != ot.apiName ${ot.apiName}`);
    if (!OBJECT_API_NAME_RE.test(apiName)) errors.push(`objectType ${apiName} must be UpperCamelCase`);
    const props: Record<string, any> = ot.propertyTypes ?? {};
    if (!Array.isArray(ot.primaryKeys) || ot.primaryKeys.length !== 1 || !props[ot.primaryKeys[0]]) {
      errors.push(`objectType ${apiName} must have exactly one primary key present in propertyTypes`);
    }
    if (!ot.titlePropertyTypeRid || !props[ot.titlePropertyTypeRid]) {
      errors.push(`objectType ${apiName} titlePropertyTypeRid missing in propertyTypes`);
    }
    const seenDisplayNames = new Set<string>();
    for (const [prop, def] of Object.entries<any>(props)) {
      if (!PROPERTY_API_NAME_RE.test(prop)) errors.push(`${apiName}.${prop} must be lowerCamelCase`);
      const t = String(def?.type?.type ?? "");
      if (!SUPPORTED_SCALARS.has(t)) errors.push(`${apiName}.${prop} unsupported scalar type ${t}`);
      const dn = String(def?.displayMetadata?.displayName ?? "");
      if (dn && seenDisplayNames.has(dn)) {
        errors.push(`${apiName}.${prop} collided displayName "${dn}"`);
      }
      if (dn) seenDisplayNames.add(dn);
    }
  }

  for (const [apiName, block] of Object.entries<any>(actionTypes)) {
    const at = block?.actionType;
    if (!at?.metadata) {
      errors.push(`action ${apiName} missing metadata`);
      continue;
    }
    if (!ACTION_API_NAME_RE.test(apiName)) errors.push(`action ${apiName} must be kebab-case`);
    for (const [param, def] of Object.entries<any>(at.metadata.parameters ?? {})) {
      const t = String(def?.type?.type ?? "");
      if (t !== "objectReference" && t !== "object" && !SUPPORTED_SCALARS.has(t)) {
        errors.push(`action ${apiName}.${param} unsupported parameter type ${t}`);
      }
    }
  }

  return errors;
}
