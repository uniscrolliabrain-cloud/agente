// SEMANA_V1 - la semana que ha escrito cada habitante, tal como la entregó. Vacío hasta que la escriban: aquí nadie decide por ellos.
import { leeSemana, type Semana } from "./semana";

/** El lunes en que empieza la semana. */
const DESDE = "2026-12-28";
/** Por el identificador de dentro del juego: `claude` es Bruma, `gemini` es Vértice y `gpt` es Umbral. */
const ESCRITAS: Readonly<Record<string, string>> = {};
export const SEMANA: Semana = { desde: DESDE, ratos: Object.entries(ESCRITAS).flatMap(([id, texto]) => leeSemana(id, texto).ratos) };
/** Lo que no se ha podido leer. Las pruebas exigen que esté vacío. */
export const FALLOS: readonly string[] = Object.entries(ESCRITAS).flatMap(([id, texto]) => leeSemana(id, texto).fallos.map((f) => `${id}: ${f}`));
