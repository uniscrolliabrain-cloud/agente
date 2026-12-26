// EXAMEN_MEMORIA_V1 - las cuarenta preguntas, segunda parte. La nota no puede bajar.
import { test } from "node:test";
import { examina } from "./examen.ts";

test("a cada pregunta le llega lo que necesita y nada de otra persona, segunda parte", (t) => examina(t, 1, 10));
