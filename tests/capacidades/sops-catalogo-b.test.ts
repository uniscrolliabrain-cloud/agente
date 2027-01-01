// SOP_CATALOGO_N10_V1 - la otra mitad de las recetas de sops-catalogo.test.ts.
import { test } from "node:test";
import { ejecutarMitad } from "./sops-muestras.ts";

test("N10: las 109 recetas corren enteras con datos de ejemplo y modelo simulado (segunda mitad)", (t) => ejecutarMitad(t, 2));
