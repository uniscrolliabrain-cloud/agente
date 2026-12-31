// Prueba el texto que sale al copiar una conversación entera del espacio de juegos.
import assert from "node:assert/strict";
import test from "node:test";
import { conversacion } from "../src/juego/Copiar";

test("la conversación sale entera, en orden y diciendo quién habla", () => {
  const codigo = "Toma:\n```lua\n--!strict\nprint(1)\n```";
  assert.equal(conversacion([{ role: "user", texto: " Hazme un script " }, { role: "assistant", texto: codigo }, { role: "tool", texto: "interno" }, { role: "assistant", texto: "  " }], "Yo", "Gonzo"),
    `Yo:\nHazme un script\n\nGonzo:\n${codigo}`);
  assert.equal(conversacion([], "Yo", "Maya"), "");
});
