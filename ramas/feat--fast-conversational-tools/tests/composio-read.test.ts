// COMPOSIO_READ_V1 - integracion minima de lectura GitHub via Composio.
// HTTP de Composio simulado en el borde; registro, runner, catalogo y executor reales.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CapabilityRegistry } from "../apps/server/src/engine/capabilities/registry.ts";
import { CapabilityRunner } from "../apps/server/src/engine/execution/capability-runner.ts";
import type { ToolExecutor } from "../apps/server/src/engine/execution/tool-executors.ts";
import {
  COMPOSIO_GITHUB_READ_TOOLS, composioUserId, discoverComposioReadTools, executeComposioRead, installComposioReadTools,
  type ComposioFetch,
} from "../apps/server/src/engine/capabilities/composio-read.ts";
import { createConversationalToolsPort } from "../apps/server/src/engine/cognition/v2/conversational-tools.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentRole } from "../packages/domain/src/agent.ts";
import type { CognitiveIdentity } from "../packages/domain/src/cognition-v2.ts";

const identity: CognitiveIdentity = { tenantId: "tenant-a", actorId: "user-a", owner: "user-a", purpose: "chat", policyRevision: "rev-1" };
const reader: AgentRole = {
  id: "agntia-laia", name: "LAIA", tone: "warm", avatar: "sky", objetivo: "Leer", sops: [], active: true,
  allowedTools: ["GITHUB_GET_A_REPOSITORY", "GITHUB_LIST_REPOSITORIES_FOR_THE_AUTHENTICATED_USER"],
  permissions: [{ resource: "action", actions: ["execute"] }], memories: [],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

test("Composio descubre, selecciona solo lecturas GitHub permitidas y ejecuta con identidad ligada al servidor", async () => {
  const requests: { url: string; method: string; headers: Headers; body?: string }[] = [];
  let mode: "ok" | "tool-failed" | "http-error" = "ok";
  const fetchImpl: ComposioFetch = async (input, init) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    requests.push({ url, method, headers: new Headers(init?.headers), ...(typeof init?.body === "string" ? { body: init.body } : {}) });
    if (method === "GET") {
      const target = new URL(url);
      assert.equal(target.pathname, "/api/v3.1/tools");
      assert.equal(target.searchParams.get("tool_slugs"), Object.keys(COMPOSIO_GITHUB_READ_TOOLS).join(","));
      return jsonResponse({
        items: [
          { slug: "GITHUB_GET_A_REPOSITORY", description: "real", input_parameters: { type: "object" }, is_deprecated: false, toolkit: { slug: "github" } },
          { slug: "GITHUB_LIST_REPOSITORIES_FOR_THE_AUTHENTICATED_USER", description: "real", input_parameters: { type: "object" }, is_deprecated: false, toolkit: { slug: "github" } },
          { slug: "GITHUB_CREATE_ISSUE", description: "escritura remota", input_parameters: { type: "object" }, is_deprecated: false, toolkit: { slug: "github" } },
          { slug: "GITHUB_GET_REPOSITORY_CONTENT", description: "deprecada", input_parameters: { type: "object" }, is_deprecated: true, toolkit: { slug: "github" } },
        ],
      });
    }
    if (method === "POST") {
      const target = new URL(url);
      assert.match(target.pathname, /^\/api\/v3\.1\/tools\/execute\/GITHUB_/);
      assert.equal(new Headers(init?.headers).get("x-api-key"), "composio-fake-key");
      if (mode === "http-error") return jsonResponse({ error: { message: "detalle privado" } }, 401);
      if (mode === "tool-failed") return jsonResponse({ successful: false, error: "GitHub no conectado", data: null });
      return jsonResponse({ successful: true, error: null, data: { id: 42, full_name: "acme/web", private: true }, log_id: "log-1" });
    }
    throw Error("metodo inesperado");
  };
  const target = { registry: new CapabilityRegistry(), executors: new Map<string, ToolExecutor>() };
  const registered = await installComposioReadTools(target, {
    env: { COMPOSIO_API_KEY: "composio-fake-key", COMPOSIO_BASE_URL: "https://composio.test" }, fetchImpl,
  });
  assert.deepEqual(registered, ["GITHUB_GET_A_REPOSITORY", "GITHUB_LIST_REPOSITORIES_FOR_THE_AUTHENTICATED_USER"]);
  assert.equal(requests.length, 1);
  assert.equal(requests[0]!.headers.get("x-api-key"), "composio-fake-key");
  const contracts = await target.registry.list();
  assert.equal(contracts.length, 2);
  for (const contract of contracts) {
    assert.equal(contract.kind, "tool");
    assert.equal(contract.risk, "low");
    assert.equal(contract.requiresApproval, false);
    assert.deepEqual(contract.sideEffects.map((effect) => effect.kind), ["read"]);
    assert.equal((contract.inputs.schema as { type?: string } | undefined)?.type, "object");
  }
  assert.equal(await target.registry.get("GITHUB_CREATE_ISSUE" as never), undefined);
  assert.equal(await target.registry.get("GITHUB_GET_REPOSITORY_CONTENT" as never), undefined);

  const governance = {
    canExecuteTool: async (_actor: unknown, _owner: string, current: AgentRole, tool: string) => ({ allowed: Boolean(current.allowedTools?.includes(tool)) }),
    canExecuteAction: async (_actor: unknown, _owner: string, current: AgentRole, action: string) => ({ allowed: Boolean(current.allowedTools?.includes(action)) }),
  };
  const runner = new CapabilityRunner(target.registry, target.executors, governance, async () => reader, undefined, "governed_v2");
  const port = createConversationalToolsPort({
    listCapabilities: async () => target.registry.list(), executors: target.executors,
    governance, getAgentRole: async () => reader, runner,
  });
  const toolset = await port.toolsetFor({
    identity, roleId: reader.id, turnId: "turn-github", threadId: "thread-github",
    signal: new AbortController().signal, beforeDispatch: async () => {},
  });
  assert.ok(toolset);
  assert.deepEqual(toolset.tools.map((tool) => tool.name).sort(), registered);

  const signal = new AbortController().signal;
  const result = await toolset.execute({ id: "gh-1", name: "GITHUB_GET_A_REPOSITORY", arguments: { owner: "acme", repo: "web" } }, signal);
  assert.equal(result.isError, false, result.content);
  const parsed = JSON.parse(result.content) as { ok: boolean; value: { id: number; full_name: string } };
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.full_name, "acme/web");
  const executeRequest = requests.at(-1)!;
  assert.equal(executeRequest.method, "POST");
  assert.equal(executeRequest.url, "https://composio.test/api/v3.1/tools/execute/GITHUB_GET_A_REPOSITORY");
  const posted = JSON.parse(executeRequest.body!) as { user_id: string; arguments: unknown; version: string };
  assert.equal(posted.user_id, composioUserId(identity.tenantId, identity.actorId));
  assert.deepEqual(posted.arguments, { owner: "acme", repo: "web" });
  assert.equal(posted.version, "latest");
  assert.ok(!executeRequest.url.includes("user-a"), "el actor no viaja como user_id crudo");

  // Argumentos invalidos: rechazo antes de cualquier POST.
  const postsBefore = requests.filter((request) => request.method === "POST").length;
  const invalid = await toolset.execute({ id: "gh-2", name: "GITHUB_GET_A_REPOSITORY", arguments: { owner: "acme" } }, signal);
  assert.equal(invalid.error, "TOOL_ARGUMENTS_INVALID");
  assert.equal(requests.filter((request) => request.method === "POST").length, postsBefore);

  // Fallo de herramienta/credenciales: error, nunca resultado simulado.
  mode = "tool-failed";
  const failed = await toolset.execute({ id: "gh-3", name: "GITHUB_GET_A_REPOSITORY", arguments: { owner: "acme", repo: "web" } }, signal);
  assert.equal(failed.isError, true);
  assert.equal(failed.error, "COMPOSIO_TOOL_FAILED");
  assert.ok(!failed.content.includes("acme/web"));
  mode = "http-error";
  const unauthorized = await toolset.execute({ id: "gh-4", name: "GITHUB_GET_A_REPOSITORY", arguments: { owner: "acme", repo: "web" } }, signal);
  assert.equal(unauthorized.error, "COMPOSIO_HTTP_401");
  assert.ok(!unauthorized.content.includes("detalle privado"));
  mode = "ok";

  // La allowlist no se puede eludir llamando al ejecutor directamente.
  await assert.rejects(executeComposioRead({ apiKey: "k", baseUrl: "https://composio.test" }, {
    slug: "GITHUB_CREATE_ISSUE" as never, arguments: {}, userId: "agntia-x", signal, fetchImpl: async () => { throw Error("no debe llamar"); },
  }), /COMPOSIO_TOOL_NOT_ALLOWED/);

  // Sin rol que lo permita, el catalogo no expone GitHub.
  const noRolePort = createConversationalToolsPort({
    listCapabilities: async () => target.registry.list(), executors: target.executors,
    governance, getAgentRole: async () => null, runner,
  });
  assert.equal(await noRolePort.toolsetFor({ identity, roleId: "sin-rol", turnId: "t", threadId: "th", signal, beforeDispatch: async () => {} }), null);
});

test("Composio sin credenciales no registra nada y no llama a la red; descubrimiento caido tampoco simula", async () => {
  let fetchCalls = 0;
  const failingFetch: ComposioFetch = async () => { fetchCalls++; throw Error("no debe llamarse"); };
  const target = { registry: new CapabilityRegistry(), executors: new Map<string, ToolExecutor>() };
  assert.deepEqual(await installComposioReadTools(target, { env: {}, fetchImpl: failingFetch }), []);
  assert.deepEqual(await target.registry.list(), []);
  assert.equal(target.executors.size, 0);
  assert.equal(fetchCalls, 0);

  const logs: string[] = [];
  const downFetch: ComposioFetch = async () => { fetchCalls++; return jsonResponse({ error: { message: "down" } }, 503); };
  assert.deepEqual(await installComposioReadTools(target, {
    env: { COMPOSIO_API_KEY: "fake", COMPOSIO_BASE_URL: "https://composio.test" }, fetchImpl: downFetch, log: (message) => logs.push(message),
  }), []);
  assert.equal(fetchCalls, 1);
  assert.equal(logs.length, 1);
  assert.deepEqual((await target.registry.list()), []);
  assert.equal(target.executors.size, 0);

  // Un catalogo remoto sin ninguna lectura permitida no registra herramientas.
  const emptyFetch: ComposioFetch = async () => jsonResponse({ items: [{ slug: "GITHUB_CREATE_ISSUE", is_deprecated: false, toolkit: { slug: "github" } }] });
  assert.deepEqual(await installComposioReadTools(target, {
    env: { COMPOSIO_API_KEY: "fake", COMPOSIO_BASE_URL: "https://composio.test" }, fetchImpl: emptyFetch,
  }), []);
  await assert.rejects(discoverComposioReadTools({ apiKey: "k", baseUrl: "not-a-url" }, failingFetch), /COMPOSIO_BASE_URL_INVALID/);
});
