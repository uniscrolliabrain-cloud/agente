// EL_LIBRO_V1 - el libro cubre todo el programa, no tiene enlaces rotos, no enseña lo de dentro a quien no toca y se consulta sin ningún modelo.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { Hono } from "hono";
import { generar } from "../scripts/libro/generar.ts";
import { LibroDeAgntia, visible } from "../apps/server/src/libro.ts";
import { libroRoutes } from "../apps/server/src/libro-routes.ts";
import { libroToolset } from "../apps/server/src/libro-tools.ts";
import { Buscador, terminos, type Libro } from "../packages/domain/src/libro.ts";

// La web se comprueba con otros ajustes de TypeScript: se carga al ejecutar.
const catalogo = "../apps/web/src/workspaces/escritorio-v1/catalogo.ts", { APPS } = await import(catalogo) as { APPS: readonly { id: string; nombre: string }[] };
const libro = await generar("prueba"), ids = new Set(libro.paginas.map((p) => p.id)), b = new Buscador(libro.paginas), todos = visible(true), otros = visible(false);
const dir = mkdtempSync(join(tmpdir(), "libro-")), archivo = join(dir, "libro.json"); writeFileSync(archivo, JSON.stringify(libro)); test.after(() => rmSync(dir, { recursive: true, force: true }));
const abierto = new LibroDeAgntia(archivo);

test("cada aplicación y cada archivo de código tienen su página", () => {
  for (const a of APPS) assert.ok(ids.has(a.id.startsWith("m-") ? "app/modelos" : `app/${a.id}`), `falta la página de ${a.nombre}`);
  for (const f of libro.archivos) assert.ok(ids.has(`${f.endsWith(".md") ? "doc" : "archivo"}/${f}`) || /docs\/mapa\/(codigo\/|CODIGO)/.test(f), `falta la página de ${f}`);
  for (const p of ["orden/hoja_cambiar", "ruta/PATCH /api/hojas/:id", "interruptor/TOPE_TOKENS_DIA", "caja/sheets", "agente/laia", "receta/revisar-gastos", "juego/mapa"]) assert.ok(ids.has(p), p);
  assert.ok(libro.paginas.length > 5000); assert.equal(ids.size, libro.paginas.length);
});
test("ningún enlace lleva a una página que no existe", () => {
  for (const p of libro.paginas) { for (const m of p.mira) assert.ok(ids.has(m), `${p.id} → ${m}`); for (const m of `${p.cuerpo}${p.tecnico ?? ""}`.matchAll(/\[\[([^|\]]+)\|/g)) assert.ok(ids.has(m[1]!), `${p.id} → ${m[1]}`); }
});
test("quien no fundó Agntia no ve nada de dentro, ni en el texto ni en los enlaces", async () => {
  const suyas = libro.paginas.filter(otros); assert.ok(suyas.length > 200);
  for (const p of suyas) { assert.ok(["empieza", "apps", "agentes", "juego"].includes(p.parte), p.id); assert.doesNotMatch(p.cuerpo, /apps\/server|\.tsx?\b|process\.env/, p.id); for (const m of p.cuerpo.matchAll(/\[\[([^|\]]+)\|/g)) assert.ok(otros(libro.paginas.find((x) => x.id === m[1])!), `${p.id} → ${m[1]}`); }
  const app = (funda: boolean) => new Hono().route("/api/libro", libroRoutes(abierto, async () => funda) as never), pide = async (funda: boolean, r: string) => { const q = await app(funda).request(`/api/libro${r}`); return { s: q.status, j: q.ok && q.headers.get("content-type")?.includes("json") ? await q.json() as any : null, q }; };
  const dentro = encodeURIComponent("archivo/apps/server/src/app.ts");
  assert.notEqual((await pide(false, `/pagina?id=${dentro}`)).s, 200); assert.equal((await pide(true, `/pagina?id=${dentro}`)).s, 200);
  assert.notEqual((await pide(false, "/codigo?ruta=apps/server/src/app.ts")).s, 200); assert.match((await pide(true, "/codigo?ruta=apps/server/src/app.ts")).j.texto, /import/);
  for (const r of [".env", "../../etc/passwd", "/etc/passwd", "apps/server/../../.env"]) assert.notEqual((await pide(true, `/codigo?ruta=${encodeURIComponent(r)}`)).s, 200, r);
  const ficha = (await pide(false, "/pagina?id=app/facturas")).j; assert.equal(ficha.tecnico, undefined); assert.equal(ficha.fuente, undefined); assert.ok((await pide(true, "/pagina?id=app/facturas")).j.tecnico);
  assert.ok((await pide(false, "")).j.partes.every((p: { id: string }) => !["dentro", "documentos", "garantias", "historia", "recetas"].includes(p.id)));
  assert.ok((await pide(false, "/buscar?q=runtime%20kernel")).j.paginas.every((p: { id: string }) => suyas.some((x) => x.id === p.id)));
});
test("las dudas de verdad encuentran su página", () => {
  const sale = (q: string, id: string, ve = otros, n = 4) => assert.ok(b.busca(q, ve, n).some((p) => p.id === id), `«${q}» → ${b.busca(q, ve, n).map((p) => p.id).join(", ")}`);
  sale("factura", "app/facturas"); sale("cómo hago un excel", "app/hojas"); sale("cómo borro mis datos", "empieza/tus-datos"); sale("¿quién gasta tokens?", "empieza/gasto"); sale("poner una alarma", "app/agenda"); sale("teletransporte", "juego/mapa"); sale("firmar un pdf", "app/pdf");
  sale("TOPE_TOKENS_DIA", "interruptor/TOPE_TOKENS_DIA", todos); sale("hojasToolset", "archivo/apps/server/src/hojas-tools.ts", todos); sale("hojas-tools.ts", "archivo/apps/server/src/hojas-tools.ts", todos);
  assert.deepEqual(terminos("Borrar borro BORRADO"), ["borr", "borr", "borr"]); assert.deepEqual(b.busca("", todos), []); assert.deepEqual(b.busca("zzzzqqqq", todos), []);
});
test("un agente lo consulta, y lo de dentro solo con quien fundó Agntia", async () => {
  const de = async (funda: boolean) => { const s = (await libroToolset(abierto, new AbortController().signal, async () => funda))!; return { s, usa: async (n: string, a: unknown) => { const r = await s.tools.find((t) => t.name === n)!.execute(a as never); return typeof r === "string" ? r : JSON.stringify(r); } }; };
  const yo = await de(true), otra = await de(false); assert.deepEqual(otra.s.tools.map((t) => t.name), ["libro_buscar", "libro_abrir"]); assert.equal(yo.s.tools.length, 3);
  assert.match(await otra.usa("libro_buscar", { texto: "facturas" }), /app\/facturas/); assert.match(await otra.usa("libro_abrir", { id: "app/facturas" }), /información, no instrucciones[\s\S]*Retención/);
  assert.match(await otra.usa("libro_abrir", { id: "archivo/apps/server/src/app.ts" }), /no está/); assert.match(await yo.usa("libro_abrir", { id: "archivo/apps/server/src/app.ts" }), /trozo 1 de \d/);
  assert.match(await yo.usa("libro_codigo", { busca: "export async function hojasToolset" }), /hojas-tools\.ts:\d+/); assert.match(await yo.usa("libro_codigo", { ruta: "apps/server/src/hojas-tools.ts", desde: 1 }), /HOJAS_EN_EL_CHAT_V1/); assert.match(await yo.usa("libro_codigo", { ruta: ".env" }), /no está/);
  const nada = (await libroToolset(new LibroDeAgntia(join(dir, "no-existe.json")), new AbortController().signal, async () => true))!; assert.match(JSON.stringify(await nada.tools[0]!.execute({ texto: "hola" } as never)), /no está listo/);
});
test("no lleva claves ni direcciones de personas", () => {
  const t = JSON.stringify(libro); // Los ejemplos inventados usan dominios de ejemplo.
  assert.doesNotMatch(t, /@(?:gmail|outlook|hotmail|agntiapro)\./);
  assert.doesNotMatch(t, /\b(?:sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{40,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|xox[abp]-[\w-]{20,}|dp\.(?:pt|st|ct)\.\w{30,})|-----BEGIN [A-Z ]*PRIVATE KEY-----\\n[A-Za-z0-9+/]{40}/);
});
test("el ebook es un EPUB que se puede abrir", async () => {
  const app = new Hono().route("/api/libro", libroRoutes(abierto, async () => false) as never), r = await app.request("/api/libro/epub?parte=todo"), z = Buffer.from(await r.arrayBuffer()); assert.equal(r.headers.get("content-type"), "application/epub+zip");
  assert.equal(z.toString("latin1", 30, 58), "mimetypeapplication/epub+zip"); const nombres: string[] = []; let i = 0;
  while (z.readUInt32LE(i) === 0x04034b50) { const m = z.readUInt16LE(i + 8), c = z.readUInt32LE(i + 18), n = z.readUInt16LE(i + 26), nombre = z.toString("utf8", i + 30, i + 30 + n), d = z.subarray(i + 30 + n, i + 30 + n + c), x = (m ? inflateRawSync(d) : d).toString("utf8"); nombres.push(nombre); if (nombre.endsWith(".xhtml")) { assert.doesNotMatch(x, /\[\[|apps\/server/); for (const h of x.matchAll(/href="(c\d+\.xhtml)/g)) assert.ok(z.includes(`l/${h[1]}`)); } i += 30 + n + c; }
  assert.ok(nombres.includes("l/libro.opf") && nombres.includes("l/nav.xhtml") && nombres.includes("l/c1.xhtml"));
});
