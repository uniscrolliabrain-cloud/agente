import test from "node:test";
import assert from "node:assert/strict";
import { fold, stem, terms, words, editDistance } from "../apps/server/src/engine/search/analyzer.ts";
import { SearchIndex, passages, snippet, type SearchDoc } from "../apps/server/src/engine/search/engine.ts";

const doc = (id: string, title: string, text: string, extra: Partial<SearchDoc> = {}): SearchDoc =>
  ({ id, kind: "archivo", project: "p", path: `${id}.md`, title, text, ...extra });

test("las tildes y la ñ son letras, no separadores", () => {
  assert.deepEqual(words("Información de la Campaña"), ["informacion", "de", "la", "campana"]);
  assert.equal(fold("ÑANDÚ"), "nandu");
});

test("singular, plural y género comparten raíz; las palabras vacías se ignoran", () => {
  assert.equal(stem("empresas"), stem("empresa"));
  assert.equal(stem("acciones"), stem("accion"));
  assert.equal(stem("ciudades"), stem("ciudad"));
  assert.deepEqual(terms("de la y el"), []);
});

test("distancia de edición con transposición", () => {
  assert.equal(editDistance("servicio", "sevricio", 2), 1);
  assert.equal(editDistance("casa", "perro", 1), 2);
});

const index = new SearchIndex([
  doc("catalogo", "Catálogo de microservicios", "# Catálogo de microservicios\n\nServicios de digitalización para pymes: reservas, presupuestos y ficha de Google."),
  doc("navidad", "Campaña de Navidad", "Publicaciones en redes sociales para diciembre."),
  doc("precios", "Ficha de oferta", "La intervención puntual tiene un precio cerrado desde 360 EUR."),
  doc("ruido", "Notas", "Microservicio suelto mencionado una vez entre muchas otras palabras ".repeat(20)),
  doc("chat-a", "Chat", "Hablamos del presupuesto del taller", { kind: "chat", owner: "ana" }),
]);

test("encuentra sin tildes, con plurales y con erratas", () => {
  assert.equal(index.search("catalogo microservicios")[0]?.id, "catalogo");
  assert.equal(index.search("catálogo microservisios")[0]?.id, "catalogo");
  assert.equal(index.search("campana navidad")[0]?.id, "navidad");
});

test("sinónimos de negocio: 'cuánto cobro' encuentra el precio", () => {
  assert.equal(index.search("cuánto cobro por una intervención")[0]?.id, "precios");
});

test("el título que coincide gana a una mención suelta repetida", () => {
  assert.equal(index.search("microservicios")[0]?.id, "catalogo");
});

test("prefijo de la última palabra: búsqueda mientras se escribe", () => {
  assert.equal(index.search("campaña navi")[0]?.id, "navidad");
});

test("los chats solo se devuelven a su dueño", () => {
  assert.equal(index.search("presupuesto taller").some(r => r.id === "chat-a"), false);
  assert.equal(index.search("presupuesto taller", { owner: "ana" })[0]?.id, "chat-a");
  assert.equal(index.search("presupuesto taller", { owner: "otro" }).some(r => r.id === "chat-a"), false);
});

test("filtra por proyecto y tipo", () => {
  assert.equal(index.search("navidad", { project: "otro" }).length, 0);
  assert.equal(index.search("navidad", { kind: "chat" }).length, 0);
});

test("pasajes respetan encabezados y el fragmento marca lo encontrado", () => {
  const ps = passages("# Uno\n\ntexto a\n\n## Dos\n\ntexto b");
  assert.deepEqual(ps.map(p => p.heading), ["Uno", "Dos"]);
  assert.match(snippet("Precio cerrado desde 360 EUR", terms("precio")), /\*\*Precio\*\*/);
});

test("consulta vacía o solo palabras vacías no devuelve nada", () => {
  assert.deepEqual(index.search(""), []);
  assert.deepEqual(index.search("de la el"), []);
});

test("ruta /api/buscador: sin índice no devuelve nada; con índice respeta al dueño de los chats", async () => {
  const { mkdtempSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { tmpdir } = await import("node:os");
  const { Hono } = await import("hono");
  const { searchRoutes } = await import("../apps/server/src/search-routes.ts");
  const { LiveSearchIndex, writeSnapshot } = await import("../apps/server/src/engine/search/store.ts");
  const path = join(mkdtempSync(join(tmpdir(), "buscador-")), "indice.json.gz");
  const make = (owner: string) => {
    const app = new Hono<{ Variables: { owner: string } }>();
    app.use("*", async (c, next) => { c.set("owner", owner); await next(); });
    app.route("/api/buscador", searchRoutes(new LiveSearchIndex(path)));
    return app;
  };
  const empty = await (await make("ana").request("/api/buscador?q=taller")).json() as { indexed: boolean; results: unknown[] };
  assert.equal(empty.indexed, false);
  assert.equal(empty.results.length, 0);
  writeSnapshot({ version: 1, builtAt: "2026-12-21T00:00:00Z", docs: [doc("chat-a", "Chat", "presupuesto del taller", { kind: "chat", owner: "ana" })] }, path);
  const mine = await (await make("ana").request("/api/buscador?q=taller")).json() as { results: { id: string }[] };
  assert.deepEqual(mine.results.map(r => r.id), ["chat-a"]);
  const other = await (await make("luis").request("/api/buscador?q=taller")).json() as { results: unknown[] };
  assert.equal(other.results.length, 0);
});
