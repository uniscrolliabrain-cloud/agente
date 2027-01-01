// GALERIA_JUEGO_V1 - quién ve cada imagen, qué alcanza el enlace de Claude y cómo se dibuja a partir de una foto.
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import { createAuth } from "../apps/server/src/auth.ts";
import { creacionesDe } from "../apps/server/src/crear-tools.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { Drive } from "../apps/server/src/espacio/drive.ts";
import { Files } from "../apps/server/src/files.ts";
import { GALERIA_ABIERTA, galeriaAbierta, galeriaRoutes } from "../apps/server/src/juego-galeria.ts";
import { abiertoEnJuego } from "../apps/server/src/juego.ts";
import { imagenesDeMaya } from "../apps/server/src/juego-imagen.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
async function casa(t: { after: (f: () => unknown) => void }) {
  const dataDir = await mkdtemp(join(tmpdir(), "galeria-")); t.after(() => rm(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }));
  const config = testConfig({ dataDir }), raw = await createStore({ dataDir: "memory://" }), db = new TenantScopedStore(raw, async () => "juego"), auth = await createAuth(raw, config); t.after(() => raw.close());
  // Quien dirige cuida de «hijo»: en Drive ve lo suyo, pero la galería de todos no lo enseña por eso.
  const files = new Files(db, config, auth), drive = new Drive({ db, dataDir, keepFree: 0, tenantId: () => currentTenantScope()!.tenantId, isMember: async () => true, aCargoDe: async (q) => q === "madre" ? ["hijo"] : [] });
  const como = <T,>(yo: string, haz: () => Promise<T>) => runInTenantScope({ tenantId: "juego", actorId: yo }, haz);
  const app = new Hono<{ Variables: { owner: string } }>(), estado = { abierto: true };
  app.onError((e, c) => c.json({ error: e.message }, e instanceof AppError ? e.status as 404 : 500));
  app.use("/g/*", async (c, next) => { const yo = c.req.header("x-yo")!; c.set("owner", yo); await como(yo, next); });
  app.route("/g", galeriaRoutes({ db, drive, adjunto: async (yo, id) => files.signed(yo, await files.get(yo, id)).url }, async () => [{ id: "madre", dirige: true }, { id: "hijo", dirige: false }] as never, Date.now));
  app.route("/claude", galeriaAbierta({ db, drive, dentro: async (haz) => estado.abierto ? como("galeria", haz) : null }));
  const pide = async (yo: string, metodo: string, ruta: string, body?: unknown) => { const r = await app.request(`/g${ruta}`, { method: metodo, headers: { "x-yo": yo, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  const claude = (ruta = "", llave?: string) => app.request(`/claude${ruta}`, { headers: llave ? { "x-galeria": llave } : {} });
  const pon = (yo: string, name: string) => como(yo, () => drive.save(yo, { name, parent: null, bytes: PNG }));
  return { pide, claude, pon, drive, como, files, db, estado };
}

test("lo de cada uno es suyo hasta que su dueño lo pone para todos", async (t) => {
  const { pide, pon, drive, como } = await casa(t), suya = await pon("hijo", "dragón.png"), de = await pon("madre", "ciudad.png"); await pon("hijo", "apuntes.pdf");
  const antes = (await pide("madre", "GET", "")).json; assert.deepEqual(antes.todos, []); assert.deepEqual(antes.mias.map((x: any) => x.name), ["ciudad.png"], "ni quien dirige ve aquí lo privado de otro");
  assert.equal((await pide("madre", "PUT", `/imagenes/${suya.id}/publica`, { publica: true })).status, 404, "nadie publica lo de otro");
  await pide("madre", "PUT", `/imagenes/${de.id}/publica`, { publica: true });
  let hijo = (await pide("hijo", "GET", "")).json; assert.deepEqual(hijo.todos.map((x: any) => [x.name, x.mio, x.de]), [["ciudad.png", false, "madre"]]); assert.deepEqual(hijo.mias.map((x: any) => [x.name, x.publica]), [["dragón.png", false]], "el PDF no es una imagen");
  await pide("hijo", "PUT", `/imagenes/${suya.id}/publica`, { publica: true }); assert.equal((await pide("madre", "GET", "")).json.todos.length, 2);
  await como("hijo", () => drive.patch("hijo", suya.id, { papelera: true })); assert.equal((await pide("madre", "GET", "")).json.todos.length, 1, "en la papelera deja de salir");
  await como("hijo", () => drive.patch("hijo", suya.id, { papelera: false })); await como("hijo", () => drive.share("hijo", suya.id, { quien: "nadie", personas: [], editar: false }));
  assert.equal((await pide("madre", "GET", "")).json.todos.length, 1, "si deja de compartirla en Drive, tampoco");
  hijo = (await pide("hijo", "GET", "")).json; assert.equal(hijo.mias[0].publica, false);
  // Compartir desde Drive no mete nada en la galería.
  const aparte = await pon("madre", "recibo.png"); await como("madre", () => drive.share("madre", aparte.id, { quien: "empresa", personas: [], editar: false })); assert.equal((await pide("hijo", "GET", "")).json.todos.length, 1);
});

test("el enlace de Claude solo enseña lo de todos y se corta", async (t) => {
  const { pide, claude, pon, estado, db, como } = await casa(t), suya = await pon("hijo", "secreta.png"), de = await pon("madre", "ciudad.png"); await pide("madre", "PUT", `/imagenes/${de.id}/publica`, { publica: true });
  for (const [m, r] of [["GET", "/enlace"], ["POST", "/enlace"], ["DELETE", "/enlace"]] as const) assert.equal((await pide("hijo", m, r)).status, 403);
  assert.equal((await claude("", "x".repeat(43))).status, 404, "sin enlace hecho no abre nada");
  const { llave } = (await pide("madre", "POST", "/enlace")).json; assert.ok(!JSON.stringify(await como("madre", () => db.get("juego-galeria", "enlace", "enlace"))).includes(llave), "no se guarda la llave");
  assert.equal((await claude()).status, 404); assert.equal((await claude("", "x".repeat(43))).status, 404);
  assert.deepEqual((await (await claude("", llave)).json() as any).imagenes.map((x: any) => x.nombre), ["ciudad.png"]);
  const r = await claude(`/${de.id}`, llave); assert.equal(r.headers.get("content-type"), "image/png"); assert.deepEqual(Buffer.from(await r.arrayBuffer()), PNG);
  assert.equal((await claude(`/${suya.id}`, llave)).status, 404, "lo privado no sale aunque se sepa su id"); assert.equal((await claude(`/${de.id}`)).status, 404);
  estado.abierto = false; assert.equal((await claude("", llave)).status, 404); estado.abierto = true;
  const otra = (await pide("madre", "POST", "/enlace")).json.llave; assert.equal((await claude("", llave)).status, 404, "al hacer otro, el viejo muere");
  await pide("madre", "DELETE", "/enlace"); assert.equal((await claude("", otra)).status, 404);
  assert.ok(GALERIA_ABIERTA.test("/api/auth/galeria") && GALERIA_ABIERTA.test(`/api/auth/galeria/${de.id}`) && !GALERIA_ABIERTA.test("/api/juego/casa/galeria") && !GALERIA_ABIERTA.test("/api/auth/galeria/x/y"));
  assert.ok(abiertoEnJuego("GET", "/api/juego/casa/galeria", false));
});

test("dibujar a partir de una imagen suya, y nunca de la de otro", async (t) => {
  const { files, drive, db, como, pide } = await casa(t), scope = { tenantId: "juego", actorId: "hijo" }, pedidas: { modelo: string; parte?: string }[] = [];
  const mia = await como("hijo", () => files.import("hijo", "imagen.png", PNG, "x", "juego")), ajena = await como("madre", () => files.import("madre", "imagen.png", PNG, "x", "juego"));
  assert.match((await pide("hijo", "GET", `/adjunto/${mia.id}`)).json.url, /signature=/); assert.notEqual((await pide("hijo", "GET", `/adjunto/${ajena.id}`)).status, 200);
  const ia = { dibuja: async (e: never) => { pedidas.push(e); return PNG; }, filma: async () => PNG };
  await como("hijo", async () => {
    const dibuja = imagenesDeMaya({ db, files, drive }, ia as never, scope, "hijo", { threadId: "h", messageId: "m" }, new AbortController().signal, async () => {}, async () => {})!.tools[0]!;
    assert.match((await dibuja.execute({ descripcion: "same city at night", foto: ajena.id }) as any).error, /no se ha podido abrir/); assert.equal(pedidas.length, 0);
    await Promise.all([dibuja.execute({ descripcion: "same city at night", foto: mia.id }), dibuja.execute({ descripcion: "a new dragon" })]);
  });
  for (let i = 0; i < 200 && (await creacionesDe({ db, files }, scope, "h")).some((c) => c.estado === "marcha"); i++) await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(pedidas.map((p) => [p.modelo, p.parte?.slice(0, 22)]).sort(), [["flux", undefined], ["muse", "data:image/png;base64,"]], "cada uno parte de lo suyo");
});
