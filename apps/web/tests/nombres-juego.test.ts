// Prueba cómo se escriben los nombres seguidos en el espacio de juegos: «Ana, Luis y Sol».
import assert from "node:assert/strict";
import test from "node:test";
import { nombres } from "../src/api/juego";

test("los nombres de pila van seguidos, sean los que sean", () => {
  assert.equal(nombres([{ nombre: "Uno Más" }, { nombre: "Dos" }]), "Uno y Dos");
  assert.equal(nombres([{ nombre: "tú" }, { nombre: "Uno" }, { nombre: "Dos" }]), "tú, Uno y Dos");
});
