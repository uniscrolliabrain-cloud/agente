// Comprueba si, tras borrar un chat, su resumen sigue llegando al agente en un chat nuevo. Base en memoria y datos inventados.
// Desde la raíz: node --import tsx --import ./tests/setup.ts docs/pendientes/coherencia-transversal/comprobaciones/borrado.mts
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const { Hono } = await import(pathToFileURL(createRequire(new URL("../../../../apps/server/package.json", import.meta.url)).resolve("hono")).href);
import { createStore } from "../../../../apps/server/src/db.ts";
import { installCognitionV2 } from "../../../../apps/server/src/engine/cognition/v2/storage.ts";
import { ConversationSummaries, SUMMARIES_KIND } from "../../../../apps/server/src/engine/cognition/v2/conversation-summary.ts";
import * as rutas from "../../../../apps/server/src/threads-routes.ts";
import { runInTenantScope } from "../../../../apps/server/src/tenant-scope.ts";
const db = await createStore(); await installCognitionV2(db);
const S = new ConversationSummaries(db, {} as any, async () => null, async () => ""), id: any = { tenantId: "A", actorId: "alice", owner: "alice", policyRevision: "1", purpose: "chat" };
await db.put("alice", "threads", { id: "chat-1", title: "Privado", updatedAt: new Date().toISOString(), messageCount: 2 } as any); await db.put("alice", "conversations", { id: "chat-1", messages: [] } as any);
await db.put("A:alice", SUMMARIES_KIND, { id: "r1", tenantId: "A", actorId: "alice", threadId: "chat-1", personaId: null, text: "La persona contó un asunto privado.", upto: "e1", sources: ["e1"], at: new Date().toISOString() } as any);
const make = Object.entries(rutas).find(([k, v]) => /routes/i.test(k) && typeof v === "function")![1] as any;
const app = new Hono(); app.onError((e: any, c: any) => c.json({ error: e.message }, 500));
app.use("*", async (c: any, n: any) => { c.set("owner", "alice"); c.set("ctx", { tenantId: "A" }); await runInTenantScope({ tenantId: "A", actorId: "alice" }, n); });
app.route("/t", make(db, {}, { forget: async () => {} }));
const r = await app.request("/t/chat-1", { method: "DELETE" }); console.log("borrar:", r.status, await r.text());
console.log("chat existe:", Boolean(await db.get("alice", "threads", "chat-1")), "| lo que recibe el agente en un chat nuevo:", await S.render(id, "chat-2", null, false)); process.exit(0);
