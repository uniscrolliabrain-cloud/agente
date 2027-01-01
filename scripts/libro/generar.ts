// EL_LIBRO_V1 - hace el libro leyendo el programa: una página por aplicación, agente, orden, receta, documento, ruta, aviso, interruptor, caja de datos, prueba y archivo.
// No llama a ningún modelo ni a la red. Solo lee el código y escribe un archivo.
//
//   npx tsx scripts/libro/generar.ts [salida]     por defecto, dist/libro/libro.json
import ts from "typescript";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { MODULOS, type Campo, type ModuloId } from "../../packages/domain/src/fichas.ts";
import { APPS_MODELO, NIVELES } from "../../packages/domain/src/modelos-chat.ts";
import { PARTES, type Libro, type PaginaLibro } from "../../packages/domain/src/libro.ts";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { PRIMERAS } from "../cargar-recetas.ts";
import { NAMES } from "../../apps/server/src/engine/agents/personas/professional-brief.ts";
import { CapabilityRegistry } from "../../apps/server/src/engine/capabilities/registry.ts";
import { bootstrapCapabilities } from "../../apps/server/src/engine/capabilities/bootstrap.ts";
import { DE_AGENTES, DE_APPS, DE_ORDENES, explica, PRIMEROS } from "../../packages/domain/src/libro-textos.ts";

const ROOT = resolve(import.meta.dirname, "../..");
// Los datos del juego viven en la web, que se comprueba con otros ajustes de TypeScript: se cargan al ejecutar y aquí se dice qué se usa de ellos.
const web = async <T>(ruta: string) => await import(pathToFileURL(join(ROOT, "apps/web/src/workspaces/world-studio-v1/live", ruta)).href) as T;
interface Zona { id: string; nombre: string; corto: string; tipo: "edificio" | "patio" | "jardin" | "exterior" | "plaza"; x: number; z: number; w: number; d: number }
const { BUILD_CATALOG } = await web<{ BUILD_CATALOG: readonly { name: string; descripcion: string; room: number }[] }>("build-catalog.ts");
const { CLAROS_BOSQUE } = await web<{ CLAROS_BOSQUE: readonly { id: string; nombre: string; capa: "isla" | "raices"; escena: string; vecinos: readonly { nombre: string; oficio: string; frase: string }[] }[] }>("bosque.ts");
const { EXCURSIONES_BOSQUE } = await web<{ EXCURSIONES_BOSQUE: readonly { id: string; nombre: string; entrada: string; llegas: string; paradas: readonly { nombre: string; hallazgo: string }[] }[] }>("bosque-excursiones.ts");
const { CRIATURAS, PORTES } = await web<{ CRIATURAS: readonly { id: string; nombre: string; clase: string; forma: string }[]; PORTES: Record<string, { medio: "tierra" | "aire" | "agua"; vel: number; gesto: string; vado: number }> }>("campus/criaturas-datos.ts");
const { VECINOS } = await web<{ VECINOS: readonly { id: string; nombre: string; papel: string; sitio: string }[] }>("campus/gente-datos.ts");
const { ZONAS } = await web<{ ZONAS: readonly Zona[] }>("campus/plano.ts");
const { questsForWorld } = await web<{ questsForWorld: (semilla: number) => readonly { id: string; title: string; intro: string; steps: readonly { text: string }[] }[] }>("quests.ts");
const { SOUND_LIBRARY } = await web<{ SOUND_LIBRARY: readonly { nombre: string; descripcion: string; categoria: string }[] }>("sound-rules.ts");
const { sitiosDelMundo } = await web<{ sitiosDelMundo: (semilla: number, campus: boolean) => readonly { nombre: string }[] }>("viaje.ts");
/** Lo que no es programa vivo, o no debe leerse: historia, dependencias, resultados y cualquier archivo de claves. */
const SALTA = /(^|\/)(node_modules|dist|\.git|\.claude|coverage|legacy|vendor|\.vite|\.cache|unused)(\/|$)|(^|\/)\.env|\.(pem|crt|key)$/;
const LEE = /\.(tsx?|[mc]?js|py|sh|css|html|md|ya?ml|json|sql|toml)$|(^|\/)Dockerfile[^/]*$/;
function anda(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const p = dir ? `${dir}/${e.name}` : e.name; if (SALTA.test(p) || e.isSymbolicLink()) continue;
    if (e.isDirectory()) anda(p, out); else if (LEE.test(p) && statSync(join(ROOT, p)).size < 1_500_000 && !/pnpm-lock|package-lock/.test(p)) out.push(p);
  }
  return out;
}
export const CODIGO = /\.(tsx?|[mc]?js|py|sh|css|html|sql)$/;
const esPrueba = (f: string) => /(^|\/)tests?\/|\.test\.[mc]?[jt]sx?$/.test(f);
const limpia = (s: string) => s.replace(/\s+/g, " ").trim();
const corta = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, "")}…`);
const celda = (s: string) => limpia(s).replaceAll("|", "/");
const tabla = (cabeza: string[], filas: string[][]) => filas.length ? `| ${cabeza.join(" | ")} |\n|${cabeza.map(() => "---").join("|")}|\n${filas.map((f) => `| ${f.map(celda).join(" | ")} |`).join("\n")}` : "";
const enlace = (id: string, texto: string) => `[[${id}|${texto.replace(/[[\]|]/g, " ")}]]`;
const lista = (xs: readonly string[]) => xs.map((x) => `- ${x}`).join("\n");
const partes = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join("\n\n");
/** «// ETIQUETA_V1 - explica» → «explica». */
const sinEtiqueta = (s: string) => limpia(s.split("\n").map((l) => l.replace(/^\s*(\/\*\*?|\*\/|\*|\/\/+|#+)\s?/, "").replace(/\*\/\s*$/, "")).join(" ")).replace(/^(?:[A-Z][A-Z0-9_]*(?:_[A-Z0-9]+)+\s*[-—–:.]*\s*)+/, "").replace(/^[-—=\s]+|[-—=\s]+$/g, "");

/** La primera línea de una receta, sin su etiqueta. */
const sirve = (d: string) => d.split("\n")[0]!.replace(/^Para qué sirve:\s*/, "");

interface Funcion { nombre: string; firma: string; explica: string; linea: number; publica: boolean }
interface Ficha { resumen: string; usa: string[]; funciones: Funcion[]; rutas: { metodo: string; ruta: string; linea: number; explica: string }[]; montajes: { ruta: string; funcion: string }[]; importa: Map<string, string>; variables: Map<string, number>; cajas: Set<string>; textos: string[]; ordenes: { nombre: string; que: string; datos: string[][]; linea: number }[]; pruebas: string[]; lineas: number }

export async function generar(version = ""): Promise<Libro> {
  const todos = anda(""), conocidos = new Set(todos), codigo = todos.filter((f) => CODIGO.test(f)), fuente = new Map(todos.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
  const resumenes = (JSON.parse(fuente.get("docs/mapa/codigo/resumenes.json") ?? "{}") as { archivos?: Record<string, string>; carpetas?: Record<string, string> });
  const PACKS: [string, string][] = [["@agente/domain/", "packages/domain/src/"], ["@agente/domain", "packages/domain/src/index"], ["@agente/integrations/", "packages/integrations/src/"], ["@agente/integrations", "packages/integrations/src/index"], ["@agente/backends", "packages/backends/src/index"], ["@agente/workspaces", "packages/workspaces/src/index"]];
  const lleva = (desde: string, spec: string) => {
    const pack = PACKS.find(([p]) => spec === p || (p.endsWith("/") && spec.startsWith(p))); if (!pack && !spec.startsWith(".")) return undefined;
    const base = pack ? pack[1] + spec.slice(pack[0].length) : normalize(join(dirname(desde), spec.split("?")[0]!)).replaceAll("\\", "/");
    return [base, base.replace(/\.(m?)js$/, ".$1ts"), base.replace(/\.js$/, ".tsx")].flatMap((b) => ["", ".ts", ".tsx", ".js", ".mjs", "/index.ts", "/index.tsx"].map((e) => b + e)).find((p) => conocidos.has(p));
  };
  const paginas: PaginaLibro[] = [], ids = new Set<string>();
  const pon = (p: PaginaLibro) => { if (ids.has(p.id)) return; ids.add(p.id); paginas.push({ ...p, titulo: limpia(p.titulo), resumen: corta(limpia(p.resumen), 260).replace(/^\p{Ll}/u, (l) => l.toUpperCase()) }); };

  // ───────── Leer cada archivo de código ─────────
  const fichas = new Map<string, Ficha>(), usadoPor = new Map<string, string[]>();
  for (const f of codigo) {
    const t = fuente.get(f)!, x: Ficha = { resumen: "", usa: [], funciones: [], rutas: [], montajes: [], importa: new Map(), variables: new Map(), cajas: new Set(), textos: [], ordenes: [], pruebas: [], lineas: t.split("\n").length };
    fichas.set(f, x);
    const cabeza = /^\uFEFF?(?:#!.*\n)?\s*((?:[ \t]*(?:\/\/|#).*\n?)+|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|"""[\s\S]*?""")/.exec(t)?.[1];
    x.resumen = resumenes.archivos?.[f] ?? (cabeza ? corta(sinEtiqueta(cabeza.replace(/<!--|-->|"""/g, "")), 700) : "");
    x.resumen = x.resumen.replace(/^\p{Ll}/u, (l) => l.toUpperCase());
    for (const m of t.matchAll(/process\.env(?:\.([A-Z][A-Z0-9_]+)|\[["']([A-Z][A-Z0-9_]+)["']\])|\benv\.([A-Z][A-Z0-9_]{3,})\b/g)) { const n = m[1] ?? m[2] ?? m[3]!; if (!x.variables.has(n)) x.variables.set(n, t.slice(0, m.index).split("\n").length); }
    if (!/\.[mc]?[jt]sx?$/.test(f)) continue;
    const s = ts.createSourceFile(f, t, ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS), linea = (n: ts.Node) => s.getLineAndCharacterOfPosition(n.getStart(s)).line + 1;
    const antes = (n: ts.Node) => { const r = ts.getLeadingCommentRanges(t, n.getFullStart()) ?? []; return r.length ? sinEtiqueta(r.slice(-3).map((c) => t.slice(c.pos, c.end)).join("\n")) : ""; };
    const texto = (n?: ts.Node): string | undefined => !n ? undefined : ts.isStringLiteralLike(n) ? n.text : ts.isTemplateExpression(n) ? n.head.text + n.templateSpans.map((q) => `…${q.literal.text}`).join("") : ts.isBinaryExpression(n) ? [texto(n.left), texto(n.right)].filter(Boolean).join("") : undefined;
    const constantes = new Map<string, string>();
    for (const n of s.statements) if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) { const v = texto(d.initializer); if (v && ts.isIdentifier(d.name)) constantes.set(d.name.text, v); }
    const firma = (n: ts.Node) => limpia(t.slice(n.getStart(s), (n as ts.FunctionLikeDeclaration).body?.getStart(s) ?? Math.min(n.end, n.getStart(s) + 400))).replace(/\s*=>\s*$|\s*=\s*$/, "");
    const apunta = (nombre: string, n: ts.Node, comentario: string, publica: boolean, fn: ts.Node = n) => x.funciones.push({ nombre, firma: corta(firma(fn), 420), explica: corta(comentario, 500), linea: linea(n), publica });
    const expuesta = (n: ts.Node) => Boolean(ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword));
    for (const n of s.statements) {
      if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) { const a = lleva(f, n.moduleSpecifier.text); if (a) { const b = n.importClause?.namedBindings; if (b && ts.isNamedImports(b)) for (const e of b.elements) x.importa.set(e.name.text, a); if (n.importClause?.name) x.importa.set(n.importClause.name.text, a); } }
      else if (ts.isFunctionDeclaration(n) && n.name) apunta(n.name.text, n, antes(n), expuesta(n));
      else if (ts.isClassDeclaration(n) && n.name) { x.funciones.push({ nombre: n.name.text, firma: `class ${n.name.text}`, explica: corta(antes(n), 500), linea: linea(n), publica: expuesta(n) }); for (const m of n.members) if ((ts.isMethodDeclaration(m) || ts.isConstructorDeclaration(m)) && m.body) apunta(`${n.name.text}.${m.name?.getText(s) ?? "constructor"}`, m, antes(m), false); }
      else if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isEnumDeclaration(n)) x.funciones.push({ nombre: n.name.text, firma: corta(limpia(n.getText(s)), 420), explica: corta(antes(n), 500), linea: linea(n), publica: expuesta(n) });
      else if (ts.isVariableStatement(n)) for (const d of n.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) { const fn = ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer); if (fn || expuesta(n) || antes(n)) x.funciones.push({ nombre: d.name.text, firma: corta(fn ? `${d.name.text} = ${firma(d.initializer)}` : limpia(d.getText(s)), fn ? 420 : 220), explica: corta(antes(n), 500), linea: linea(d), publica: expuesta(n) }); }
    }
    const mira = (n: ts.Node): void => {
      if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) { const m = n.moduleSpecifier; const a = m && ts.isStringLiteral(m) ? lleva(f, m.text) : undefined; if (a) x.usa.push(a); }
      else if (ts.isCallExpression(n)) {
        const e = n.expression, a0 = texto(n.arguments[0]);
        if (e.kind === ts.SyntaxKind.ImportKeyword && a0) { const a = lleva(f, a0); if (a) x.usa.push(a); }
        if (ts.isPropertyAccessExpression(e)) {
          const quien = e.expression.getText(s), m = e.name.text;
          if (/^(get|post|put|patch|delete|all)$/.test(m) && a0?.startsWith("/") && n.arguments.length > 1 && f.startsWith("apps/") && !esPrueba(f) && /^(app|router|routes?|api|r)$/i.test(quien)) { let q: ts.Node = n; while (q.parent && !ts.isExpressionStatement(q)) q = q.parent; x.rutas.push({ metodo: m.toUpperCase(), ruta: a0, linea: linea(n), explica: antes(q) }); }
          if (m === "route" && a0?.startsWith("/") && n.arguments[1]) { const g = n.arguments[1]; x.montajes.push({ ruta: a0, funcion: ts.isCallExpression(g) ? g.expression.getText(s) : g.getText(s) }); }
          if (/^(put|get|list|insertIfAbsent|compareAndSwap|remove|claim|count)$/.test(m) && /(db|tdb|tx|store|scoped|global)$/i.test(quien) && n.arguments.length > 1) { const k = n.arguments[1]!, v = texto(k) ?? (ts.isIdentifier(k) ? constantes.get(k.text) : undefined); if (v && /^[a-z][a-z0-9_.:-]{2,60}$/.test(v)) x.cajas.add(v); }
        }
        if (ts.isIdentifier(e) && e.text === "tool" && a0 && texto(n.arguments[1])) x.ordenes.push({ nombre: a0, que: texto(n.arguments[1])!, datos: campos(n.arguments[2], s), linea: linea(n) });
        if (/^(test|it|t\.test|describe)$/.test(e.getText(s)) && a0 && esPrueba(f)) x.pruebas.push(limpia(a0));
      } else if (ts.isObjectLiteralExpression(n) && f.startsWith("apps/server/") && !esPrueba(f)) {
        const p = (k: string) => n.properties.find((q): q is ts.PropertyAssignment => ts.isPropertyAssignment(q) && q.name.getText(s) === k)?.initializer, a = texto(p("name")), d = texto(p("description"));
        if (a && d && /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(a) && n.properties.some((q) => /^(parameters|execute)$/.test(q.name?.getText(s) ?? ""))) x.ordenes.push({ nombre: a, que: d, datos: campos(p("parameters"), s), linea: linea(n) });
      } else if (f.endsWith("x") && ts.isJsxAttribute(n) && /^(aria-label|placeholder|title|label)$/.test(n.name.getText(s))) { const i = n.initializer, v = i && ts.isJsxExpression(i) ? texto(i.expression) : texto(i); if (v && limpia(v).length > 2) x.textos.push(limpia(v)); }
      else if (f.endsWith("x") && ts.isJsxText(n)) { const v = limpia(n.text); if (v.length > 2 && /\p{L}{2}/u.test(v)) x.textos.push(v); }
      ts.forEachChild(n, mira);
    };
    mira(s);
    x.usa = [...new Set(x.usa)].filter((a) => a !== f); x.textos = [...new Set(x.textos.map((v) => v.replace(/^[…,.:;·\s]+/, "")).filter((v) => /\p{L}{2}/u.test(v)))];
    for (const a of x.usa) (usadoPor.get(a) ?? usadoPor.set(a, []).get(a)!).push(f);
  }
  const deArchivo = (f: string) => enlace(`archivo/${f}`, basename(f)), arch = (f: string, linea?: number) => `${deArchivo(f)}${linea ? ` línea ${linea}` : ""}`;

  // ───────── Empieza aquí ─────────
  for (const c of PRIMEROS) pon({ id: `empieza/${c.id}`, parte: "empieza", grupo: "Primeros pasos", titulo: c.titulo, resumen: c.resumen, cuerpo: c.cuerpo, mira: [...c.mira] });

  // ───────── Aplicaciones ─────────
  const catalogo = fuente.get("apps/web/src/workspaces/escritorio-v1/catalogo.ts")!, fuenteCatalogo = ts.createSourceFile("catalogo.ts", catalogo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS), apps: { id: string; nombre: string; busca: string }[] = [];
  const textoArg = (n: ts.Expression | undefined): string | undefined => { if (!n) return undefined; if (ts.isStringLiteralLike(n)) return n.text; if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === "txt") return textoArg(n.arguments[0]); return undefined; };
  const miraApps = (n: ts.Node): void => { if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && (n.expression.text === "va" || n.expression.text === "capa")) { const a = n.arguments, id = textoArg(a[0]), nombre = textoArg(a[1]); if (id && nombre) apps.push({ id, nombre, busca: textoArg(n.expression.text === "va" ? a[4] : a[3]) ?? "" }); } ts.forEachChild(n, miraApps); };
  miraApps(fuenteCatalogo);
  const TIPOS: Record<Campo["tipo"], string> = { texto: "Texto", largo: "Texto largo", euros: "Dinero", numero: "Número", fecha: "Fecha", correo: "Correo", telefono: "Teléfono", web: "Web", lista: "A elegir", cliente: "Un cliente" };
  const VE = { empresa: "Lo ve toda la empresa.", lo_suyo: "Cada persona ve lo suyo; quien dirige lo ve todo.", direccion: "Solo lo ve quien dirige." };
  const enPantalla = (dirs: readonly string[]) => { const fs = codigo.filter((f) => dirs.some((d) => f.startsWith(`apps/web/src/workspaces/${d}/`)) && !esPrueba(f)); return { fs, textos: [...new Set(fs.flatMap((f) => fichas.get(f)!.textos))] }; };
  for (const a of apps) {
    const m = MODULOS[a.id as ModuloId] as (typeof MODULOS)[ModuloId] | undefined, t = DE_APPS[a.id];
    if (!m && !t) throw Error(`La aplicación «${a.nombre}» (${a.id}) no tiene explicación. Escríbela en packages/domain/src/libro-textos.ts`);
    const { fs, textos } = enPantalla(m ? ["fichas-v1"] : t!.carpetas ?? []);
    const de = m ? partes(`${m.vacio} ${VE[m.ve]}`, m.ojo && `> ${m.ojo}`,
      `## Qué se guarda\n\n${tabla(["Dato", "Cómo es", "Opciones"], [[m.titulo, "El título", ""], ...m.campos.map((c) => [c.nombre, TIPOS[c.tipo], c.opciones?.join(", ") ?? ""])])}`,
      `## Por dónde pasa\n\n${tabla(["Estado", "Qué significa"], m.estados.map((e) => [e, [m.decide.includes(e) ? "Solo lo pone quien dirige; un agente nunca" : "Lo puede poner cualquiera que lo vea", m.cerrados.includes(e) ? "ya no pide trabajo" : ""].filter(Boolean).join("; ")]))}`,
      m.fijos?.length ? `Después de decidido ya no cambia: ${m.fijos.map((x) => m.campos.find((c) => c.id === x)?.nombre ?? x).join(", ")}.` : "", m.repite ? "Se repite cada cierto tiempo: al marcarlo como hecho, se apunta la próxima fecha." : "",
      `## Qué le puedes decir a un agente\n\n${lista([`«Apunta ${/a$/.test(m.uno) ? "una" : "un"} ${m.uno}»`, `«Enséñame ${m.nombre.toLowerCase()}»`, `«¿Qué hay pendiente en ${m.nombre.toLowerCase()}?»`])}\n\nUn agente busca, crea y cambia. No aprueba, firma, paga ni archiva.`) : explica(t!);
    pon({ id: `app/${a.id}`, parte: "apps", grupo: m ? "Fichas de la empresa" : "Aplicaciones", titulo: a.nombre, resumen: m?.vacio ?? t!.que, app: a.id, palabras: a.busca,
      cuerpo: partes(de, textos.length > 0 && `## Todo lo que pone en la pantalla\n\nBotones, avisos y textos, tal como están en el programa:\n\n${lista(textos.slice(0, 260))}`),
      tecnico: fs.length ? `## Archivos de esta pantalla\n\n${lista(fs.map((f) => `${deArchivo(f)} — ${fichas.get(f)!.resumen || "Sin explicación"}`))}` : undefined, mira: [m ? "app/clientes" : "empieza/diez-minutos", "app/tareas"].filter((x) => x !== `app/${a.id}`) });
  }
  pon({ id: "app/modelos", parte: "apps", grupo: "Aplicaciones", titulo: "Modelos IA", resumen: "Una aplicación por cada casa de modelos, para hablar con el modelo tal como sale de fábrica.", palabras: APPS_MODELO.map((a) => `${a.nombre} ${a.casa} ${a.busca}`).join(" "), mira: ["empieza/gasto"],
    cuerpo: partes("Cada casa tiene su aplicación, con sus chats, proyectos y ajustes. Aquí no habla un agente de Agntia, sino el modelo.", ...APPS_MODELO.map((a) => `## ${a.nombre} (${a.casa})\n\n${tabla(["Modelo", "Precio", "Para qué", "Fotos"], a.modelos.map((m) => [m.nombre, NIVELES[m.nivel], m.nota, m.fotos ? "Sí" : "No"]))}`)) });

  // ───────── Agentes, órdenes y recetas ─────────
  const equipo = JSON.parse(fuente.get("clientes/agntia/team.json") ?? "{\"personas\":[]}") as { personas: { id: string; sopIds?: string[] }[] };
  const ordenes = [...fichas].flatMap(([f, x]) => (f.startsWith("apps/server/src/") && !esPrueba(f) ? x.ordenes.map((o) => ({ ...o, f })) : []));
  for (const [id, nombre] of Object.entries(NAMES)) {
    const suyas = new Set(equipo.personas.find((p) => p.id === id || p.id === id.split("-")[0])?.sopIds ?? []), recetas = agencySops.filter((s) => suyas.has(s.id));
    pon({ id: `agente/${id}`, parte: "agentes", grupo: "Quién es quién", titulo: nombre, resumen: DE_AGENTES[id]!.que, mira: ["empieza/hablar", "empieza/aprobar", ...recetas.slice(0, 3).map((r) => `receta/${r.id}`)],
      tecnico: recetas.length ? `## Sus procedimientos\n\n${lista(recetas.map((r) => `${enlace(`receta/${r.id}`, r.name)}${(PRIMERAS as readonly string[]).includes(r.id) ? "" : " · escrito, sin cargar todavía"} — ${sirve(r.description)}`))}` : undefined,
      cuerpo: partes(explica(DE_AGENTES[id]!), "Comparte memoria con los demás y tiene las mismas herramientas para manejar las aplicaciones. Las suyas de verdad son su oficio y su manera de hablar.") });
  }
  const humana = (id: string) => { const t = DE_ORDENES[id]; if (!t) throw Error(`La orden «${id}» no tiene explicación. Escríbela en packages/domain/src/libro-textos.ts`); return t; };
  for (const o of ordenes) pon({ id: `orden/${o.nombre}`, parte: "agentes", grupo: "Lo que saben hacer", titulo: humana(o.nombre)[0], resumen: humana(o.nombre)[1], palabras: o.nombre, fuente: `${o.f}:${o.linea}`, mira: ["empieza/quien-hace-que", "empieza/aprobar"], cuerpo: humana(o.nombre)[1],
    tecnico: partes(`Nombre interno \`${o.nombre}\`. Está en ${arch(o.f, o.linea)}.`, `**Lo que lee el modelo:** ${o.que}`, o.datos.length > 0 && `## Qué necesita saber\n\n${tabla(["Dato", "Cómo es", "Explicación"], o.datos)}`) });
  for (const r of agencySops) pon({ id: `receta/${r.id}`, parte: "recetas", grupo: r.category || "Procedimientos", titulo: r.name, resumen: sirve(r.description), interna: true, mira: ["empieza/aprobar", "app/tareas"],
    cuerpo: partes((PRIMERAS as readonly string[]).includes(r.id) ? "Está entre los que se han cargado: se puede pedir hablando." : "> Está escrito, pero aún no se ha cargado en la empresa.", r.description.replace(/^([^:\n]{4,40}):/gm, "**$1:**").replace(/\n/g, "\n\n"), `**Cómo empieza:** ${{ manual: "cuando alguien lo pide", api: "cuando alguien lo pide", schedule: "a su hora", cron: "a su hora", event: "cuando pasa algo" }[r.trigger.type as string] ?? r.trigger.type}.`, `## Pasos\n\n${r.steps.map((s, i) => `${i + 1}. **${s.title}**${"approval" in s && s.approval ? " (espera tu sí)" : ""}${s.prompt ? `. ${corta(limpia(s.prompt), 420)}` : ""}`).join("\n")}`), tecnico: tabla(["Paso", "Herramienta", "Obligatorio"], r.steps.map((s) => [s.title, String(s.tool ?? ""), s.required === false ? "No" : "Sí"])) });
  const registro = new CapabilityRegistry(); bootstrapCapabilities(registro);
  const HACE = { read: "Solo mira", write: "Cambia algo dentro", external_write: "Cambia algo fuera", notification: "Avisa" }, RIESGO = { low: "bajo", medium: "medio", high: "alto", critical: "muy alto" };
  for (const c of await registro.list()) pon({ id: `capacidad/${c.id}`, parte: "agentes", grupo: "Lo que hacen en un trabajo", titulo: humana(c.id)[0], resumen: humana(c.id)[1], palabras: c.id, mira: ["empieza/quien-hace-que", "empieza/aprobar"], fuente: "apps/server/src/engine/capabilities/bootstrap.ts",
    cuerpo: partes(humana(c.id)[1], `**Riesgo:** ${RIESGO[c.risk]}.`, c.sideEffects.length > 0 && `## Qué efecto tiene\n\n${tabla(["Efecto", "Sobre qué", "¿Se deshace?"], c.sideEffects.map((e) => [HACE[e.kind], e.target, e.reversible ? "Sí" : "No"]))}`), tecnico: partes(`Nombre interno \`${c.id}\`, versión ${c.version}.`, `\`\`\`\n${corta(JSON.stringify(c, null, 1), 3500)}\n\`\`\``) });

  // ───────── El juego ─────────
  const juego = (id: string, grupo: string, titulo: string, resumen: string, cuerpo: string, fuente: string) => pon({ id: `juego/${id}`, parte: "juego", grupo, titulo, resumen, cuerpo, fuente, mira: ["app/gaming", "juego/mapa"].filter((x) => x !== `juego/${id}`) });
  const G = "apps/web/src/workspaces/world-studio-v1/live/", SEED = 20261225;
  juego("mapa", "El mundo", "El mapa y el teletransporte", "Tocas un punto y apareces allí con una explosión de aura.", partes("El botón morado abre el menú; dentro está **Mapa**. Hay dos: todo el mundo y el campus. Toca cualquier punto. Si tocas agua, sales en la orilla.", `## Sitios con nombre\n\n${lista(sitiosDelMundo(SEED, true).map((s) => s.nombre))}`), `${G}viaje.ts`);
  for (const z of ZONAS) juego(`zona-${z.id}`, "Campus", z.nombre, `${{ edificio: "Un edificio", patio: "Un patio", jardin: "Un jardín", exterior: "Una zona al aire libre", plaza: "Una plaza" }[z.tipo]} del campus, de ${z.w} por ${z.d} metros.`, `En el mapa sale como «${z.corto}». Está ${z.x < -60 ? "al oeste, hacia la entrada" : z.x > 60 ? "al este, hacia el lago" : "en el centro"}${z.z < -40 ? " y al norte" : z.z > 40 ? " y al sur" : ""}.`, `${G}campus/plano.ts`);
  for (const c of CRIATURAS) { const p = PORTES[c.forma]!; juego(`criatura-${c.id}`, "Criaturas", c.nombre, `${c.clase}. Se mueve por ${{ tierra: "tierra", aire: "el aire", agua: "el agua" }[p.medio]}.`, partes(`${c.nombre} es ${c.clase.toLowerCase()}. Se puede montar y llamar desde **Criaturas**, en el menú.`, tabla(["Dato", "Cuánto"], [["Velocidad", `${p.vel} metros por segundo`], ["Su gesto", p.gesto], ["Hasta dónde le cubre el agua", `${p.vado} metros`]])), `${G}campus/criaturas-datos.ts`); }
  for (const v of VECINOS) juego(`vecino-${v.id}`, "Vecinos", v.nombre, v.papel, `${v.nombre} vive en el campus. ${v.papel}. Suele estar en: ${ZONAS.find((z) => z.id === v.sitio)?.nombre ?? v.sitio}.`, `${G}campus/gente-datos.ts`);
  for (const q of questsForWorld(SEED)) juego(`mision-${q.id}`, "Misiones", q.title, q.intro, `${q.intro}\n\n## Pasos\n\n${q.steps.map((s, i) => `${i + 1}. ${s.text}`).join("\n")}`, `${G}quests.ts`);
  for (const c of CLAROS_BOSQUE) juego(`claro-${c.id}`, "El bosque", c.nombre, c.escena, partes(c.escena, c.vecinos.length > 0 && `## Quién hay\n\n${lista(c.vecinos.map((v) => `**${v.nombre}**, ${v.oficio.toLowerCase()}: «${v.frase}»`))}`, c.capa === "raices" ? "Está bajo tierra, entre las raíces." : "Está en la isla."), `${G}bosque.ts`);
  for (const e of EXCURSIONES_BOSQUE) juego(`excursion-${e.id}`, "El bosque", e.nombre, e.llegas, `Se entra con «${e.entrada}». ${e.llegas}\n\n${e.paradas.map((p, i) => `${i + 1}. **${p.nombre}.** ${p.hallazgo}`).join("\n")}`, `${G}bosque-excursiones.ts`);
  juego("construir", "El mundo", "Todo lo que se puede construir", `${BUILD_CATALOG.length} piezas para poner con un toque.`, tabla(["Pieza", "Qué es", "Sitio que ocupa"], BUILD_CATALOG.map((b) => [b.name, b.descripcion, `${b.room} m`])), `${G}build-catalog.ts`);
  juego("sonidos", "El mundo", "Todos los sonidos", `${SOUND_LIBRARY.length} sonidos hechos con ondas, sin archivos de nadie.`, tabla(["Sonido", "Cuándo suena", "Tipo"], SOUND_LIBRARY.map((x) => [x.nombre, x.descripcion, x.categoria])), `${G}sound-rules.ts`);

  // ───────── Documentos: cada apartado es una página ─────────
  const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "inicio";
  const fila = (f: string) => ["docs/manual/", "docs/mapa/", "docs/pendientes/", "docs/coherencia/"].findIndex((d) => f.startsWith(d)) >>> 0;
  const docs = todos.filter((f) => f.endsWith(".md") && !f.startsWith("docs/mapa/codigo/") && f !== "docs/mapa/CODIGO.md").sort((a, b) => fila(a) - fila(b));
  for (const f of docs) {
    const trozos: { titulo: string; lineas: string[] }[] = [{ titulo: "", lineas: [] }]; let valla = false;
    for (const l of fuente.get(f)!.split("\n")) { if (/^\s*```/.test(l)) valla = !valla; const h = !valla && /^(#{1,2})\s+(.+)$/.exec(l); if (h && h[1] === "#" && !trozos[0]!.titulo) trozos[0]!.titulo = limpia(h[2]!); else if (h && h[1] === "##") trozos.push({ titulo: limpia(h[2]!), lineas: [] }); else trozos.at(-1)!.lineas.push(l); }
    const nombre = trozos[0]!.titulo.replace(/[*`]/g, "") || basename(f, ".md"), manual = f.startsWith("docs/manual/") && !f.includes("/resources/"), parte = f === "CHANGELOG.md" ? "historia" : "documentos", raiz = `doc/${f}`, usados = new Set<string>();
    const hijas = trozos.slice(1).map((t) => { let s = slug(t.titulo); while (usados.has(s)) s += "-2"; usados.add(s); return { ...t, id: `${raiz}#${s}` }; });
    // Los enlaces del documento llevan a la página del libro si existe; si no, se quedan en texto.
    const cose = (ls: string[]) => ls.join("\n").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t: string, u: string) => {
      if (/^https?:/.test(u)) return `${t} (${u})`; const [p, h] = u.split("#"), a = p ? normalize(join(dirname(f), decodeURIComponent(p))).replaceAll("\\", "/").replace(/\/$/, "") : f;
      return conocidos.has(a) ? enlace(a.endsWith(".md") ? `doc/${a}${h ? `#${slug(decodeURIComponent(h))}` : ""}` : `archivo/${a}`, t.replace(/`/g, "")) : enlace(`carpeta/${a}`, t.replace(/`/g, "")); }).replace(/<!--[\s\S]*?-->/g, "").trim();
    const grupo = manual ? "Manual" : f.startsWith("docs/mapa/") ? "Mapa" : f.startsWith("docs/pendientes/") || f.startsWith("docs/coherencia/") ? "Lo que falta y lo pensado" : f === "CHANGELOG.md" ? "Cambios" : "Otros documentos";
    const intro = cose(trozos[0]!.lineas), frase = (c: string) => corta(limpia(c.replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, "$1").replace(/^\s*(?:[-*]|\d+\.)\s+/gm, "").replace(/[#*`>|]|---+/g, " ")), 240);
    pon({ id: raiz, parte, grupo, titulo: nombre, resumen: frase(intro) || nombre, cuerpo: partes(intro, hijas.length > 0 && `## Apartados\n\n${lista(hijas.map((h) => enlace(h.id, h.titulo.replace(/[*`]/g, ""))))}`), fuente: f, interna: true, mira: hijas.slice(0, 4).map((h) => h.id) });
    hijas.forEach((h, i) => { const c = cose(h.lineas); pon({ id: h.id, parte, grupo, titulo: `${h.titulo.replace(/[*`]/g, "")}`, resumen: frase(c) || `Apartado de ${nombre}`, cuerpo: partes(`De ${enlace(raiz, nombre)}`, c), fuente: f, interna: true, mira: [raiz, hijas[i + 1]?.id, hijas[i - 1]?.id].filter((x): x is string => Boolean(x)) }); });
  }

  // ───────── Por dentro ─────────
  const interna = (p: Omit<PaginaLibro, "parte" | "interna">) => pon({ ...p, parte: "dentro", interna: true });
  const prefijos = new Map<string, string[]>();
  for (const [f, x] of fichas) for (const m of x.montajes) { const d = x.importa.get(m.funcion) ?? (x.funciones.some((q) => q.nombre === m.funcion) ? f : undefined); if (d) (prefijos.get(d) ?? prefijos.set(d, []).get(d)!).push(m.ruta); }
  const rutasDe = new Map<string, string[]>();
  for (const [f, x] of fichas) for (const r of x.rutas) for (const pre of r.ruta.startsWith("/api") ? [""] : prefijos.get(f) ?? [""]) {
    const ruta = `${pre}${r.ruta === "/" && pre ? "" : r.ruta}`, id = `ruta/${r.metodo} ${ruta}`, tema = /^\/(?:api\/)?([^/:]+)/.exec(ruta)?.[1] ?? "raíz";
    interna({ id: ids.has(id) ? `${id} (${basename(f)}:${r.linea})` : id, grupo: "Rutas del servidor", titulo: `${r.metodo} ${ruta}`, resumen: r.explica || `${{ GET: "Lee", POST: "Crea o hace", PUT: "Guarda", PATCH: "Cambia", DELETE: "Borra", ALL: "Atiende" }[r.metodo] ?? "Atiende"} en «${tema}». Está en ${basename(f)}.`, cuerpo: partes(r.explica, `La atiende ${arch(f, r.linea)}. ${fichas.get(f)!.resumen}`), fuente: `${f}:${r.linea}`, mira: [`archivo/${f}`] });
    (rutasDe.get(f) ?? rutasDe.set(f, []).get(f)!).push(ids.has(id) ? id : "");
  }
  const tipos = fuente.get("apps/server/src/engine/events/types.ts") ?? "", avisos = [...new Set([...tipos.matchAll(/^\s*(?:\/\/.*\n\s*)?.*$/gm)].flatMap((m) => [...m[0].matchAll(/"([a-z][\w]*(?:\.[\w-]+)+)"/g)].map((q) => q[1]!)))];
  for (const a of avisos) { const donde = codigo.filter((f) => !f.endsWith("events/types.ts") && fuente.get(f)!.includes(`"${a}"`)), vivo = donde.filter((f) => !esPrueba(f)); interna({ id: `aviso/${a}`, grupo: "Avisos del diario", titulo: a, resumen: vivo.length ? `Aviso que se nombra en ${vivo.length} ${vivo.length === 1 ? "archivo" : "archivos"} del programa.` : "Está definido, pero ningún archivo del programa lo nombra.", cuerpo: partes("Un aviso es un apunte que queda en el diario cuando pasa algo.", vivo.length > 0 && `## Dónde sale\n\n${lista(vivo.map((f) => deArchivo(f)))}`, donde.length > vivo.length && `## Pruebas que lo miran\n\n${lista(donde.filter(esPrueba).map((f) => deArchivo(f)))}`), fuente: "apps/server/src/engine/events/types.ts", mira: vivo.slice(0, 4).map((f) => `archivo/${f}`) }); }
  const variables = new Map<string, { f: string; l: number }[]>(); for (const [f, x] of fichas) if (!esPrueba(f)) for (const [n, l] of x.variables) (variables.get(n) ?? variables.set(n, []).get(n)!).push({ f, l });
  const parrafos = docs.flatMap((f) => fuente.get(f)!.split("\n").filter((l) => /[A-Z]{3,}_/.test(l)).map((l) => ({ f, l })));
  for (const [n, d] of variables) { const dice = parrafos.filter((p) => new RegExp(`\\b${n}\\b`).test(p.l)).slice(0, 6); interna({ id: `interruptor/${n}`, grupo: "Interruptores", titulo: n, resumen: dice[0] ? corta(limpia(dice[0].l.replace(/[|*`]/g, " ")), 230) : "Ajuste del servidor. Ningún documento lo explica todavía.", cuerpo: partes("Un interruptor es un ajuste del servidor. Aquí sale su nombre y dónde se usa, nunca su valor.", dice.length > 0 && `## Qué dicen los documentos\n\n${lista(dice.map((p) => `${corta(limpia(p.l.replace(/^[\s|*-]+/, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replaceAll("|", " · ")), 420)} (${enlace(`doc/${p.f}`, basename(p.f))})`))}`, `## Dónde se lee\n\n${lista(d.map((q) => arch(q.f, q.l)))}`), mira: d.slice(0, 4).map((q) => `archivo/${q.f}`) }); }
  const cajas = new Map<string, string[]>(); for (const [f, x] of fichas) if (!esPrueba(f)) for (const k of x.cajas) (cajas.get(k) ?? cajas.set(k, []).get(k)!).push(f);
  for (const [k, fs] of cajas) interna({ id: `caja/${k}`, grupo: "Cajas de datos", titulo: k, resumen: `Dónde se guarda «${k}». La usan ${fs.length} ${fs.length === 1 ? "archivo" : "archivos"}.`, cuerpo: `Una caja es un tipo de cosa guardada en la base de datos. Aquí sale quién la usa, nunca su contenido.\n\n${lista(fs.map((f) => `${deArchivo(f)} — ${corta(fichas.get(f)!.resumen, 160)}`))}`, mira: fs.slice(0, 4).map((f) => `archivo/${f}`) });
  for (const f of codigo) {
    const x = fichas.get(f)!, quien = usadoPor.get(f) ?? [], vivos = quien.filter((q) => !esPrueba(q)), pruebas = quien.filter(esPrueba), rutas = (rutasDe.get(f) ?? []).filter(Boolean);
    if (esPrueba(f) && x.pruebas.length) { pon({ id: `archivo/${f}`, parte: "garantias", grupo: f.split("/").slice(0, 2).join("/"), titulo: basename(f), resumen: x.resumen || x.pruebas[0]!, cuerpo: partes(x.resumen, `## Lo que comprueba\n\n${lista(x.pruebas)}`, x.usa.length > 0 && `## Sobre qué\n\n${lista(x.usa.map((u) => deArchivo(u)))}`), fuente: f, interna: true, mira: x.usa.slice(0, 5).map((u) => `archivo/${u}`) }); continue; }
    const publicas = x.funciones.filter((q) => q.publica), resto = x.funciones.filter((q) => !q.publica), fn = (q: Funcion) => `**${q.nombre}** · línea ${q.linea}${q.explica ? `\n${q.explica}` : ""}\n\n\`\`\`\n${q.firma}\n\`\`\``;
    interna({ id: `archivo/${f}`, grupo: `Archivos de ${f.split("/").slice(0, f.startsWith("apps/web/src/") ? 4 : 2).join("/").replace(/\/[^/]*\.[a-z]+$/, "")}`, titulo: basename(f), resumen: x.resumen || (publicas.length ? `Ofrece ${publicas.slice(0, 5).map((q) => q.nombre).join(", ")}.` : `Archivo de ${dirname(f)}.`), palabras: x.funciones.map((q) => q.nombre).join(" ").slice(0, 3000), fuente: f, mira: [...x.usa.slice(0, 3), ...vivos.slice(0, 3)].map((u) => `archivo/${u}`),
      cuerpo: partes(x.resumen || "El archivo no lleva explicación escrita.", `\`${f}\` · ${x.lineas} líneas`, vivos.length > 0 ? `## Quién lo usa\n\n${lista(vivos.map((u) => deArchivo(u)))}` : "Ningún otro archivo del programa lo importa: se arranca aparte o está sin conectar.", x.usa.length > 0 && `## Qué usa\n\n${lista(x.usa.map((u) => `${deArchivo(u)} — ${corta(fichas.get(u)?.resumen ?? "", 120)}`))}`,
        rutas.length > 0 && `## Rutas que atiende\n\n${lista(rutas.map((r) => enlace(r, r.slice(5))))}`, x.variables.size > 0 && `## Interruptores que lee\n\n${lista([...x.variables.keys()].map((v) => enlace(`interruptor/${v}`, v)))}`, x.cajas.size > 0 && `## Cajas de datos\n\n${lista([...x.cajas].map((k) => enlace(`caja/${k}`, k)))}`,
        pruebas.length > 0 && `## Pruebas\n\n${lista(pruebas.map((u) => deArchivo(u)))}`, x.textos.length > 0 && `## Textos que enseña\n\n${lista(x.textos)}`, publicas.length > 0 && `## Lo que ofrece\n\n${publicas.map(fn).join("\n\n")}`, resto.length > 0 && `## Por dentro\n\n${resto.map(fn).join("\n\n")}`) });
  }
  const dirs = new Map<string, string[]>(); for (const f of codigo) { const d = dirname(f); (dirs.get(d) ?? dirs.set(d, []).get(d)!).push(f); }
  for (const [d, fs] of dirs) interna({ id: `carpeta/${d}`, grupo: "Carpetas", titulo: d, resumen: resumenes.carpetas?.[d] ?? `${fs.length} archivos.`, cuerpo: partes(resumenes.carpetas?.[d], lista(fs.map((f) => `${deArchivo(f)} — ${corta(fichas.get(f)!.resumen || "Sin explicación", 200)}`))), mira: [...dirs.keys()].filter((o) => dirname(o) === d || o === dirname(d)).slice(0, 5).map((o) => `carpeta/${o}`) });

  // Un enlace a algo que no existe se queda en texto: el libro no tiene puertas que no abren.
  const sana = (t: string) => t.replace(/[\w.+-]+@(gmail|outlook|hotmail|agntiapro)\.\w+/g, "(un correo)").replace(/\[\[([^|\]]+)\|([^\]]*)\]\]/g, (todo, id: string, texto: string) => (ids.has(id) ? todo : ids.has(id.split("#")[0]!) ? `[[${id.split("#")[0]}|${texto}]]` : texto));
  const orden = new Map(PARTES.map((p, i) => [p.id as string, i]));
  for (const p of paginas) { p.cuerpo = sana(p.cuerpo); p.resumen = sana(p.resumen); if (p.tecnico) p.tecnico = sana(p.tecnico); else delete p.tecnico; p.mira = [...new Set(p.mira)].filter((m) => ids.has(m) && m !== p.id); }
  paginas.sort((a, b) => orden.get(a.parte)! - orden.get(b.parte)!);
  return { version, hecho: new Date().toISOString(), archivos: todos.filter((f) => CODIGO.test(f) || f.endsWith(".md")), paginas };
}

/** Los datos que pide una herramienta, leídos de su z.object. */
function campos(n: ts.Node | undefined, s: ts.SourceFile): string[][] {
  if (!n) return [];
  let objeto: ts.ObjectLiteralExpression | undefined;
  const busca = (q: ts.Node): void => { if (objeto) return; if (ts.isCallExpression(q) && /^z\.(object|strictObject)$/.test(q.expression.getText(s)) && q.arguments[0] && ts.isObjectLiteralExpression(q.arguments[0])) { objeto = q.arguments[0]; return; } ts.forEachChild(q, busca); };
  busca(n);
  return (objeto?.properties ?? []).flatMap((p) => {
    if (!ts.isPropertyAssignment(p) && !ts.isShorthandPropertyAssignment(p)) return [];
    const t = ts.isPropertyAssignment(p) ? p.initializer.getText(s) : "", como = /z\.enum\(\[([^\]]*)\]/.exec(t)?.[1]?.replace(/"/g, "") ?? (/z\.array/.test(t) ? "Una lista" : /z\.number/.test(t) ? "Un número" : /z\.boolean/.test(t) ? "Sí o no" : /z\.uuid/.test(t) ? "Un identificador" : /z\.record/.test(t) ? "Varios datos" : "Texto");
    return [[p.name.getText(s), `${como}${/\.optional\(\)/.test(t) ? " (si hace falta)" : ""}`, /\.describe\((["'`])((?:(?!\1).)*)\1/.exec(t)?.[2] ?? ""]];
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const salida = resolve(process.argv[2] ?? "dist/libro/libro.json"), libro = await generar(process.env.AGENTE_REVISION ?? "");
  mkdirSync(dirname(salida), { recursive: true }); const t = JSON.stringify(libro); writeFileSync(salida, t);
  console.log(`El libro: ${libro.paginas.length.toLocaleString("es-ES")} páginas, ${(t.length / 1e6).toFixed(1)} MB`); for (const p of PARTES) console.log(`  ${p.titulo}: ${libro.paginas.filter((x) => x.parte === p.id).length}`);
}
