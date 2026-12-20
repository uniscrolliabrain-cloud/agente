// PA001: static candidates, not a proof of runtime ownership. No DB or credentials.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";
const tracked = execFileSync("git", ["ls-files", "-z", "apps/server/src", "packages/domain/src", "apps/web/src", "scripts"], { encoding: "utf8" }).split("\0").filter(p => /\.[cm]?tsx?$/.test(p) && !/\.test\./.test(p)).sort();
const store = /^(get|put|list|listPaged|delete|count|exists|scan\w*|nextSequence|transaction|compareAndSwap|take|claim\w*|query|select|rawQuery|exec)$/;
const route = /^(get|post|put|patch|delete|use|route)$/;
const catalogFile = "apps/server/src/engine/tenant-records.ts";
const catalogSource = ts.createSourceFile(catalogFile, readFileSync(catalogFile, "utf8"), ts.ScriptTarget.Latest, true);
const catalog: Record<string, string> = {};
function readCatalog(n: ts.Node) {
  if (ts.isVariableDeclaration(n) && n.name.getText(catalogSource) === "RECORD_KINDS" && n.initializer && ts.isObjectLiteralExpression(n.initializer)) {
    for (const prop of n.initializer.properties) if (ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.initializer)) {
      const key = ts.isStringLiteralLike(prop.name) ? prop.name.text : prop.name.getText(catalogSource);
      catalog[key] = prop.initializer.text;
    }
  }
  ts.forEachChild(n, readCatalog);
}
readCatalog(catalogSource);
if (!Object.keys(catalog).length) throw Error("RECORD_KINDS missing");
const ownerCandidates: object[] = [];
const entries = tracked.map(file => {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const imports: string[] = [], calls: object[] = [], sql: object[] = [];
  const visit = (n: ts.Node) => {
    const line = source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1;
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) imports.push(n.moduleSpecifier.text);
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const method = n.expression.name.text, receiver = n.expression.expression.getText(source);
      if (/^(get|put|list|listPaged|delete|count|exists|compareAndSwap|take)$/.test(method) && n.arguments.length >= 2) {
        const owner = n.arguments[0]!, kind = n.arguments[1]!;
        const literalKind = ts.isStringLiteralLike(kind) ? kind.text : null;
        ownerCandidates.push({ file, line, receiver, method, owner: owner.getText(source), kind: kind.getText(source), literalKind, declaredScope: literalKind ? catalog[literalKind] ?? null : null, disposition: "MC004_REVALIDATE_RECEIVER_AND_OWNER" });
      }
      if (store.test(method) || route.test(method) || /^(readFile|writeFile|mkdir|rename|unlink|stat|readdir)$/.test(method)) {
        calls.push({ line, receiver, method, args: n.arguments.map(a => ({ text: a.getText(source).replace(/\s+/g," "), literal: ts.isStringLiteralLike(a) })), classification: "candidate" });
      }
    }
    if ((ts.isStringLiteralLike(n) || ts.isTemplateExpression(n)) && /\b(?:CREATE\s+TABLE|ALTER\s+TABLE|INSERT\s+INTO|DELETE\s+FROM|SELECT\b[\s\S]*\bFROM|UPDATE\s+\w+\s+SET)\b/i.test(n.getText(source))) sql.push({ line, expression: n.getText(source).replace(/\s+/g," ") });
    ts.forEachChild(n, visit);
  };
  visit(source);
  return { file, imports, calls, sql };
});
console.log(JSON.stringify({ schema: 2, catalog, ownerCandidates, sha: execFileSync("git", ["rev-parse","HEAD"], { encoding: "utf8" }).trim(), scope: "tracked TypeScript; syntactic candidates, dynamic expressions retained; no runtime owner certification", entries }, null, 2));
