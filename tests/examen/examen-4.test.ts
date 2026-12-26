// EXAMEN_MEMORIA_V1 - las cuarenta preguntas, cuarta parte. La nota no puede bajar.
import { test } from "node:test";
import { examina } from "./examen.ts";

// La que falta («que me reembolsen») no comparte palabras con el documento: la acierta la búsqueda por significado, que aquí no está.
test("a cada pregunta le llega lo que necesita y nada de otra persona, cuarta parte", (t) => examina(t, 3, 9));
