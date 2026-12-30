// Cuenta los textos en español que ve la persona, archivo por archivo, leyendo el código de verdad y no líneas sueltas. Uso: pnpm exec tsx scripts/traduccion/inventario.ts [web|servidor] [carpeta]
//
// Orienta, no certifica: distingue el texto que se pinta (JSX y atributos como aria-label), el que parece una frase dentro de una cadena
// y el que lleva variables. Los comentarios no cuentan. En el servidor solo mira los errores que llegan a la pantalla.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const RAIZ = new URL("../../", import.meta.url).pathname, donde = process.argv[2] === "servidor" ? "servidor" : "web", filtro = process.argv[3] ?? "";
const BASE = join(RAIZ, donde === "web" ? "apps/web/src" : "apps/server/src");
const ATRIBUTOS = new Set(["aria-label", "title", "placeholder", "alt", "label", "aria-description", "pista", "note", "detail", "subtitle"]);
const LETRA = /\p{L}{2}/u, ESPANOL = /[áéíóúñ¿¡ü]|\b(el|la|los|las|un|una|de|del|que|no|se|por|para|con|tu|tus|su|sus|en|al|ya|más|esta|este|hay|sin|es|y|o)\b/i;
const frase = (t: string) => { const s = t.trim(); return s.length > 2 && /\p{L}/u.test(s) && !/^[\w./:#@-]+$/.test(s) && ESPANOL.test(s); };
interface Fila { archivo: string; pinta: number; atributo: number; cadena: number; variables: number; fecha: number }
const filas: Fila[] = [];
const archivos = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? archivos(join(d, e.name)) : /\.tsx?$/.test(e.name) && !/\.(test|d)\.tsx?$/.test(e.name) ? [join(d, e.name)] : []);
for (const a of archivos(BASE)) {
  const nombre = relative(BASE, a); if (filtro && !nombre.startsWith(filtro)) continue;
  const codigo = readFileSync(a, "utf8"), f = ts.createSourceFile(a, codigo, ts.ScriptTarget.Latest, true, a.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS), n: Fila = { archivo: nombre, pinta: 0, atributo: 0, cadena: 0, variables: 0, fecha: 0 };
  const mira = (x: ts.Node) => {
    if (donde === "servidor") {
      // new AppError("frase", 422) y los { error: "frase" } que se devuelven.
      const arg = ts.isNewExpression(x) && /Error$/.test(x.expression.getText(f)) ? x.arguments?.[0] : ts.isPropertyAssignment(x) && x.name.getText(f) === "error" ? x.initializer : undefined;
      if (arg && ts.isStringLiteralLike(arg) && frase(arg.text)) n.cadena++; else if (arg && ts.isTemplateExpression(arg) && frase(arg.getText(f))) n.variables++;
    } else if (ts.isJsxText(x)) { if (LETRA.test(x.text)) n.pinta++; }
    else if (ts.isTemplateExpression(x)) { if (frase([x.head.text, ...x.templateSpans.map((s) => s.literal.text)].join(" "))) n.variables++; }
    else if (ts.isStringLiteralLike(x) && !ts.isImportDeclaration(x.parent)) { if (ts.isJsxAttribute(x.parent)) { if (ATRIBUTOS.has(x.parent.name.getText(f)) && LETRA.test(x.text)) n.atributo++; } else if (frase(x.text)) n.cadena++; }
    ts.forEachChild(x, mira);
  };
  mira(f); n.fecha = codigo.match(/["']es(?:-ES)?["']/g)?.length ?? 0;
  if (n.pinta + n.atributo + n.cadena + n.variables + n.fecha) filas.push(n);
}
const total = (f: Fila) => f.pinta + f.atributo + f.cadena + f.variables, suma = (l: Fila[]) => l.reduce((s, f) => ({ archivo: "", pinta: s.pinta + f.pinta, atributo: s.atributo + f.atributo, cadena: s.cadena + f.cadena, variables: s.variables + f.variables, fecha: s.fecha + f.fecha }), { archivo: "", pinta: 0, atributo: 0, cadena: 0, variables: 0, fecha: 0 });
const pinta = (nombre: string, f: Fila) => console.log(`${String(total(f)).padStart(6)}  pinta ${f.pinta} · atributos ${f.atributo} · cadenas ${f.cadena} · con variables ${f.variables} · «es» fijo ${f.fecha}  ${nombre}`);
pinta(`TOTAL ${donde}${filtro ? " " + filtro : ""}, ${filas.length} archivos`, suma(filas));
const grupos = new Map<string, Fila[]>(); for (const f of filas) { const p = f.archivo.split("/"), k = p.length > 2 ? `${p[0]}/${p[1]}` : p.length > 1 ? p[0]! : "(raíz)"; grupos.set(k, [...grupos.get(k) ?? [], f]); }
console.log("\nPor carpeta"); for (const [k, l] of [...grupos].sort((a, b) => total(suma(b[1])) - total(suma(a[1]))).slice(0, 45)) pinta(`${k} (${l.length})`, suma(l));
console.log("\nLos que más tienen"); for (const f of [...filas].sort((a, b) => total(b) - total(a)).slice(0, 25)) pinta(f.archivo, f);
