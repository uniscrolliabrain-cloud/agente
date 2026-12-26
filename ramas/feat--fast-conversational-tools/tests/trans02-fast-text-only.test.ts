// TRANS02_FAST_TOOLS_V1 - las herramientas del llamador nunca llegan a Fast.
// Sin herramientas autorizadas por el servidor, Fast conserva una sola inferencia
// textual y rechaza cualquier tool call del proveedor (garantia de seguridad).
// Con un toolset del servidor, el bucle nativo ejecuta y devuelve el resultado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { CopilotInferenceProvider } from "../apps/server/src/engine/cognition/v2/provider.ts";

const LANE = ["FAST_LLM_PROVIDER", "FAST_LLM_MODEL", "FAST_LLM_API_KEY", "FAST_LLM_BASE_URL"];

async function withFastLane(
  chunks: unknown[] | unknown[][],
  run: (seen: { body?: Record<string, unknown>; bodies: Record<string, unknown>[]; calls: number }) => Promise<void>,
) {
  const saved = Object.fromEntries(LANE.map((name) => [name, process.env[name]]));
  const original = globalThis.fetch;
  const seen: { body?: Record<string, unknown>; bodies: Record<string, unknown>[]; calls: number } = { bodies: [], calls: 0 };
  try {
    for (const name of LANE) delete process.env[name];
    process.env.FAST_LLM_PROVIDER = "openrouter";
    process.env.FAST_LLM_MODEL = "synthetic/fast";
    process.env.FAST_LLM_API_KEY = "fast-synthetic";
    globalThis.fetch = async (_url, options) => {
      const index = seen.calls++;
      const body = JSON.parse(String(options?.body)) as Record<string, unknown>;
      seen.body = body;
      seen.bodies.push(body);
      const selected = Array.isArray(chunks[0]) ? (chunks as unknown[][])[index] ?? [] : chunks as unknown[];
      return new Response(selected.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join("") + "data: [DONE]\n\n", {
        headers: { "content-type": "text/event-stream" },
      });
    };
    await run(seen);
  } finally {
    globalThis.fetch = original;
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

const chunk = (delta: Record<string, unknown>, finish: string | null = null) => ({
  id: "synthetic",
  object: "chat.completion.chunk",
  created: 1,
  model: "synthetic/fast",
  choices: [{ index: 0, delta, finish_reason: finish }],
});

const input = (tools: unknown[] = []) =>
  ({
    threadId: "fast-thread",
    runId: "fast-run",
    state: {},
    messages: [{ id: "m", role: "user", content: "Hola" }],
    context: [],
    tools,
    forwardedProps: {},
  }) as unknown as RunAgentInput;

test("the fast lane never forwards caller tools to the provider", async () => {
  const tool = {
    name: "send_email",
    description: "Ejecuta un efecto de negocio",
    parameters: { type: "object", properties: {} },
  };
  await withFastLane([chunk({ role: "assistant", content: "Respuesta visible" }, "stop")], async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(
      input([tool]),
      "Prompt sintetico",
      "fast",
      new AbortController().signal,
      (event) => {
        events.push(event);
      },
    );
    assert.equal(text, "Respuesta visible");
    assert.equal(seen.calls, 1);
    assert.equal(seen.body?.tools, undefined);
    assert.equal(seen.body?.tool_choice, undefined);
    assert.ok(!JSON.stringify(seen.body).includes("send_email"));
    assert.deepEqual(
      events.map((event) => event.type),
      [EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END],
    );
  });
});

test("a tool call from the provider is rejected when no server tools were offered", async () => {
  const toolCall = chunk({
    tool_calls: [
      {
        index: 0,
        id: "synthetic-call",
        type: "function",
        function: { name: "AGUISendStateSnapshot", arguments: "{}" },
      },
    ],
  }, "tool_calls");
  await withFastLane([toolCall], async (seen) => {
    const events: BaseEvent[] = [];
    await assert.rejects(
      new CopilotInferenceProvider().stream(input(), "Prompt sintetico", "fast", new AbortController().signal, (event) => {
        events.push(event);
      }),
      /PROVIDER_ERROR/,
    );
    assert.equal(seen.calls, 1);
    // ninguna herramienta llega al consumidor como evento publico
    assert.equal(events.some((event) => event.type.includes("TOOL")), false);
  });
});

test("a server-authorized toolset enables native tool calls without forwarding caller tools", async () => {
  const callerTool = { name: "send_email", description: "No autorizada", parameters: { type: "object", properties: {} } };
  const serverTool = { name: "read_workspace", description: "Lectura interna", parameters: { type: "object", properties: {}, additionalProperties: false } };
  const toolCall = chunk({
    tool_calls: [{ index: 0, id: "server-call", type: "function", function: { name: "read_workspace", arguments: "{}" } }],
  }, "tool_calls");
  let executions = 0;
  await withFastLane([[toolCall], [chunk({ role: "assistant", content: "Respuesta con dato real" }, "stop")]], async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(
      input([callerTool]), "Prompt sintetico", "fast", new AbortController().signal,
      (event) => { events.push(event); }, undefined, undefined,
      { tools: [serverTool], execute: async () => { executions++; return { content: JSON.stringify({ ok: true, value: { dato: "real" } }), isError: false }; } },
    );
    assert.equal(text, "Respuesta con dato real");
    assert.equal(executions, 1);
    assert.equal(seen.calls, 2);
    const offered = (seen.bodies[0]?.tools as { function?: { name?: string } }[] | undefined)?.map((tool) => tool.function?.name);
    assert.deepEqual(offered, ["read_workspace"]);
    assert.ok(!JSON.stringify(seen.bodies[0]).includes("send_email"));
    assert.ok(JSON.stringify(seen.bodies[1]).includes("real"), "el resultado de la herramienta vuelve al modelo");
    assert.deepEqual(events.map((event) => event.type), [
      EventType.TOOL_CALL_START, EventType.TOOL_CALL_ARGS, EventType.TOOL_CALL_END, EventType.TOOL_CALL_RESULT,
      EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END,
    ]);
  });
});
