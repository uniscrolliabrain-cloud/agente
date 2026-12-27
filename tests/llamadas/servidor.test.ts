// CALLS_V1 - recorrido por HTTP: elegir voz y cara, hablar, escuchar y abrir la cara. Proveedores simulados.
import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { EventType } from "@ag-ui/core";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

test("cada profesional llama con su voz y su cara, y las llaves no salen", { timeout: 120000 }, async (t) => {
  const env: Record<string, string> = {
    COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false",
    CODE_PROXY_ENABLED: "1", OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true", FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k",
  };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  const calls: { url: string; init: RequestInit }[] = [];
  let down = 0, prompt = "";
  const callsFetch = (async (input: string, init: RequestInit) => {
    calls.push({ url: input, init });
    if (down) return new Response("secreto del proveedor", { status: down });
    if (input.endsWith("/voces")) return Response.json({ voces: [{ id: "v1", nombre: "Voz uno", tipo: "mujer" }] });
    if (input.includes("/v1/avatars")) return Response.json({ data: [{ id: "c1", displayName: "Leo", variantName: "oficina", imageUrl: "https://x.test/a.png" }], meta: { lastPage: 1 } });
    if (input.endsWith("/habla")) return new Response(new Uint8Array([1, 0, 2, 0]));
    if (input.endsWith("/speech-to-text")) return Response.json({ text: " Pásame con Marcos. " });
    if (input === "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe") return Response.json({ token: "pase-oido" });
    if (input === "https://api.simli.ai/compose/token") return Response.json({ session_token: "pase-simli" });
    return Response.json({ sessionToken: "pase" });
  }) as unknown as typeof fetch;
  const h = await arrancar({
    config: { model: "openai/m", agentBackend: "builtin", elevenLabsApiKey: "llave-11", anamApiKey: "llave-anam", simliApiKey: "llave-simli", ownVoice: { url: "http://127.0.0.1:8821", key: "llave-voz" }, anamAvatarId: "cara-laia" } as never,
    preparar: async (db, email) => { await publicar(EMPRESAS.a, email, db, "agntia-iadev"); await publicar(EMPRESAS.b, email, db, "agntia-sevende"); },
    app: { callsFetch, cognitionProvider: { async stream(_i: unknown, text: string, lane: string, _s: unknown, emit: (e: never) => void) {
      if (lane === "fast") prompt = text; const messageId = randomUUID();
      for (const e of [{ type: EventType.TEXT_MESSAGE_START, role: "assistant" }, { type: EventType.TEXT_MESSAGE_CONTENT, delta: "ok" }, { type: EventType.TEXT_MESSAGE_END }]) emit({ ...e, messageId } as never);
      return "ok";
    } } as never },
  });
  t.after(async () => { await h.cerrar(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const antonia = "agntia-iadev-antonia";
  const ask = (empresa: "a" | "b", path: string, method = "GET", body?: unknown) => h.pedir(empresa, path, { method, headers: { "X-Tenant-Id": EMPRESAS[empresa] }, ...(body === undefined ? {} : { body }) } as never);

  const before = await (await ask("a", "/api/calls")).json() as any;
  assert.deepEqual([before.voice, before.video], [true, true]);
  assert.equal(before.agents.filter((a: any) => /laia/i.test(a.name)).length, 1);
  assert.ok(before.agents.some((a: any) => a.key === antonia && a.voice === null));
  const laia = before.agents.find((a: any) => /laia/i.test(a.name));
  assert.deepEqual([laia.voice.id, laia.face.id], ["lola", "cara-laia"], "LAIA parte de su voz propia y de la cara configurada");
  assert.equal(before.agents.filter((a: any) => a.voice).length, 1, "a los demás no se les presta");
  const off = await (await ask("a", `/api/calls/agents/${laia.key}`, "PUT", { voice: null })).json() as any;
  const after = (await (await ask("a", "/api/calls")).json() as any).agents.find((a: any) => a.key === laia.key);
  assert.deepEqual([off.voice, after.voice, after.face.id], [null, null, "cara-laia"], "quitar la voz se respeta y no toca la cara");
  const none = await ask("a", "/api/calls/speech", "POST", { agent: antonia, text: "Hola", rate: 24000 });
  assert.equal(none.status, 409);
  assert.match(((await none.json()) as any).error, /todavía no tiene voz/);
  assert.equal(calls.length, 0, "sin voz elegida no se usa la de nadie");

  // ASISTENTE_VOZ_V1 - Claude y Codex solo existen para quien puede abrir Agntia Code.
  assert.deepEqual(before.tools, []);
  assert.equal((await ask("a", "/api/calls/brief", "POST", { text: "hola" })).status, 403);

  const options = await (await ask("a", "/api/calls/options")).json() as any;
  assert.deepEqual([options.voices.items[0].id, options.faces.items.map((f: any) => f.name)], ["v1", ["Ruby · Simli", "Leo · oficina"]]);
  assert.equal((await ask("a", `/api/calls/agents/${antonia}`, "PUT", { voice: { id: "v1", name: "Voz uno", provider: "own" } })).status, 200);
  const both = await (await ask("a", `/api/calls/agents/${antonia}`, "PUT", { face: { id: "c1", name: "Leo" } })).json() as any;
  assert.deepEqual([both.voice.id, both.face.id], ["v1", "c1"], "elegir la cara conserva la voz");
  assert.equal((await ask("a", `/api/calls/agents/${antonia}`, "PUT", { voice: { id: "../../x", name: "x", provider: "own" } })).status, 422);

  const said = await ask("a", "/api/calls/speech", "POST", { agent: antonia, text: "Hola", rate: 16000 });
  assert.deepEqual([...new Uint8Array(await said.arrayBuffer())], [1, 0, 2, 0]);
  assert.match(said.headers.get("server-timing") ?? "", /^quien;dur=[\d.]+, propio;dur=[\d.]+$/);
  assert.deepEqual([calls.at(-1)!.url, JSON.parse(String(calls.at(-1)!.init.body))], ["http://127.0.0.1:8821/habla", { voz: "v1", texto: "Hola", hz: 16000 }]);
  const face = await (await ask("a", "/api/calls/face", "POST", { agent: antonia })).json();
  assert.deepEqual(face, { token: "pase" });
  assert.deepEqual(JSON.parse(String(calls.at(-1)!.init.body)), { personaConfig: { avatarId: "c1", avatarModel: "cara-4", enableAudioPassthrough: true }, sessionOptions: { videoWidth: 768, videoHeight: 1152 } });
  assert.doesNotMatch(JSON.stringify([before, options, both, face]), /llave-/);

  // ESCUCHA_EN_VIVO_V1 - el navegador recibe un pase, no la llave.
  assert.deepEqual(await (await ask("a", "/api/calls/ear", "POST")).json(), { token: "pase-oido" });
  assert.equal((await ask("a", "/api/calls/hearing", "POST", { threadId: "", text: "Hola" })).status, 422);
  // SIMLI_V1 - elegir su cara cambia quién la pone, no la voz; y se vuelve a Anam igual de fácil.
  const { id, name, provider } = options.faces.items[0];
  const ruby = await (await ask("a", `/api/calls/agents/${laia.key}`, "PUT", { face: { id, name, provider } })).json() as any;
  assert.deepEqual([ruby.face, ruby.voice], [{ id, name, provider: "simli" }, null]);
  const opened = await (await ask("a", "/api/calls/face", "POST", { agent: laia.key })).json(), sent = calls.at(-1)!;
  assert.deepEqual(opened, { token: "pase-simli", provider: "simli" });
  assert.equal(new Headers(sent.init.headers).get("x-simli-api-key"), "llave-simli");
  assert.equal(JSON.parse(String(sent.init.body)).faceId, id);
  await ask("a", `/api/calls/agents/${laia.key}`, "PUT", { face: { id: "c1", name: "Leo" } });
  assert.deepEqual(await (await ask("a", "/api/calls/face", "POST", { agent: laia.key })).json(), { token: "pase" });
  assert.equal((await ask("a", `/api/calls/agents/${laia.key}`, "PUT", { face: { id, name, provider: "otro" } })).status, 422);

  assert.equal((await ask("b", "/api/calls/speech", "POST", { agent: antonia, text: "Hola", rate: 16000 })).status, 404, "otra empresa no usa a mis profesionales");
  down = 401;
  const bad = await (await ask("a", "/api/calls/face", "POST", { agent: antonia })).json() as any;
  assert.match(bad.error, /no acepta la llave/); assert.doesNotMatch(bad.error, /secreto/);
  down = 0;

  const talk = async (call: boolean) => {
    const r = await h.pedir("a", "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a },
      body: { threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: "Hola" }], tools: [], context: [], state: { personaId: antonia, ...(call ? { call: true } : {}) } } });
    const events = await r.text();
    assert.doesNotMatch(events, /RUN_ERROR/);
    const times = events.split("\n").filter((line) => line.includes("agntia.call.timing")).map((line) => JSON.parse(line.slice(5)).value);
    assert.equal(times.length, call ? 1 : 0, "los tiempos solo viajan en las llamadas");
    if (call) assert.ok(Object.values(times[0]).every((ms) => typeof ms === "number") && times[0].firstTokenMs >= times[0].dispatchMs);
    return prompt.includes("Esto es una llamada");
  };
  assert.equal(await talk(true), true);
  assert.equal(await talk(false), false, "en el chat escrito nada cambia");
});
