// Comprueba que, al enseñar la contraseña en la entrada, el teclado del móvil no la cambia: ni mayúscula al empezar ni correcciones.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

for (const ruta of ["login-v3/AgntiaAccess.tsx", "login-v3/LoginV3.tsx"]) test(`${ruta}: la contraseña a la vista no se corrige`, () => {
  const codigo = readFileSync(new URL(`../src/components/${ruta}`, import.meta.url), "utf8");
  const campos = [...codigo.matchAll(/type=\{\w+ \? "text" : "password"\}[\s\S]*?\/>/g)].map((m) => m[0]);
  assert.equal(campos.length, 1);
  assert.match(campos[0]!, /autoCapitalize="none"/);
  assert.match(campos[0]!, /autoCorrect="off"/);
  assert.match(campos[0]!, /spellCheck=\{false\}/);
});
