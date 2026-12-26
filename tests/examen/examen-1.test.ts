// EXAMEN_MEMORIA_V1 - las cuarenta preguntas, primera parte. La nota no puede bajar.
import { test } from "node:test";
import { examina } from "./examen.ts";

test("a cada pregunta le llega lo que necesita y nada de otra persona, primera parte", (t) => examina(t, 0, 10));
