// CHAT_FOTOS_V1 - una foto adjunta llega al modelo, solo la de quien habla, y si el modelo no ve, se dice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";
import { publicar } from "../scripts/pmv-agentes.ts";
import { chatSight, imageType, seenMessages, withoutSight } from "../apps/server/src/engine/chat-images.ts";
import { toldToAgent } from "../apps/web/src/lib/attachment-mark.ts";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const scope = { tenantId: "t", actorId: "ana" };
const store = (over: { mimeType?: string; size?: number; bytes?: Buffer } = {}) => ({
  get: async (owner: string) => { if (owner !== "ana") throw Error("File not found"); return { mimeType: "image/png", size: 70, ...over } as never; },
  bytes: async () => (over.bytes ?? PNG) as never,
});
const user = (content: string) => ({ role: "user", content });
const photo = (text = "Mira") => user(toldToAgent(text, { id: randomUUID(), name: "Laia [1], id: x.png" }));

test("la foto del mensaje, o la de hace poco, se entrega con su tipo real", async () => {
  const now = await chatSight(store({ mimeType: "image/jpeg" }), scope, "ana", [photo()]);
  assert.deepEqual(now?.images, [{ mediaType: "image/png", data: PNG.toString("base64") }]);
  assert.match((await chatSight(store(), scope, "ana", [photo(), user("¿Y el pelo?")]))!.note, /envió hace un momento/);
  assert.equal(await chatSight(store(), scope, "ana", [photo(), user("a"), user("b"), user("c")]), null);
  assert.equal(await chatSight(store(), scope, "ana", [photo(), user("en llamada")], true), null);
  assert.equal(await chatSight(store(), scope, "ana", [user("sin foto")]), null);
});

test("lo ajeno, lo que pesa demasiado y lo que no se abre no llega; un documento no es una foto", async () => {
  assert.equal(await chatSight(store(), scope, "otra", [photo()]), null);
  const missing = await chatSight({ ...store(), get: async () => { throw Error("File not found"); } }, scope, "ana", [photo()]);
  for (const sight of [missing, await chatSight(store({ size: 9e6 }), scope, "ana", [photo()]), await chatSight(store({ bytes: Buffer.from("ftypheic") }), scope, "ana", [photo()])]) {
    assert.deepEqual(sight?.images, []); assert.match(sight!.note, /No la describas/);
  }
  assert.equal(await chatSight(store({ mimeType: "application/pdf" }), scope, "ana", [photo()]), null);
  assert.equal(imageType(Buffer.from("<svg>")), null);
});

test("solo cambia el último mensaje de la persona", async () => {
  const sight = await chatSight(store(), scope, "ana", [photo()]);
  const said = [user("antes"), { role: "assistant", content: "sí" }, user("ahora")];
  const seen = seenMessages(said, sight);
  assert.deepEqual(seen.slice(0, 2), said.slice(0, 2));
  assert.deepEqual((seen[2]!.content as unknown as { type: string }[]).map((p) => p.type), ["text", "image"]);
  assert.deepEqual(seenMessages(said, null), said);
  assert.deepEqual(withoutSight(sight!).images, []);
});

test("de la subida al modelo: LAIA y un profesional ven la foto; otra empresa no; sin vista, se dice", { timeout: 120000 }, async (t) => {
  const sent: any[] = [];
  let blind = false;
  const hasPhoto = (body: any) => JSON.stringify(body.messages).includes("data:image/png;base64," + PNG.toString("base64"));
  const server = createServer(async (req, res) => {
    let raw = ""; for await (const part of req) raw += part;
    const body = JSON.parse(raw); sent.push(body);
    if (blind && hasPhoto(body)) { res.writeHead(404, { "content-type": "application/json" }).end('{"error":{"message":"No endpoints found that support image input"}}'); return; }
    res.writeHead(200, { "content-type": "text/event-stream" });
    for (const choice of [{ index: 0, finish_reason: null, delta: { role: "assistant", content: "Listo." } }, { index: 0, delta: {}, finish_reason: "stop" }])
      res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices: [choice] })}\n\n`);
    res.end("data: [DONE]\n\n");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as any).port}/v1`;
  const env: Record<string, string> = {
    COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false",
    OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true", OPENAI_API_KEY: "k", OPENAI_BASE_URL: base,
    FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k", FAST_LLM_BASE_URL: base,
  };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  const h = await arrancar({ config: { model: "openai/m", agentBackend: "builtin" } as never,
    preparar: async (db, email) => { await publicar(EMPRESAS.a, email, db, "agntia-iadev"); await publicar(EMPRESAS.b, email, db, "agntia-sevende"); } });
  t.after(async () => { await h.cerrar(); server.close(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const form = new FormData(); form.append("file", new Blob([PNG], { type: "image/png" }), "laia.png");
  const up = await h.server.app.request("/api/files", { method: "POST", headers: { Authorization: `Bearer ${h.tokens.a}` }, body: form });
  assert.equal(up.status, 201);
  const uploaded = await up.json() as { id: string; name: string };
  const talk = async (empresa: "a" | "b", state: object) => {
    sent.length = 0;
    const response = await h.pedir(empresa, "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS[empresa] },
      body: { threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: toldToAgent("¿Qué ves?", uploaded) }], tools: [], context: [], state } });
    const text = await response.text();
    assert.equal(response.status, 200, text); assert.doesNotMatch(text, /RUN_ERROR/, text); assert.match(text, /Listo\./);
    return sent.filter((b) => JSON.stringify(b.messages).includes("¿Qué ves?"));
  };
  for (const state of [{ personaId: "agntia-iadev-antonia" }, {}]) {
    blind = false;
    assert.ok((await talk("a", state)).some(hasPhoto), `la foto llega ${JSON.stringify(state)}`);
    blind = true;
    const tries = await talk("a", state);
    assert.ok(hasPhoto(tries[0]));
    assert.ok(!hasPhoto(tries.at(-1))); assert.match(JSON.stringify(tries.at(-1).messages), /no ha podido verla/);
  }
  blind = false;
  const other = await talk("b", { personaId: "agntia-sevende-marcos" });
  assert.ok(other.length && !other.some(hasPhoto), "la foto de otra empresa no se entrega");
});
