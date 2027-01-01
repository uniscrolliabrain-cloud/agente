// Comprueba que El Mundo no reserva zona segura en el navegador y que la tarjeta del carrusel cabe en el móvil.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const css = readFileSync(new URL("../src/juego/juego.css", import.meta.url), "utf8");

test("las franjas de zona segura solo se reservan con la app instalada", () => {
  assert.match(css, /\.jg \{ --jg-sup: 0px; --jg-inf: 0px; \}/);
  assert.match(css, /@media \(display-mode: standalone\), \(display-mode: fullscreen\), \(display-mode: minimal-ui\) \{ \.jg \{ --jg-sup: env\(safe-area-inset-top/);
  assert.doesNotMatch(css, /env\(safe-area-inset-(top|bottom)\)(?!, 0px\)\))/, "ningún hueco de zona segura va suelto fuera de la app instalada");
});
test("en el móvil estrecho la tarjeta del carrusel cabe con su nombre", () => {
  assert.match(css, /@media \(max-width: 480px\) \{\s*\.jg-juegos li \{ height: clamp\(230px, 70vw, 300px\); \}/);
});
test("la foto del Lago encuadra la parte limpia", () => {
  assert.match(css, /\.jg-juegos li:first-child img \{ object-position: 100% 50%; transform: scale\(1\.4\)/);
});
