// Luau Academy: el currículo de Luau desde cero, sus ejercicios, la corrección y las insignias.
//
// LUAU_ACADEMIA_V1 - el contenido vive en este repositorio y se corrige a mano. El servidor es quien decide si una
// respuesta está bien: al aparato solo le llegan las opciones, las piezas y las pistas, nunca la respuesta buena.
import type { Formato, Ejercicio, Leccion, Mundo } from "./juego-academia-tipos.ts";
import { MUNDO_0 } from "./juego-academia-m0.ts";
import { MUNDO_1 } from "./juego-academia-m1.ts";
import { MUNDO_2 } from "./juego-academia-m2.ts";
import { MUNDO_3 } from "./juego-academia-m3.ts";
import { MUNDO_4 } from "./juego-academia-m4.ts";
import { MUNDO_5 } from "./juego-academia-m5.ts";
import { MUNDO_6 } from "./juego-academia-m6.ts";
import { MUNDO_7 } from "./juego-academia-m7.ts";
import { MUNDO_8 } from "./juego-academia-m8.ts";
import { MUNDO_9 } from "./juego-academia-m9.ts";
import { MUNDO_10 } from "./juego-academia-m10.ts";
import { MUNDO_11 } from "./juego-academia-m11.ts";
import { MUNDO_12 } from "./juego-academia-m12.ts";
import { MUNDO_13 } from "./juego-academia-m13.ts";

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
  "luau.if": "Decisiones con if",
  "luau.else": "Dos caminos con else",
  "luau.elseif": "Elegir entre varios caminos",
  "luau.logica": "Combinar condiciones",
  "luau.while": "Repetir con while",
  "luau.for": "Contar con for",
  "luau.bucles": "Controlar un bucle",
  "luau.espera": "Esperar sin colgar el juego",
  "luau.funcion": "Crear funciones",
  "luau.parametros": "Pasar datos a una función",
  "luau.return": "Devolver un resultado",
  "luau.llamar": "Llamar y reutilizar",
  "luau.tabla": "Listas y tablas",
  "luau.indice": "Índices y recorrer listas",
  "luau.diccionario": "Diccionarios",
  "luau.inventario": "Inventarios con tablas",
  "luau.instance": "Crear objetos con Instance.new",
  "luau.propiedades": "Cambiar propiedades",
  "luau.parent": "Poner objetos en el mundo",
  "luau.evento": "Eventos con Connect",
  "luau.plataforma": "Plataformas que cambian",
  "luau.moneda": "Recoger monedas",
  "luau.checkpoint": "Punto de control",
  "luau.mecanica": "Combinar una mecánica",
  "luau.players": "Jugadores con Players",
  "luau.humanoid": "Mover al personaje",
  "luau.leaderstats": "Marcador con leaderstats",
  "luau.interfaz": "Interfaz sencilla",
  "luau.modulo": "ModuleScript",
  "luau.require": "Reutilizar con require",
  "luau.orden": "Nombres y orden",
  "luau.errores": "Leer errores sin miedo",
  "luau.cliente": "Cliente y servidor",
  "luau.remoto": "RemoteEvent",
  "luau.validar": "Validar en el servidor",
  "luau.seguro": "Juego seguro",
  "luau.plan": "Planear un juego",
  "luau.construir": "Construir por pasos",
  "luau.probar": "Probar y depurar",
  "luau.publicar": "Publicar y cuidar",
};

export const MUNDOS: readonly Mundo[] = [
  MUNDO_0, MUNDO_1, MUNDO_2, MUNDO_3, MUNDO_4, MUNDO_5, MUNDO_6, MUNDO_7,
  MUNDO_8, MUNDO_9, MUNDO_10, MUNDO_11, MUNDO_12, MUNDO_13,
];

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
