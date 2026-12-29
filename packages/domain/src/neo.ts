// NEO_V1 - conecta los archivos por lo que dicen sus fichas: personas, empresas, temas y etiquetas que comparten. No guarda nada: se calcula.
import { llano, type FichaArchivo } from "./ficha-archivo.ts";

export type Lazo = "persona" | "empresa" | "tema" | "etiqueta";
export const LAZOS: Record<Lazo, string> = { persona: "Persona", empresa: "Empresa", tema: "Tema", etiqueta: "Etiqueta" };
export interface ArchivoNeo { clave: string; nombre: string; at: string; ficha: FichaArchivo; /** Quién escribió la ficha, y si aún espera tu sí. */ autor: string; propuesta: boolean }
export interface NodoNeo { id: string; clase: "archivo" | Lazo; nombre: string; clave?: string; at?: string }
/** `propuesta`: sale de una ficha que nadie ha aprobado todavía. */
export interface UnionNeo { archivo: string; con: string; clase: Lazo; propuesta: boolean; autor: string }
export interface RedNeo { nodos: Map<string, NodoNeo>; uniones: UnionNeo[] }

export function redDe(archivos: readonly ArchivoNeo[]): RedNeo {
  const nodos = new Map<string, NodoNeo>(), uniones: UnionNeo[] = [];
  for (const a of archivos) {
    nodos.set(a.clave, { id: a.clave, clase: "archivo", nombre: a.nombre, clave: a.clave, at: a.at });
    for (const [clase, xs] of [["persona", a.ficha.personas], ["empresa", a.ficha.empresas], ["tema", a.ficha.temas], ["etiqueta", a.ficha.etiquetas]] as const) for (const x of xs) {
      const id = `${clase}:${llano(x)}`;
      if (!llano(x) || uniones.some((u) => u.archivo === a.clave && u.con === id)) continue;
      if (!nodos.has(id)) nodos.set(id, { id, clase, nombre: x.trim() });
      uniones.push({ archivo: a.clave, con: id, clase, propuesta: a.propuesta, autor: a.autor });
    }
  }
  return { nodos, uniones };
}
/** Lo que está unido a algo, lo más conectado primero. */
export function vecinos(red: RedNeo, id: string): { nodo: NodoNeo; union: UnionNeo; peso: number }[] {
  const peso = (x: string) => red.uniones.filter((u) => u.archivo === x || u.con === x).length;
  return red.uniones.flatMap((u) => { const otro = u.archivo === id ? u.con : u.con === id ? u.archivo : null, nodo = otro ? red.nodos.get(otro) : undefined; return nodo ? [{ nodo, union: u, peso: peso(nodo.id) }] : []; })
    .sort((a, b) => b.peso - a.peso || a.nodo.nombre.localeCompare(b.nodo.nombre, "es"));
}
/** Otros archivos que comparten algo con este, y qué comparten. */
export function parecidos(red: RedNeo, clave: string): { nodo: NodoNeo; por: NodoNeo[]; propuesta: boolean }[] {
  const suyos = red.uniones.filter((u) => u.archivo === clave), out = new Map<string, { nodo: NodoNeo; por: NodoNeo[]; propuesta: boolean }>();
  for (const s of suyos) for (const u of red.uniones) if (u.con === s.con && u.archivo !== clave) {
    const fila = out.get(u.archivo) ?? { nodo: red.nodos.get(u.archivo)!, por: [], propuesta: false };
    fila.por.push(red.nodos.get(u.con)!); fila.propuesta ||= u.propuesta || s.propuesta; out.set(u.archivo, fila);
  }
  return [...out.values()].sort((a, b) => b.por.length - a.por.length || a.nodo.nombre.localeCompare(b.nodo.nombre, "es"));
}
/** Por dónde empezar: lo que une más archivos. */
export const centro = (red: RedNeo): NodoNeo | null => { let mejor: NodoNeo | null = null, n = 0; for (const x of red.nodos.values()) { if (x.clase === "archivo") continue; const v = red.uniones.filter((u) => u.con === x.id).length; if (v > n) { n = v; mejor = x; } } return mejor ?? [...red.nodos.values()][0] ?? null; };
