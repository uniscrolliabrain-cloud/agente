// Ningún archivo depende en círculo de otro al ejecutarse. Las referencias solo de tipos desaparecen al compilar y no cuentan.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";
import ts from "typescript";

const root = resolve(import.meta.dirname, "../..");
const files = ["apps/server/src", "apps/web/src", "packages"].flatMap((dir) => (readdirSync(join(root, dir), { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|\.d\.ts$|node_modules/.test(f)).map((f) => join(root, dir, f)));
const known = new Set(files);

function runtimeImports(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  return source.statements.flatMap((node) => {
    if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) || !node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier)) return [];
    const clause = ts.isImportDeclaration(node) ? node.importClause : node, names = ts.isImportDeclaration(node) ? node.importClause?.namedBindings : node.exportClause;
    if (clause?.isTypeOnly) return [];
    if (names && "elements" in names && names.elements.length && !(ts.isImportDeclaration(node) && node.importClause?.name) && names.elements.every((e) => "isTypeOnly" in e && e.isTypeOnly)) return [];
    if (!node.moduleSpecifier.text.startsWith(".")) return [];
    const base = resolve(dirname(file), node.moduleSpecifier.text);
    return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].filter((f) => known.has(f)).slice(0, 1);
  });
}

test("no hay dependencias en círculo al ejecutar", () => {
  assert.ok(files.length > 500, "no se han encontrado los archivos de la app");
  const graph = new Map(files.map((f) => [f, runtimeImports(f)])), done = new Set<string>(), found: string[] = [];
  const visit = (file: string, path: string[]): void => {
    const at = path.indexOf(file);
    if (at >= 0) { found.push([...path.slice(at), file].map((f) => relative(root, f)).join(" -> ")); return; }
    if (done.has(file)) return;
    for (const next of graph.get(file) ?? []) visit(next, [...path, file]);
    done.add(file);
  };
  for (const file of files) visit(file, []);
  assert.deepEqual(found, []);
});
