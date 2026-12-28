// Comprueba si una llamada de resultado incierto se vuelve a marcar con la misma clave. Proveedor simulado: no llama a nadie.
// Desde la raíz: node --import tsx --import ./tests/setup.ts docs/pendientes/coherencia-transversal/comprobaciones/llamada.mts
process.env.VOICE_OUTBOUND_ENABLED = "true";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const { Hono } = await import(pathToFileURL(createRequire(new URL("../../../../apps/server/package.json", import.meta.url)).resolve("hono")).href);
import { createStore } from "../../../../apps/server/src/db.ts";
import { TenantScopedStore } from "../../../../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../../../../apps/server/src/tenant-scope.ts";
import { voiceRoutes } from "../../../../apps/server/src/voice-routes.ts";
const db = new TenantScopedStore(await createStore(), async () => "A"); let marcadas = 0;
globalThis.fetch = (async () => { marcadas++; if (marcadas === 1) throw new Error("timeout tras marcar"); return new Response(JSON.stringify({ id: "c" + marcadas, status: "queued" }), { status: 201 }); }) as typeof fetch;
const app = new Hono();
app.onError((e: any, c) => c.json({ error: e.message, tipo: e.constructor.name }, (e.status ?? 500) as any));
app.use("*", async (c, next) => { c.set("owner", "alice"); await runInTenantScope({ tenantId: "A", actorId: "alice" }, next); });
app.route("/v", voiceRoutes({ db, config: { vapiApiKey: "x", vapiAssistantId: "asis" } } as any));
for (const i of [1, 2]) { const r = await app.request("/v/calls", { method: "POST", headers: { "content-type": "application/json", "Idempotency-Key": "misma-clave-123" }, body: JSON.stringify({ to: "+34600111222" }) }); console.log("intento", i, r.status, (await r.text()).slice(0, 160)); }
console.log("veces que se pidió marcar con la misma clave:", marcadas); process.exit(0);
