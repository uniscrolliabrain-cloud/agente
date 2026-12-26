// PF-008: deterministic gate for broad Store.list reads in the server.
// The baseline records each resolved Store/TenantScopedStore list call by
// consumer file, enclosing function, receiver, arguments and access type.
// It uses no line numbers, so moving code does not change the census.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import ts from "typescript";
import pg from "pg";
import { installQueryBudget } from "../helpers/query-budget.ts";

type Access = "identity" | "field" | "aggregate" | "traversal";
type Entry = {
  file: string;
  function: string;
  receiver: string;
  call: string;
  access: Access;
};
type Baseline = {
  schemaVersion: number;
  entrySha: string;
  scope: string;
  count: number;
  accessCounts: Record<Access, number>;
  entries: Entry[];
};

const ROOT = process.cwd();
const SERVER = join(ROOT, "apps/server/src");
const BASELINE_PATH = join(ROOT, "tests/gates/store-list-baseline.json");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith(".ts") && !name.endsWith(".test.ts")) out.push(path);
  }
  return out;
}

const baseFiles = walk(SERVER)
  .map((path) => relative(ROOT, path).split("\\").join("/"))
  .sort();
const parsedConfig = ts.parseJsonConfigFileContent(
  ts.readConfigFile(join(ROOT, "tsconfig.json"), ts.sys.readFile).config,
  ts.sys,
  ROOT,
);

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

function functionName(node: ts.Node, sourceFile: ts.SourceFile, ancestors: ts.Node[]): string {
  for (let i = ancestors.length - 1; i >= 0; i--) {
    const ancestor = ancestors[i]!;
    if (
      ts.isFunctionDeclaration(ancestor) || ts.isMethodDeclaration(ancestor) ||
      ts.isFunctionExpression(ancestor) || ts.isArrowFunction(ancestor)
    ) {
      const name = ancestor.name?.getText(sourceFile);
      if (name) return name;
      if (ancestor.parent && ts.isVariableDeclaration(ancestor.parent)) {
        return ancestor.parent.name.getText(sourceFile);
      }
    }
  }
  return "<module>";
}

function classifyAccess(node: ts.CallExpression, sourceFile: ts.SourceFile, fn: string): Access {
  const options = node.arguments[2];
  if (options && ts.isObjectLiteralExpression(options)) {
    const prop = options.properties.find(
      (property) => ts.isPropertyAssignment(property) && property.name.getText(sourceFile) === "limit",
    );
    if (prop && ts.isPropertyAssignment(prop)) {
      const value = prop.initializer.getText(sourceFile).trim();
      if (/^[0-9]+$/.test(value) && Number(value) <= 1) return "aggregate";
    }
  }
  let statement: ts.Node = node;
  while (statement.parent && !ts.isStatement(statement)) statement = statement.parent;
  let text = statement.getText(sourceFile);
  const parent = statement.parent;
  if (parent && (ts.isBlock(parent) || ts.isSourceFile(parent) || ts.isCaseClause(parent))) {
    const statements = parent.statements;
    const index = statements.indexOf(statement as ts.Statement);
    for (let i = index + 1; i < Math.min(statements.length, index + 3); i++) {
      text += " " + statements[i]!.getText(sourceFile);
    }
  }
  const window = normalize(text);
  if (/^(getBy|findBy|verifyCredentials|membershipsFor|lookup|byId)/.test(fn)) return "identity";
  if (/\.(?:find|filter)\s*\(/.test(window) && /(?:\.|data\.)(?:email|authProviderId)\s*===/.test(window)) {
    return "identity";
  }
  if (/(?:\.some\s*\(|\.every\s*\(|\bcount\b|\bexists?\b|\bmax\b|\bmin\b|\bsum\b|\btotal\b|!\s*\(await)/.test(window)) {
    return "aggregate";
  }
  if (/\.find\s*\(|\.filter\s*\(|===|!==|\.includes\s*\(|\.length\b/.test(window)) return "field";
  return "traversal";
}

/** Scan real files; optional overrides replace text or add a synthetic source (fixture-only). */
function scan(overrides: Map<string, string> = new Map()): Entry[] {
  const files = [...new Set([...baseFiles, ...overrides.keys()])];
  const options = { ...parsedConfig.options, noEmit: true };
  const host = ts.createCompilerHost(options);
  const originalGetSourceFile = host.getSourceFile.bind(host);
  const texts = new Map<string, string>();
  for (const [file, text] of overrides) texts.set(resolve(ROOT, file), text);
  host.getSourceFile = (
    fileName: string,
    languageVersion: ts.ScriptTarget,
    onError?: (message: string) => void,
    shouldCreateNewSourceFile?: boolean,
  ) => {
    const text = texts.get(resolve(fileName));
    if (text !== undefined) return ts.createSourceFile(fileName, text, languageVersion, true);
    return originalGetSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile);
  };
  const program = ts.createProgram(files.map((file) => resolve(ROOT, file)), options, host);
  const checker = program.getTypeChecker();
  const entries: Entry[] = [];
  for (const file of files) {
    const sourceFile = program.getSourceFile(resolve(ROOT, file));
    if (!sourceFile) continue;
    const visit = (node: ts.Node, ancestors: ts.Node[]) => {
      if (
        ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "list"
      ) {
        const symbol = checker.getSymbolAtLocation(node.expression);
        const declarations = symbol?.declarations ?? [];
        const isStore = declarations.some((declaration) => {
          let parent: ts.Node | undefined = declaration.parent;
          while (parent && !ts.isClassDeclaration(parent)) parent = parent.parent;
          return parent && ["Store", "TenantScopedStore"].includes(parent.name?.text ?? "");
        });
        if (isStore) {
          const fn = functionName(node, sourceFile, ancestors);
          entries.push({
            file,
            function: fn,
            receiver: node.expression.expression.getText(sourceFile),
            call: node.arguments.map((argument) => normalize(argument.getText(sourceFile))).join(", "),
            access: classifyAccess(node, sourceFile, fn),
          });
        }
      }
      ts.forEachChild(node, (child) => visit(child, [...ancestors, node]));
    };
    visit(sourceFile, []);
  }
  entries.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return entries;
}

function loadBaseline(): Baseline {
  return JSON.parse(readFileSync(BASELINE_PATH, "utf8")) as Baseline;
}

function countAccess(entries: Entry[]): Record<Access, number> {
  const counts: Record<Access, number> = { identity: 0, field: 0, aggregate: 0, traversal: 0 };
  for (const entry of entries) counts[entry.access] += 1;
  return counts;
}

function censusDiff(actual: Entry[], expected: Entry[]) {
  const key = (entry: Entry) => JSON.stringify([
    entry.file, entry.function, entry.receiver, entry.call, entry.access,
  ]);
  const actualKeys = new Map(actual.map((entry) => [key(entry), entry]));
  const expectedKeys = new Map(expected.map((entry) => [key(entry), entry]));
  const added = actual.filter((entry) => !expectedKeys.has(key(entry)));
  const removed = expected.filter((entry) => !actualKeys.has(key(entry)));
  const shape = (entry: Entry) => JSON.stringify([entry.file, entry.function, entry.receiver, entry.call]);
  const actualShape = new Map(actual.map((entry) => [shape(entry), entry]));
  const changed = expected
    .filter((entry) => actualShape.has(shape(entry)) && !actualKeys.has(key(entry)))
    .map((entry) => ({ before: entry, after: actualShape.get(shape(entry))! }));
  return { added, removed, changed };
}

test("PF-008 server Store.list census matches the baseline", () => {
  const baseline = loadBaseline();
  const actual = scan();
  const diff = censusDiff(actual, baseline.entries);
  assert.deepEqual(diff.added, [], "una nueva lectura amplia Store.list debe eliminarse o justificarse");
  assert.deepEqual(diff.removed, [], "la línea base debe reducirse al sustituir llamadas");
  assert.deepEqual(diff.changed, [], "el tipo de acceso al Store.list cambió");
  assert.equal(actual.length, baseline.count);
  assert.deepEqual(actual, baseline.entries);
  assert.deepEqual(countAccess(actual), baseline.accessCounts);
  console.log("PF-008 store list census " + JSON.stringify({
    entrySha: baseline.entrySha, count: baseline.count, accessCounts: baseline.accessCounts,
  }));
});

test("PF-008 a new Store.list call and an induced extra query fail the gate", async () => {
  const baseline = loadBaseline();
  const probeFile = "apps/server/src/__pf008_probe__.ts";
  const probeSource = `import type { Store } from "./db.ts";
export async function probeNewBroadRead(db: Store) {
  return db.list("owner", "probe");
}
`;
  const withProbe = scan(new Map([[probeFile, probeSource]]));
  const probeDiff = censusDiff(withProbe, baseline.entries);
  assert.equal(probeDiff.added.length, 1);
  assert.equal(probeDiff.added[0]!.file, probeFile);
  assert.equal(probeDiff.added[0]!.function, "probeNewBroadRead");
  assert.equal(probeDiff.added[0]!.access, "traversal");

  const originalQuery = pg.Client.prototype.query;
  const fake = (async () => ({ rows: Array.from({ length: 7 }, () => ({})) })) as unknown as typeof originalQuery;
  (pg.Client.prototype as unknown as { query: unknown }).query = fake;
  const budget = installQueryBudget();
  try {
    const client = Object.create(pg.Client.prototype) as pg.Client;
    await client.query("SELECT 1");
    assert.deepEqual(budget.snapshot(), { queries: 1, rows: 7 });
    budget.assertWithin({ queries: 1, rows: 7 });
    budget.reset();
    await client.query("SELECT 1");
    await client.query("SELECT 1");
    assert.throws(() => budget.assertWithin({ queries: 1, rows: 7 }), /SQL budget exceeded/);
  } finally {
    budget.restore();
    (pg.Client.prototype as unknown as { query: unknown }).query = originalQuery;
  }
});

test("PF-008 moving lines preserves the census and removing a call shrinks the baseline", () => {
  const baseline = loadBaseline();
  const target = "apps/server/src/app.ts";
  const original = readFileSync(resolve(ROOT, target), "utf8");
  const moved = `\n\n// line shift probe\n\n${original.replace(/\n/g, "\n\n")}`;
  const expected = baseline.entries.filter((entry) => entry.file === target);
  assert.ok(expected.length > 0);
  const actual = scan(new Map([[target, moved]])).filter((entry) => entry.file === target);
  assert.deepEqual(actual, expected);

  const withoutFirst = baseline.entries.slice(1);
  const removed = censusDiff(baseline.entries, withoutFirst);
  assert.equal(removed.added.length, 1);
  assert.equal(removed.removed.length, 0);
});
