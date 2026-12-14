/**
 * Bounded, strictly read-only Ontology SQL evaluator over a verified `HiramekiSnapshotV2Reader`
 * CARv2 (`0x0401`) pack.
 *
 * Refuses fail-closed (`SQL_READ_ONLY_VIOLATION`):
 *   INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, TRUNCATE, REPLACE, MERGE,
 *   GRANT, REVOKE, PRAGMA, ATTACH, DETACH, EXEC, EXECUTE, SET, CALL, VACUUM, COPY,
 *   multi-statement batches, and any non-SELECT query.
 */
import type { HiramekiSnapshotV2Reader } from "./snapshot-v2-carv2.ts";

export const MAX_SQL_RESULT_ROWS = 10_000;

const FORBIDDEN_WRITE_KEYWORDS = new Set([
  "INSERT",
  "UPDATE",
  "DELETE",
  "DROP",
  "ALTER",
  "CREATE",
  "TRUNCATE",
  "REPLACE",
  "MERGE",
  "GRANT",
  "REVOKE",
  "PRAGMA",
  "ATTACH",
  "DETACH",
  "EXEC",
  "EXECUTE",
  "SET",
  "CALL",
  "VACUUM",
  "COPY",
]);

export interface SqlQueryResult {
  readonly readOnly: true;
  readonly basisCid: string;
  readonly fullTextBytesHeld: 0;
  readonly columns: string[];
  readonly rows: Array<Record<string, unknown>>;
  readonly rowCount: number;
}

interface SqlToken {
  kind: "ident" | "string" | "number" | "op" | "punct";
  value: string;
  upper: string;
}

function tokenizeSql(rawSql: string): SqlToken[] {
  const tokens: SqlToken[] = [];
  const n = rawSql.length;
  let i = 0;

  while (i < n) {
    const ch = rawSql[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "-" && rawSql[i + 1] === "-") {
      while (i < n && rawSql[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && rawSql[i + 1] === "*") {
      const end = rawSql.indexOf("*/", i + 2);
      if (end === -1) throw new Error("SQL_PARSE_ERROR: unterminated block comment");
      i = end + 2;
      continue;
    }
    if (ch === "'") {
      i++;
      let s = "";
      let closed = false;
      while (i < n) {
        if (rawSql[i] === "'" && rawSql[i + 1] === "'") {
          s += "'";
          i += 2;
        } else if (rawSql[i] === "'") {
          i++;
          closed = true;
          break;
        } else {
          s += rawSql[i++];
        }
      }
      if (!closed) throw new Error("SQL_PARSE_ERROR: unterminated string literal");
      tokens.push({ kind: "string", value: s, upper: s });
      continue;
    }
    if (ch === "`" || ch === '"') {
      const quote = ch;
      i++;
      let ident = "";
      while (i < n && rawSql[i] !== quote) ident += rawSql[i++];
      if (rawSql[i] !== quote) throw new Error("SQL_PARSE_ERROR: unterminated quoted identifier");
      i++;
      tokens.push({ kind: "ident", value: ident, upper: ident.toUpperCase() });
      continue;
    }
    if (ch === ";") {
      tokens.push({ kind: "punct", value: ";", upper: ";" });
      i++;
      continue;
    }
    if ("(),.*".includes(ch)) {
      tokens.push({ kind: "punct", value: ch, upper: ch });
      i++;
      continue;
    }
    if ("=!<>".includes(ch)) {
      const two = rawSql.slice(i, i + 2);
      if (two === "!=" || two === "<>" || two === "<=" || two === ">=") {
        tokens.push({ kind: "op", value: two, upper: two });
        i += 2;
      } else {
        tokens.push({ kind: "op", value: ch, upper: ch });
        i++;
      }
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === "-" && /[0-9]/.test(rawSql[i + 1] ?? ""))) {
      const start = i++;
      while (i < n && /[0-9.]/.test(rawSql[i])) i++;
      const num = rawSql.slice(start, i);
      tokens.push({ kind: "number", value: num, upper: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      const start = i++;
      while (i < n && /[A-Za-z0-9_-]/.test(rawSql[i])) i++;
      const word = rawSql.slice(start, i);
      tokens.push({ kind: "ident", value: word, upper: word.toUpperCase() });
      continue;
    }
    throw new Error(`SQL_PARSE_ERROR: unexpected character "${ch}"`);
  }
  return tokens;
}

export function assertReadOnlySqlTokens(tokens: readonly SqlToken[]): void {
  if (tokens.length === 0) throw new Error("SQL_READ_ONLY_VIOLATION: empty SQL statement");
  const semiIndices = tokens.map((t, idx) => (t.value === ";" ? idx : -1)).filter((i) => i >= 0);
  if (semiIndices.length > 1 || (semiIndices.length === 1 && semiIndices[0] !== tokens.length - 1)) {
    throw new Error("SQL_READ_ONLY_VIOLATION: multi-statement SQL batches are forbidden");
  }
  for (const tok of tokens) {
    if (tok.kind === "ident" && FORBIDDEN_WRITE_KEYWORDS.has(tok.upper)) {
      throw new Error(
        `SQL_READ_ONLY_VIOLATION: mutating/DDL keyword "${tok.upper}" is refused on read-only Ontology SQL`,
      );
    }
  }
  if (tokens[0].kind !== "ident" || tokens[0].upper !== "SELECT") {
    throw new Error(`SQL_READ_ONLY_VIOLATION: only SELECT queries are permitted (got "${tokens[0].value}")`);
  }
}

type RowContext = Record<string, unknown>;

function resolveField(ctx: RowContext, name: string): unknown {
  if (name in ctx) return ctx[name];
  const dot = name.indexOf(".");
  if (dot >= 0) {
    const bare = name.slice(dot + 1);
    if (bare in ctx) return ctx[bare];
  }
  return undefined;
}

function sqlLikeMatch(val: unknown, pattern: string): boolean {
  const text = String(val ?? "");
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
  return new RegExp(`^${escaped}$`, "i").test(text);
}

export function executeReadOnlyOntologySql(
  reader: HiramekiSnapshotV2Reader,
  sql: string,
): SqlQueryResult {
  const rawTokens = tokenizeSql(sql);
  assertReadOnlySqlTokens(rawTokens);
  const tokens = rawTokens[rawTokens.length - 1]?.value === ";" ? rawTokens.slice(0, -1) : rawTokens;

  let pos = 1;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];
  const matchUpper = (word: string) => {
    if (tokens[pos]?.kind === "ident" && tokens[pos].upper === word) {
      pos++;
      return true;
    }
    return false;
  };
  const readDottedName = (): string => {
    const first = consume();
    if (!first || first.kind !== "ident") throw new Error("SQL_PARSE_ERROR: expected identifier");
    let name = first.value;
    if (peek()?.value === ".") {
      consume();
      const second = consume();
      if (!second || second.kind !== "ident") throw new Error("SQL_PARSE_ERROR: expected column");
      name += "." + second.value;
    }
    return name;
  };

  interface SelectItem {
    kind: "star" | "col" | "agg";
    fn?: "COUNT" | "SUM" | "MIN" | "MAX";
    expr: string;
    alias: string;
  }

  const selectItems: SelectItem[] = [];
  while (pos < tokens.length && !(peek()?.kind === "ident" && peek()?.upper === "FROM")) {
    if (peek()?.value === "*") {
      consume();
      selectItems.push({ kind: "star", expr: "*", alias: "*" });
    } else if (
      peek()?.kind === "ident" &&
      ["COUNT", "SUM", "MIN", "MAX"].includes(peek().upper) &&
      tokens[pos + 1]?.value === "("
    ) {
      const fn = consume().upper as "COUNT" | "SUM" | "MIN" | "MAX";
      consume();
      let arg = "*";
      if (peek()?.value === "*") consume();
      else arg = readDottedName();
      if (consume()?.value !== ")") throw new Error("SQL_PARSE_ERROR: expected ')'");
      let alias = `${fn.toLowerCase()}_${arg === "*" ? "all" : arg.replace(".", "_")}`;
      if (matchUpper("AS")) alias = consume()?.value ?? alias;
      selectItems.push({ kind: "agg", fn, expr: arg, alias });
    } else {
      const col = readDottedName();
      let alias = col.includes(".") ? col.slice(col.indexOf(".") + 1) : col;
      if (matchUpper("AS")) alias = consume()?.value ?? alias;
      selectItems.push({ kind: "col", expr: col, alias });
    }
    if (peek()?.value === ",") consume();
  }

  if (!matchUpper("FROM")) throw new Error("SQL_PARSE_ERROR: expected FROM");
  const baseTable = consume()?.value;
  if (!baseTable) throw new Error("SQL_PARSE_ERROR: expected table name");
  let baseAlias = baseTable;
  if (matchUpper("AS")) {
    baseAlias = consume()?.value ?? baseTable;
  } else if (
    peek()?.kind === "ident" &&
    !["INNER", "JOIN", "WHERE", "GROUP", "ORDER", "LIMIT"].includes(peek().upper)
  ) {
    baseAlias = consume().value;
  }

  const baseRows = reader.readTableRows(baseTable);
  let workingRows: RowContext[] = baseRows.map((r) => {
    const ctx: RowContext = { ...r };
    for (const [k, v] of Object.entries(r)) {
      ctx[`${baseAlias}.${k}`] = v;
      ctx[`${baseTable}.${k}`] = v;
    }
    return ctx;
  });

  while (
    (peek()?.kind === "ident" && peek().upper === "INNER") ||
    (peek()?.kind === "ident" && peek().upper === "JOIN")
  ) {
    matchUpper("INNER");
    if (!matchUpper("JOIN")) throw new Error("SQL_PARSE_ERROR: expected JOIN");
    const joinTable = consume()?.value;
    if (!joinTable) throw new Error("SQL_PARSE_ERROR: expected join table");
    let joinAlias = joinTable;
    if (matchUpper("AS")) joinAlias = consume()?.value ?? joinTable;
    else if (peek()?.kind === "ident" && peek().upper !== "ON") joinAlias = consume().value;
    if (!matchUpper("ON")) throw new Error("SQL_PARSE_ERROR: expected ON");
    const lhs = readDottedName();
    if (consume()?.value !== "=") throw new Error("SQL_PARSE_ERROR: JOIN ON supports '='");
    const rhs = readDottedName();

    const rightRows = reader.readTableRows(joinTable);
    const joined: RowContext[] = [];
    for (const left of workingRows) {
      const lVal = resolveField(left, lhs);
      for (const right of rightRows) {
        const rightCtx: RowContext = { ...right };
        for (const [k, v] of Object.entries(right)) {
          rightCtx[`${joinAlias}.${k}`] = v;
          rightCtx[`${joinTable}.${k}`] = v;
        }
        const rVal = resolveField(rightCtx, rhs) ?? resolveField(left, rhs);
        if (lVal !== undefined && lVal === rVal) joined.push({ ...left, ...rightCtx });
      }
    }
    workingRows = joined;
  }

  const parseLiteral = (): unknown => {
    const t = consume();
    if (!t) throw new Error("SQL_PARSE_ERROR: expected literal");
    if (t.kind === "string") return t.value;
    if (t.kind === "number") return Number(t.value);
    if (t.kind === "ident" && t.upper === "TRUE") return true;
    if (t.kind === "ident" && t.upper === "FALSE") return false;
    if (t.kind === "ident" && t.upper === "NULL") return null;
    throw new Error(`SQL_PARSE_ERROR: unexpected literal "${t.value}"`);
  };

  const parsePredicate = (): ((row: RowContext) => boolean) => {
    const parsePrimary = (): ((row: RowContext) => boolean) => {
      if (matchUpper("NOT")) {
        const inner = parsePrimary();
        return (row) => !inner(row);
      }
      if (peek()?.value === "(") {
        consume();
        const inner = parseOr();
        if (consume()?.value !== ")") throw new Error("SQL_PARSE_ERROR: expected ')'");
        return inner;
      }
      const field = readDottedName();
      if (matchUpper("IS")) {
        const neg = matchUpper("NOT");
        if (!matchUpper("NULL")) throw new Error("SQL_PARSE_ERROR: expected NULL");
        return (row) => {
          const v = resolveField(row, field);
          const isNull = v === null || v === undefined || v === "";
          return neg ? !isNull : isNull;
        };
      }
      if (matchUpper("IN")) {
        if (consume()?.value !== "(") throw new Error("SQL_PARSE_ERROR: expected '('");
        const vals: unknown[] = [];
        while (peek() && peek().value !== ")") {
          vals.push(parseLiteral());
          if (peek()?.value === ",") consume();
        }
        if (consume()?.value !== ")") throw new Error("SQL_PARSE_ERROR: expected ')'");
        return (row) => vals.includes(resolveField(row, field));
      }
      if (matchUpper("LIKE")) {
        const pat = String(parseLiteral());
        return (row) => sqlLikeMatch(resolveField(row, field), pat);
      }
      const op = consume();
      if (!op || op.kind !== "op") throw new Error(`SQL_PARSE_ERROR: expected operator after ${field}`);
      const rhs = parseLiteral();
      return (row) => {
        const lhs = resolveField(row, field);
        switch (op.value) {
          case "=": return lhs === rhs;
          case "!=":
          case "<>": return lhs !== rhs;
          case "<": return (lhs as number | string) < (rhs as number | string);
          case "<=": return (lhs as number | string) <= (rhs as number | string);
          case ">": return (lhs as number | string) > (rhs as number | string);
          case ">=": return (lhs as number | string) >= (rhs as number | string);
          default: throw new Error(`SQL_PARSE_ERROR: unsupported operator ${op.value}`);
        }
      };
    };
    const parseAnd = (): ((row: RowContext) => boolean) => {
      let left = parsePrimary();
      while (matchUpper("AND")) {
        const right = parsePrimary();
        const prev = left;
        left = (row) => prev(row) && right(row);
      }
      return left;
    };
    const parseOr = (): ((row: RowContext) => boolean) => {
      let left = parseAnd();
      while (matchUpper("OR")) {
        const right = parseAnd();
        const prev = left;
        left = (row) => prev(row) || right(row);
      }
      return left;
    };
    return parseOr();
  };

  if (matchUpper("WHERE")) {
    const predicate = parsePredicate();
    workingRows = workingRows.filter(predicate);
  }

  const groupCols: string[] = [];
  if (matchUpper("GROUP")) {
    if (!matchUpper("BY")) throw new Error("SQL_PARSE_ERROR: expected BY");
    groupCols.push(readDottedName());
    while (peek()?.value === ",") {
      consume();
      groupCols.push(readDottedName());
    }
  }

  const orderSpecs: Array<{ col: string; desc: boolean }> = [];
  if (matchUpper("ORDER")) {
    if (!matchUpper("BY")) throw new Error("SQL_PARSE_ERROR: expected BY");
    while (true) {
      const col = readDottedName();
      let desc = false;
      if (matchUpper("DESC")) desc = true;
      else matchUpper("ASC");
      orderSpecs.push({ col, desc });
      if (peek()?.value === ",") consume();
      else break;
    }
  }

  let limit = MAX_SQL_RESULT_ROWS;
  if (matchUpper("LIMIT")) {
    const tok = consume();
    if (!tok || tok.kind !== "number") throw new Error("SQL_PARSE_ERROR: expected numeric LIMIT");
    limit = Math.min(MAX_SQL_RESULT_ROWS, Math.max(0, Math.floor(Number(tok.value))));
  }

  if (pos < tokens.length) throw new Error(`SQL_PARSE_ERROR: unexpected trailing token "${tokens[pos].value}"`);

  const hasAgg = selectItems.some((s) => s.kind === "agg");
  let outputRows: Array<Record<string, unknown>> = [];

  const evalAgg = (item: SelectItem, group: RowContext[]): unknown => {
    if (item.fn === "COUNT") {
      if (item.expr === "*") return group.length;
      return group.filter((r) => resolveField(r, item.expr) !== null && resolveField(r, item.expr) !== undefined).length;
    }
    const vals = group.map((r) => resolveField(r, item.expr)).filter((v) => v !== null && v !== undefined);
    if (item.fn === "SUM") return vals.reduce<number>((acc, v) => acc + Number(v), 0);
    if (item.fn === "MIN") return vals.sort()[0] ?? null;
    if (item.fn === "MAX") return vals.sort()[vals.length - 1] ?? null;
    return null;
  };

  if (hasAgg || groupCols.length > 0) {
    const groups = new Map<string, RowContext[]>();
    if (groupCols.length === 0) {
      groups.set("__all__", workingRows);
    } else {
      for (const row of workingRows) {
        const key = JSON.stringify(groupCols.map((c) => resolveField(row, c)));
        const bucket = groups.get(key) ?? [];
        bucket.push(row);
        groups.set(key, bucket);
      }
    }
    for (const bucket of groups.values()) {
      const out: Record<string, unknown> = {};
      for (const item of selectItems) {
        if (item.kind === "agg") out[item.alias] = evalAgg(item, bucket);
        else if (item.kind === "col") out[item.alias] = bucket[0] ? resolveField(bucket[0], item.expr) : null;
      }
      outputRows.push(out);
    }
  } else {
    for (const row of workingRows) {
      const out: Record<string, unknown> = {};
      for (const item of selectItems) {
        if (item.kind === "star") {
          for (const [k, v] of Object.entries(row)) {
            if (!k.includes(".")) out[k] = v;
          }
        } else {
          out[item.alias] = resolveField(row, item.expr);
        }
      }
      outputRows.push(out);
    }
  }

  if (orderSpecs.length > 0) {
    outputRows.sort((a, b) => {
      for (const spec of orderSpecs) {
        const av = resolveField(a, spec.col);
        const bv = resolveField(b, spec.col);
        if (av === bv) continue;
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av ?? "").localeCompare(String(bv ?? ""));
        if (cmp !== 0) return spec.desc ? -cmp : cmp;
      }
      return 0;
    });
  }

  outputRows = outputRows.slice(0, limit);
  const columns =
    outputRows.length > 0
      ? Object.keys(outputRows[0])
      : selectItems.filter((s) => s.kind !== "star").map((s) => s.alias);

  return {
    readOnly: true,
    basisCid: reader.manifestCid,
    fullTextBytesHeld: 0,
    columns,
    rows: outputRows,
    rowCount: outputRows.length,
  };
}
