// Las escuelas de la Academia: Luau con Gonzo y las materias de Maya. Una nueva es su archivo de datos y una línea aquí.
import { COMPETENCIAS, INSIGNIAS, MUNDOS } from "./juego-academia-datos.ts";
import { FRANCES } from "./juego-frances-datos.ts";
import type { Escuela, Leccion, Mundo } from "./juego-academia-tipos.ts";

const LUAU: Escuela = {
  id: "luau", nombre: "Luau Academy", lema: "Aprende Luau desde cero con Gonzo, un pasito cada vez.", profe: "gonzo", mundos: MUNDOS, competencias: COMPETENCIAS, insignias: INSIGNIAS,
  reglas: ["No adelantes sintaxis que no se ha explicado."],
};
/** ESCUELAS_V1 - en el orden en que salen las pestañas. La primera es la de siempre. */
export const ESCUELAS: readonly Escuela[] = [LUAU, FRANCES];

export const leccionesDe = (m: Mundo): Leccion[] => [...m.lecciones, ...(m.reto ? [m.reto] : [])];
/** La escuela tal como está ese día: los mundos con fecha por llegar salen como «Próximamente». */
export function enFecha(e: Escuela, dia: string): Escuela {
  return { ...e, mundos: e.mundos.map((m) => m.desde && dia < m.desde ? { ...m, pronto: true } : m) };
}
