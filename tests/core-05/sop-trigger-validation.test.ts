// Campaign core-20 aspect 05, PS-05 (S31/S27): los disparadores se validan al
// guardar. Un cron mal escrito o una regex de correo costosa (riesgo de bloqueo
// del mantenimiento) se rechazan con 422 en vez de fallar en silencio cada
// minuto; el match por cuerpo deja su procedencia real en la tarea.
import assert from "node:assert/strict";
import { test } from "node:test";
import { compileEmailMatcher, validateSopTrigger } from "../../apps/server/src/engine/sop-triggers.ts";

test("S27: cron triggers are validated when saved", () => {
  assert.doesNotThrow(() => validateSopTrigger({ type: "cron", value: "daily:09:00" }));
  assert.throws(() => validateSopTrigger({ type: "cron", value: "diario 9h" }), /Unsupported cron/);
  assert.throws(() => validateSopTrigger({ type: "cron", value: "" }), /requires a value/);
  assert.doesNotThrow(() => validateSopTrigger({ type: "manual", value: "" }));
});

test("S31: email matchers are bounded: no nested quantifiers, backreferences or huge patterns", () => {
  assert.ok(compileEmailMatcher("factura\\s+\\d+").test("Factura 123"));
  for (const bad of ["(a+)+$", "(\\w*)*x", "(a|aa)+b", "(x+){2,}", "(a)\\1", "[", "a".repeat(201)]) {
    assert.throws(() => validateSopTrigger({ type: "email_subject", value: bad }), /EMAIL_MATCHER_/, bad);
    assert.throws(() => validateSopTrigger({ type: "email_body_match", value: bad }), /EMAIL_MATCHER_/, bad);
  }
});

test("S31: the CRUD rejects an invalid trigger at save time", async () => {
  const { Hono } = await import("hono");
  const { sopRoutes } = await import("../../apps/server/src/skills/sop-routes.ts");
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", async (c, next) => { c.set("owner", "duena"); await next(); });
  app.onError((err, c) => c.json({ error: err.message }, ((err as { status?: number }).status ?? 500) as 400));
  const store = { async insertIfAbsent(_o: string, _k: string, v: unknown) { return v; }, async get() { return null; }, async list() { return []; }, async put() {}, async remove() {} };
  app.route("/api/sops", sopRoutes(store as never, {} as never));
  const body = (trigger: unknown) => JSON.stringify({ id: "x", name: "x", trigger, steps: [{ id: "s1", title: "t", tool: "ask_user", params: {} }], allowedTools: ["ask_user"] });
  const post = (trigger: unknown) => app.request("/api/sops", { method: "POST", headers: { "content-type": "application/json" }, body: body(trigger) });
  assert.equal((await post({ type: "email_body_match", value: "(a+)+$" })).status, 422);
  assert.equal((await post({ type: "cron", value: "cada lunes" })).status, 422);
  assert.equal((await post({ type: "cron", value: "weekly:mon:09:00" })).status, 201);
});
