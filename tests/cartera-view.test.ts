import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { LeadsService } from "../apps/server/src/engine/leads.ts";
import { WorkspaceDispatcher } from "../apps/server/src/engine/workspaces/dispatcher.ts";
import { WorkspaceModuleRegistry } from "../apps/server/src/engine/workspaces/registry.ts";
import { viewsRoutes } from "../apps/server/src/routes/views.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { parseViewEnvelope } from "../packages/domain/src/view-envelope.ts";
import { workspace } from "../packages/workspaces/cartera/src/index.ts";

test("las oportunidades salen como vista viva: filtradas, con acciones y solo de su empresa", async (t) => {
  const db = await createStore(); t.after(() => db.close());
  const tdb = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "default");
  const as = <T>(tenantId: string, fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId: "ana" }, fn);
  const lead = (tenantId: string, id: string, name: string, address: string, extra = {}) => as(tenantId, () => tdb.put("pipeline", "leads", { id, tenantId, name, address, notes: "privado", acceptedAt: "2026-12-01T00:00:00.000Z", ...extra }));
  await lead("a", "l1", "Peluquería Sol", "Calle Mayor 1, La Laguna", { phone: "+34 600 000 000", website: "https://sol.test/", mapsUrl: "javascript:alert(1)" });
  await lead("a", "l2", "Bar Puerto", "Calle Mar 2, Santa Cruz");
  await lead("b", "l3", "Ajeno", "La Laguna");
  let allowed = true;
  const registry = new WorkspaceModuleRegistry(); registry.register(workspace);
  const dispatcher = new WorkspaceDispatcher({ db: tdb as never }, { authorizeRead: async () => allowed,
    readSharedProjection: (r) => new LeadsService(tdb).shelf(r.tenantId, r.limit, r.filter) });
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actorId: string } } }>();
  app.use("*", async (c, next) => { c.set("owner", "ana"); c.set("ctx", { tenantId: "a", actorId: "ana" }); await as("a", next); });
  app.route("/v", viewsRoutes(registry, dispatcher));
  const ask = (body: object) => app.request("/v/resolve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ workspaceId: "cartera", viewId: "oportunidades", ...body }) });

  const all = await (await ask({})).text();
  assert.match(all, /Peluquería Sol/); assert.match(all, /Bar Puerto/); assert.doesNotMatch(all, /Ajeno|privado|javascript/);
  const view = parseViewEnvelope((await (await ask({ filter: "la laguna" })).json() as { view: unknown }).view);
  assert.ok(view && view.spec.kind === "queue");
  assert.equal(view.spec.title, "Oportunidades · la laguna");
  assert.deepEqual(view.spec.items.map((i) => i.title), ["Peluquería Sol"]);
  assert.deepEqual(view.spec.items[0]!.actions.map((a) => a.id), ["preparar-contacto"]);
  assert.deepEqual(view.spec.items[0]!.links, [{ label: "Llamar", href: "tel:+34600000000" }, { label: "Web", href: "https://sol.test/" }]);
  assert.deepEqual(view.permissions.canAct, ["preparar-contacto"]); assert.equal(view.freshness.stale, false);
  allowed = false; assert.equal((await ask({})).status, 403);
});
