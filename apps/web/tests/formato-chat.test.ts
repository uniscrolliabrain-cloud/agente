// FORMATO_CHAT_V1 - las listas que escriben los modelos se ven como una sola lista bien numerada.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inkBlocks } from "../src/components/chat-ux-v2/Markdown.tsx";
import { spokenStyle } from "../../server/src/engine/spoken.ts";

const shape = (text: string) => inkBlocks(text).map((b) => [b.kind, "items" in b ? b.items.length : 0, "start" in b ? b.start : undefined]);

test("pasos separados por líneas en blanco son una lista; una sublista no reinicia los números", () => {
  assert.deepEqual(shape("1. Uno\n\n2. Dos\n\n3. Tres"), [["ol", 3, 1]]);
  assert.deepEqual(shape("1. Uno\n   - a\n   - b\n2. Dos"), [["ol", 1, 1], ["ul", 2, undefined], ["ol", 1, 2]]);
  assert.deepEqual(shape("- Uno\n  sigue aquí\n- Dos\n\nFin"), [["ul", 2, undefined], ["p", 0, undefined]]);
  assert.deepEqual(shape("• Uno\n• Dos"), [["ul", 2, undefined]]);
});

test("escribiendo se pide forma; en una llamada, ninguna", () => {
  assert.match(spokenStyle({}), /negrita.*lista numerada.*tabla/s);
  assert.match(spokenStyle({ call: true }), /Sin listas/);
  assert.doesNotMatch(spokenStyle({ call: true }), /markdown/);
});
