import assert from "node:assert/strict";
import { test } from "node:test";
import { Hono } from "hono";
import { kernelRoutes } from "../apps/server/src/kernel-routes.ts";
import { Kernel } from "../apps/server/src/kernel/index.ts";
import { AppError } from "../apps/server/src/errors.ts";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { UserService } from "../apps/server/src/users.ts";
import { globalMetrics } from "../apps/server/src/metrics/registry.ts";

function appFor(kernel: Partial<Kernel>, role = "admin") {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string; actorId: string; owner: string } } }>();
  app.use("*", async (c, next) => {
    c.set("owner", "owner");
    c.set("ctx", { tenantId: "selected-tenant", actorId: "verified-actor", owner: "owner" });
    await next();
  });
  const users = { getById: async () => ({ id: "owner", role }) } as unknown as UserService;
  const instance: Kernel = Object.assign(Object.create(Kernel.prototype), kernel);
  app.route("/kernel", kernelRoutes(instance, users));
  app.onError((error, c) => c.text("denied", error instanceof AppError ? error.status as ContentfulStatusCode : 500));
  return app;
}

test("kernel route binds authenticated actor and selected tenant instead of resolving a primary tenant", async () => {
  let observed: unknown;
  const app = appFor({
    listTurns: async (ctx) => {
      observed = ctx;
      return [];
    },
  });
  const response = await app.request("/kernel/turns");
  assert.equal(response.status, 200);
  assert.deepEqual(observed, {
    tenantId: "selected-tenant",
    actorId: "verified-actor",
    owner: "owner",
    role: "admin",
    requestId: (observed as { requestId: string }).requestId,
  });
});

test("kernel read context keeps a user's actual role", async () => {
  let observed: unknown;
  const app = appFor(
    {
      deps: { store: { getTurn: async (tenantId: string) => ({ id: "turn-id", owner: "owner", tenantId }) } } as never,
      thoughtsOf: async (ctx) => {
        observed = ctx;
        return [];
      },
    },
    "user",
  );
  assert.equal((await app.request("/kernel/turns/turn-id")).status, 200);
  assert.equal((observed as { role: string }).role, "user");
});

// KERNEL_TURN_READ_OWNER_TEST_V1 - Campaign core-20, 01 PS-08.
for (const role of ["user", "admin"]) test(role + " cannot read another owner's turn in the same tenant", async () => {
  let read = false;
  let lookedUp: unknown;
  const app = appFor(
    {
      deps: { store: { getTurn: async (tenantId: string, turnId: string) => { lookedUp = [tenantId, turnId]; return { id: turnId, owner: "someone-else", tenantId }; } } } as never,
      thoughtsOf: async () => { read = true; return []; },
    },
    role,
  );
  const response = await app.request("/kernel/turns/turn-of-b");
  assert.equal(response.status, 404);
  assert.equal(read, false);
  assert.deepEqual(lookedUp, ["selected-tenant", "turn-of-b"]);
});

test("audit reads use the request tenant, never a re-resolved primary tenant", async () => {
  const seen: string[] = [];
  const app = appFor({
    deps: {
      tenants: { resolve: async () => "primary-tenant" },
      audit: {
        list: async (tenantId: string) => { seen.push(`list:${tenantId}`); return []; },
        verify: async (tenantId: string) => { seen.push(`verify:${tenantId}`); return true; },
        listByAction: async (tenantId: string) => { seen.push(`action:${tenantId}`); return []; },
      },
    } as never,
  });
  assert.equal((await app.request("/kernel/audit")).status, 200);
  assert.equal((await app.request("/kernel/audit/verify")).status, 200);
  assert.equal((await app.request("/kernel/audit/by-action/turn.opened")).status, 200);
  assert.deepEqual(seen, ["list:selected-tenant", "verify:selected-tenant", "action:selected-tenant"]);
});

test("metrics summary distinguishes missing measurements and overflow within the selected tenant", async () => {
  const app = appFor({});
  globalMetrics.observe("agente_http_request_duration_ms", 1, { tenant: "primary-tenant" });
  const empty = (await (await app.request("/kernel/metrics-summary")).json()) as {
    httpLatencyP99Ms: unknown;
    httpLatencyP99State: string;
  };
  assert.equal(empty.httpLatencyP99Ms, null);
  assert.equal(empty.httpLatencyP99State, "no_data");
  globalMetrics.observe("agente_http_request_duration_ms", 6000, { tenant: "selected-tenant" });
  const overflow = (await (await app.request("/kernel/metrics-summary")).json()) as {
    httpLatencyP99Ms: unknown;
    httpLatencyP99State: string;
  };
  assert.equal(overflow.httpLatencyP99Ms, "+Inf");
  assert.equal(overflow.httpLatencyP99State, "overflow");
});
