// Comprueba que un código solo se libra de repetir las pruebas si es exactamente el mismo que ya las pasó.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { candidatos, nombreDelSello, tieneSello } from "../../scripts/ci/sello.mjs";

const A = "a".repeat(40), B = "b".repeat(40), bot = { login: "github-actions[bot]" };
const sello = (extra = {}) => ({ id: 1, context: nombreDelSello(A), state: "success", creator: bot, ...extra });

test("vale el sello del mismo contenido y de nadie más", () => {
  assert.equal(tieneSello(A, [sello()]), true);
  assert.equal(tieneSello(B, [sello()]), false, "otro contenido se prueba entero");
  assert.equal(tieneSello(A, [sello({ creator: { login: "alguien" } })]), false, "un sello puesto a mano no vale");
  assert.equal(tieneSello(A, [sello({ state: "failure" })]), false);
  assert.equal(tieneSello(A, [sello(), sello({ id: 2, state: "failure" })]), false, "manda el último");
  for (const roto of [[], null, undefined, {}, [null]]) assert.equal(tieneSello(A, roto as never), false);
  assert.equal(tieneSello("", [{ ...sello(), context: "probado/" }]), false);
});

test("mira el commit unido, no la rama de destino, y a mano se prueba siempre", () => {
  assert.deepEqual(candidatos({ evento: "push", cabeza: undefined, propio: "m", padres: ["antes", "unido"] }), ["m", "unido"]);
  assert.deepEqual(candidatos({ evento: "pull_request", cabeza: "h", propio: "m", padres: ["antes", "h"] }), ["h"]);
  assert.deepEqual(candidatos({ evento: "workflow_dispatch", cabeza: undefined, propio: "m", padres: [] }), []);
});

test("la puerta corre siempre, exige cada parte y nada se publica sin ella", () => {
  const ci = readFileSync(new URL("../../.github/workflows/ci.yml", import.meta.url), "utf8");
  const unit = ci.slice(ci.indexOf("\n  unit:"), ci.indexOf("# PUBLICAR_V1"));
  assert.match(unit, /name: unit \(typecheck \+ test, no network\)/);
  assert.match(unit, /if: always\(\)/, "una comprobación saltada GitHub la da por buena");
  assert.match(unit, /needs: \[visto, pruebas, revision, worker, web\]/);
  assert.match(unit, /"success success success success"/);
  assert.equal(ci.match(/needs\.unit\.result == 'success'/g)?.length, 2, "los dos trabajos que publican piden la puerta");
});
