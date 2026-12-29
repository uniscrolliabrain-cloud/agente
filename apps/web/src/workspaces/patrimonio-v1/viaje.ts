// NEO_V1 - cuentas de la pantalla de Neo: la red a partir de las fichas, dónde cae cada cosa alrededor del centro y qué hay en el tiempo.
import type { FichaEnLista } from "../../api/archivos";
import { parecidos, redDe, vecinos, type NodoNeo, type RedNeo, type UnionNeo } from "../../../../../packages/domain/src/neo";

/** Una ficha que nadie ha aprobado también conecta, pero se dice. */
export const redDeFichas = (items: readonly FichaEnLista[]): RedNeo => redDe(items.flatMap((x) => { const ficha = x.ficha ?? x.propuesta?.ficha; return ficha ? [{ clave: x.clave, nombre: x.nombre, at: x.at, ficha, autor: x.ficha ? x.autor : x.propuesta!.autor, propuesta: !x.ficha }] : []; }));
export interface Astro { nodo: NodoNeo; union: UnionNeo; x: number; y: number; /** Lo que cuelga de él, aún más lejos. */ lejos: { x: number; y: number }[]; quedan: number }
export const EN_ORBITA = 8;
/** El centro está en 50,50. Lo unido va en la primera órbita y lo unido a eso, en la segunda. */
export function orbita(red: RedNeo, id: string): { astros: Astro[]; resto: number } {
  const todos = vecinos(red, id), n = Math.min(todos.length, EN_ORBITA);
  const astros = todos.slice(0, n).map(({ nodo, union }, i) => {
    const a = -Math.PI / 2 + (i + (n % 2 ? 0 : .5)) * 2 * Math.PI / n, mas = vecinos(red, nodo.id).filter((v) => v.nodo.id !== id), ver = Math.min(3, mas.length);
    return { nodo, union, x: 50 + Math.cos(a) * 34, y: 50 + Math.sin(a) * 34, quedan: mas.length, lejos: Array.from({ length: ver }, (_, k) => { const b = a + (k - (ver - 1) / 2) * .17; return { x: 50 + Math.cos(b) * 47, y: 50 + Math.sin(b) * 46 }; }) };
  });
  return { astros, resto: todos.length - n };
}
/** Los archivos que rodean a algo, del más nuevo al más viejo. Con un archivo en el centro, él también sale. */
export function enElTiempo(red: RedNeo, id: string): { nodo: NodoNeo; por: NodoNeo[] }[] {
  const yo = red.nodos.get(id); if (!yo) return [];
  const filas = yo.clase === "archivo" ? [{ nodo: yo, por: [] as NodoNeo[] }, ...parecidos(red, id)] : vecinos(red, id).map(({ nodo }) => ({ nodo, por: [] as NodoNeo[] }));
  return filas.sort((a, b) => (b.nodo.at ?? "").localeCompare(a.nodo.at ?? ""));
}
