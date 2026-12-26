import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { worldRoutes } from "../apps/server/src/worlds.ts";
import { GROUND_N, type WorldDoc, type WorldSummary } from "../packages/domain/src/world-doc.ts";

const flat = (name: string): WorldDoc => ({ v: 1, name, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false }, ground: { cells: "h".repeat(GROUND_N ** 2), heights: "a".repeat((GROUND_N + 1) ** 2) }, pieces: [] });
const setup = async (transport?: typeof fetch) => {
  const db = await createStore(), app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", c.req.header("x-who") ?? "padre"); c.set("ctx", { tenantId: c.req.header("x-company") ?? "agntia" }); await next(); });
  app.route("/", worldRoutes({ db, ...(transport ? { fetch: transport } : {}) }));
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 422) as 422));
  const call = async (method: string, path: string, body?: unknown, who = "padre", company = "agntia") => { const r = await app.request(path, { method, headers: { "Content-Type": "application/json", "x-who": who, "x-company": company }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }); return { status: r.status, data: await r.json() as Record<string, unknown> }; };
  return { db, app, call };
};

test("cada uno guarda los suyos; compartido lo edita el equipo y solo su dueño lo borra", async () => {
  const { db, call } = await setup();
  try {
    const doc = flat("Mi mundo"), made = await call("POST", "/", doc); assert.equal(made.status, 201); const id = String(made.data.id);
    assert.equal((await call("GET", `/${id}`, undefined, "hijo")).status, 404); assert.equal((await call("PUT", `/${id}`, { version: 1, doc }, "hijo")).status, 404);
    assert.equal((await call("POST", `/${id}/compartir`, { version: 1, shared: true })).data.version, 2);
    assert.equal(((await call("GET", "/", undefined, "hijo")).data.worlds as WorldSummary[])[0]!.mine, false);
    const next: WorldDoc = { ...doc, name: "Nuestro mundo" }; assert.equal((await call("PUT", `/${id}`, { version: 2, doc: next }, "hijo")).status, 200);
    assert.equal((await call("PUT", `/${id}`, { version: 2, doc })).status, 409, "no se pisa lo que hizo el otro"); assert.equal(((await call("GET", `/${id}`)).data.doc as WorldDoc).name, "Nuestro mundo");
    assert.equal((await call("DELETE", `/${id}`, undefined, "hijo")).status, 403); assert.equal((await call("POST", `/${id}/compartir`, { version: 3, shared: false }, "hijo")).status, 403);
    assert.deepEqual((await call("GET", "/", undefined, "padre", "otra")).data.worlds, []); assert.equal((await call("GET", `/${id}`, undefined, "padre", "otra")).status, 404);
    assert.equal((await call("POST", "/", { ...doc, codigo: "x" })).status, 422); assert.equal((await call("DELETE", `/${id}`)).status, 200); assert.equal((await call("GET", `/${id}`)).status, 404);
  } finally { await db.close(); }
});
test("las piezas salen del World Computer y nada más", async () => {
  const asked: string[] = [], { db, app } = await setup((async (u: string) => { asked.push(u); return u.endsWith("/api/recursos") ? Response.json([{ id: "a" }]) : new Response(new Uint8Array([1, 2])); }) as typeof fetch);
  try {
    assert.deepEqual(await (await app.request("/piezas")).json(), { pieces: [{ id: "a" }] });
    const ok = await app.request("/piezas/optimized/pack/casa.glb"); assert.equal(ok.headers.get("content-type"), "model/gltf-binary"); assert.equal(asked.at(-1), "http://127.0.0.1:8810/recursos/optimized/pack/casa.glb");
    const before = asked.length; for (const bad of ["originals/x.glb", "optimized/..%2f..%2fdatos/x.glb", "optimized/.oculto/x.glb", "optimized/a/x.html", "optimized//x.glb"]) assert.ok((await app.request(`/piezas/${bad}`)).status >= 400, bad); assert.equal(asked.length, before);
  } finally { await db.close(); }
  const down = await setup((async () => { throw new Error("apagado"); }) as typeof fetch); try { assert.equal((await down.app.request("/piezas")).status, 503); } finally { await down.db.close(); }
});

test("un mundo del gran mundo (versión 2) se guarda con su semilla y lo que cambia, y sigue protegido igual", async () => {
  const { db, call } = await setup();
  try {
    const big = { v: 2, name: "El gran mundo del lago", seed: 20261225, settings: { hour: 11, weather: "Sol", light: 70, gravity: 50, players: 8, snap: true, names: false }, built: [], cut: ["20,19,4"] };
    const made = await call("POST", "/", big); assert.equal(made.status, 201); const id = String(made.data.id);
    const got = await call("GET", `/${id}`); assert.deepEqual(got.data.doc, big);
    const next = { ...big, cut: ["20,19,4", "18,19,7"] };
    assert.equal((await call("PUT", `/${id}`, { version: 1, doc: next })).status, 200);
    assert.equal((await call("PUT", `/${id}`, { version: 1, doc: big })).status, 409, "no se pisa lo que hizo el otro");
    assert.equal((await call("PUT", `/${id}`, { version: 2, doc: { ...big, seed: -3 } })).status, 422, "la semilla no puede ser negativa");
    assert.equal((await call("POST", "/", { ...big, nada: 1 })).status, 422);
  } finally { await db.close(); }
});
