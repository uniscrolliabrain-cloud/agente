// BORRAR_Y_OLVIDAR_V1 - con la opción activada, lo borrado no queda en ninguna parte; lo de los demás chats y personas, intacto.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { publicar } from "../scripts/pmv-agentes.ts";
import { loHizo } from "../apps/server/src/lo-hizo.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";

test("borrar un chat: por defecto queda la memoria; con «olvidar», no queda ni rastro", { timeout: 120_000 }, async (t) => {
  const keep = { ...process.env }; t.after(() => { process.env = keep; });
  Object.assign(process.env, { COGNITION_V2_PERSONA_TENANTS: EMPRESAS.a, COGNITION_V2_TENANTS: "", TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false" });
  const h = await arrancar({ preparar: (db: never, email: string) => publicar(EMPRESAS.a, email, db).then(() => undefined), app: { cognitionProvider: {
    async stream(_i: unknown, _p: string, _l: string, _s: unknown, emit: (e: object) => void) { const messageId = randomUUID(); emit({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" }); emit({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: "Anotado, zanahoria" }); emit({ type: "TEXT_MESSAGE_END", messageId }); return "Anotado, zanahoria"; } } } } as never);
  t.after(() => h.cerrar());
  const say = async (threadId: string, text: string) => {
    const r = await h.pedir("a", "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a }, body: { threadId, runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: text }], tools: [], context: [], state: { personaId: "agntia-marcos" } } }); await r.text();
    await runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId }, async () => { await h.server.agent.db.put(h.ownerId, "threads", { id: threadId, title: text, createdAt: "", updatedAt: "", messageCount: 1 }); await h.server.agent.db.put(h.ownerId, "conversation-summaries", { id: `r-${threadId}`, threadId, text }); });
  };
  /** Busca una palabra en todas las tablas de la base, sin saber cuáles son. */
  const where = async (word: string) => {
    const tables = await h.db.rawQuery<{ t: string }>("SELECT table_name AS t FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'"), hits: string[] = [];
    for (const { t: name } of tables) if (Number((await h.db.rawQuery<{ n: string }>(`SELECT count(*)::text AS n FROM "${name}" x WHERE to_jsonb(x)::text ILIKE '%'||$1||'%'`, [word]))[0]!.n)) hits.push(name);
    return hits;
  };
  await say("uno", "Mi clave secreta es pepinillo"); await say("dos", "Lo otro es berenjena"); await say("tres", "Y también calabacín");
  assert.ok((await where("pepinillo")).length >= 2);
  assert.deepEqual(await h.json("a", "/api/privacidad"), { olvidar: false, semanal: true });
  assert.deepEqual(await h.json("a", "/api/threads/tres", { method: "DELETE" }), { ok: true, olvidado: false });
  assert.ok((await where("calabacín")).includes("cognition_v2_events"), "sin activarlo, la memoria se queda");
  assert.equal((await h.pedir("a", "/api/privacidad/olvidar-todo", { method: "POST", body: { seguro: true } })).status, 409, "hay que activarlo");
  await h.json("a", "/api/privacidad", { method: "PUT", body: { olvidar: true } });
  assert.deepEqual(await h.json("a", "/api/threads/uno", { method: "DELETE" }), { ok: true, olvidado: true });
  assert.deepEqual(await where("pepinillo"), []); assert.ok((await where("berenjena")).length >= 2, "el otro chat, intacto");
  assert.equal((await h.pedir("a", "/api/privacidad/olvidar-todo", { method: "POST", body: {} })).status, 422);
  // Lo que un agente hizo, y que aún no ha llegado a su memoria: olvidarlo todo no puede dejar que aparezca después.
  await runInTenantScope({ tenantId: EMPRESAS.a, actorId: h.ownerId }, () => loHizo(h.server.bus, h.ownerId)({ app: "Agenda", agente: "Marcos", que: "apuntó «cilantro»" }));
  assert.ok((await where("cilantro")).length >= 1);
  const all = await h.json<{ chats: number }>("a", "/api/privacidad/olvidar-todo", { method: "POST", body: { seguro: true } }); assert.equal(all.chats, 1);
  assert.deepEqual([...await where("berenjena"), ...await where("calabacín"), ...await where("zanahoria"), ...await where("cilantro")], []);
  await say("cuatro", "Hola otra vez, melocotón"); assert.ok((await where("melocotón")).length >= 1, "y se sigue pudiendo hablar");
});
