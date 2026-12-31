// Las tomas del podcast, guardadas a trozos en este aparato mientras se graba: si se cierra la app o se va la red, lo grabado sigue ahí.
// PODCAST_V1 - nada sale del aparato hasta que la persona lo lleva al editor.
import type { VozFxGuardado } from "../../../../../packages/domain/src/voz-fx";
import type { Quien } from "./turnos";

export type Canal = "voces" | "video-tu" | "video-ella";
export interface Ajustes { fx: Record<Quien, VozFxGuardado>; volumen: Record<Quien, number>; /** 0 a 100: ecualizador, eses y compresor de locutor. */ estudio: Record<Quien, number> }
export interface Toma {
  id: string; at: number; titulo: string; clase: "entrevista" | "voz"; hz: number;
  /** «grabando» en una toma que ya no se está grabando es una toma cortada: vale hasta donde llegó. */
  estado: "grabando" | "hecha"; muestras: number;
  video: Partial<Record<Quien, { tipo: string; desfase: number }>>; ajustes: Ajustes;
}
interface Trozo { clave: string; toma: string; datos: Blob | ArrayBuffer }
export const DE_SERIE = (): Ajustes => ({ fx: { tu: {}, ella: {} }, volumen: { tu: 100, ella: 100 }, estudio: { tu: 50, ella: 0 } });
const BASE = "agntia-podcast", clave = (toma: string, canal: Canal, n: number) => `${toma}/${canal}/${String(n).padStart(7, "0")}`;

let abierta: Promise<IDBDatabase> | null = null;
const base = (): Promise<IDBDatabase> => abierta ??= new Promise<IDBDatabase>((ok, no) => {
  const pide = indexedDB.open(BASE, 1);
  pide.onupgradeneeded = () => { pide.result.createObjectStore("tomas", { keyPath: "id" }); pide.result.createObjectStore("trozos", { keyPath: "clave" }); };
  pide.onsuccess = () => { pide.result.onclose = () => { abierta = null; }; ok(pide.result); }; pide.onerror = () => { abierta = null; no(pide.error ?? new Error("Este navegador no deja guardar la grabación.")); };
});
async function haz<T>(donde: "tomas" | "trozos", modo: IDBTransactionMode, que: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await base();
  return new Promise<T>((ok, no) => { const tx = db.transaction(donde, modo), pide = que(tx.objectStore(donde)); tx.oncomplete = () => ok(pide.result); tx.onerror = tx.onabort = () => no(tx.error ?? new Error("No queda sitio en el aparato.")); });
}
export const tomas = async (): Promise<Toma[]> => (await haz("tomas", "readonly", (s) => s.getAll() as IDBRequest<Toma[]>)).sort((a, b) => b.at - a.at);
export const guarda = async (t: Toma): Promise<void> => { await haz("tomas", "readwrite", (s) => s.put(t)); };
const rango = (toma: string, canal?: Canal) => { const de = canal ? `${toma}/${canal}/` : `${toma}/`; return IDBKeyRange.bound(de, de + "\uffff"); };
export async function borra(toma: string): Promise<void> { await haz("trozos", "readwrite", (s) => s.delete(rango(toma))); await haz("tomas", "readwrite", (s) => s.delete(toma)); }
export const apunta = async (toma: string, canal: Canal, n: number, datos: Blob | ArrayBuffer): Promise<void> => { await haz("trozos", "readwrite", (s) => s.put({ clave: clave(toma, canal, n), toma, datos } satisfies Trozo)); };
export const cuantos = (toma: string, canal: Canal): Promise<number> => haz("trozos", "readonly", (s) => s.count(rango(toma, canal)));
export const trozo = async (toma: string, canal: Canal, n: number): Promise<Blob | ArrayBuffer | null> => (await haz("trozos", "readonly", (s) => s.get(clave(toma, canal, n)) as IDBRequest<Trozo | undefined>))?.datos ?? null;
/** El vídeo entero de una de las dos caras. */
export async function pelicula(t: Toma, quien: Quien): Promise<Blob | null> {
  const de = t.video[quien]; if (!de) return null;
  const partes = await haz("trozos", "readonly", (s) => s.getAll(rango(t.id, `video-${quien}`)) as IDBRequest<Trozo[]>);
  return partes.length ? new Blob(partes.map((p) => p.datos), { type: de.tipo.split(";")[0]! }) : null;
}
/** Los primeros trozos de un vídeo: bastan para oír cómo empieza sin abrirlo entero. */
export async function principio(t: Toma, quien: Quien, n: number): Promise<Blob | null> {
  const partes = await haz("trozos", "readonly", (s) => s.getAll(rango(t.id, `video-${quien}`), n) as IDBRequest<Trozo[]>);
  return partes.length ? new Blob(partes.map((p) => p.datos)) : null;
}
/** Sitio libre en el aparato, en bytes; null si el navegador no lo dice. */
export async function sitio(): Promise<number | null> {
  try { await navigator.storage.persist?.(); const e = await navigator.storage.estimate(); return e.quota === undefined ? null : e.quota - (e.usage ?? 0); } catch { return null; }
}
