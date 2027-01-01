// El idioma guardado en la cuenta manda en lo que contestan Maya y Gonzo, también en las respuestas fijas.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cuida } from "../apps/server/src/juego-cuidado.ts";
import { DE_SERIE, promptDe } from "../apps/server/src/juego-gonzo.ts";

test("con idioma en la cuenta, Maya y Gonzo contestan siempre en ese idioma", () => {
  const sin = promptDe(DE_SERIE.maya, "maya", false, "", false, true);
  assert.doesNotMatch(sin, /IDIOMA DE ESTA PERSONA/);
  const fr = promptDe(DE_SERIE.maya, "maya", false, "", false, true, "fr");
  assert.match(fr, /Su cuenta está en francés/);
  assert.match(fr, /Contéstale siempre en francés/);
  const en = promptDe(DE_SERIE.gonzo, "gonzo", false, "", false, true, "en");
  assert.match(en, /Contéstale siempre en inglés/);
  // Los límites siguen mandando y van al final.
  assert.ok(fr.lastIndexOf("LÍMITES") > fr.indexOf("IDIOMA DE ESTA PERSONA"));
});

test("la respuesta fija de cuidado sale en el idioma de la cuenta", () => {
  const es = cuida("quiero hacerme daño");
  assert.ok(es);
  const fr = cuida("quiero hacerme daño", "fr");
  assert.ok(fr);
  assert.notEqual(fr.respuesta, es.respuesta);
  assert.match(fr.respuesta, /danger/);
});
