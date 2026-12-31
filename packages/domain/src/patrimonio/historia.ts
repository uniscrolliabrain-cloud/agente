// Ramas, cambios, propuestas y versiones publicadas para un conjunto de documentos, como en Git pero en cristiano.
//
// Se guardan referencias (archivo y huella), nunca los bytes: esos y sus versiones son de Damask. El texto solo se pide
// al unir. Las ramas y las propuestas se devuelven nuevas: quien las guarda decide cómo, y comprueba que nadie se adelantó.
import { createHash } from "node:crypto";
import type { Autor } from "./relaciones.ts";

export interface Pieza { nombre: string; huella: string }
export type Foto = Record<string, Pieza>;
export interface Cambio { id: string; padres: string[]; foto: Foto; autor: Autor; mensaje: string; at: string }
export interface Propuesta { id: string; titulo: string; de: string; a: string; cabeza: string; autor: Autor; at: string; estado: "abierta" | "unida" | "rechazada"; revisiones: { quien: Autor; vale: boolean; nota: string; cabeza: string; at: string }[] }
export interface Repo { cambios: Record<string, Cambio>; ramas: Record<string, string>; propuestas: Record<string, Propuesta>; publicadas: Record<string, { cambio: string; quien: Autor; at: string }> }
export const PRINCIPAL = "principal";

const orden = (f: Foto): Foto => Object.fromEntries(Object.keys(f).sort().map((k) => [k, { nombre: f[k]!.nombre, huella: f[k]!.huella }]));
function hazCambio(padres: string[], foto: Foto, autor: Autor, mensaje: string, at: string): Cambio { const c = { padres, foto: orden(foto), autor: { id: autor.id, nombre: autor.nombre, clase: autor.clase }, mensaje, at }; /* orden fijo: una base de datos puede barajar los campos */ return { id: createHash("sha256").update(JSON.stringify(c)).digest("hex"), ...c }; }
/** ¿Alguien ha tocado este cambio después de guardarlo? */
export const intacto = ({ id, ...c }: Cambio) => hazCambio(c.padres, c.foto, c.autor, c.mensaje, c.at).id === id;
const nombreRama = (s: string) => { if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,60}$/u.test(s) || ["__proto__", "constructor", "prototype"].includes(s)) throw new Error("Ese nombre de rama no vale"); return s; };
const cabeza = (r: Repo, rama: string): Cambio => { const c = Object.hasOwn(r.ramas, rama) ? r.cambios[r.ramas[rama]!] : undefined; if (!c) throw new Error(`No existe la rama «${rama}»`); return c; };
const persona = (q: Autor) => { if (q.clase !== "persona") throw new Error("Esto solo puede hacerlo una persona"); };

export function empieza(foto: Foto, autor: Autor, at: string): Repo { const c = hazCambio([], foto, autor, "Primera versión", at); return { cambios: { [c.id]: c }, ramas: { [PRINCIPAL]: c.id }, propuestas: {}, publicadas: {} }; }
export function abreRama(r: Repo, nombre: string, desde = PRINCIPAL): Repo { nombreRama(nombre); if (Object.hasOwn(r.ramas, nombre)) throw new Error("Esa rama ya existe"); return { ...r, ramas: { ...r.ramas, [nombre]: cabeza(r, desde).id } }; }
/** Guarda un cambio. `esperada` es la cabeza que se tenía delante: si otro se adelantó, no se pisa. A la principal solo se llega con una propuesta. */
export function guarda(r: Repo, rama: string, esperada: string, cambia: Record<string, Pieza | null>, autor: Autor, mensaje: string, at: string): Repo {
  if (rama === PRINCIPAL) throw new Error("En la principal no se escribe: abre una rama y propón el cambio");
  const c = cabeza(r, rama); if (c.id !== esperada) throw new Error("La rama ha cambiado en otro sitio. Vuelve a abrirla.");
  if (!mensaje.trim()) throw new Error("Di en una frase qué has cambiado");
  const foto = { ...c.foto }; for (const [k, v] of Object.entries(cambia)) if (v) foto[k] = v; else delete foto[k];
  const n = hazCambio([c.id], foto, autor, mensaje.trim(), at); if (JSON.stringify(n.foto) === JSON.stringify(c.foto)) return r;
  return { ...r, cambios: { ...r.cambios, [n.id]: n }, ramas: { ...r.ramas, [rama]: n.id } };
}
export interface Diferencia { activo: string; que: "nuevo" | "quitado" | "cambiado" | "renombrado"; antes?: Pieza; ahora?: Pieza }
export function compara(a: Foto, b: Foto): Diferencia[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].sort().flatMap((k): Diferencia[] => { const x = a[k], y = b[k]; return !x ? [{ activo: k, que: "nuevo", ahora: y! }] : !y ? [{ activo: k, que: "quitado", antes: x }] : x.huella !== y.huella ? [{ activo: k, que: "cambiado", antes: x, ahora: y }] : x.nombre !== y.nombre ? [{ activo: k, que: "renombrado", antes: x, ahora: y }] : []; });
}
const antepasados = (r: Repo, id: string) => { const out = new Set<string>(); for (const cola = [id]; cola.length;) { const x = cola.pop()!; if (out.has(x)) continue; out.add(x); cola.push(...(r.cambios[x]?.padres ?? [])); } return out; };
/** El último punto en común de dos ramas. */
export function comun(r: Repo, a: string, b: string): Cambio | null {
  const de = antepasados(r, a), los = [...antepasados(r, b)].filter((x) => de.has(x)), sobra = new Set(los.flatMap((x) => [...antepasados(r, x)].filter((y) => y !== x)));
  return los.filter((x) => !sobra.has(x)).map((x) => r.cambios[x]!).sort((x, y) => y.at.localeCompare(x.at) || x.id.localeCompare(y.id))[0] ?? null;
}
export const historial = (r: Repo, rama: string) => { const out: Cambio[] = []; for (const id of antepasados(r, cabeza(r, rama).id)) out.push(r.cambios[id]!); return out.sort((a, b) => b.at.localeCompare(a.at) || (a.padres.includes(b.id) ? -1 : b.padres.includes(a.id) ? 1 : 0)); };

export function propon(r: Repo, id: string, titulo: string, de: string, autor: Autor, at: string, a = PRINCIPAL): Repo {
  if (Object.hasOwn(r.propuestas, id)) throw new Error("Esa propuesta ya existe"); if (!titulo.trim()) throw new Error("Falta el título"); if (de === a) throw new Error("Una rama no se propone a sí misma");
  const c = cabeza(r, de), d = cabeza(r, a); if (!compara(comun(r, c.id, d.id)?.foto ?? {}, c.foto).length) throw new Error("Esa rama no cambia nada");
  return { ...r, propuestas: { ...r.propuestas, [id]: { id, titulo: titulo.trim(), de, a, cabeza: c.id, autor, at, estado: "abierta", revisiones: [] } } };
}
const abierta = (r: Repo, id: string) => { const p = Object.hasOwn(r.propuestas, id) ? r.propuestas[id] : undefined; if (!p) throw new Error("Esa propuesta no existe"); if (p.estado !== "abierta") throw new Error("Esa propuesta ya está cerrada"); return p; };
/** Opina cualquiera; el sí que cuenta es de una persona. Queda atado a lo que vio: si la rama cambia, hay que mirarla otra vez. */
export function revisa(r: Repo, id: string, vale: boolean, nota: string, quien: Autor, at: string): Repo { const p = abierta(r, id), vista = cabeza(r, p.de).id; return { ...r, propuestas: { ...r.propuestas, [id]: { ...p, cabeza: vista, revisiones: [...p.revisiones, { quien, vale, nota, cabeza: vista, at }] } } }; }
export function rechaza(r: Repo, id: string, quien: Autor): Repo { persona(quien); return { ...r, propuestas: { ...r.propuestas, [id]: { ...abierta(r, id), estado: "rechazada" } } }; }

export interface Choque { activo: string; por: "contenido" | "nombre" | "quitado"; base?: Pieza; suya?: Pieza; nuestra?: Pieza }
export interface Union { foto: Foto; choques: Choque[]; /** Documentos cuyos dos cambios se han juntado: hay que guardar ese texto y su huella. */ textos: Record<string, string> }
/** Une tres textos por párrafos. `null`: los dos han tocado lo mismo y lo tiene que mirar una persona. */
export function uneTexto(base: string, nuestro: string, suyo: string): string | null {
  if (nuestro === suyo || suyo === base) return nuestro; if (nuestro === base) return suyo;
  const p = (s: string) => s.replace(/\r\n/g, "\n").split(/\n{2,}/), b = p(base), n = trozos(b, p(nuestro)), s = trozos(b, p(suyo)), out: string[] = [];
  let i = 0;
  const todos = [...n.map((t) => ({ ...t, de: "n" })), ...s.map((t) => ({ ...t, de: "s" }))].sort((x, y) => x.desde - y.desde || x.hasta - y.hasta);
  for (let k = 0; k < todos.length; k++) {
    const t = todos[k]!, sig = todos[k + 1];
    if (sig && sig.de !== t.de) {
      if (sig.desde === t.desde && sig.hasta === t.hasta && JSON.stringify(sig.pone) === JSON.stringify(t.pone)) { k++; }
      // Tocarse también es chocar: dos cambios pegados pueden contradecirse.
      else if (sig.desde <= t.hasta) return null;
    }
    out.push(...b.slice(i, t.desde), ...t.pone); i = t.hasta;
  }
  return [...out, ...b.slice(i)].join("\n\n");
}
export interface Trozo { desde: number; hasta: number; pone: string[] }
/** Qué partes de `a` cambian para llegar a `b`. */
export function trozos(a: string[], b: string[]): Trozo[] {
  if (a.length * b.length > 4_000_000) return [{ desde: 0, hasta: a.length, pone: b }];
  const L = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i]![j] = a[i] === b[j] ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  const out: Trozo[] = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; continue; }
    const t: Trozo = { desde: i, hasta: i, pone: [] };
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) if (j >= b.length || (i < a.length && L[i + 1]![j]! >= L[i]![j + 1]!)) i++; else t.pone.push(b[j++]!);
    t.hasta = i; out.push(t);
  }
  return out;
}
/** Junta dos fotos desde su punto en común. `texto` da el contenido de una huella, o `null` si no es texto. */
export async function juntar(base: Foto, nuestra: Foto, suya: Foto, texto: (huella: string) => Promise<string | null>, huella: (texto: string) => string): Promise<Union> {
  const foto: Foto = {}, choques: Choque[] = [], textos: Record<string, string> = {}, igual = (x?: Pieza, y?: Pieza) => x?.huella === y?.huella && x?.nombre === y?.nombre;
  for (const k of new Set([...Object.keys(base), ...Object.keys(nuestra), ...Object.keys(suya)])) {
    const b = base[k], n = nuestra[k], s = suya[k], choca = (por: Choque["por"]) => { choques.push({ activo: k, por, ...(b ? { base: b } : {}), ...(s ? { suya: s } : {}), ...(n ? { nuestra: n } : {}) }); if (n) foto[k] = n; };
    if (igual(n, s) || igual(b, s)) { if (n) foto[k] = n; continue; } if (igual(b, n)) { if (s) foto[k] = s; continue; }
    if (!n || !s) { choca("quitado"); continue; }
    const nombre = n.nombre === s.nombre || s.nombre === b?.nombre ? n.nombre : n.nombre === b?.nombre ? s.nombre : null; if (nombre === null) { choca("nombre"); continue; }
    if (n.huella === s.huella || s.huella === b?.huella) { foto[k] = { nombre, huella: n.huella }; continue; } if (n.huella === b?.huella) { foto[k] = { nombre, huella: s.huella }; continue; }
    const [tb, tn, ts] = await Promise.all([b ? texto(b.huella) : null, texto(n.huella), texto(s.huella)]), hecho = tb !== null && tn !== null && ts !== null ? uneTexto(tb, tn, ts) : null;
    if (hecho === null) { choca("contenido"); continue; } textos[k] = hecho; foto[k] = { nombre, huella: huella(hecho) };
  }
  return { foto, choques, textos };
}
/** Cómo quedaría una propuesta si se uniera ahora. No cambia nada. */
export async function ensaya(r: Repo, id: string, texto: (h: string) => Promise<string | null>, huella: (t: string) => string): Promise<Union & { cambios: Diferencia[] }> {
  const p = abierta(r, id), n = cabeza(r, p.a), s = cabeza(r, p.de), u = await juntar(comun(r, n.id, s.id)?.foto ?? {}, n.foto, s.foto, texto, huella); return { ...u, cambios: compara(n.foto, u.foto) };
}
/** Une. Hace falta una persona, su visto bueno sobre lo que hay ahora y resolver los choques. `resueltos`: qué pieza queda en cada uno. */
export async function une(r: Repo, id: string, quien: Autor, at: string, texto: (h: string) => Promise<string | null>, huella: (t: string) => string, resueltos: Record<string, Pieza | null> = {}): Promise<{ repo: Repo; textos: Record<string, string> }> {
  persona(quien); const p = abierta(r, id), n = cabeza(r, p.a), s = cabeza(r, p.de);
  const ultimas = new Map(p.revisiones.map((x) => [x.quien.id, x])); // cuenta la última de cada uno
  if (![...ultimas.values()].some((x) => x.vale && x.quien.clase === "persona" && x.cabeza === s.id)) throw new Error("Falta el visto bueno de una persona sobre la última versión");
  if ([...ultimas.values()].some((x) => !x.vale && x.quien.clase === "persona")) throw new Error("Una persona ha dicho que no. Habladlo antes de unir.");
  const u = await ensaya(r, id, texto, huella), quedan = u.choques.filter((c) => !Object.hasOwn(resueltos, c.activo)); if (quedan.length) throw new Error(`Hay ${quedan.length} ${quedan.length === 1 ? "choque" : "choques"} por resolver`);
  const foto = { ...u.foto }; for (const c of u.choques) { const x = resueltos[c.activo]; if (x) foto[c.activo] = x; else delete foto[c.activo]; }
  const m = hazCambio([n.id, s.id], foto, quien, p.titulo, at);
  return { repo: { ...r, cambios: { ...r.cambios, [m.id]: m }, ramas: { ...r.ramas, [p.a]: m.id }, propuestas: { ...r.propuestas, [id]: { ...p, estado: "unida" } } }, textos: u.textos };
}
/** Volver a como estaba: es un cambio nuevo en una rama, y no se pierde lo de después. */
export function vuelve(r: Repo, rama: string, a: string, autor: Autor, at: string): Repo { const viejo = r.cambios[a], c = cabeza(r, rama); if (!viejo || !antepasados(r, c.id).has(a)) throw new Error("Ese momento no es de esta rama"); return guarda(r, rama, c.id, { ...Object.fromEntries(Object.keys(c.foto).map((k) => [k, null])), ...viejo.foto }, autor, `Volver a «${viejo.mensaje}»`, at); }
/** Una versión con nombre, que ya no cambia. */
export function publica(r: Repo, nombre: string, quien: Autor, at: string): Repo { persona(quien); nombreRama(nombre); if (Object.hasOwn(r.publicadas, nombre)) throw new Error("Ya hay una versión con ese nombre, y no se cambia"); return { ...r, publicadas: { ...r.publicadas, [nombre]: { cambio: cabeza(r, PRINCIPAL).id, quien, at } } }; }
