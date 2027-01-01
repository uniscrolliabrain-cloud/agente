// MURO_TEMAS_V1 - las materias del muro. Una nueva es un archivo con su lista de piezas y una línea en TEMAS.
import { CIENCIAS } from "./ciencias.ts";
import { FRANCES } from "./frances.ts";
import { AJEDREZ } from "./ajedrez.ts";
import { MANGA } from "./manga.ts";
import type { Pieza } from "./tipos.ts";
import { VALORES } from "./valores.ts";

export const TEMAS: Readonly<Record<string, readonly Pieza[]>> = {
  valores: VALORES,
  manga: MANGA,
  ciencias: CIENCIAS,
  frances: FRANCES,
  ajedrez: AJEDREZ,
};

/** Lo que sale hoy: sin lo guardado y por turnos, una pieza de cada materia. */
export function piezasDelMuro(temas: Readonly<Record<string, readonly Pieza[]>> = TEMAS): Pieza[] {
  const listas = Object.values(temas).map((t) => t.filter((p) => !p.reserva)), salen: Pieza[] = [];
  for (let i = 0; listas.some((l) => i < l.length); i++) for (const l of listas) if (l[i]) salen.push(l[i]!);
  return salen;
}
