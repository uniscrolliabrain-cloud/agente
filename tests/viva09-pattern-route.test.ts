import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { createStore } from "../apps/server/src/db.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { PatternCatalog } from "../apps/server/src/engine/execution/pattern-catalog.ts";
import { PatternCompiler } from "../apps/server/src/engine/execution/pattern-compiler.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { sopRoutes } from "../apps/server/src/skills/sop-routes.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { testConfig } from "./helpers/config.ts";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";

test("SOP compilation serves an inactive draft only within the owner's active tenant", async () => {
  const db = await createStore();
  try {
    const tenantService = new TenantService(db, testConfig());
    await tenantService.addMembership("test-owner", "tenant-a", "owner");
    await tenantService.addMembership("test-member", "tenant-a", "member");
    const capability = capabilityContractSchema.parse({ id: "ask_user", name: "Ask", kind: "tool" });
    const patternCompiler = new PatternCompiler(new PatternCatalog({
      list: async (tenantId) => tenantId === "tenant-a" ? [capability] : [],
      get: async () => undefined,
    }));
    const agent = {
      tenantService,
      patternCompiler,
      createTask: async (): Promise<never> => { throw Error("unexpected execution"); },
    };
    const app = new Hono();
    app.onError((error, c) => c.json({ error: error.message }, error instanceof AppError ? error.status : 500));
    app.route("/api/sops", sopRoutes(db, agent));
    const root = { kind: "pattern", id: "root", version: 1 };
    const body = { id: "draft", name: "Dry run", root, timestamp: "2026-11-29T00:00:00.000Z",
      patterns: [{ id: root.id, version: root.version, parts: [
        { kind: "step", capabilityVersion: "1.0.0", step: { id: "ask", title: "Ask", tool: "ask_user" } },
      ] }],
    };
    const request = (actorId: string, tenantId: string) => runInTenantScope({ actorId, tenantId }, () =>
      app.request("/api/sops/patterns/compile", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      }));
    assert.equal((await request("test-member", "tenant-a")).status, 403);
    assert.equal((await request("test-owner", "tenant-b")).status, 403);
    const response = await request("test-owner", "tenant-a");
    assert.equal(response.status, 200);
    const proposal = await response.json();
    assert.equal(proposal.tenantId, "tenant-a");
    assert.equal(proposal.authority, "none");
    assert.equal(proposal.sop.active, false);
    assert.equal(await db.get("tenant-a", "sops", "draft"), null);
    await tenantService.removeMembership("test-owner", "tenant-a");
    assert.equal((await request("test-owner", "tenant-a")).status, 403);
  } finally {
    await db.close();
  }
});


test("the app rejects pattern publication until its exact-purpose approval port is wired", async t => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const request = { input: {}, draftDigest: "a".repeat(64), approvalId: "untrusted-review-id" };
  for (const action of ["stage", "activate"]) {
    const response = await h.pedir("a", `/api/sops/patterns/${action}`, { method: "POST", body: request });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, "PATTERN_APPROVAL_UNAVAILABLE");
  }
  assert.deepEqual(await h.db.list(`${EMPRESAS.a}:${EMPRESAS.a}`, "pattern-publications"), []);
});
