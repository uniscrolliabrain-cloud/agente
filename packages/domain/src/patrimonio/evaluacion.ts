// Pone nota a varias versiones con los mismos criterios. Ordena y explica; elegir, elige una persona.
import type { Autor } from "./relaciones.ts";

/** `obligatorio`: por debajo de ese mínimo la versión no sirve, saque lo que saque en lo demás. */
export interface Criterio { id: string; nombre: string; peso: number; obligatorio?: number }
export interface Nota { version: string; criterio: string; valor: number; por: string; quien: Autor }
export interface Resultado { version: string; total: number | null; faltan: string[]; suspende: string[]; discuten: string[] }
/** De 0 a 10. Sin todas las notas no hay total: un hueco no es un cero ni un aprobado. Nadie se pone nota a sí mismo. */
export function evalua(criterios: readonly Criterio[], versiones: readonly { id: string; autor: string }[], notas: readonly Nota[]): Resultado[] {
  const peso = criterios.reduce((n, c) => n + c.peso, 0); if (!criterios.length || criterios.some((c) => !(c.peso > 0)) || new Set(criterios.map((c) => c.id)).size !== criterios.length) throw new Error("Los criterios no están bien");
  return versiones.map(({ id, autor }) => {
    const faltan: string[] = [], suspende: string[] = [], discuten: string[] = []; let suma = 0;
    for (const c of criterios) {
      const ultimas = new Map(notas.filter((n) => n.version === id && n.criterio === c.id && n.quien.id !== autor && n.valor >= 0 && n.valor <= 10 && n.por.trim()).map((n) => [n.quien.id, n.valor])), xs = [...ultimas.values()]; if (!xs.length) { faltan.push(c.nombre); continue; }
      const media = xs.reduce((a, b) => a + b, 0) / xs.length; suma += media * c.peso; if (c.obligatorio !== undefined && media < c.obligatorio) suspende.push(c.nombre); if (Math.max(...xs) - Math.min(...xs) >= 4) discuten.push(c.nombre);
    }
    return { version: id, total: faltan.length ? null : Math.round(suma / peso * 100) / 100, faltan, suspende, discuten };
  }).sort((a, b) => Number(Boolean(a.suspende.length)) - Number(Boolean(b.suspende.length)) || (b.total ?? -1) - (a.total ?? -1) || a.version.localeCompare(b.version));
}
/** La mejor versión en cada criterio: para quedarse con lo bueno de cada una. */
export const loMejor = (criterios: readonly Criterio[], versiones: readonly { id: string; autor: string }[], notas: readonly Nota[]) => criterios.map((c) => { const xs = evalua([{ id: c.id, nombre: c.nombre, peso: 1 }], versiones, notas).filter((r) => r.total !== null), top = xs[0]?.total; return { criterio: c.id, versiones: xs.filter((r) => r.total === top).map((r) => r.version) }; });
