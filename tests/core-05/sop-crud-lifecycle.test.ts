// Campaign core-20 aspect 05, PS-03 (S11): el CRUD de SOPs no elude el ciclo de
// vida. POST no sobrescribe un SOP existente; PUT exige precondicion de
// revision (If-Match = updatedAt), sube la version si cambia la definicion y no
// toca un SOP con publicacion Pattern Factory; DELETE tampoco.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { sopRoutes, type SopStore } from "../../apps/server/src/skills/sop-routes.ts";
import { runInTenantScope } from "../../apps/server/src/tenant-scope.ts";

function memoryStore() {
  const rows = new Map<string, Record<string, unknown> & { id: string }>();
  const k = (o: string, kind: string, id: string) => `${o}|${kind}|${id}`;
  const store: SopStore & { insertIfAbsent: SopStore["insertIfAbsent"] } = {
    async get(o, kind, id) { return (rows.get(k(o, kind, id)) ?? null) as never; },
    async list(o, kind) { return [...rows.entries()].filter(([key]) => key.startsWith(`${o}|${kind}|`)).map(([, v]) => v) as never; },
    async put(o, kind, v) { rows.set(k(o, kind, (v as { id: string }).id), v as never); return v as never; },
    async remove(o, kind, id) { rows.delete(k(o, kind, id)); },
    async insertIfAbsent(o, kind, v) {
      if (rows.has(k(o, kind, v.id))) return null;
      rows.set(k(o, kind, v.id), v as never);
      return v;
    },
  };
  return store;
}

const sopBody = (id: string, extra: Record<string, unknown> = {}) => ({
  id, name: `SOP ${id}`, description: "", version: 1, active: false,
  trigger: { type: "manual", value: "" },
  steps: [{ id: "s1", title: "Pregunta", tool: "ask_user", params: { question: "ok?" } }],
  allowedTools: ["ask_user"], ...extra,
});

function mount(published: Set<string>) {
  const db = memoryStore();
  const agent = {
    tenantService: undefined, patternCompiler: undefined, createTask: async () => ({}),
    sopPatternPublications: async (_tenant: string, _owner: string, sopId: string) => (published.has(sopId) ? [{}] : []),
  } as never;
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", async (c, next) => { c.set("owner", "duena"); await next(); });
  app.onError((err, c) => c.json({ error: err.message }, ((err as { status?: number }).status ?? 500) as 400));
  app.route("/api/sops", sopRoutes(db, agent));
  const call = (path: string, init: RequestInit = {}) =>
    runInTenantScope({ tenantId: "empresa", actorId: "duena" }, () =>
      app.request(path, { ...init, headers: { "content-type": "application/json", ...(init.headers ?? {}) } }));
  return { call };
}

test("S11: POST does not overwrite an existing SOP", async () => {
  const { call } = mount(new Set());
  assert.equal((await call("/api/sops", { method: "POST", body: JSON.stringify(sopBody("a")) })).status, 201);
  const again = await call("/api/sops", { method: "POST", body: JSON.stringify(sopBody("a", { name: "pisado" })) });
  assert.equal(again.status, 409);
  const stored = await (await call("/api/sops/a")).json() as { name: string };
  assert.equal(stored.name, "SOP a");
});

test("S11: PUT requires the exact revision and bumps the version when the definition changes", async () => {
  const { call } = mount(new Set());
  const created = await (await call("/api/sops", { method: "POST", body: JSON.stringify(sopBody("b")) })).json() as { updatedAt: string; version: number };
  const steps = [{ id: "s1", title: "Pregunta", tool: "ask_user", params: { question: "¿importe?" } }];
  assert.equal((await call("/api/sops/b", { method: "PUT", body: JSON.stringify({ steps }) })).status, 428, "no precondition");
  assert.equal((await call("/api/sops/b", { method: "PUT", headers: { "if-match": "2000-01-01T00:00:00.000Z" }, body: JSON.stringify({ steps }) })).status, 409, "stale revision");
  const ok = await call("/api/sops/b", { method: "PUT", headers: { "if-match": created.updatedAt }, body: JSON.stringify({ steps }) });
  assert.equal(ok.status, 200);
  const updated = await ok.json() as { version: number; updatedAt: string };
  assert.equal(updated.version, created.version + 1);
  // Cambiar solo el nombre no es una nueva revision de la definicion.
  const renamed = await (await call("/api/sops/b", { method: "PUT", headers: { "if-match": updated.updatedAt }, body: JSON.stringify({ name: "Nuevo" }) })).json() as { version: number };
  assert.equal(renamed.version, updated.version);
  const back = await call("/api/sops/b", { method: "PUT", headers: { "if-match": (await (await call("/api/sops/b")).json() as { updatedAt: string }).updatedAt }, body: JSON.stringify({ version: 1 }) });
  assert.equal(back.status, 422, "version cannot go backwards");
});

test("S11: a SOP with a Pattern Factory publication is immutable through CRUD", async () => {
  const { call } = mount(new Set(["c"]));
  const created = await (await call("/api/sops", { method: "POST", body: JSON.stringify(sopBody("c")) })).json() as { updatedAt: string };
  assert.equal((await call("/api/sops/c", { method: "PUT", headers: { "if-match": created.updatedAt }, body: JSON.stringify({ active: true }) })).status, 409);
  assert.equal((await call("/api/sops/c", { method: "DELETE" })).status, 409);
});

test("S11: a PUT that does not mention `active` does not activate the SOP", async () => {
  const { call } = mount(new Set());
  const created = await (await call("/api/sops", { method: "POST", body: JSON.stringify(sopBody("d")) })).json() as { updatedAt: string };
  const renamed = await (await call("/api/sops/d", { method: "PUT", headers: { "if-match": created.updatedAt }, body: JSON.stringify({ name: "Otro" }) })).json() as { active: boolean; version: number };
  assert.equal(renamed.active, false, "schema defaults must not leak into a partial update");
  assert.equal(renamed.version, 1);
});
