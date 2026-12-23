import assert from "node:assert/strict";
import { test } from "node:test";
import { EventType } from "@ag-ui/core";
import { professionalReadings, readingTools } from "../../apps/server/src/engine/reading-tools.ts";
import { PublicTextStream } from "../../apps/server/src/engine/cognition/v2/public-text-event.ts";
import { toolName } from "../../apps/web/src/lib/tool-names.ts";
import { toolFailed } from "../../apps/web/src/lib/toolsReducer.ts";

const service = (google: boolean) => ({
  workspace: { connection: async () => google ? { id: "g" } : null, searchMail: async () => { throw Error("Google caído"); } },
  browser: { configured: true, observeForThread: async () => ({ text: "x" }) }, db: { list: async () => [] }, memory: { recall: async () => ({ text: "t".repeat(20000), explanation: "1" }) },
}) as never;
const signal = new AbortController().signal, scope = { tenantId: "t", actorId: "yo" };

test("Google solo se ofrece conectado, y nadie lee con la cuenta de otro", async () => {
  const names = async (g: boolean) => (await professionalReadings(service(g), scope, "yo", "h", signal))!.tools.map((x) => x.name);
  assert.ok((await names(true)).includes("search_mail"));
  assert.deepEqual(await names(false), ["read_work", "search_company", "browse_web"]);
  assert.equal(await professionalReadings(service(true), scope, "otro", "h", signal), null);
});

test("un fallo o un dato mal puesto vuelve como aviso, no rompe la respuesta", async () => {
  const tools = (await professionalReadings(service(true), scope, "yo", "h", signal))!.tools;
  const run = (name: string, args: unknown) => tools.find((x) => x.name === name)!.execute(args) as Promise<any>;
  assert.equal((await run("search_mail", { query: "a" })).error, "Google caído");
  assert.match((await run("search_mail", {})).error, /Datos no válidos/);
  assert.equal((await run("search_company", { query: "a" })).text.length, 16000);
});

test("a la pantalla solo llega qué se usa y si falló", () => {
  const stream = new PublicTextStream(), id = "c1";
  const out = [
    { type: EventType.TEXT_MESSAGE_CHUNK, messageId: "m1", role: "assistant", delta: "Voy." },
    { type: EventType.TOOL_CALL_START, toolCallId: id, toolCallName: "read_work", rawEvent: "SECRETO" },
    { type: EventType.TOOL_CALL_ARGS, toolCallId: id, delta: "SECRETO" },
    { type: EventType.TOOL_CALL_END, toolCallId: id },
    { type: EventType.TOOL_CALL_RESULT, messageId: "r", toolCallId: id, content: '{"ok":false}' },
  ].flatMap((e) => stream.push(e as never));
  assert.deepEqual(out.map((e) => e.type), [EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, EventType.TEXT_MESSAGE_END, EventType.TOOL_CALL_START, EventType.TOOL_CALL_END, EventType.TOOL_CALL_RESULT]);
  assert.doesNotMatch(JSON.stringify(out), /SECRETO/);
  assert.throws(() => stream.push({ type: EventType.TOOL_CALL_RESULT, messageId: "r", toolCallId: id, content: "SECRETO" } as never));
  assert.equal(toolFailed('{"ok":false}'), true);
  assert.equal(toolFailed('{"ok":true}'), false);
});

test("cada consulta tiene un nombre que se entiende", async () => {
  const names = [...readingTools(service(true), "yo", "h", signal), ...(await professionalReadings(service(true), scope, "yo", "h", signal))!.tools].map((x) => x.name);
  for (const name of names) assert.notEqual(toolName(name), "Hacer una consulta", name);
  assert.equal(toolName("constructor"), "Hacer una consulta");
});
