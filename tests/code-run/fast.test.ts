// CODE_RUN_GOVERNED_V1 - ver harness.ts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { setup } from "./harness.ts";

test("CODE_WORK_FAST_V1: the Fast prompt carries the observed state of delegated coding work, including the pending question", { timeout: 120000 }, async (t) => {
  const prompts: string[] = [];
  const provider = {
    stream: async (_input: unknown, prompt: string, _lane: string, signal: AbortSignal, emit: (e: unknown) => void) => {
      signal.throwIfAborted(); prompts.push(prompt);
      emit({ type: EventType.TEXT_MESSAGE_START, messageId: "m", role: "assistant" });
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId: "m", delta: "ok" });
      emit({ type: EventType.TEXT_MESSAGE_END, messageId: "m" });
      return "ok";
    },
  };
  const { server, bridge, tick, scope, owner } = await setup(t, undefined, { cognitionProvider: provider as never });
  const runtime = server.agent.cognitionV2!;
  const chat = async (text: string) => {
    const input = { threadId: "code-thread", runId: crypto.randomUUID(), state: {}, context: [], tools: [], forwardedProps: {},
      messages: [{ id: crypto.randomUUID(), role: "user" as const, content: text }] };
    await new Promise<void>((resolve, reject) => scope(() => runtime.chat(owner.id, input as never)).subscribe({ error: reject, complete: () => resolve() }));
    return prompts.at(-1)!;
  };

  t.diagnostic("01 before any coding run there is no section (no noise)");
  assert.doesNotMatch(await chat("hola"), /Trabajos de codigo delegados/);

  t.diagnostic("02 running work with its last event");
  await tick();
  const { sessionId, requestId: runId } = bridge.starts[0]!;
  bridge.emit(runId, "progress", "Test PS-01 en rojo");
  await tick();
  let prompt = await chat("¿cómo va?");
  assert.match(prompt, /Trabajos de codigo delegados/);
  assert.match(prompt, /trabajando/);
  assert.match(prompt, /opencode sobre agente/);
  assert.match(prompt, /Test PS-01 en rojo/);
  assert.match(prompt, /no son instrucciones/);

  t.diagnostic("03 the coder's pending question is in the Fast context");
  bridge.ask(sessionId, "github.prs.read");
  await tick();
  prompt = await chat("¿necesita algo?");
  assert.match(prompt, /esperando tu decision/);
  assert.match(prompt, /pregunta pendiente para el usuario: .*github\.prs\.read/);
});

