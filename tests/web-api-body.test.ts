// apiFetch ya convierte el cuerpo a JSON: quien le pasa un texto lo empaqueta dos veces y el servidor lo rechaza.
import { test } from "node:test";
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";

/** Lo que va entre los paréntesis de cada llamada a apiFetch. */
function calls(source: string): string[] {
  return [...source.matchAll(/apiFetch(?:<[^()]*>)?\(/g)].map((m) => {
    let depth = 1, i = m.index + m[0].length;
    for (; depth && i < source.length; i++) depth += source[i] === "(" ? 1 : source[i] === ")" ? -1 : 0;
    return source.slice(m.index, i);
  });
}
test("ninguna llamada de la web manda el cuerpo ya convertido", () => {
  const files = globSync("apps/web/src/**/*.{ts,tsx}"); assert.ok(files.length > 100);
  let seen = 0;
  const twice = files.flatMap((file) => calls(readFileSync(file, "utf8")).filter((call) => (seen++, /body:\s*JSON\.stringify/.test(call))).map(() => file));
  assert.ok(seen > 50, "mira llamadas de verdad"); assert.deepEqual(twice, []);
});
