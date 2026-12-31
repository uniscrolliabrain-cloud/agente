// PROYECTO_V1 - qué lleva dentro un proyecto: las columnas de su tablero, sus apartados y cómo se convierte un texto pegado en tareas. Lo usan el servidor y la pantalla.
//
// Un proyecto es una pieza más del patrimonio. Sus columnas y apartados son las secciones que ya tenía: aquí solo se
// dice cómo se llaman y cómo se mueve algo de una a otra. El orden dentro de una columna es la prioridad.
import { llano } from "../ficha-archivo.ts";
import type { ClaseNudo, ClasePieza, Seccion } from "./tipos.ts";

export const COLUMNAS = ["Ideas", "Por hacer", "En marcha", "En revisión", "Hecho"] as const;
export type Columna = (typeof COLUMNAS)[number];
export const HECHO: Columna = "Hecho", POR_HACER: Columna = "Por hacer", EN_REVISION: Columna = "En revisión";
export const APARTADOS = ["Decisiones", "Documentos", "Apps", "El libro", "Conversaciones", "Procedimientos"] as const;
/** Lo que puede ser una tarjeta del tablero. */
export const TARJETAS = ["tarea", "incidencia", "idea", "requisito", "pregunta", "riesgo"] as const satisfies readonly ClasePieza[];
export const TOPE_TARJETAS = 400;

const titulos: readonly string[] = [...COLUMNAS, ...APARTADOS];
export const esColumna = (t: string): t is Columna => (COLUMNAS as readonly string[]).includes(t);
/** El nombre bueno de una columna o un apartado, aunque venga sin tilde o en minúsculas. */
export const tituloDe = (t: string): string | null => titulos.find((x) => llano(x) === llano(t)) ?? null;

/** Un proyecto nuevo, o uno antiguo al que le falta alguna columna. Lo que ya tenía se queda en su sitio. */
export function completa(ss: readonly Seccion[] = []): Seccion[] {
  const tiene = (t: string) => ss.find((s) => llano(s.titulo) === llano(t));
  return [...titulos.map((t) => { const s = tiene(t); return s ? { ...s, titulo: t } : { titulo: t, nudos: [] }; }), ...ss.filter((s) => !tituloDe(s.titulo))];
}
/** Lleva algo a una columna o apartado, delante de `antes` o al final. En el tablero está en una sola columna. */
export function lleva(ss: readonly Seccion[], nudo: string, a: string, antes?: string | null): Seccion[] {
  const titulo = tituloDe(a) ?? a.trim(), todas = completa(ss), llega = todas.some((s) => s.titulo === titulo) ? todas : [...todas, { titulo, nudos: [] }];
  return llega.map((s) => {
    const sin = s.titulo === titulo || (esColumna(titulo) && esColumna(s.titulo)) ? s.nudos.filter((n) => n !== nudo) : s.nudos;
    if (s.titulo !== titulo) return { ...s, nudos: sin };
    const i = antes ? sin.indexOf(antes) : -1; return { ...s, nudos: i < 0 ? [...sin, nudo] : [...sin.slice(0, i), nudo, ...sin.slice(i)] };
  });
}
export const quita = (ss: readonly Seccion[], nudo: string, de?: string): Seccion[] => completa(ss).map((s) => !de || s.titulo === (tituloDe(de) ?? de) ? { ...s, nudos: s.nudos.filter((n) => n !== nudo) } : s);
export const columnaDe = (ss: readonly Seccion[] = [], nudo: string): Columna | null => { const s = ss.find((x) => esColumna(x.titulo) && x.nudos.includes(nudo)); return s ? s.titulo as Columna : null; };

export interface Apunte { clase: ClasePieza; nombre: string; texto: string; responsable?: string; sitio: string }
/** Lo que sale de un texto: de qué va, sus tarjetas y las direcciones que nombra (una app, una página del libro…). */
export interface Leido { texto: string; apuntes: Apunte[]; nudos: { sitio: string; nudo: string }[]; sobran: number }
const CLASE: readonly (readonly [RegExp, ClasePieza])[] = [[/^(?:fallo|error|bug|incidencia):\s*/i, "incidencia"], [/^(?:idea|mejora):\s*/i, "idea"], [/^(?:pregunta|duda):\s*/i, "pregunta"], [/^riesgo:\s*/i, "riesgo"], [/^requisito:\s*/i, "requisito"], [/^(?:decisi[oó]n):\s*/i, "decision"]];

/**
 * Convierte una lista pegada en un proyecto. Los títulos (`## Por hacer`) dicen la columna o el apartado; `- [ ]` está
 * por hacer y `- [x]` hecho; lo que va debajo con sangría es el detalle, y «@Nombre» al final, quién lo lleva.
 * Sin títulos conocidos, todo va a «Por hacer». No pregunta a ningún modelo.
 */
export function deTexto(t: string): Leido {
  const entrada: string[] = [], apuntes: Apunte[] = [], nudos: Leido["nudos"] = []; let sitio: string | null = null, ultimo: Apunte | null = null, sobran = 0;
  for (const cruda of t.replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    const linea = cruda.trim(); if (!linea) { if (!sitio && !apuntes.length && entrada.length) entrada.push(""); continue; }
    const cabeza = /^(#{1,6})\s+(.+?)\s*#*$/.exec(linea);
    if (cabeza) { ultimo = null; if (cabeza[1]!.length > 1) sitio = tituloDe(cabeza[2]!.replace(/[*_:]+/g, "").trim()) ?? POR_HACER; continue; }
    const punto = /^(?:[-*+•]|\d+[.)])\s+(?:\[([ xX])\]\s*)?(.+)$/.exec(linea), dentro = /^(?:\t| {2,})/.test(cruda);
    if (!punto || (dentro && ultimo)) { const dice = punto ? `- ${punto[2]!}` : linea; if (ultimo) ultimo.texto = `${ultimo.texto}${ultimo.texto ? "\n" : ""}${dice}`.slice(0, 20_000); else if (!apuntes.length && !sitio) entrada.push(dice); continue; }
    const directo = /^((?:app|libro|archivo|sop|chat|pieza):\S+)$/.exec(punto[2]!.replace(/`/g, ""));
    if (directo) { nudos.push({ sitio: sitio ?? "Documentos", nudo: directo[1]! }); ultimo = null; continue; }
    if (apuntes.length >= TOPE_TARJETAS) { sobran++; ultimo = null; continue; }
    let nombre = punto[2]!.replace(/\*\*|__|~~/g, "").trim(), clase: ClasePieza | null = null; for (const [r, c] of CLASE) if (r.test(nombre)) { nombre = nombre.replace(r, ""); nombre = `${nombre.slice(0, 1).toUpperCase()}${nombre.slice(1)}`; clase = c; break; }
    const quien = /\s@([\p{L}][\p{L}\p{N} .-]{0,60})$/u.exec(nombre); if (quien) nombre = nombre.slice(0, quien.index).trim();
    if (!nombre) { ultimo = null; continue; }
    const donde = punto[1]?.toLowerCase() === "x" ? HECHO : clase === "decision" ? "Decisiones" : sitio && (esColumna(sitio) || sitio === "Decisiones") ? sitio : POR_HACER;
    ultimo = { clase: clase ?? (donde === "Decisiones" ? "decision" : donde === "Ideas" ? "idea" : "tarea"), nombre: nombre.slice(0, 300), texto: nombre.length > 300 ? nombre : "", ...(quien ? { responsable: quien[1]!.trim() } : {}), sitio: donde }; apuntes.push(ultimo);
  }
  return { texto: entrada.join("\n").trim().slice(0, 20_000), apuntes, nudos, sobran };
}
/** Dónde va algo si no se dice: cada cosa, a su apartado. */
export const apartadoLibre = (clase: ClaseNudo): string => ({ app: "Apps", libro: "El libro", chat: "Conversaciones", sop: "Procedimientos", capacidad: "Procedimientos", pieza: POR_HACER, tarea: "En marcha" } as Partial<Record<ClaseNudo, string>>)[clase] ?? "Documentos";
