// Mapas conceptuales: ideas y archivos colocados por alguien. Se guardan en JSON Canvas, un formato abierto que abren otros programas.
import type { Relacion } from "./relaciones.ts";

export interface NodoMapa { id: string; clase: "nota" | "activo" | "enlace" | "grupo"; /** Texto, dirección de lo que enseña (su nudo) o enlace. */ dice: string; x: number; y: number; ancho: number; alto: number; color?: string }
export interface LineaMapa { id: string; de: string; a: string; dice?: string }
export interface Mapa { nodos: NodoMapa[]; lineas: LineaMapa[] }
export const TOPE_MAPA = 2000;
const esId = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 200, num = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null;
const enlaceBueno = (s: string) => { try { return /^https?:$/.test(new URL(s).protocol); } catch { return false; } };

/** Lo que hay mal en un mapa, en palabras. Vacío: está bien. */
export function errores(m: Mapa, existe: (activo: string) => boolean): string[] {
  const ids = new Set(m.nodos.map((n) => n.id)), out: string[] = [];
  if (ids.size !== m.nodos.length || new Set(m.lineas.map((l) => l.id)).size !== m.lineas.length) out.push("Hay dos piezas con el mismo identificador");
  if (m.nodos.length + m.lineas.length > TOPE_MAPA) out.push("El mapa es demasiado grande");
  for (const n of m.nodos) { if (n.clase === "activo" && !existe(n.dice)) out.push(`Falta el archivo ${n.dice}`); if (n.clase === "enlace" && !enlaceBueno(n.dice)) out.push(`El enlace «${n.dice.slice(0, 60)}» no vale`); }
  for (const l of m.lineas) if (!ids.has(l.de) || !ids.has(l.a)) out.push("Hay una línea suelta");
  return out;
}
export function aCanvas(m: Mapa): string {
  const de = (n: NodoMapa) => ({ id: n.id, x: n.x, y: n.y, width: n.ancho, height: n.alto, ...(n.color ? { color: n.color } : {}), ...(n.clase === "nota" ? { type: "text", text: n.dice } : n.clase === "activo" ? { type: "file", file: `agntia:${n.dice}` } : n.clase === "enlace" ? { type: "link", url: n.dice } : { type: "group", label: n.dice }) });
  return JSON.stringify({ nodes: m.nodos.map(de), edges: m.lineas.map((l) => ({ id: l.id, fromNode: l.de, toNode: l.a, ...(l.dice ? { label: l.dice } : {}) })) }, null, 2);
}
/** Lee un mapa de fuera. Lo que no entiende no lo inventa: lo cuenta en `saltado`. */
export function deCanvas(texto: string): { mapa: Mapa; saltado: number } {
  let crudo: { nodes?: unknown; edges?: unknown }; try { crudo = JSON.parse(texto); } catch { throw new Error("Ese archivo no es un mapa"); }
  if (!crudo || typeof crudo !== "object" || Array.isArray(crudo)) throw new Error("Ese archivo no es un mapa");
  const ns = Array.isArray(crudo.nodes) ? crudo.nodes as Record<string, unknown>[] : [], es = Array.isArray(crudo.edges) ? crudo.edges as Record<string, unknown>[] : []; if (ns.length + es.length > TOPE_MAPA) throw new Error("El mapa es demasiado grande");
  const ids = new Set<string>(), nodos = ns.flatMap((n): NodoMapa[] => {
    const x = num(n?.x), y = num(n?.y), ancho = num(n?.width), alto = num(n?.height); if (!n || !esId(n.id) || ids.has(n.id) || x === null || y === null || !ancho || !alto || ancho < 0 || alto < 0) return [];
    const que = n.type === "text" && typeof n.text === "string" ? ["nota", n.text] as const : n.type === "file" && typeof n.file === "string" && n.file.startsWith("agntia:") ? ["activo", n.file.slice(7)] as const : n.type === "link" && typeof n.url === "string" && enlaceBueno(n.url) ? ["enlace", n.url] as const : n.type === "group" ? ["grupo", typeof n.label === "string" ? n.label : ""] as const : null; if (!que) return [];
    ids.add(n.id); return [{ id: n.id, clase: que[0], dice: que[1].slice(0, 10_000), x, y, ancho, alto, ...(typeof n.color === "string" && /^(?:[1-6]|#[0-9a-f]{6})$/i.test(n.color) ? { color: n.color } : {}) }];
  });
  const vistas = new Set<string>(), lineas = es.flatMap((e): LineaMapa[] => { if (!e || !esId(e.id) || vistas.has(e.id) || !esId(e.fromNode) || !esId(e.toNode) || !ids.has(e.fromNode) || !ids.has(e.toNode)) return []; vistas.add(e.id); return [{ id: e.id, de: e.fromNode, a: e.toNode, ...(typeof e.label === "string" && e.label ? { dice: e.label.slice(0, 200) } : {}) }]; });
  return { mapa: { nodos, lineas }, saltado: ns.length + es.length - nodos.length - lineas.length };
}
/** Líneas entre archivos que aún no son relaciones. Dibujar no afirma nada: se ofrecen para que alguien las proponga. */
export function porProponer(m: Mapa, rs: readonly Relacion[]): { de: string; a: string; dice: string }[] {
  const por = new Map(m.nodos.filter((n) => n.clase === "activo").map((n) => [n.id, n.dice]));
  return m.lineas.flatMap((l) => { const de = por.get(l.de), a = por.get(l.a); return de && a && de !== a && !rs.some((r) => (r.de === de && r.a === a) || (r.de === a && r.a === de)) ? [{ de, a, dice: l.dice ?? "" }] : []; });
}
