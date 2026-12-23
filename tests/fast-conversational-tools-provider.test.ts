// FAST_CONVERSATIONAL_TOOLS_PROVIDER_V1 - proveedor nativo con herramientas del
// servidor. Modelo y red simulados en el borde (fetch sintetico); se ejerce el
// CopilotInferenceProvider real: definiciones, llamadas, resultados, continuacion,
// limites, cancelacion y errores.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType, type BaseEvent, type RunAgentInput } from "@ag-ui/core";
import { CopilotInferenceProvider, type StreamingToolset } from "../apps/server/src/engine/cognition/v2/provider.ts";

const LANE = ["FAST_LLM_PROVIDER", "FAST_LLM_MODEL", "FAST_LLM_API_KEY", "FAST_LLM_BASE_URL"];

type Body = { messages?: { role: string; content?: unknown; tool_calls?: unknown[]; tool_call_id?: string }[]; tools?: { type?: string; function?: { name?: string } }[]; tool_choice?: unknown };
const chunk = (delta: Record<string, unknown>, finish: string | null = null) => ({
  id: "synthetic", object: "chat.completion.chunk", created: 1, model: "synthetic/fast",
  choices: [{ index: 0, delta, finish_reason: finish }],
});
const textResponse = (text: string) => [chunk({ role: "assistant", content: text }, "stop")];
const toolCallChunk = (calls: { id: string; name: string; arguments: string }[]) => [chunk({
  role: "assistant",
  tool_calls: calls.map((call, index) => ({ index, id: call.id, type: "function", function: { name: call.name, arguments: call.arguments } })),
}, "tool_calls")];

async function withFastFetch(
  handler: (body: Body, call: number) => unknown[] | Promise<unknown[]>,
  run: (seen: { bodies: Body[]; calls: () => number }) => Promise<void>,
) {
  const saved = Object.fromEntries(LANE.map((name) => [name, process.env[name]]));
  const original = globalThis.fetch;
  const bodies: Body[] = [];
  try {
    for (const name of LANE) delete process.env[name];
    process.env.FAST_LLM_PROVIDER = "openrouter";
    process.env.FAST_LLM_MODEL = "synthetic/fast";
    process.env.FAST_LLM_API_KEY = "fast-synthetic";
    globalThis.fetch = async (_url, options) => {
      const body = JSON.parse(String(options?.body)) as Body;
      bodies.push(body);
      const chunks = await handler(body, bodies.length);
      return new Response(chunks.map((item) => `data: ${JSON.stringify(item)}\n\n`).join("") + "data: [DONE]\n\n", {
        headers: { "content-type": "text/event-stream" },
      });
    };
    await run({ bodies, calls: () => bodies.length });
  } finally {
    globalThis.fetch = original;
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
}

const input = (tools: unknown[] = []) => ({
  threadId: "fast-thread", runId: "fast-run", state: {},
  messages: [{ id: "m", role: "user", content: "Consulta" }],
  context: [], tools, forwardedProps: {},
}) as unknown as RunAgentInput;

const readTool = (overrides: Partial<StreamingToolset> = {}): StreamingToolset => ({
  tools: [{ name: "read_workspace", description: "Lee el espacio de trabajo", parameters: { type: "object", properties: {}, additionalProperties: false } }],
  execute: async () => ({ content: JSON.stringify({ ok: true, value: { source: "workspace", marker: "SECRET-VALUE" } }), isError: false }),
  ...overrides,
});

test("fast sin herramientas autorizadas conserva una sola inferencia textual", async () => {
  await withFastFetch(() => textResponse("Respuesta visible"), async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(input([{ name: "send_email", description: "no autorizada", parameters: { type: "object" } }]),
      "Prompt sintetico", "fast", new AbortController().signal, (event) => { events.push(event); });
    assert.equal(text, "Respuesta visible");
    assert.equal(seen.calls(), 1);
    const body = seen.bodies[0]!;
    assert.equal(body.tools, undefined);
    assert.equal(body.tool_choice, undefined);
    assert.ok(!JSON.stringify(body).includes("send_email"));
    assert.deepEqual(events.map((event) => event.type), [EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END]);
  });
});

test("fast ejecuta una herramienta del servidor, le devuelve el resultado real y continua hasta responder", async () => {
  let executed = 0;
  const toolset = readTool({ execute: async (call) => {
    executed++;
    assert.equal(call.name, "read_workspace");
    assert.deepEqual(call.arguments, {});
    return { content: JSON.stringify({ ok: true, value: { source: "workspace", marker: "SECRET-VALUE" } }), isError: false };
  } });
  await withFastFetch((body, call) => {
    if (call === 1) {
      assert.deepEqual(body.tools?.map((tool) => tool.function?.name), ["read_workspace"]);
      assert.equal(body.tool_choice, "auto");
      assert.ok(!JSON.stringify(body).includes("send_email"));
      return toolCallChunk([{ id: "call-1", name: "read_workspace", arguments: "{}" }]);
    }
    assert.ok(JSON.stringify(body.messages).includes("SECRET-VALUE"), "el modelo recibe el resultado real");
    assert.ok(body.messages?.some((message) => message.role === "tool" && message.tool_call_id === "call-1"));
    return textResponse("El espacio tiene el marcador SECRET-VALUE.");
  }, async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(input([{ name: "send_email" }]), "Prompt sintetico", "fast",
      new AbortController().signal, (event) => { events.push(event); }, undefined, undefined, toolset);
    assert.equal(executed, 1);
    assert.equal(seen.calls(), 2);
    assert.equal(text, "El espacio tiene el marcador SECRET-VALUE.");
    assert.deepEqual(events.map((event) => event.type), [
      EventType.TOOL_CALL_START, EventType.TOOL_CALL_ARGS, EventType.TOOL_CALL_END, EventType.TOOL_CALL_RESULT,
      EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END,
    ]);
    const result = events.find((event) => event.type === EventType.TOOL_CALL_RESULT) as { content?: string };
    assert.deepEqual(JSON.parse(result.content!), { ok: true });
    assert.ok(!result.content!.includes("SECRET-VALUE"), "el contenido de la herramienta no viaja al cliente");
  });
});

test("varias lecturas consecutivas continuan dentro del limite y la ronda final ya no ofrece herramientas", async () => {
  let executed = 0;
  const toolset = readTool({ maxRounds: 2, execute: async (call) => {
    executed++;
    return { content: JSON.stringify({ ok: true, value: { read: executed } }), isError: false };
  } });
  await withFastFetch((body, call) => {
    if (call <= 3 && body.tools !== undefined) {
      const id = `call-${call}`;
      const args = call === 1 ? "{}" : `{"step":${call}}`;
      return toolCallChunk([{ id, name: "read_workspace", arguments: args }]);
    }
    return textResponse("Investigacion completada.");
  }, async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(input(), "Prompt sintetico", "fast",
      new AbortController().signal, (event) => { events.push(event); }, undefined, undefined, toolset);
    assert.equal(executed, 2, "solo se ejecutan las rondas permitidas");
    assert.equal(seen.calls(), 3);
    assert.equal(text, "Investigacion completada.");
    assert.equal(seen.bodies[2]!.tools, undefined, "la ultima ronda fuerza respuesta textual");
    assert.equal(events.filter((event) => event.type === EventType.TOOL_CALL_START).length, 2);
  });
});

test("argumentos invalidos y herramientas no ofrecidas se rechazan antes de ejecutar", async () => {
  let executed = 0;
  const toolset = readTool({ execute: async () => { executed++; return { content: "{}", isError: false }; } });
  await withFastFetch((_body, call) => {
    if (call === 1) return toolCallChunk([
      { id: "bad-json", name: "read_workspace", arguments: "{roto" },
      { id: "not-offered", name: "send_email", arguments: "{}" },
    ]);
    return textResponse("No se pudo ejecutar.");
  }, async (seen) => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(input(), "Prompt sintetico", "fast",
      new AbortController().signal, (event) => { events.push(event); }, undefined, undefined, toolset);
    assert.equal(executed, 0);
    assert.equal(seen.calls(), 2);
    assert.equal(text, "No se pudo ejecutar.");
    const toolMessages = seen.bodies[1]!.messages?.filter((message) => message.role === "tool") ?? [];
    const results = toolMessages.flatMap((message) => {
      const parsed: unknown = typeof message.content === "string" ? JSON.parse(message.content) : message.content;
      return Array.isArray(parsed) ? parsed : [parsed];
    }) as { ok: boolean; error: string }[];
    assert.deepEqual(results.map((result) => result.error), ["TOOL_ARGUMENTS_INVALID", "TOOL_NOT_AUTHORIZED"], JSON.stringify(seen.bodies[1]!.messages));
    const publicResults = events.filter((event) => event.type === EventType.TOOL_CALL_RESULT).map((event) => JSON.parse((event as unknown as { content: string }).content));
    assert.deepEqual(publicResults, [{ ok: false, error: "TOOL_ARGUMENTS_INVALID" }, { ok: false, error: "TOOL_NOT_AUTHORIZED" }]);
  });
});

test("un error de la herramienta vuelve al modelo como fallo y no como resultado inventado", async () => {
  const toolset = readTool({ execute: async () => { throw Error("synthetic provider failure with private details"); } });
  await withFastFetch((body, call) => {
    if (call === 1) return toolCallChunk([{ id: "call-err", name: "read_workspace", arguments: "{}" }]);
    const toolMessage = body.messages?.find((message) => message.role === "tool");
    assert.ok(String(toolMessage?.content).includes("TOOL_EXECUTION_FAILED"));
    assert.ok(!JSON.stringify(body).includes("private details"));
    return textResponse("No pude consultar la herramienta; no tengo el dato.");
  }, async () => {
    const events: BaseEvent[] = [];
    const text = await new CopilotInferenceProvider().stream(input(), "Prompt sintetico", "fast",
      new AbortController().signal, (event) => { events.push(event); }, undefined, undefined, toolset);
    assert.equal(text, "No pude consultar la herramienta; no tengo el dato.");
    const result = events.find((event) => event.type === EventType.TOOL_CALL_RESULT) as { content?: string };
    assert.deepEqual(JSON.parse(result.content!), { ok: false, error: "TOOL_EXECUTION_FAILED" });
    assert.ok(!JSON.stringify(events).includes("private details"));
  });
});

test("cancelar durante la ejecucion de la herramienta interrumpe la conversacion sin continuar", async () => {
  const controller = new AbortController();
  let executes = 0, toolSignalAborted = false;
  const toolset = readTool({ execute: async (_call, signal) => {
    executes++;
    await new Promise<void>((resolve) => {
      if (signal.aborted) { toolSignalAborted = true; resolve(); return; }
      signal.addEventListener("abort", () => { toolSignalAborted = true; resolve(); }, { once: true });
      controller.abort();
    });
    signal.throwIfAborted();
    return { content: "{}", isError: false };
  } });
  await withFastFetch((_body, call) => call === 1 ? toolCallChunk([{ id: "call-cancel", name: "read_workspace", arguments: "{}" }]) : textResponse("no debe llegar"),
    async (seen) => {
      await assert.rejects(new CopilotInferenceProvider().stream(input(), "Prompt sintetico", "fast", controller.signal,
        () => {}, undefined, undefined, toolset), /INFERENCE_CANCELLED/);
      assert.equal(executes, 1);
      assert.equal(toolSignalAborted, true);
      assert.equal(seen.calls(), 1, "no se lanza otra inferencia tras cancelar");
    });
});
