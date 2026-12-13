import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Hono } from "hono";
import { PolicyDecisionPoint } from "../../apps/server/src/engine/authz/pdp.ts";
import { authzMiddleware } from "../../apps/server/src/engine/authz/pep.ts";

const pdp = new PolicyDecisionPoint([]);
const isPublicPath = (path: string) => path === "/api/auth/login";
const actor = { kind: "human", id: "u1", userId: "u1", tenantId: "t1", roles: ["employee"], profile: { name: "u1", language: "es" }, active: true };

function app(withCtx: boolean) {
  const a = new Hono<{ Variables: Record<string, unknown> }>();
  a.use("/api/*", async (c, next) => {
    if (withCtx && !isPublicPath(c.req.path)) c.set("ctx", { tenantId: "t1", actor, owner: "u1", requestId: "r1" });
    await next();
  });
  a.use("/api/*", authzMiddleware(pdp, { isPublicPath }));
  a.get("/api/*", (c) => c.json({ authz: (c.get("authz") as { ctx: unknown } | undefined)?.ctx ?? null }));
  return a;
}

test("the PEP exposes the resolved principal to protected routes", async () => {
  const body = await (await app(true).request("/api/tasks")).json();
  assert.deepEqual(body.authz, { tenantId: "t1", actor, requestId: "r1" });
});

test("a protected route without principal does not reach its handler", async () => {
  const res = await app(false).request("/api/tasks");
  assert.equal(res.status, 503);
  assert.equal((await res.json()).code, "AUTHZ_CONTEXT_UNAVAILABLE");
});

test("public authentication routes stay reachable without principal", async () => {
  const res = await app(false).request("/api/auth/login");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { authz: null });
});

test("app.ts mounts the PEP after the middleware that builds ctx", () => {
  const source = readFileSync(new URL("../../apps/server/src/app.ts", import.meta.url), "utf8");
  const ctxAt = source.indexOf('c.set("ctx", {');
  const pepAt = source.indexOf("authzMiddleware(pdp");
  assert.ok(ctxAt > 0 && pepAt > 0);
  assert.ok(pepAt > ctxAt, "authzMiddleware must be mounted after ctx is resolved");
});
