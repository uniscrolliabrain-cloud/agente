import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sampleText } from "../src/chat-flow/demo-stream.ts";
import Markdown, { inkBeats, inkBlocks, InkMarkdown, readable } from "../src/components/chat-ux-v2/Markdown.tsx";

const ANSWER = `Esta semana has cerrado **tres ventas** por 4.280 €. La mejor fue la *auditoría* de **La Laguna**, en \`modo mensual\`.

## Lo siguiente

- Llamar al **taller de Adeje**: espera respuesta.
- Revisar [la propuesta](https://example.com/p/1) antes del jueves.

1. Preparar cifras
2. Enviar resumen

| Cliente | Importe |
| --- | --- |
| Clínica | 1.200 € |
| Taller | 640 € |

> Sin prisa, pero sin pausa.

Hecho.`;

// Desde la raíz del repositorio (pnpm test) el JSX se compila con la forma clásica, que
// espera React como global; la app usa la automática.
(globalThis as { React?: typeof React }).React = React;

test("lo que ya se ha leído no cambia mientras llega el resto", () => {
  const full = inkBeats(inkBlocks(ANSWER)).map((w) => w.trim());
  for (let i = 1; i < ANSWER.length; i++) {
    const seen = inkBeats(inkBlocks(readable(ANSWER.slice(0, i), false))).map((w) => w.trim());
    assert.deepEqual(seen, full.slice(0, seen.length), `corte en ${i}: ${JSON.stringify(ANSWER.slice(Math.max(0, i - 25), i))}`);
  }
});

test("nunca se enseñan marcas de formato a medio llegar", () => {
  for (let i = 1; i <= ANSWER.length; i++) {
    const words = inkBeats(inkBlocks(readable(ANSWER.slice(0, i), i === ANSWER.length)));
    for (const w of words) assert.doesNotMatch(w, /\*|`|\]\(|^#+$|^\|/, `corte en ${i}: ${w}`);
  }
});

test("la puntuación pegada a una negrita viaja con su palabra", () => {
  assert.deepEqual(inkBeats(inkBlocks("Son **tres ventas**. Bien")).map((w) => w.trim()), ["Son", "tres", "ventas.", "Bien"]);
});

test("lo que se enseña al final es idéntico a lo recibido, también en escrituras sin espacios", () => {
  const plain = (html: string) => html.replace(/<[^>]+>/g, "");
  for (const source of [ANSWER, sampleText(400), "今日は三件の契約が成立しました。明日は電話します。", "```js\nconst a = 1;\n\nconst b = 2;\n```"]) {
    const blocks = inkBlocks(source);
    const live = renderToStaticMarkup(React.createElement(InkMarkdown, { blocks, shown: inkBeats(blocks).length }));
    assert.equal(plain(live), plain(renderToStaticMarkup(React.createElement(Markdown, { text: source }))));
  }
});

test("un bloque cerrado conserva su identidad: no se vuelve a pintar", () => {
  const cache = new Map();
  const [first] = inkBlocks("Uno cerrado.\n\nDos", cache);
  const [again, grown] = inkBlocks("Uno cerrado.\n\nDos crece", cache);
  assert.equal(first, again);
  assert.equal(grown.beats.length, 2);
});
