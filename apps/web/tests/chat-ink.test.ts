import assert from "node:assert/strict";
import test from "node:test";
import { inkBeats, inkBlocks, readable } from "../src/components/chat-ux-v2/Markdown.tsx";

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

test("el texto sale a ritmo de lectura humana", async () => {
  const { breath, PACE } = await import("../src/components/chat-ux-v2/LiveInk.tsx");
  const beats = inkBeats(inkBlocks(ANSWER));
  const perMinute = (60 * PACE * beats.length) / beats.reduce((sum, w) => sum + 1 + breath(w), 0);
  assert.ok(perMinute > 180 && perMinute < 320, `${Math.round(perMinute)} palabras por minuto`);
});
