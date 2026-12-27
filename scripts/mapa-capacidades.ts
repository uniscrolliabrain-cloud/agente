// MAPA_CAPACIDADES_V1 - cuenta qué está declarado y qué se usa de verdad: datos (kinds), eventos,
// piezas sin importar, variables de entorno. Solo lee el código; no decide qué sobra.
// Usa el compilador para seguir constantes y tipos, porque buscar texto da falsos muertos.
//
//   pnpm exec tsx scripts/mapa-capacidades.ts [--json salida.json]
import ts from "typescript";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { SYSTEM_EVENT_TYPES } from "../apps/server/src/engine/events/types.ts";

const root = process.cwd(), rel = (f: string) => relative(root, f);
const tracked = execFileSync("git", ["ls-files", "apps/server", "apps/web/src", "packages", "scripts", "tests"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".d.ts"));
const isTest = (f: string) => /(^tests\/|\/tests?\/|\.test\.tsx?$|\/fixtures?\/)/.test(f);
const isTool = (f: string) => f.startsWith("scripts/");
const program = ts.createProgram(tracked.map((f) => resolve(f)), {
  target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, strict: true, skipLibCheck: true,
  noEmit: true, allowImportingTsExtensions: true, resolveJsonModule: true, jsx: ts.JsxEmit.ReactJSX, types: ["node"], lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
  paths: { "@agente/domain/*": [resolve("packages/domain/src/*")], "@agente/workspaces": [resolve("packages/workspaces/src/index.ts")] },
});
const checker = program.getTypeChecker();
const WRITE = /^(put|insert|upsert|compareAndSwap|save|write|append|record|create|cas|patch|update)/i, DROP = /^(remove|delete|purge)/i;

interface Use { write: Set<string>; read: Set<string>; drop: Set<string>; other: Set<string>; test: Set<string>; tool: Set<string> }
const kinds = new Map<string, Use>(), events = new Map<string, { emit: Set<string>; listen: Set<string>; test: Set<string> }>();
for (const type of SYSTEM_EVENT_TYPES) events.set(type, { emit: new Set(), listen: new Set(), test: new Set() });
const env = new Map<string, Set<string>>(), imports = new Map<string, Set<string>>();
const kindOf = (name: string) => { let k = kinds.get(name); if (!k) kinds.set(name, k = { write: new Set(), read: new Set(), drop: new Set(), other: new Set(), test: new Set(), tool: new Set() }); return k; };
// Una unión enorme es una variable genérica, no una elección concreta.
const literals = (raw: ts.Node): string[] => { let node = raw; while (ts.isAsExpression(node)) node = node.expression; const t = checker.getTypeAtLocation(node); if (t.isUnion() && t.types.length > 40) return []; return (t.isUnion() ? t.types : [t]).filter((x): x is ts.StringLiteralType => x.isStringLiteral()).map((x) => x.value); };

for (const source of program.getSourceFiles()) {
  let anyType = false; // emite un tipo que no se ve: lo que nombre este archivo cuenta como emitido
  const file = rel(source.fileName);
  if (file.startsWith("..") || file.includes("node_modules") || source.isDeclarationFile) continue;
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)) {
      const spec = ts.isCallExpression(node) ? node.arguments[0] : node.moduleSpecifier;
      if (spec && ts.isStringLiteralLike(spec)) { const target = ts.resolveModuleName(spec.text, source.fileName, program.getCompilerOptions(), ts.sys).resolvedModule?.resolvedFileName; if (target) (imports.get(rel(target)) ?? imports.set(rel(target), new Set()).get(rel(target))!).add(file); }
    }
    if (ts.isCallExpression(node)) {
      const name = ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : ts.isIdentifier(node.expression) ? node.expression.text : "";
      const declared = checker.getResolvedSignature(node)?.getDeclaration();
      declared?.parameters?.forEach((p, i) => {
        if (!ts.isIdentifier(p.name) || !/^(kind|recordKind|kinds)$/.test(p.name.text) || !node.arguments[i]) return;
        // Solo el almacén: propietario primero y tipo de dato después (o barrido por tipo).
        const first = declared.parameters[0]?.name.getText() ?? "";
        const store = /^(owner|tenantId|scope|_owner|kind|ownerPrefix|tenant)$/.test(first) && /db|store|repo|tx|scoped|bus/i.test(node.expression.getText().split(".").slice(0, -1).join(".") + rel(declared.getSourceFile().fileName));
        if (!store || name === "event") return; // `event` apunta pasos de una tarea, no guarda un tipo de dato
        for (const value of literals(node.arguments[i]!)) {
          const use = kindOf(value), where = `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
          (isTest(file) ? use.test : isTool(file) ? use.tool : DROP.test(name) ? use.drop : WRITE.test(name) ? use.write : /^(get|list|select|scan|count|find|read|for|each|iterate|claim|take)/i.test(name) ? use.read : use.other).add(where);
        }
      });
      if (/^emit/.test(name) && node.arguments[1] && ts.isAsExpression(node.arguments[1]) && !literals(node.arguments[1]).length) anyType = true;
      if (/emit|publish|record|event|write/i.test(name)) for (const arg of node.arguments) {
        for (const v of literals(arg)) { const e = events.get(v); if (e) (isTest(file) ? e.test : e.emit).add(file); }
        if (ts.isObjectLiteralExpression(arg)) for (const p of arg.properties) if (ts.isPropertyAssignment(p) && p.name.getText() === "type") for (const v of literals(p.initializer)) { const e = events.get(v); if (e) (isTest(file) ? e.test : e.emit).add(file); }
      }
    }
    // Eventos armados aparte y escritos después: { type: "x", ..., emittedAt }.
    if (ts.isObjectLiteralExpression(node) && node.properties.some((p) => p.name?.getText() === "emittedAt")) for (const p of node.properties) if (ts.isPropertyAssignment(p) && p.name.getText() === "type") for (const v of literals(p.initializer)) { const e = events.get(v); if (e) (isTest(file) ? e.test : e.emit).add(file); }
    if (ts.isStringLiteralLike(node) && events.has(node.text) && !/engine\/events\/(types|schemas)\.ts$/.test(file)) { const e = events.get(node.text)!; if (!e.emit.has(file)) (isTest(file) ? e.test : e.listen).add(file); }
    if (ts.isPropertyAccessExpression(node) && /^[A-Z][A-Z0-9_]{2,}$/.test(node.name.text) && /(^|\.)(env|environment|processEnv)$/.test(node.expression.getText()) && !isTest(file)) (env.get(node.name.text) ?? env.set(node.name.text, new Set()).get(node.name.text)!).add(file);
    if (ts.isElementAccessExpression(node) && /(^|\.)env$/.test(node.expression.getText()) && ts.isStringLiteralLike(node.argumentExpression) && !isTest(file)) { const n = node.argumentExpression.text; (env.get(n) ?? env.set(n, new Set()).get(n)!).add(file); }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (anyType) for (const e of events.values()) if (e.listen.delete(file)) e.emit.add(file);
}
// SQL directo: kind='x', kind IN (...)
for (const f of tracked) if (!isTest(f)) for (const m of readFileSync(f, "utf8").matchAll(/kind\s*(?:=|IN|in)\s*\(?((?:\s*,?\s*'[a-z0-9:_-]+')+)/g)) for (const v of m[1]!.matchAll(/'([^']+)'/g)) if (kinds.has(v[1]!)) kindOf(v[1]!).read.add(`${f}:sql`);

const documented = [".env.example", ...execFileSync("git", ["ls-files", "docs/manual"], { encoding: "utf8" }).split("\n").filter(Boolean)].map((f) => readFileSync(f, "utf8")).join("\n");
const live = tracked.filter((f) => !isTest(f) && !isTool(f));
const entry = /(^apps\/server\/src\/(index|worker|worker-entry)\.ts$|^apps\/web\/src\/main\.tsx$)/;
const orphan = live.filter((f) => !entry.test(f) && ![...(imports.get(f) ?? [])].some((i) => !isTest(i) && !isTool(i)));
const K = [...kinds].filter(([, u]) => u.write.size + u.read.size + u.drop.size + u.other.size + u.tool.size > 0);
const out = {
  kinds: { total: K.length, soloEscrito: K.filter(([, u]) => (u.write.size || u.tool.size) && !u.read.size && !u.other.size).map(([k, u]) => ({ kind: k, donde: [...u.write, ...u.tool] })), soloLeido: K.filter(([, u]) => u.read.size && !u.write.size && !u.other.size && !u.tool.size).map(([k, u]) => ({ kind: k, donde: [...u.read] })), todos: K.map(([k, u]) => ({ kind: k, donde: [...new Set([...u.write, ...u.read, ...u.other, ...u.drop, ...u.tool].map((w) => w.replace(/:[^:]*$/, "")))] })).sort((a, b) => a.kind.localeCompare(b.kind)) },
  eventos: { total: events.size, sinEmitir: [...events].filter(([, e]) => !e.emit.size).map(([k, e]) => ({ evento: k, citado: [...e.listen], reservado: [...e.listen].some((f) => f.startsWith("packages/workspaces/")) })), emitidos: [...events].filter(([, e]) => e.emit.size).map(([k, e]) => ({ evento: k, donde: [...e.emit] })) },
  piezas: { total: live.length, sinImportar: orphan.map((f) => ({ file: f, soloPruebas: !!imports.get(f)?.size })) },
  entorno: { total: env.size, todas: [...env].map(([k, f]) => ({ variable: k, donde: [...f] })), sinDocumentar: [...env].filter(([k]) => !new RegExp(`\\b${k}\\b`).test(documented)).map(([k, f]) => ({ variable: k, donde: [...f] })) },
};
const at = process.argv.indexOf("--json");
if (at > 0) writeFileSync(process.argv[at + 1]!, JSON.stringify(out, null, 1));
console.log(`datos: ${out.kinds.total} tipos · ${out.kinds.soloEscrito.length} se guardan y nadie los lee · ${out.kinds.soloLeido.length} se leen y nadie los guarda`);
console.log(`eventos: ${out.eventos.total} declarados · ${out.eventos.sinEmitir.length} sin emisor (${out.eventos.sinEmitir.filter((e) => e.reservado).length} reservados para los espacios de packages/workspaces)`);
console.log(`piezas: ${out.piezas.total} archivos · ${out.piezas.sinImportar.length} que nadie importa`);
console.log(`entorno: ${out.entorno.total} variables · ${out.entorno.sinDocumentar.length} sin documentar`);
