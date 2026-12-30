// El mismo patrimonio visto como grafo, árbol, línea del tiempo o carpetas. Son miradas: ninguna copia ni guarda nada.
import type { Activo } from "./activo.ts";
import type { Relacion } from "./relaciones.ts";

export interface Mirar { propuestas?: boolean; confianza?: number; clases?: readonly Relacion["clase"][] }
export const visibles = (rs: readonly Relacion[], m: Mirar = {}) => rs.filter((r) => r.estado !== "rechazada" && r.estado !== "obsoleta" && (r.estado === "confirmada" || (m.propuestas ?? true)) && r.confianza >= (r.estado === "confirmada" ? 0 : m.confianza ?? 0) && (!m.clases || m.clases.includes(r.clase)));

/** Lo que hay alrededor de algo, hasta `saltos`. Con tope: un grafo entero no lo lee nadie. `mas` dice cuánto se queda fuera. */
export function alrededor(rs: readonly Relacion[], centro: string, saltos = 1, tope = 40, m: Mirar = {}): { nudos: { id: string; lejos: number }[]; relaciones: Relacion[]; mas: number } {
  const vale = visibles(rs, m), lejos = new Map([[centro, 0]]), fuera = new Set<string>(), grado = new Map<string, number>();
  for (const r of vale) for (const x of [r.de, r.a]) grado.set(x, (grado.get(x) ?? 0) + 1);
  let borde = [centro];
  for (let n = 1; n <= saltos; n++) {
    const cerca = new Set<string>(); for (const r of vale) for (const [x, y] of [[r.de, r.a], [r.a, r.de]] as const) if (borde.includes(x) && !lejos.has(y)) cerca.add(y);
    borde = [];
    for (const y of [...cerca].sort((a, b) => grado.get(b)! - grado.get(a)! || a.localeCompare(b))) if (lejos.size < tope) { lejos.set(y, n); borde.push(y); } else fuera.add(y);
  }
  return { nudos: [...lejos].map(([id, n]) => ({ id, lejos: n })), relaciones: vale.filter((r) => lejos.has(r.de) && lejos.has(r.a)), mas: fuera.size };
}
/** Por dónde se llega de una cosa a otra, por el camino más corto. `null`: no están unidas. */
export function camino(rs: readonly Relacion[], de: string, a: string, m: Mirar = {}): Relacion[] | null {
  const vale = visibles(rs, m), llego = new Map<string, Relacion | null>([[de, null]]);
  for (const cola = [de]; cola.length;) {
    const x = cola.shift()!; if (x === a) { const out: Relacion[] = []; for (let y = a, r = llego.get(y); r; r = llego.get(y)) { out.unshift(r); y = r.de === y ? r.a : r.de; } return out; }
    for (const r of vale) for (const [p, q] of [[r.de, r.a], [r.a, r.de]] as const) if (p === x && !llego.has(q)) { llego.set(q, r); cola.push(q); }
  }
  return null;
}
export interface Rama<T> { id: string; nombre: string; hijos: Rama<T>[]; activos: T[] }
/** Árbol de carpetas. Un archivo cuya carpeta ya no está sale arriba: nada se esconde. */
export function arbolCarpetas(carpetas: readonly { id: string; nombre: string; dentroDe: string | null }[], activos: readonly Activo[]): Rama<Activo> {
  const ids = new Map(carpetas.map((c) => [c.id, c])), circular = (id: string) => { const vistos = new Set<string>(); for (let x: string | null = id; x; x = ids.get(x)?.dentroDe ?? null) { if (vistos.has(x)) return true; vistos.add(x); } return false; };
  const padre = (c: { id: string; dentroDe: string | null }) => c.dentroDe && ids.has(c.dentroDe) && !circular(c.id) ? c.dentroDe : null;
  const hace = (id: string | null, nombre: string): Rama<Activo> => ({ id: id ?? "", nombre, hijos: carpetas.filter((c) => padre(c) === id).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true })).map((c) => hace(c.id, c.nombre)), activos: activos.filter((a) => (a.carpeta && ids.has(a.carpeta) ? a.carpeta : null) === id).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true })) });
  return hace(null, "Todo");
}
/** Árbol por lo que significa: cada persona, empresa o tema con sus archivos. Un archivo puede salir en varias ramas y sigue siendo uno. */
export function arbolTemas(rs: readonly Relacion[], activos: readonly Activo[], clase: "tema" | "persona" | "empresa", m: Mirar = {}): { ramas: Rama<Activo>[]; sueltos: Activo[] } {
  const por = new Map(activos.map((a) => [`activo:${a.id}`, a])), ramas = new Map<string, Set<Activo>>(), puestos = new Set<Activo>();
  for (const r of visibles(rs, m)) { const a = por.get(r.de); if (a && r.a.startsWith(`${clase}:`)) { ramas.set(r.a, (ramas.get(r.a) ?? new Set()).add(a)); puestos.add(a); } }
  return { ramas: [...ramas].map(([id, xs]) => ({ id, nombre: id.slice(clase.length + 1), hijos: [], activos: [...xs] })).sort((a, b) => b.activos.length - a.activos.length || a.nombre.localeCompare(b.nombre, "es")), sueltos: activos.filter((a) => !puestos.has(a)) };
}
export interface Suceso { at: string; que: string; sobre: string; quien: string }
/** Línea del tiempo, lo último primero. `hasta` enseña cómo se veía ese día. */
export function tiempo(activos: readonly Activo[], rs: readonly Relacion[], otros: readonly Suceso[] = [], hasta?: string): Suceso[] {
  return [...activos.flatMap((a) => [{ at: a.creado, que: "Se guardó", sobre: `activo:${a.id}`, quien: a.origen }, ...(a.cambiado > a.creado ? [{ at: a.cambiado, que: "Cambió", sobre: `activo:${a.id}`, quien: "" }] : [])]),
    ...rs.flatMap((r) => [{ at: r.at, que: "Se propuso una relación", sobre: r.de, quien: r.autor.nombre }, ...(r.decidio ? [{ at: r.decidio.at, que: r.estado === "confirmada" ? "Se confirmó una relación" : "Se rechazó una relación", sobre: r.de, quien: r.decidio.quien.nombre }] : [])]), ...otros]
    .filter((s) => !hasta || s.at <= hasta).sort((a, b) => b.at.localeCompare(a.at));
}
