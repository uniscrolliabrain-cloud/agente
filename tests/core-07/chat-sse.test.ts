import assert from "node:assert/strict";
import { test } from "node:test";
import { readChatEventStream } from "../../apps/web/src/api/chat-stream.ts";
const input = { threadId: "thread", runId: "run" };
const event = (type: string, extra = {}) => "data: " + JSON.stringify({ type, ...extra }) + "\r\n\r\n";
const started = event("RUN_STARTED", input);
const delta = event("TEXT_MESSAGE_CONTENT", { delta: "á" });
const finished = event("RUN_FINISHED", input);
function stream(text: string) {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({ start(c) { for (const byte of bytes) c.enqueue(Uint8Array.of(byte)); c.close(); } });
}
test("SSE exige terminal y conserva UTF-8 fragmentado", async () => {
  const seen: string[] = [];
  await readChatEventStream(stream(started + delta + finished.trimEnd()), input, e => { if (e.delta) seen.push(e.delta); });
  assert.deepEqual(seen, ["á"]);
  await assert.rejects(readChatEventStream(stream(started + delta), input, () => {}), /interrumpida/);
});
test("SSE rechaza error tras texto, JSON inválido y terminal ajeno", async () => {
  await assert.rejects(readChatEventStream(stream(started + delta + event("RUN_ERROR", { message: "fallo" })), input, () => {}), /fallo/);
  await assert.rejects(readChatEventStream(stream(started + "data: {bad}\n\n"), input, () => {}), SyntaxError);
  await assert.rejects(readChatEventStream(stream(started + event("RUN_FINISHED", { ...input, runId: "other" })), input, () => {}), /otra conversación/);
  await assert.rejects(readChatEventStream(stream(started + finished), input, () => { throw Error("callback"); }), /callback/);
});

test("terminal legacy V1 sin threadId conserva correlación de run", async () => {
  await readChatEventStream(stream(started + event("RUN_FINISHED", { runId: input.runId })), input, () => {});
  await assert.rejects(readChatEventStream(stream(started + event("RUN_FINISHED", { ...input, threadId: "other" })), input, () => {}), /otra conversación/);
});

test("AG5 A10: SSE rejects completion without a correlated start", async () => {
  const seen: string[] = [];
  await assert.rejects(readChatEventStream(stream(finished), input, e => seen.push(e.type)), /inicio/);
  assert.deepEqual(seen, []);
});
test("AG5 A10: SSE rejects duplicate start before a terminal event", async () => {
  const seen: string[] = [];
  await assert.rejects(readChatEventStream(stream(started + started + finished), input, e => seen.push(e.type)), /inicio duplicado/);
  assert.deepEqual(seen, ["RUN_STARTED"]);
});

test("R3 AG09: SSE rejects foreign intermediate events before delivery", async () => {
  for (const foreign of [{runId: "other"}, {threadId: "other"}]) {
    const seen: string[] = [];
    await assert.rejects(readChatEventStream(stream(started + event("TEXT_MESSAGE_CONTENT", {delta: "foreign", ...foreign}) + finished), input, e => seen.push(e.type)), /otra conversación/);
    assert.deepEqual(seen, ["RUN_STARTED"]);
  }
});
test("R3 AG09: SSE accepts implicit or matching intermediate correlation", async () => {
  const seen: string[] = [];
  await readChatEventStream(stream(started + delta + event("TEXT_MESSAGE_CONTENT", {...input, delta: "b"}) + finished), input, e => { if(e.delta) seen.push(e.delta); });
  assert.deepEqual(seen, ["á", "b"]);
});

test("SSE completes after a correlated terminal even if the HTTP body never closes", { timeout: 1000 }, async () => {
  const events: string[] = [];
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(started + delta + finished));
    },
    cancel() {
      cancelled = true;
      return new Promise<void>(() => {});
    },
  });
  await readChatEventStream(body, input, event => events.push(event.type));
  assert.deepEqual(events, ["RUN_STARTED", "TEXT_MESSAGE_CONTENT", "RUN_FINISHED"]);
  assert.equal(cancelled, true);
  assert.equal(body.locked, false);
});
