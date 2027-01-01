// MESA_DJ_V1 - tanda 3 de 3 de las canciones de la casa. Qué se comprueba: mesa-dj-casa.ts.
import { test } from "node:test";
import { pruebaCanciones } from "./mesa-dj-casa";

test("las canciones de la casa suenan, no saturan y se conoce su paso (tanda 3 de 3)", () => pruebaCanciones(2));
