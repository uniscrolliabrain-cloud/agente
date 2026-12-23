// FAST_CONVERSATIONAL_TOOLS_APP_V1 - integracion local con la app real (PGlite),
// Fast real y proveedor HTTP simulado en el borde. Verifica el catalogo resuelto
// por rol del profesional, la ejecucion por CapabilityRunner y la respuesta final.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { arrancar, EMPRESAS } from "./capacidades/harness.ts";
import type { Store } from "../apps/server/src/db.ts";
import { publicar } from "../scripts/pmv-agentes.ts";

type Body = { messages?: { role: string; content?: unknown }[]; tools?: { type?: string; function?: { name?: string } }[]; tool_choice?: unknown };
const laneKeys = ["FAST_LLM_PROVIDER", "FAST_LLM_MODEL", "FAST_LLM_API_KEY", "FAST_LLM_BASE_URL"] as const;
const appKeys = ["COGNITION_V2_PERSONA_TENANTS", "COGNITION_V2_TENANTS", "CAPABILITY_RUNNER_PROFILE",
  "TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "MULTI_TENANT_SHARED",
  "TASK_WORKER_ENABLED", "OBSERVER_LLM_ENABLED", "AGENTE_OTEL_ENABLED", "AGENTE_SENTRY_ENABLED",
  "COPILOTKIT_TELEMETRY_DISABLED", "FAST_CHAT_TOOL_ROUNDS"] as const;

const chunk = (delta: Record<string, unknown>, finish: string | null = null) => ({
  id: "synthetic", object: "chat.completion.chunk", created: 1, model: "synthetic/fast",
  choices: [{ index: 0, delta, finish_reason: finish }],
});
const sse = (chunks: unknown[]) => new Response(
  chunks.map((item) => `data: ${JSON.stringify(item)}\n\n`).join("") + "data: [DONE]\n\n",
  { headers: { "content-type": "text/event-stream" } },
);
const textChunks = (text: string) => [chunk({ role: "assistant", content: text }, "stop")];
const toolChunks = (calls: { id: string; name: string; arguments: string }[]) => [chunk({
  role: "assistant",
  tool_calls: calls.map((call, index) => ({ index, id: call.id, type: "function", function: { name: call.name, arguments: call.arguments } })),
}, "tool_calls")];

async function withEnvironment(t: TestContext, vars: Record<string, string>) {
  const keys = [...new Set([...laneKeys, ...appKeys])];
  const old = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  t.after(() => {
    for (const key of keys) {
      if (old[key] === undefined) delete process.env[key];
      else process.env[key] = old[key];
    }
  });
  for (const key of [...laneKeys, "COGNITION_V2_PERSONA_TENANTS", "COGNITION_V2_TENANTS", "FAST_CHAT_TOOL_ROUNDS"]) delete process.env[key];
  Object.assign(process.env, {
    FAST_LLM_PROVIDER: "openrouter", FAST_LLM_MODEL: "synthetic/fast", FAST_LLM_API_KEY: "fast-synthetic",
    CAPABILITY_RUNNER_PROFILE: "governed_v2", TENANT_CAPABILITY_BUNDLES: "required",
    VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", MULTI_TENANT_SHARED: "false",
    TASK_WORKER_ENABLED: "false", OBSERVER_LLM_ENABLED: "false",
    AGENTE_OTEL_ENABLED: "false", AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
    ...vars,
  });
}

function installSyntheticModel(t: TestContext, handler: (body: Body, call: number) => unknown[] | Promise<unknown[]>) {
  const original = globalThis.fetch;
  const bodies: Body[] = [];
  globalThis.fetch = async (url, options) => {
    if (String(url) !== "https://openrouter.ai/api/v1/chat/completions") throw Error(`UNEXPECTED_NETWORK ${String(url)}`);
    const body = JSON.parse(String(options?.body)) as Body;
    bodies.push(body);
    return sse(await handler(body, bodies.length));
  };
  t.after(() => { globalThis.fetch = original; });
  return bodies;
}

function roleRecord(id: string, allowedTools: string[]) {
  return {
    id, name: "Profesional de prueba", tone: "warm", avatar: "sky", objetivo: "Leer datos autorizados",
    sops: [], active: true, allowedTools,
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}

async function seedTenant(db: Store, capabilityIds: string[]) {
  for (const tenant of [EMPRESAS.a, EMPRESAS.b]) {
    await db.put(`${tenant}:${tenant}`, "capability-bundles", { id: "active", tenantId: tenant, version: 1, capabilityIds: tenant === EMPRESAS.a ? capabilityIds : [] });
  }
}

const callerTool = { name: "send_email", description: "No debe reenviarse ni ofrecerse", parameters: { type: "object", properties: {} } };

test("profesional publicado recibe por rol solo lecturas autorizadas y responde con el resultado real", { timeout: 120000 }, async (t) => {
  await withEnvironment(t, { COGNITION_V2_PERSONA_TENANTS: EMPRESAS.a, COGNITION_V2_TENANTS: "" });
  const personaId = "agntia-iadev-antonia";
  const reply = "He consultado el espacio de trabajo y responde en modo sample.";
  const bodies = installSyntheticModel(t, async (body, call) => {
    if (call === 1) {
      assert.deepEqual(body.tools?.map((tool) => tool.function?.name), ["read_workspace"]);
      assert.equal(body.tool_choice, "auto");
      assert.ok(!JSON.stringify(body.tools).includes("save_artifact"));
      assert.ok(!JSON.stringify(body.tools).includes("ask_user"));
      assert.ok(!JSON.stringify(body.tools).includes("send_email"));
      assert.match(String(body.messages?.[0]?.content), /herramientas de lectura/);
      return toolChunks([{ id: "call-read-1", name: "read_workspace", arguments: "{}" }]);
    }
    const toolMessages = body.messages?.filter((message) => message.role === "tool") ?? [];
    assert.ok(toolMessages.length > 0, "el modelo recibe el resultado de la lectura");
    const toolContent = toolMessages.map((message) => String(message.content)).join("\n");
    assert.ok(toolContent.includes("\"mode\":\"sample\""), "el resultado real llega al modelo");
    assert.ok(toolContent.includes("\"ok\":true"));
    return textChunks(reply);
  });
  const h = await arrancar({
    preparar: async (db, email) => {
      await publicar(EMPRESAS.a, email, db, "agntia-iadev");
      await seedTenant(db, ["read_workspace"]);
    },
  });
  t.after(() => h.cerrar());
  // El rol se asocia con el mecanismo existente POST /api/agent/roles.
  const createdRole = await h.pedir("a", "/api/agent/roles", {
    method: "POST", body: roleRecord(personaId, ["read_workspace", "save_artifact", "ask_user"]),
  });
  assert.equal(createdRole.status, 201, await createdRole.clone().text());
  const response = await h.pedir("a", "/api/copilotkit/run", {
    method: "POST",
    headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a },
    body: {
      threadId: randomUUID(), runId: randomUUID(),
      messages: [{ id: randomUUID(), role: "user", content: "¿En qué estado está mi espacio de trabajo?" }],
      tools: [callerTool], context: [], state: { personaId },
    },
  });
  assert.equal(response.status, 200, await response.clone().text());
  const stream = await response.text();
  assert.ok(stream.includes(reply), stream.slice(-1500));
  assert.ok(stream.includes("TOOL_CALL_START") && stream.includes("read_workspace"));
  assert.ok(stream.includes("TOOL_CALL_END"));
  assert.ok(stream.includes("TOOL_CALL_RESULT"));
  assert.ok(!stream.includes("save_artifact"), "una escritura permitida en el rol no se ofrece como herramienta");
  assert.ok(!(bodies[0]?.tools ?? []).some((tool) => tool.function?.name === "send_email"), "las herramientas del frontend no se aceptan");
  assert.ok(!stream.split("\n").some((line) => line.includes("TOOL_CALL_START") && line.includes("send_email")));
  const publicResult = stream.split("\n").find((line) => line.includes("TOOL_CALL_RESULT"))!;
  assert.ok(publicResult.includes("{\\\"ok\\\":true}") || publicResult.includes("\"ok\":true"), publicResult);
  assert.ok(!publicResult.includes("\"mode\":\"sample\""), "el resultado protegido no se publica como evento de herramienta");
  assert.equal(bodies.length, 2, "solo dos inferencias: herramienta y respuesta final");
  const rows = await h.db.rawQuery<{ state: string; response: string }>(
    "SELECT state,response FROM cognition_v2_chat_runs WHERE actor=$1 AND tenant=$2", [h.ownerId, EMPRESAS.a]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]!.state, "completed");
  assert.equal(rows[0]!.response, reply);
});

test("chat de empresa sin persona usa el rol agntia-laia y deniega herramientas no autorizadas", { timeout: 120000 }, async (t) => {
  await withEnvironment(t, { COGNITION_V2_TENANTS: EMPRESAS.a, COGNITION_V2_PERSONA_TENANTS: "" });
  const reply = "No tengo autorización para el hilo de correo; usé solo los datos disponibles.";
  let firstTools: (string | undefined)[] | undefined;
  let toolTextSeen = "";
  const bodies = installSyntheticModel(t, (body, call) => {
    if (call === 1) {
      firstTools = body.tools?.map((tool) => tool.function?.name);
      return toolChunks([
        { id: "call-read-ok", name: "read_workspace", arguments: "{}" },
        { id: "call-denied", name: "read_mail_thread", arguments: "{\"threadId\":\"synthetic\"}" },
      ]);
    }
    toolTextSeen = (body.messages?.filter((message) => message.role === "tool") ?? []).map((message) => String(message.content)).join("\n");
    return textChunks(reply);
  });
  const h = await arrancar({
    preparar: async (db) => {
      await seedTenant(db, ["read_workspace"]);
    },
  });
  t.after(() => h.cerrar());
  const createdRole = await h.pedir("a", "/api/agent/roles", {
    method: "POST", body: roleRecord("agntia-laia", ["read_workspace"]),
  });
  assert.equal(createdRole.status, 201, await createdRole.clone().text());
  const response = await h.pedir("a", "/api/copilotkit/run", {
    method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a },
    body: {
      threadId: randomUUID(), runId: randomUUID(),
      messages: [{ id: randomUUID(), role: "user", content: "Consulta el hilo y el espacio" }],
      tools: [callerTool], context: [], state: {},
    },
  });
  assert.equal(response.status, 200, await response.clone().text());
  const stream = await response.text();
  assert.deepEqual(firstTools, ["read_workspace"]);
  assert.ok(stream.includes(reply), stream.slice(-1500));
  assert.ok(toolTextSeen.includes("\"ok\":true"), toolTextSeen);
  assert.ok(toolTextSeen.includes("TOOL_NOT_AUTHORIZED"), toolTextSeen);
  assert.equal(bodies.length, 2);
});

test("sin rol autorizado, Fast no ofrece herramientas y mantiene una sola inferencia", { timeout: 120000 }, async (t) => {
  await withEnvironment(t, { COGNITION_V2_TENANTS: EMPRESAS.a, COGNITION_V2_PERSONA_TENANTS: "" });
  const reply = "Respuesta normal sin herramientas.";
  const bodies = installSyntheticModel(t, (body) => {
    assert.equal(body.tools, undefined);
    return textChunks(reply);
  });
  const h = await arrancar({ preparar: async (db) => { await seedTenant(db, ["read_workspace"]); } });
  t.after(() => h.cerrar());
  const response = await h.pedir("a", "/api/copilotkit/run", {
    method: "POST", headers: { Accept: "text/event-stream", "X-Tenant-Id": EMPRESAS.a },
    body: {
      threadId: randomUUID(), runId: randomUUID(),
      messages: [{ id: randomUUID(), role: "user", content: "Hola" }],
      tools: [callerTool], context: [], state: {},
    },
  });
  assert.equal(response.status, 200, await response.clone().text());
  const stream = await response.text();
  assert.ok(stream.includes(reply));
  assert.ok(!stream.includes("TOOL_CALL_START"));
  assert.equal(bodies.length, 1);
});
