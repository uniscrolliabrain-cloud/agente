// GALERIA_JUEGO_V1 - la imagen de un mensaje se reconoce recién enviada y al volver a abrir el chat.
import assert from "node:assert/strict";
import { test } from "node:test";
import { toldToAgent } from "../src/lib/attachment-mark.ts";
import { parteAdjunto } from "../src/juego/foto-chat.tsx";

test("el texto sale sin la marca y la imagen, con su id", () => {
  const a = { id: "11111111-2222-3333-4444-555555555555", name: "imagen.jpg" };
  assert.deepEqual(parteAdjunto({ content: "ponlo de noche", attachment: a }), { texto: "ponlo de noche", id: a.id });
  assert.deepEqual(parteAdjunto({ content: toldToAgent("ponlo\nde noche", a) }), { texto: "ponlo\nde noche", id: a.id });
  assert.deepEqual(parteAdjunto({ content: toldToAgent("", a) }), { texto: "", id: a.id });
  assert.deepEqual(parteAdjunto({ content: "hola" }), { texto: "hola", id: null });
});
