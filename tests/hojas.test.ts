import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { sheetRoutes } from "../apps/server/src/hojas-routes.ts";

test("hojas: privadas hasta compartirlas, con control de versión", async (t) => {
  const db = await createStore({ dataDir: "memory://" }); t.after(() => db.close());
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use(async (c, next) => { c.set("owner", c.req.header("x-quien")!); await next(); }); app.route("/", sheetRoutes(db));
  app.onError((e, c) => c.json({ error: e.message }, (e instanceof AppError ? e.status : 500) as 500));
  const call = async (who: string, method: string, path: string, body?: unknown) => { const r = await app.request(path, { method, headers: { "x-quien": who, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); return { status: r.status, json: await r.json() as any }; };
  const id = randomUUID(), tabs = [{ id: randomUUID(), name: "Enero", cells: { A1: { v: "Cliente", b: true }, D2: { v: "=SUMA(D3:D4)" } } }];
  assert.equal((await call("ana", "POST", "/", { id, title: "Presupuesto", tabs })).status, 201);
  assert.equal((await call("ana", "POST", "/", { id, title: "Presupuesto", tabs })).status, 200); assert.equal((await call("eva", "POST", "/", { id, title: "x", tabs })).status, 409);
  assert.equal((await call("eva", "GET", `/${id}`)).status, 404); assert.equal((await call("eva", "PATCH", `/${id}`, { version: 1, title: "x" })).status, 404); assert.equal((await call("eva", "GET", "/")).json.items.length, 0);
  assert.equal((await call("ana", "PATCH", `/${id}`, { version: 1, shared: true })).json.version, 2);
  const seen = (await call("eva", "GET", `/${id}`)).json; assert.deepEqual([seen.mine, seen.owner, seen.tabs], [false, undefined, tabs]);
  assert.equal((await call("eva", "PATCH", `/${id}`, { version: 2, title: "Enero" })).status, 200); assert.equal((await call("ana", "PATCH", `/${id}`, { version: 2, title: "Tarde" })).status, 409);
  assert.equal((await call("eva", "PATCH", `/${id}`, { version: 3, shared: false })).status, 403); assert.equal((await call("eva", "DELETE", `/${id}`)).status, 403);
  for (const bad of [{ AA1: { v: "x" } }, { A0: { v: "x" } }, { A1: { v: "x", f: "red" } }]) assert.equal((await call("ana", "PATCH", `/${id}`, { version: 3, tabs: [{ ...tabs[0], cells: bad }] })).status, 422);
  assert.equal((await call("ana", "DELETE", `/${id}`)).status, 200); assert.equal((await call("ana", "GET", `/${id}`)).status, 404);
});
