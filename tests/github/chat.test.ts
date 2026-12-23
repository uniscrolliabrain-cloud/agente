// GITHUB_CHAT_V1 - recorrido completo por HTTP: conectar, hablar con un profesional y con LAIA.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { EventType } from "@ag-ui/core";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { publicar } from "../../scripts/pmv-agentes.ts";

test("un profesional y LAIA usan el GitHub de quien habla; otra empresa no lo ve", { timeout: 120000 }, async (t) => {
  const sent: any[] = [];
  const server = createServer(async (req, res) => {
    let raw = ""; for await (const part of req) raw += part;
    const body = JSON.parse(raw); sent.push(body);
    const chunk = (choices: unknown[], usage?: unknown) => res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices, ...(usage ? { usage } : {}) })}\n\n`);
    res.writeHead(200, { "content-type": "text/event-stream" });
    const has = body.tools?.some((x: any) => x.function?.name === "github_repos");
    if (has && body.messages.at(-1).role !== "tool") {
      chunk([{ index: 0, finish_reason: null, delta: { role: "assistant", tool_calls: [{ index: 0, id: "c", type: "function", function: { name: "github_repos", arguments: "{}" } }] } }]);
      chunk([{ index: 0, delta: {}, finish_reason: "tool_calls" }]);
    } else { chunk([{ index: 0, finish_reason: null, delta: { role: "assistant", content: "Listo." } }]); chunk([{ index: 0, delta: {}, finish_reason: "stop" }]); }
    res.end("data: [DONE]\n\n");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const env: Record<string, string> = {
    COGNITION_V2_PERSONA_TENANTS: Object.values(EMPRESAS).join(","), COGNITION_V2_TENANTS: "", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    TENANT_CAPABILITY_BUNDLES: "legacy", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false", TASK_WORKER_ENABLED: "false",
    OBSERVER_LLM_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
    OPENAI_API_KEY: "k", OPENAI_BASE_URL: `http://127.0.0.1:${(server.address() as any).port}/v1`,
    FAST_LLM_PROVIDER: "openai", FAST_LLM_MODEL: "m", FAST_LLM_API_KEY: "k", FAST_LLM_BASE_URL: `http://127.0.0.1:${(server.address() as any).port}/v1`,
  };
  const old = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  let used: unknown;
  const composioFetch = (async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname, body = init.body ? JSON.parse(String(init.body)) : undefined;
    const reply = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
    if (path.endsWith("/auth_configs")) return reply({ items: [{ id: "ac", name: "agntia-github", status: "ENABLED" }] });
    if (path.endsWith("/link")) return reply({ redirect_url: "https://connect.example/x", connected_account_id: "ca" });
    if (path.endsWith("/ca")) return reply({ status: "ACTIVE", toolkit: { slug: "github" } });
    if (body?.endpoint.endsWith("/user")) return reply({ status: 200, data: { login: "cuenta" } });
    return reply({ status: 200, data: [{ full_name: "o/r", private: true, default_branch: "main", permissions: { push: true } }] });
  }) as unknown as typeof fetch;
  const h = await arrancar({
    config: { composioApiKey: "llave", model: "openai/m", agentBackend: "builtin" } as never,
    preparar: async (db, email) => {
      await publicar(EMPRESAS.a, email, db, "agntia-iadev");
      await publicar(EMPRESAS.b, email, db, "agntia-sevende");
    },
    app: { composioFetch, cognitionProvider: {
      async stream(_input, prompt, _lane, _signal, emit, _usage, _models, tools) {
        const repos = tools?.find((x) => x.name === "github_repos");
        used = repos ? await repos.execute({}) : null;
        assert.equal(prompt.includes("GitHub está conectado (cuenta cuenta)"), Boolean(repos));
        const messageId = randomUUID();
        emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" } as never);
        emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: "ok" } as never);
        emit({ type: EventType.TEXT_MESSAGE_END, messageId } as never);
        return "ok";
      },
    } },
  });
  t.after(async () => { await h.cerrar(); server.close(); for (const [k, v] of Object.entries(old)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const talk = async (empresa: "a" | "b", state: object) => {
    const response = await h.pedir(empresa, "/api/copilotkit/run", { method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS[empresa] },
      body: { threadId: randomUUID(), runId: randomUUID(), messages: [{ id: randomUUID(), role: "user", content: "Mira mis repositorios" }], tools: [], context: [], state } });
    const text = await response.text();
    assert.equal(response.status, 200, text);
    assert.doesNotMatch(text, /RUN_ERROR/, text);
    return text;
  };
  await talk("a", { personaId: "agntia-iadev-antonia" });
  assert.equal(used, null, "sin conectar no hay herramientas");
  assert.match((await h.json<{ url: string }>("a", "/api/github/connect", { method: "POST" })).url, /^https:/);
  assert.equal((await h.json<{ connected: boolean }>("a", "/api/github/status")).connected, true);
  assert.equal((await h.json<{ connected: boolean }>("b", "/api/github/status")).connected, false);
  await talk("a", { personaId: "agntia-iadev-antonia" });
  assert.deepEqual(used, [{ repo: "o/r", private: true, defaultBranch: "main", canWrite: true }]);
  await talk("b", { personaId: "agntia-sevende-marcos" });
  assert.equal(used, null, "la otra empresa no hereda la conexión");
  sent.length = 0;
  assert.match(await talk("a", {}), /Listo\./);
  const last = sent.findLast((b) => b.messages?.at(-1)?.role === "tool");
  assert.match(JSON.stringify(last?.messages.at(-1)), /o\/r/);
  await h.json("a", "/api/github/disconnect", { method: "POST" });
  await talk("a", { personaId: "agntia-iadev-antonia" });
  assert.equal(used, null);
});
