// Comprueba los remates de chat, recetas y verificador con sesiones de ensayo.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { Hono } from "hono";
import { AppError } from "../apps/server/src/errors.ts";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { currentTenantScope, runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { PatternCatalog } from "../apps/server/src/engine/execution/pattern-catalog.ts";
import { PatternCompiler } from "../apps/server/src/engine/execution/pattern-compiler.ts";
import { learningReviewRoutes } from "../apps/server/src/skills/learning-review-routes.ts";
import { EventBus } from "../apps/server/src/engine/events/bus.ts";
import { readVerificationStats, verificationReports } from "../apps/server/src/engine/verification/events.ts";
import { DeterministicVerifier } from "../apps/server/src/engine/verification/verifier.ts";
import { goalSchema } from "../packages/domain/src/goal.ts";
import { outcomeSchema } from "../packages/domain/src/outcome.ts";
import { arrancar } from "./capacidades/harness.ts";

test("la edición parcial respeta lo seleccionado, niega otro tenant y permite restaurar", async t => {
  const prior = process.env.AGNTIA_RESPONSE_SELECTION;
  t.after(() => {
    if (prior === undefined) delete process.env.AGNTIA_RESPONSE_SELECTION;
    else process.env.AGNTIA_RESPONSE_SELECTION = prior;
  });
  const session = await arrancar();
  t.after(() => session.cerrar());
  const { id } = await session.json<{ id: string }>("a", "/api/threads", { method: "POST", body: { title: "Ensayo" } });
  const path = `/api/threads/${id}`, revisions = path + "/response-revisions";
  const original = "Antes 😀 café\r\nDespués";
  await session.json("a", path + "/messages", {
    method: "POST", body: { messages: [{ id: "respuesta", role: "assistant", content: original }] },
  });
  const start = original.indexOf("café");
  const content = original.replace("café", "té");
  const edit = { messageId: "respuesta", revisionId: randomUUID(), expectedContent: original, content,
    selection: { start, end: start + 4, replacement: "té" } };
  const submit = (body: object, tenant: "a" | "b" = "a") =>
    session.pedir(tenant, revisions, { method: "POST", body });
  delete process.env.AGNTIA_RESPONSE_SELECTION;
  assert.equal((await submit(edit)).status, 404);
  process.env.AGNTIA_RESPONSE_SELECTION = "true";
  assert.equal((await submit(edit, "b")).status, 404);
  assert.equal((await submit({ ...edit, content: "otro prefijo" })).status, 409);
  const updated = await (await submit(edit)).json() as { series: { revisions: { content: string }[] } };
  assert.equal(updated.series.revisions[0]?.content, content);
  assert.equal((await submit(edit)).status, 200);
  assert.equal((await submit({ ...edit, revisionId: randomUUID() })).status, 409);
  const restored = await (await submit({ messageId: "respuesta", revisionId: randomUUID(),
    content: original, expectedContent: content })).json() as { series: { revisions: { content: string }[] } };
  assert.equal(restored.series.revisions.at(-1)?.content, original);
  assert.equal((await session.json<{ messages: { content: string }[] }>("a", path + "/state")).messages[0]?.content, original);
});

test("solo la persona propietaria puede aceptar un borrador inactivo o descartar la propuesta", async () => {
  const db = await createStore();
  try {
    const scoped = new TenantScopedStore(db, async () => currentTenantScope()?.tenantId ?? "alfa");
    let mayReview = true;
    const tenants = { findMembership: async () => ({ role: mayReview ? "owner" : "member" }),
      tenantState: async () => ({ suspended: false }) };
    const contract = capabilityContractSchema.parse({ id: "ask_user", name: "Preguntar", kind: "tool" });
    const compiler = new PatternCompiler(new PatternCatalog({ list: async () => [contract], get: async () => contract }));
    const app = new Hono<{ Variables: { owner: string } }>();
    app.use("*", (c, next) => {
      const owner = c.req.header("X-Test-Owner") ?? "ana";
      c.set("owner", owner);
      return runInTenantScope({ tenantId: c.req.header("X-Test-Tenant") ?? "alfa", actorId: owner }, next);
    });
    app.onError((error, c) => c.json({ error: error.message }, error instanceof AppError ? error.status : 500));
    app.route("/", learningReviewRoutes(scoped, { tenantService: tenants as never, patternCompiler: compiler }));
    const now = new Date().toISOString();
    await scoped.put("alfa", "learning-patterns", { id: "pat", tenantId: "alfa", successCount: 5, failureCount: 0,
      planSignature: "ask_user", proposedAsSop: true });
    for (const id of ["aprueba", "rechaza"]) await scoped.put("alfa", "procedural-learning", {
      id, tenantId: "alfa", sourcePatternId: "pat", status: "proposed", createdAt: now,
      proposedSop: { owner: "ana", authority: "none", status: "design-only" },
    });
    const request = (id: string, inputs: unknown, tenantId = "alfa", owner = "ana") => app.request(`/${id}/decision`, {
      method: "POST", headers: { "Content-Type": "application/json", "X-Test-Tenant": tenantId, "X-Test-Owner": owner },
      body: JSON.stringify(inputs),
    });
    const specification = { id: "preguntar", name: "Consultar", timestamp: now, root: { kind: "pattern", id: "raiz", version: 1 },
      patterns: [{ id: "raiz", version: 1, parts: [{ kind: "step", capabilityVersion: contract.version,
        step: { id: "pregunta", title: "Preguntar", tool: "ask_user", params: { message: "Dato de ensayo" } } }] }] };
    assert.deepEqual((await (await app.request("/")).json()).candidates.map((c: { id: string }) => c.id).sort(), ["aprueba", "rechaza"]);
    const approval = { decision: "approve", specification };
    assert.equal((await request("aprueba", approval, "beta")).status, 404);
    assert.equal((await request("aprueba", approval, "alfa", "beatriz")).status, 404);
    mayReview = false;
    assert.equal((await request("aprueba", approval)).status, 403);
    mayReview = true;
    const response = await request("aprueba", approval);
    assert.equal(response.status, 200, await response.clone().text());
    const review = await response.json() as { draftId: string };
    assert.equal((await scoped.get<{ draft: { sop: { active: boolean } } }>("alfa", "pattern-drafts", review.draftId))?.draft.sop.active, false);
    assert.equal((await (await app.request("/aprueba/draft")).json()).sop.active, false);
    assert.equal(await scoped.get("ana", "sops", "preguntar"), null);
    assert.deepEqual(await (await request("aprueba", approval)).json(), review);
    assert.equal((await request("aprueba", { decision: "reject" })).status, 409);
    assert.equal((await request("rechaza", { decision: "reject" })).status, 200);
  } finally { await db.close(); }
});

test("la discrepancia queda ligada al veredicto y la estadística exige una comparación real", async () => {
  const db = await createStore();
  try {
    const bus = new EventBus(new TenantScopedStore(db, async () => "alfa"));
    const now = new Date().toISOString();
    const goal = goalSchema.parse({ id: "meta", tenantId: "alfa", owner: "ana", title: "Ensayo", createdAt: now, updatedAt: now });
    const result = await new DeterministicVerifier().verify(goal, outcomeSchema.parse({ status: "achieved", summary: "sin criterio" }));
    const report = verificationReports(bus);
    assert.equal((await readVerificationStats(db, "alfa")).agreementRate, null);
    await runInTenantScope({ tenantId: "beta", actorId: "ana" }, () => report({ goal, result, deterministic: false, advisory: true }));
    assert.equal((await readVerificationStats(db, "alfa")).totalExecuted, 0);
    await runInTenantScope({ tenantId: "alfa", actorId: "ana" }, async () => {
      await report({ goal, result, deterministic: false });
      assert.equal((await readVerificationStats(db, "alfa")).agreementRate, null);
      await report({ goal, result: { ...result, method: "hybrid" }, deterministic: false, advisory: true });
      const events: { id: string; causationId?: string; type: string; payload: Record<string, unknown> }[] = [];
      await bus.replayTenant("alfa", { type: ["verification.executed", "verification.disagreement"] }, event => { events.push(event); });
      assert.equal(events.length, 3);
      assert.equal(events[2]?.type, "verification.disagreement");
      assert.equal(events[2]?.causationId, events[1]?.id);
      assert.equal(events[1]?.payload.verified, false);
      const stats = await readVerificationStats(db, "alfa");
      assert.equal(stats.totalExecuted, 2);
      assert.equal(stats.compared, 1);
      assert.equal(stats.totalDisagreements, 1);
      assert.equal(stats.agreementRate, 0);
    });
  } finally { await db.close(); }
});
