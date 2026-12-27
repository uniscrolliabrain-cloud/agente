// DESPERTADOR_V1 - recorrido completo: la app real, el reloj, Marcos y LAIA, y un GitHub simulado que recibe su commit.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { publicar } from "../../scripts/pmv-agentes.ts";
import type { Despertar } from "../../apps/server/src/despertador.ts";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";

test("la alarma despierta al agente, que guarda en su rama y en ninguna otra", { timeout: 170000 }, async (t) => {
  const escribe = (branch: string) => ({ repo: "o/r", branch, path: "cuaderno.md", message: "Mi cuaderno", content: "Hola" });
  const laia: any[] = [], server = createServer(async (req, res) => {
    let raw = ""; for await (const part of req) raw += part; const body = JSON.parse(raw); laia.push(body);
    const chunk = (choices: unknown[]) => res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices })}\n\n`); res.writeHead(200, { "content-type": "text/event-stream" });
    if (body.tools?.some((x: any) => x.function?.name === "github_write_file") && body.messages.at(-1).role !== "tool") { chunk([{ index: 0, finish_reason: null, delta: { role: "assistant", tool_calls: [{ index: 0, id: "c", type: "function", function: { name: "github_write_file", arguments: JSON.stringify(escribe("cuaderno/laia")) } }] } }]); chunk([{ index: 0, delta: {}, finish_reason: "tool_calls" }]); }
    else { chunk([{ index: 0, finish_reason: null, delta: { role: "assistant", content: "Guardado. TERMINADO" } }]); chunk([{ index: 0, delta: {}, finish_reason: "stop" }]); } res.end("data: [DONE]\n\n");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r)); const url = `http://127.0.0.1:${(server.address() as any).port}/v1`;
  const env: Record<string, string> = { COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2", TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
    OPENAI_API_KEY: "k", OPENAI_BASE_URL: url, FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k", FAST_LLM_BASE_URL: url };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]])); Object.assign(process.env, env);
  const puts: { route: string; branch: string }[] = [], negado: unknown[] = [];
  const composioFetch = (async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname, body = init.body ? JSON.parse(String(init.body)) : undefined, reply = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
    if (path.endsWith("/auth_configs")) return reply({ items: [{ id: "ac", name: "agntia-github", status: "ENABLED" }] }); if (path.endsWith("/link")) return reply({ redirect_url: "https://connect.example/x", connected_account_id: "ca" }); if (path.endsWith("/ca")) return reply({ status: "ACTIVE", toolkit: { slug: "github" } });
    const route = new URL(body.endpoint).pathname; if (route === "/user") return reply({ status: 200, data: { login: "cuenta" } });
    if (body.method === "PUT") { puts.push({ route, branch: body.body.branch }); return reply({ status: 200, data: { commit: { sha: "abcdef1234567" } } }); }
    return reply(route.includes("/contents/") ? { status: 200, data: [] } : { status: 200, data: { default_branch: "main" } });
  }) as unknown as typeof fetch;
  const h = await arrancar({ config: { composioApiKey: "llave", model: "openai/m", agentBackend: "builtin" } as never, preparar: async (db, email) => { await publicar(EMPRESAS.a, email, db, "agntia", ["agntia-marcos", "agntia-laia"]); },
    app: { composioFetch, cognitionProvider: { async stream(_i, _p, _l, _s, emit, _u, _m, tools) {
      const w = tools?.find((x) => x.name === "github_write_file"), toolCallId = randomUUID(), messageId = randomUUID(), delta = w ? "Escrito. TERMINADO" : "ok";
      if (w) { emit({ type: EventType.TOOL_CALL_START, toolCallId, toolCallName: w.name } as never); negado.push(await w.execute(escribe("antesala"))); await w.execute(escribe("cuaderno/marcos")); }
      emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" } as never); emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta } as never); emit({ type: EventType.TEXT_MESSAGE_END, messageId } as never); return delta;
    } } } });
  t.after(async () => { await h.cerrar(); server.close(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  await h.json("a", "/api/github/connect", { method: "POST" }); await h.json("a", "/api/github/status");
  const now = new Date(), date = now.toISOString().slice(0, 10), time = now.toISOString().slice(11, 16), base = { title: "Escribe tu cuaderno", date, time, minutes: 5, category: "", priority: "media", repeat: "no", despierta: true, zona: "UTC" };
  const pon = (person: string, extra: object = {}) => h.pedir("a", "/api/agenda", { method: "POST", body: { ...base, id: randomUUID(), person, ...extra } });
  assert.equal((await pon("yo")).status, 422); assert.equal((await pon("marcos", { zona: undefined })).status, 422); assert.equal((await pon("marcos", { zona: "Luna/Mar" })).status, 422); assert.equal((await pon("marcos", { minutes: 300 })).status, 422);
  assert.equal((await pon("marcos")).status, 201); assert.equal((await pon("laia")).status, 201);
  await h.server.despertador.tick(); await h.server.despertador.quietos(); await h.server.despertador.tick(); await h.server.despertador.quietos();
  const semana = await h.json<{ items: { id: string; person: string }[]; despertares: Despertar[] }>("a", `/api/agenda?desde=${date}&hasta=${date}`), de = (p: string) => semana.despertares.filter((d) => d.person === p);
  for (const p of ["marcos", "laia"]) { assert.equal(de(p).length, 1, p); assert.equal(de(p)[0]!.estado, "terminado", `${p}: ${de(p)[0]!.motivo}`); assert.deepEqual(de(p)[0]!.guardado, [{ repo: "o/r", rama: `cuaderno/${p}`, archivo: "cuaderno.md", commit: "abcdef123" }]); }
  assert.match(JSON.stringify(negado), /solo puedes escribir en una rama tuya/); assert.deepEqual(puts.map((p) => p.branch).sort(), ["cuaderno/laia", "cuaderno/marcos"]);
  const hilos = await h.json<{ id: string; title: string }[]>("a", "/api/threads"); assert.ok(hilos.some((x) => x.id === de("marcos")[0]!.threadId && /Alarma de Marcos/.test(x.title)));
  assert.equal((await h.json<{ despertares: Despertar[] }>("b", `/api/agenda?desde=${date}&hasta=${date}`)).despertares.length, 0, "otra empresa no lo ve");
  const id = semana.items.find((i) => i.person === "marcos")!.id; assert.equal((await h.pedir("a", `/api/agenda/${id}/despertar`, { method: "POST", body: { date } })).status, 202); await h.server.despertador.quietos(); assert.equal(puts.length, 3);
});
