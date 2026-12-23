// GITHUB_CHAT_V1 - el bucle de herramientas del proveedor, con un modelo compatible simulado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createServer } from "node:http";
import { z } from "zod";
import { CopilotInferenceProvider } from "../../apps/server/src/engine/cognition/v2/provider.ts";

async function model(t: { after(fn: () => void): void }, replies: ((body: any) => object[])[]) {
  const bodies: any[] = [];
  const server = createServer(async (req, res) => {
    let raw = ""; for await (const part of req) raw += part;
    const body = JSON.parse(raw); bodies.push(body);
    const next = replies[bodies.length - 1];
    if (!next) { res.writeHead(400).end("{}"); return; }
    res.writeHead(200, { "content-type": "text/event-stream" });
    for (const choice of next(body)) res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices: [{ index: 0, finish_reason: null, ...choice }] })}\n\n`);
    res.write(`data: ${JSON.stringify({ id: "x", object: "chat.completion.chunk", created: 1, model: "m", choices: [], usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 } })}\n\n`);
    res.end("data: [DONE]\n\n");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  const profile = { provider: "openai", model: "m", apiKey: "k", baseUrl: `http://127.0.0.1:${(server.address() as any).port}/v1` };
  return { bodies, profile };
}
const say = (content: string) => () => [{ delta: { role: "assistant", content } }, { delta: {}, finish_reason: "stop" }];
const call = (args: string, content?: string) => () => [
  { delta: { role: "assistant", ...(content ? { content } : {}), tool_calls: [{ index: 0, id: "c1", type: "function", function: { name: "crear", arguments: args } }] } }, { delta: {}, finish_reason: "tool_calls" }];
const input = { threadId: "t", runId: "r", state: {}, context: [], tools: [], forwardedProps: {}, messages: [{ id: "1", role: "user" as const, content: "hazlo" }] };
const setup = () => {
  const seen: unknown[] = [];
  return { seen, tools: [{ name: "crear", description: "d", parameters: z.object({ rama: z.string() }), execute: async (a: unknown) => { seen.push(a); return { ok: true }; } }] };
};

test("usa la herramienta, recibe el resultado y contesta; suma el gasto", async (t) => {
  const { bodies, profile } = await model(t, [call('{"rama":"x"}', "Voy."), say("Hecho.")]);
  const { seen, tools } = setup(); const usage: any[] = [];
  const text = await new CopilotInferenceProvider().stream(input, "p", "fast", new AbortController().signal, () => {}, (u) => usage.push(u), [profile as never], tools);
  assert.equal(text, "Voy.\n\nHecho.");
  assert.deepEqual(seen, [{ rama: "x" }]);
  assert.equal(bodies[1].messages.at(-1).role, "tool");
  assert.match(JSON.stringify(bodies[1].messages.at(-1)), /ok/);
  assert.equal(usage.length, 1);
  assert.deepEqual([usage[0].inputTokens, usage[0].outputTokens], [20, 10]);
});

test("sin herramientas el modelo no las ve y una llamada inesperada falla", async (t) => {
  const { bodies, profile } = await model(t, [call('{"rama":"x"}')]);
  await assert.rejects(new CopilotInferenceProvider().stream(input, "p", "fast", new AbortController().signal, () => {}, undefined, [profile as never]));
  assert.equal(bodies[0].tools, undefined);
});

test("datos cortados no ejecutan nada", async (t) => {
  const { profile } = await model(t, [call('{"rama":'), say("No pude.")]);
  const { seen, tools } = setup();
  await new CopilotInferenceProvider().stream(input, "p", "fast", new AbortController().signal, () => {}, undefined, [profile as never], tools);
  assert.deepEqual(seen, []);
});

test("si el modelo cae después de actuar, el de reserva no repite el turno", async (t) => {
  const first = await model(t, [call('{"rama":"x"}')]), reserve = await model(t, [say("otra vez")]);
  const { seen, tools } = setup();
  await assert.rejects(new CopilotInferenceProvider().stream(input, "p", "fast", new AbortController().signal, () => {}, undefined, [first.profile as never, reserve.profile as never], tools));
  assert.equal(seen.length, 1);
  assert.equal(reserve.bodies.length, 0);
});
