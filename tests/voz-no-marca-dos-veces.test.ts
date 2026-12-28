// VOZ_INCIERTA_V1 - si el proveedor no contesta, la llamada pudo salir: el reintento no vuelve a marcar. Sin red: el proveedor es de mentira.
import assert from "node:assert/strict";
import test from "node:test";
import { Hono } from "hono";
import { createStore } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { AppError } from "../apps/server/src/errors.ts";
import { voiceRoutes } from "../apps/server/src/voice-routes.ts";
import { testConfig } from "./helpers/config.ts";

test("un corte no libera la llamada; un «no» claro sí", async (t) => {
  const db = await createStore(), real = globalThis.fetch, before = process.env.VOICE_OUTBOUND_ENABLED;
  t.after(async () => { globalThis.fetch = real; if (before === undefined) delete process.env.VOICE_OUTBOUND_ENABLED; else process.env.VOICE_OUTBOUND_ENABLED = before; await db.close(); });
  process.env.VOICE_OUTBOUND_ENABLED = "true";
  let marked = 0, answer: () => Response = () => new Response("{}", { status: 500 });
  globalThis.fetch = (async () => { marked++; return answer(); }) as typeof fetch;
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", async (c, next) => { c.set("owner", "ana"); await next(); });
  app.onError((error, c) => c.json({ error: error.message }, error instanceof AppError ? error.status as 409 : 500));
  app.route("/", voiceRoutes({ db: new TenantScopedStore(db, async () => "acme"), config: { ...testConfig(), vapiApiKey: "prueba", vapiAssistantId: "a" },
    tenantService: { membershipsFor: async () => [{ tenantId: "acme" }] } } as unknown as Parameters<typeof voiceRoutes>[0]));
  const call = async (key: string) => { const r = await app.request("/calls", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": key }, body: JSON.stringify({ to: "+34600111222" }) }); return { status: r.status, body: await r.text() }; };

  assert.notEqual((await call("clave-incierta")).status, 201);
  answer = () => Response.json({ id: "llamada-1", status: "queued" });
  const again = await call("clave-incierta");
  assert.equal(marked, 1, "la segunda petición no marca"); assert.equal(again.status, 409); assert.match(again.body, /No la repito/);

  answer = () => Response.json({ message: "número no válido" }, { status: 400 });
  await call("clave-rechazada"); answer = () => Response.json({ id: "llamada-2", status: "queued" });
  assert.equal((await call("clave-rechazada")).status, 201, "rechazada de verdad: se puede volver a pedir"); assert.equal(marked, 3);
  assert.equal((await call("clave-rechazada")).status, 200); assert.equal(marked, 3, "ya hecha: se devuelve la misma");
});
