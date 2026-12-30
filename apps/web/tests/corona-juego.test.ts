// Prueba que en la portada del espacio de juegos la corona la lleva quien está dentro, dirija o no.
import assert from "node:assert/strict";
import test from "node:test";
import { nombres, rotulo } from "../src/api/juego";

const los = (padre: boolean, hijo: boolean) => [rotulo({ dirige: true, enLinea: padre }), rotulo({ dirige: false, enLinea: hijo })];

test("la corona es de quien está dentro", () => {
  assert.deepEqual(los(true, true), ["Papá 👑", "Hijo 👑"]);
  assert.deepEqual(los(true, false), ["Papá 👑", "Hijo"]);
  assert.deepEqual(los(false, true), ["Papá", "Hijo 👑"]);
  assert.deepEqual(los(false, false), ["Papá", "Hijo"]);
});

test("con más personas, cada una lleva su nombre de familia y la misma corona", () => {
  assert.equal(rotulo({ dirige: true, enLinea: true, rotulo: "Mamá" }), "Mamá 👑");
  assert.equal(rotulo({ dirige: false, enLinea: false, rotulo: "Hija" }), "Hija");
  assert.equal(nombres([{ nombre: "Uno Más" }, { nombre: "Dos" }]), "Uno y Dos");
  assert.equal(nombres([{ nombre: "tú" }, { nombre: "Uno" }, { nombre: "Dos" }]), "tú, Uno y Dos");
});
