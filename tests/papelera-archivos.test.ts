// Borrar en la mediateca y en los archivos: a la papelera, de vuelta, y para siempre. Nadie toca lo de otra persona.
import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Hono } from "hono";
import type { Auth } from "../apps/server/src/auth.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import type { PolicyContext } from "../apps/server/src/engine/authz/pdp.ts";
import { RagService } from "../apps/server/src/engine/rag.ts";
import { Files } from "../apps/server/src/files.ts";
import { mediaRoutes } from "../apps/server/src/media-routes.ts";
import { PapeleraArchivos, papeleraRoutes } from "../apps/server/src/papelera-archivos.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";

test("la papelera quita, devuelve y borra de verdad, también de la memoria de los agentes", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "papelera-")); t.after(() => rm(dataDir, { recursive: true, force: true }));
  const tdb = new TenantScopedStore(await createStore({ dataDir }), async () => currentTenantScope()?.tenantId ?? "agntia");
  const files = new Files(tdb, testConfig({ dataDir }), { sign: (_o: string, path: string) => path } as unknown as Auth), rag = new RagService(tdb);
  const como = (owner: string, kind: "human" | "agent" = "human") => {
    const a = new Hono<{ Variables: { owner: string; ctx: PolicyContext } }>();
    a.use("*", (c, next) => { c.set("owner", owner); c.set("ctx", { tenantId: "agntia", actor: { kind, id: owner } } as unknown as PolicyContext); return runInTenantScope({ tenantId: "agntia", actorId: owner }, next); });
    a.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
    a.route("/api/mediateca", mediaRoutes(tdb, files)); a.route("/api/papelera", papeleraRoutes(new PapeleraArchivos({ db: tdb, files, rag })));
    return async (method: string, path: string, body?: BodyInit) => { const r = await a.request(path, { method, ...(body ? { body } : {}) }); return { status: r.status, body: await r.json() as Record<string, any> }; };
  };
  const ana = como("ana"), eva = como("eva"), en = <T>(f: () => Promise<T>) => runInTenantScope({ tenantId: "agntia", actorId: "ana" }, f);
  const form = new FormData(); form.append("file", new File(["La tarifa de enero es de 40 euros la hora."], "tarifa.txt")); form.append("title", "Tarifa");
  const { id } = (await ana("POST", "/api/mediateca", form)).body as { id: string }, enDisco = async () => (await readdir(join(dataDir, "tenants", "agntia", "files"))).filter((f) => f.startsWith(id)).length;
  assert.equal((await en(() => rag.source("ana", id)))?.status, "indexed");

  // Ni otra persona, ni un agente, ni saltarse la papelera.
  assert.equal((await eva("PUT", `/api/papelera/${id}`)).status, 404);
  assert.equal((await como("ana", "agent")("PUT", `/api/papelera/${id}`)).status, 403);
  assert.equal((await ana("DELETE", `/api/papelera/${id}`)).status, 404);
  await assert.rejects(en(() => files.erase("ana", id, "agntia")), /sigue en uso/);

  assert.equal((await ana("PUT", `/api/papelera/${id}`)).status, 200);
  assert.equal((await ana("PUT", `/api/papelera/${id}`)).status, 200, "tocar dos veces no falla");
  assert.equal((await ana("GET", "/api/mediateca")).body.items.length, 0);
  await assert.rejects(en(() => files.get("ana", id)));
  assert.equal((await en(() => rag.source("ana", id)))?.status, "closed", "los agentes dejan de citarlo");
  assert.deepEqual((await ana("GET", "/api/papelera")).body.items.map((x: { nombre: string }) => x.nombre), ["Tarifa"]);
  assert.equal((await eva("GET", "/api/papelera")).body.items.length, 0);
  assert.equal((await eva("POST", `/api/papelera/${id}/recuperar`)).status, 404);

  assert.equal((await ana("POST", `/api/papelera/${id}/recuperar`)).status, 200);
  assert.equal((await ana("GET", "/api/mediateca")).body.items[0].title, "Tarifa");
  assert.equal((await en(() => rag.source("ana", id)))?.status, "indexed"); assert.equal(await enDisco(), 1);

  await ana("PUT", `/api/papelera/${id}`);
  assert.equal((await eva("DELETE", `/api/papelera/${id}`)).status, 404); assert.equal(await enDisco(), 1);
  assert.equal((await ana("DELETE", `/api/papelera/${id}`)).status, 200);
  assert.equal(await enDisco(), 0); assert.equal(await en(() => rag.source("ana", id)), null);
  assert.equal((await ana("GET", "/api/papelera")).body.items.length, 0);
  assert.equal((await ana("POST", `/api/papelera/${id}/recuperar`)).status, 404);
});

test("vaciar la papelera borra para siempre todo lo de esa persona y nada de los demás", async (t) => {
  const dataDir = await mkdtemp(join(tmpdir(), "papelera-")); t.after(() => rm(dataDir, { recursive: true, force: true }));
  const tdb = new TenantScopedStore(await createStore({ dataDir }), async () => currentTenantScope()?.tenantId ?? "agntia");
  const files = new Files(tdb, testConfig({ dataDir }), { sign: (_o: string, path: string) => path } as unknown as Auth), rag = new RagService(tdb);
  const como = (owner: string) => {
    const a = new Hono<{ Variables: { owner: string; ctx: PolicyContext } }>();
    a.use("*", (c, next) => { c.set("owner", owner); c.set("ctx", { tenantId: "agntia", actor: { kind: "human", id: owner } } as unknown as PolicyContext); return runInTenantScope({ tenantId: "agntia", actorId: owner }, next); });
    a.onError((e, c) => c.json({ error: e.message }, ((e as { status?: number }).status ?? 500) as 422));
    a.route("/api/mediateca", mediaRoutes(tdb, files)); a.route("/api/papelera", papeleraRoutes(new PapeleraArchivos({ db: tdb, files, rag })));
    return async (method: string, path: string, body?: BodyInit) => { const r = await a.request(path, { method, ...(body ? { body } : {}) }); return { status: r.status, body: await r.json() as Record<string, any> }; };
  };
  const ana = como("ana"), eva = como("eva"), en = <T>(f: () => Promise<T>) => runInTenantScope({ tenantId: "agntia", actorId: "ana" }, f);
  const sube = async (who: ReturnType<typeof como>, titulo: string) => {
    const form = new FormData(); form.append("file", new File([`Texto de ${titulo}.`], `${titulo}.txt`)); form.append("title", titulo);
    return (await who("POST", "/api/mediateca", form)).body as { id: string };
  };
  const uno = await sube(ana, "Uno"), dos = await sube(ana, "Dos"), deEva = await sube(eva, "Eva");
  for (const id of [uno.id, dos.id]) assert.equal((await ana("PUT", `/api/papelera/${id}`)).status, 200);
  assert.equal((await eva("PUT", `/api/papelera/${deEva.id}`)).status, 200);
  const enDisco = async (id: string) => (await readdir(join(dataDir, "tenants", "agntia", "files"))).filter((f) => f.startsWith(id)).length;
  assert.deepEqual((await eva("DELETE", "/api/papelera")).body, { borrados: 1 });
  assert.equal((await ana("GET", "/api/papelera")).body.items.length, 2, "vaciar lo de Eva no toca lo de Ana");
  assert.deepEqual((await ana("DELETE", "/api/papelera")).body, { borrados: 2 });
  assert.deepEqual([await enDisco(uno.id), await enDisco(dos.id)], [0, 0]);
  assert.equal(await en(() => rag.source("ana", uno.id)), null);
  assert.equal((await ana("GET", "/api/papelera")).body.items.length, 0);
  assert.deepEqual((await ana("DELETE", "/api/papelera")).body, { borrados: 0 }, "vaciar dos veces no falla");
});
