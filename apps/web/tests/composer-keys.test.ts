import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(new URL(`../src/components/${path}`, import.meta.url), "utf8");

test("enviar funciona al primer toque: ningún botón del cajón roba el foco ni la barra vuelve bajo el dedo", () => {
  for (const file of ["ChatInput.tsx", "chat-ux-v2/ChatComposerUX.tsx"]) {
    assert.match(read(file), /onMouseDown=\{keepFocus\}/);
    assert.match(read(file), /<ComposerKeys/);
    // Un envío que no puede salir todavía espera; no se pierde en silencio.
    assert.match(read(file), /if \(sendDisabled\) waiting\.queue\(\)/);
  }
  assert.match(read("MobileNav.tsx"), /back = window\.setTimeout\(\(\) => document\.documentElement\.removeAttribute\("data-keyboard"\)/);
});

test("las llamadas aún no conectadas se anuncian, no se simulan", () => {
  const keys = read("ComposerKeys.tsx");
  assert.match(keys, /MODES = \["voice", "phone", "video"\]/);
  assert.doesNotMatch(keys, /onCall|getUserMedia|elevenlabs|anam/i);
});
