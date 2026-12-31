// Comprueba las traducciones: que no falte ni sobre ninguna, que lleven las mismas variables y que tengan sus plurales. Uso: pnpm exec tsx scripts/traduccion/comprueba.ts [en] [--faltan]
//
// Sale con error si hay algo mal. Con --faltan escribe solo lo que falta, en JSON, listo para traducir y pegar en el catálogo.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const RAIZ = new URL("../../", import.meta.url).pathname, WEB = join(RAIZ, "apps/web/src");
/** Lo que pide el código: clave → formas de español de las que sacar las variables, y si lleva plural. */
export interface Pedido { plural: boolean; textos: string[]; sitio: string }
type Valor = string | Record<string, string>;
const variables = (t: string) => [...new Set([...t.matchAll(/\{(\w+)\}/g)].map((x) => x[1]!))].sort().join(",");

/** Lee un archivo y apunta cada txt, txtN y txtDato. Lo que no se pueda leer sin ejecutarlo es un error: esa frase no se podría traducir. */
export function lee(sitio: string, codigo: string, pedidos: Map<string, Pedido>, mal: string[]): void {
  const f = ts.createSourceFile(sitio, codigo, ts.ScriptTarget.Latest, true, sitio.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const fijo = (n: ts.Expression | undefined) => n && ts.isStringLiteralLike(n) ? n.text : undefined;
  const mira = (x: ts.Node): void => {
    if (ts.isCallExpression(x) && ts.isIdentifier(x.expression)) {
      const como = x.expression.text, a = x.arguments, donde = `${sitio}:${f.getLineAndCharacterOfPosition(x.getStart(f)).line + 1}`;
      const cambio = como === "txt" ? a[1] : como === "txtN" ? a[3] : undefined, frase = como === "txt" ? fijo(a[0]) : como === "txtN" ? fijo(a[2]) : undefined;
      // Si la variable de la frase y la que se le da no se llaman igual, en pantalla saldría «{tiempo}» tal cual, también en español.
      if (frase !== undefined && (!cambio || ts.isObjectLiteralExpression(cambio))) {
        const dadas = cambio ? cambio.properties.map((q) => q.name?.getText(f)) : [], pide = variables(frase).split(",").filter((k) => k && !(como === "txtN" && k === "n"));
        if (!dadas.includes(undefined)) for (const k of pide) if (!dadas.includes(k)) mal.push(`${donde}: «${frase}» pide {${k}} y no se le da`);
      }
      if (como === "txt") {
        const es = fijo(a[0]), nota = fijo(a[2]);
        if (es === undefined || (a[2] && nota === undefined)) mal.push(`${donde}: txt(…) necesita la frase escrita ahí, sin variables ni sumas. Para un dato guardado usa txtDato(…).`);
        else pedidos.set(nota ? `${nota}|${es}` : es, { plural: false, textos: [es], sitio: donde });
      } else if (como === "txtN") {
        const una = fijo(a[1]), varias = fijo(a[2]);
        if (una === undefined || varias === undefined) mal.push(`${donde}: txtN(…) necesita las dos frases escritas ahí.`);
        else pedidos.set(varias, { plural: true, textos: [una, varias], sitio: donde });
      }
    }
    ts.forEachChild(x, mira);
  };
  mira(f);
}
/** Compara lo pedido con un catálogo. */
export function compara(idioma: string, pedidos: ReadonlyMap<string, Pedido>, catalogo: Readonly<Record<string, Valor>>): { mal: string[]; faltan: Record<string, Valor> } {
  const mal: string[] = [], faltan: Record<string, Valor> = {}, formas = new Intl.PluralRules(idioma).resolvedOptions().pluralCategories;
  for (const [clave, p] of pedidos) {
    const v = catalogo[clave];
    if (v === undefined) { faltan[clave] = p.plural ? Object.fromEntries(formas.map((x) => [x, ""])) : ""; mal.push(`${p.sitio}: falta «${clave}»`); continue; }
    if (p.plural !== (typeof v !== "string")) { mal.push(`«${clave}»: ${p.plural ? "lleva número y necesita sus plurales" : "no lleva número y tiene plurales"}`); continue; }
    if (typeof v !== "string") for (const x of formas) if (!v[x]) mal.push(`«${clave}»: falta el plural «${x}»`);
    const suyas = variables(p.textos.join(" "));
    for (const [x, t] of typeof v === "string" ? [["", v]] as const : Object.entries(v)) {
      if (!t.trim()) mal.push(`«${clave}» está vacía`);
      // En plural se puede callar el número («One task»), nunca inventar una variable.
      else if (p.plural ? variables(t).split(",").some((k) => k && k !== "n" && !suyas.split(",").includes(k)) : variables(t) !== suyas) mal.push(`«${clave}»${x && ` (${x})`}: las variables no coinciden (${suyas || "ninguna"})`);
    }
  }
  for (const [clave, v] of Object.entries(catalogo)) if (clave.startsWith("dato|")) { if (typeof v !== "string" || !v.trim()) mal.push(`«${clave}» está vacía o lleva plurales`); }
    else if (!pedidos.has(clave)) mal.push(`Sobra «${clave}»: ya no la usa nadie`);
  return { mal, faltan };
}
/** Los datos guardados («dato|…») no se ven en el código: todos los catálogos tienen que llevar los mismos. */
export function datosQueFaltan(todos: Readonly<Record<string, Readonly<Record<string, Valor>>>>): { mal: string[]; faltan: Record<string, string[]> } {
  const datos = new Set(Object.values(todos).flatMap((c) => Object.keys(c).filter((k) => k.startsWith("dato|"))));
  const faltan = Object.fromEntries(Object.entries(todos).map(([c, x]) => [c, [...datos].filter((k) => !(k in x))]));
  return { faltan, mal: Object.entries(faltan).flatMap(([c, x]) => x.map((k) => `[${c}] falta «${k}», que está en otro idioma`)) };
}
/** Todo lo que pide la web hoy. */
export function pedidosDeLaWeb(): { pedidos: Map<string, Pedido>; mal: string[] } {
  const pedidos = new Map<string, Pedido>(), mal: string[] = [];
  const baja = (d: string): void => { for (const e of readdirSync(d, { withFileTypes: true })) { const a = join(d, e.name); if (e.isDirectory()) { if (a !== join(WEB, "i18n")) baja(a); } else if (/\.tsx?$/.test(e.name)) { const c = readFileSync(a, "utf8"); if (/\btxtN?\(/.test(c) && /from "[^"]*\/i18n(?:\/index\.ts)?"/.test(c)) lee(relative(RAIZ, a), c, pedidos, mal); } } };
  baja(WEB); return { pedidos, mal };
}
export const catalogos = (): string[] => readdirSync(join(WEB, "i18n/catalogos")).filter((x) => x.endsWith(".json")).map((x) => x.slice(0, -5));
export const catalogo = (idioma: string): Record<string, Valor> => JSON.parse(readFileSync(join(WEB, `i18n/catalogos/${idioma}.json`), "utf8")) as Record<string, Valor>;

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { pedidos, mal } = pedidosDeLaWeb(), pedido = process.argv.slice(2).find((x) => !x.startsWith("--")), cuales = pedido ? [pedido] : catalogos(), datos = datosQueFaltan(Object.fromEntries(catalogos().map((c) => [c, catalogo(c)])));
  if (process.argv.includes("--faltan")) for (const c of cuales) console.log(JSON.stringify({ ...compara(c, pedidos, catalogo(c)).faltan, ...Object.fromEntries((datos.faltan[c] ?? []).map((k) => [k, ""])) }, null, 2));
  else {
    const todo = [...mal, ...cuales.flatMap((c) => compara(c, pedidos, catalogo(c)).mal.map((x) => `[${c}] ${x}`)), ...datos.mal.filter((x) => cuales.some((c) => x.startsWith(`[${c}]`)))];
    for (const x of todo.slice(0, 60)) console.log(x);
    if (todo.length > 60) console.log(`… y ${todo.length - 60} más`);
    console.log(todo.length ? `MAL: ${todo.length}` : `BIEN: ${pedidos.size} frases en ${cuales.join(", ")}`); if (todo.length) process.exitCode = 1;
  }
}
