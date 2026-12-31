// Ayudas para escribir los ejercicios de francés en una línea. La respuesta buena va la primera; el orden que se enseña lo cambia el servidor.
import type { Ejercicio, Leccion } from "./juego-academia-tipos.ts";

const BIEN = ["¡Eso es!", "Très bien !", "Clavado.", "¡Toma ya!", "Parfait !", "Ni un parisino.", "Bravo !"];
type Suelto = Omit<Ejercicio, "id" | "competencia" | "correcto" | "incorrecto"> & { competencia?: string };
const con = (pistas: string | string[]) => [pistas].flat();

/** Elegir una. `opciones[0]` es la buena. */
export const elige = (pregunta: string, opciones: string[], pistas: string | string[], explicacion: string, codigo?: string): Suelto => ({ tipo: "opcion", pregunta, opciones, respuesta: opciones[0]!, pistas: con(pistas), explicacion, ...(codigo ? { codigo } : {}) });
/** Rellenar el hueco `____` de una frase. */
export const hueco = (codigo: string, opciones: string[], pistas: string | string[], explicacion: string, pregunta = "Completa la frase."): Suelto => ({ tipo: "huecos", pregunta, codigo, opciones, respuesta: opciones[0]!, pistas: con(pistas), explicacion });
export const verdad = (pregunta: string, es: boolean, pistas: string | string[], explicacion: string): Suelto => ({ tipo: "verdad", pregunta: `¿Verdadero o falso? ${pregunta}`, opciones: ["Verdadero", "Falso"], respuesta: es ? "Verdadero" : "Falso", pistas: con(pistas), explicacion });
export const une = (pregunta: string, parejas: [string, string][], pistas: string | string[], explicacion: string): Suelto => ({ tipo: "parejas", pregunta, parejas, pistas: con(pistas), explicacion });
/** Ordenar una frase. `buena` va en orden y separada por barras; se enseña con las piezas pares delante. */
export const ordena = (pregunta: string, buena: string, pistas: string | string[], explicacion: string): Suelto => {
  const respuesta = buena.split("|"), piezas = [...respuesta.filter((_, i) => i % 2 === 1), ...respuesta.filter((_, i) => i % 2 === 0)];
  return { tipo: "ordenar", pregunta, piezas, respuesta, pistas: con(pistas), explicacion };
};
/** Escribir en francés. Valen todas las formas de `respuesta`. */
export const escribe = (pregunta: string, respuesta: string[], pistas: string | string[], explicacion: string, codigo?: string): Suelto => ({ tipo: "escribir", idioma: true, pregunta, respuesta, pistas: con(pistas), explicacion, ...(codigo ? { codigo } : {}) });

/** Una lección con sus ejercicios numerados. */
export function leccion(mundo: string, n: number | "reto", titulo: string, competencia: string, objetivo: string, guion: string, ...sueltos: Suelto[]): Leccion {
  const id = n === "reto" ? `${mundo}-reto` : `${mundo}-l${n}`;
  return { id, mundo, titulo, objetivo, competencia, guion, ejercicios: sueltos.map((e, i) => ({ ...e, id: `${id}-e${i + 1}`, competencia: e.competencia ?? competencia, correcto: BIEN[(i * 3 + titulo.length) % BIEN.length]!, incorrecto: `Todavía no. ${e.pistas[0]}` })) };
}
/** Un ejercicio que practica otra cosa distinta de la de su lección. */
export const de = (competencia: string, e: Suelto): Suelto => ({ ...e, competencia });
