// Luau Academy: el currículo de Luau desde cero, sus ejercicios, la corrección y las insignias.
//
// LUAU_ACADEMIA_V1 - el contenido vive en este repositorio y se corrige a mano. El servidor es quien decide si una
// respuesta está bien: al aparato solo le llegan las opciones, las piezas y las pistas, nunca la respuesta buena.
import type { Formato, Ejercicio, Leccion, Mundo } from "./juego-academia-tipos.ts";
import { MUNDO_0 } from "./juego-academia-m0.ts";
import { MUNDO_1 } from "./juego-academia-m1.ts";
import { MUNDO_2 } from "./juego-academia-m2.ts";
import { MUNDO_3 } from "./juego-academia-m3.ts";

export type { Formato, Ejercicio, Leccion, Mundo } from "./juego-academia-tipos.ts";

/** Nombre en español de cada competencia. El progreso se guarda por competencia, no solo por XP. */
export const COMPETENCIAS: Readonly<Record<string, string>> = {
  "code.instrucciones": "Qué es un programa",
  "code.secuencia": "El orden de las instrucciones",
  "code.lenguaje": "Qué es el código",
  "luau.lenguaje": "Luau y Roblox",
  "luau.print": "Mostrar texto con print",
  "luau.texto": "Texto y comillas",
  "luau.numeros": "Números",
  "luau.comentarios": "Comentarios",
  "luau.parentesis": "Paréntesis",
  "code.variables": "Qué es una variable",
  "luau.local": "Crear con local",
  "luau.asignacion": "El signo igual",
  "luau.tipos": "Números y texto",
  "luau.booleanos": "true y false",
  "luau.operaciones": "Sumar, restar y multiplicar",
  "luau.comparaciones": "Comparar valores",
};

/** Los mundos que aún no tienen lecciones se ven en el mapa como «Próximamente». */
export const MUNDOS_PRÓXIMOS: readonly Mundo[] = [
  { id: "m4", n: 4, titulo: "Decisiones", lema: "if, else y puertas con llave", icono: "split", color: "#ff8a4c", pronto: true, lecciones: [] },
  { id: "m5", n: 5, titulo: "Repetir tareas", lema: "while, for y cuenta atrás", icono: "repeat", color: "#f2c94c", pronto: true, lecciones: [] },
  { id: "m6", n: 6, titulo: "Funciones", lema: "Recetas que se llaman cuando quieres", icono: "function", color: "#54d6a0", pronto: true, lecciones: [] },
  { id: "m7", n: 7, titulo: "Tablas", lema: "Listas e inventarios", icono: "table", color: "#39c6e8", pronto: true, lecciones: [] },
  { id: "m8", n: 8, titulo: "Objetos y eventos", lema: "Instance, .Touched y Connect en Roblox", icono: "blocks", color: "#5b8cff", pronto: true, lecciones: [] },
  { id: "m9", n: 9, titulo: "Construir mecánicas", lema: "Plataformas, monedas y checkpoints", icono: "wrench", color: "#9a6bff", pronto: true, lecciones: [] },
  { id: "m10", n: 10, titulo: "Jugadores y experiencia", lema: "Players, Humanoid y una interfaz sencilla", icono: "users", color: "#e06bd6", pronto: true, lecciones: [] },
  { id: "m11", n: 11, titulo: "Código organizado", lema: "ModuleScript, require y orden", icono: "folder", color: "#f06b8a", pronto: true, lecciones: [] },
  { id: "m12", n: 12, titulo: "Multijugador y seguridad", lema: "Cliente, servidor y RemoteEvent", icono: "shield", color: "#4fd0c0", pronto: true, lecciones: [] },
  { id: "m13", n: 13, titulo: "Proyecto final", lema: "Tu primer juego de Roblox", icono: "rocket", color: "#ffc75a", pronto: true, lecciones: [] },
];

export const MUNDOS: readonly Mundo[] = [MUNDO_0, MUNDO_1, MUNDO_2, MUNDO_3, ...MUNDOS_PRÓXIMOS];

/** Todos los ejercicios por su número, para corregir sin fiarse de lo que manda el aparato. */
export const EJERCICIOS: ReadonlyMap<string, Ejercicio> = new Map(
  MUNDOS.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])]).flatMap((l) => l.ejercicios.map((e) => [e.id, e] as const)),
);
export const LECCIONES: ReadonlyMap<string, Leccion> = new Map(MUNDOS.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])]).map((l) => [l.id, l]));
export const MUNDO_DE: ReadonlyMap<string, Mundo> = new Map(MUNDOS.flatMap((m) => [...m.lecciones, ...(m.reto ? [m.reto] : [])].map((l) => [l.id, m] as const)));

export interface Insignia { id: string; nombre: string; como: string }
export const INSIGNIAS: readonly Insignia[] = [
  { id: "primer-paso", nombre: "Primer paso", como: "Acaba tu primera lección." },
  { id: "sin-pistas", nombre: "Sin pistas", como: "Acaba una lección sin errores y sin usar pistas." },
  { id: "racha-3", nombre: "Tres días seguidos", como: "Practica tres días seguidos." },
  { id: "mundo-0", nombre: "El código no es magia", como: "Acaba las cuatro lecciones del Mundo 0." },
  { id: "diez-lecciones", nombre: "Diez lecciones", como: "Acaba diez lecciones de Luau Academy." },
  { id: "print-maestro", nombre: "Maestro de print", como: "Domina «Mostrar texto con print» en varios formatos." },
];

/** Lo que se le manda al aparato: sin la respuesta buena, sin explicación y sin el texto de acierto. */
export function ejercicioPublico(e: Ejercicio) {
  const base = { id: e.id, tipo: e.tipo, competencia: e.competencia, pregunta: e.pregunta, ...(e.codigo ? { codigo: e.codigo } : {}), pistas: e.pistas };
  if (e.tipo === "parejas") {
    const parejas = e.parejas ?? [], izquierda = parejas.map(([a]) => a);
    const derecha = [...new Set(parejas.map(([, b]) => b))].sort((a, b) => a.localeCompare(b, "es"));
    return { ...base, izquierda, derecha };
  }
  if (e.tipo === "ordenar" || e.tipo === "lineas") return { ...base, piezas: e.piezas };
  if (e.opciones) return { ...base, opciones: e.opciones };
  return base;
}

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const normCodigo = (s: string) => s.replace(/\r/g, "").replace(/\s+/g, " ").trim()
  .replace(/\s*([=+\-*/(),])\s*/g, "$1").replace(/'/g, '"').replace(/;+\s*$/, "");
const lista = (r: unknown): string[] | null => Array.isArray(r) && r.length <= 60 && r.every((x) => typeof x === "string" && x.length <= 500) ? r : null;

/** Corrige una respuesta. No ejecuta código: compara con las respuestas aceptadas, sin espacios de más. */
export function evalua(e: Ejercicio, respuesta: unknown): boolean {
  if (e.tipo === "parejas") {
    const parejas = e.parejas ?? [];
    if (!Array.isArray(respuesta) || respuesta.length !== parejas.length) return false;
    const dichas = respuesta.map((p) => Array.isArray(p) && p.length === 2 && typeof p[0] === "string" && typeof p[1] === "string" ? `${norm(p[0])}\u0000${norm(p[1])}` : "");
    const buenas = parejas.map(([a, b]) => `${norm(a)}\u0000${norm(b)}`);
    return dichas.every(Boolean) && new Set(dichas).size === dichas.length && dichas.every((x) => buenas.includes(x));
  }
  if (e.tipo === "ordenar" || e.tipo === "lineas") {
    const r = lista(respuesta), buenas = e.respuesta as string[];
    return Boolean(r) && r!.length === buenas.length && r!.every((x, i) => norm(x) === norm(buenas[i]!));
  }
  if (e.tipo === "escribir") {
    if (typeof respuesta !== "string" || respuesta.length > 2000) return false;
    const aceptadas = (Array.isArray(e.respuesta) ? e.respuesta : [e.respuesta]) as string[];
    return aceptadas.some((x) => normCodigo(x) === normCodigo(respuesta));
  }
  if (typeof respuesta !== "string" || respuesta.length > 500) return false;
  const buenas = Array.isArray(e.respuesta) ? e.respuesta : [e.respuesta];
  return buenas.some((x) => typeof x === "string" && norm(x) === norm(respuesta));
}
