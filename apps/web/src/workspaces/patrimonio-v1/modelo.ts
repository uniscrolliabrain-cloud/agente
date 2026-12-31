// PATRIMONIO_V1 - junta lo de Drive y lo de la mediateca en una sola lista, y la filtra, ordena y agrupa. Sin pantalla.
import type { DriveItem } from "../../api/espacio";
import type { MediaItem } from "../../api/mediateca";
import { txt } from "../../i18n";

export type Tipo = "imagenes" | "videos" | "audio" | "documentos" | "otros";
export const TIPOS: readonly [Tipo, string][] = [["imagenes", txt("Imágenes")], ["videos", txt("Vídeos")], ["audio", txt("Audio")], ["documentos", txt("Documentos")], ["otros", txt("Otros")]];
export const nombreTipo = (t: Tipo) => TIPOS.find(([id]) => id === t)![1];
export interface Pieza {
  clave: string; id: string; origen: "drive" | "empresa"; nombre: string; mime: string; tipo: Tipo; es3d: boolean; bytes: number | null; at: string; creada: string;
  /** Dirección para verla. Las de Drive la piden al abrirse. */
  url: string | null; compartida: boolean; coleccion: string | null; etiquetas: string[]; de?: string | undefined;
}
export interface Filtro { tipo?: Tipo; coleccion?: string; etiqueta?: string; compartidas?: true }
export type Orden = "fecha" | "nombre" | "tamano";
export const ORDENES: readonly [Orden, string][] = [["fecha", txt("Fecha de modificación")], ["nombre", txt("Nombre")], ["tamano", txt("Tamaño")]];

export const extension = (nombre: string) => /\.([a-z0-9]{1,5})$/i.exec(nombre)?.[1]?.toLowerCase() ?? "";
const TRES_D = /^(?:glb|gltf|obj|stl|fbx|usdz|3mf|step|stp)$/, ESCRITO = /^(?:pdf|docx?|odt|rtf|txt|md|xlsx?|ods|csv|pptx?|odp)$/;
export function tipoDe(mime: string, nombre: string): Tipo {
  if (mime.startsWith("image/")) return "imagenes";
  if (mime.startsWith("video/")) return "videos";
  if (mime.startsWith("audio/")) return "audio";
  return mime === "application/pdf" || mime.startsWith("text/") || ESCRITO.test(extension(nombre)) ? "documentos" : "otros";
}
export const deDrive = (n: DriveItem): Pieza => ({ clave: `drive:${n.de ?? ""}:${n.id}`, id: n.id, origen: "drive", nombre: n.name, mime: n.mime, tipo: n.kind === "documento" ? "documentos" : tipoDe(n.mime, n.name), es3d: TRES_D.test(extension(n.name)), bytes: n.kind === "documento" ? null : n.size, at: n.updatedAt, creada: n.createdAt, url: null, compartida: !n.mio || Boolean(n.share && n.share.quien !== "nadie"), coleccion: null, etiquetas: [], de: n.de });
export const deEmpresa = (m: MediaItem): Pieza => ({ clave: `empresa:${m.id}`, id: m.id, origen: "empresa", nombre: m.title || m.name, mime: m.mimeType, tipo: tipoDe(m.mimeType, m.name), es3d: TRES_D.test(extension(m.name)), bytes: m.size, at: m.updatedAt, creada: m.createdAt, url: m.url, compartida: false, coleccion: m.collection, etiquetas: m.tags });

const llano = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
export const cumple = (p: Pieza, f: Filtro) => (!f.tipo || p.tipo === f.tipo) && (!f.coleccion || p.coleccion === f.coleccion) && (!f.etiqueta || p.etiquetas.includes(f.etiqueta)) && (!f.compartidas || p.compartida);
export function busca(piezas: readonly Pieza[], texto: string): Pieza[] {
  const palabras = llano(texto).split(/\s+/).filter(Boolean);
  return palabras.length ? piezas.filter((p) => { const t = llano(`${p.nombre} ${p.etiquetas.join(" ")}`); return palabras.every((w) => t.includes(w)); }) : [];
}
/** `baja`: lo más nuevo, lo más grande o la Z primero. */
export function ordena(piezas: readonly Pieza[], por: Orden, baja: boolean): Pieza[] {
  const signo = baja ? -1 : 1;
  return [...piezas].sort((a, b) => signo * (por === "nombre" ? a.nombre.localeCompare(b.nombre, "es", { numeric: true, sensitivity: "base" }) : por === "tamano" ? (a.bytes ?? 0) - (b.bytes ?? 0) : a.at.localeCompare(b.at)) || a.clave.localeCompare(b.clave));
}
export const cuantos = (n: number) => `${n.toLocaleString("es-ES")} ${n === 1 ? "elemento" : "elementos"}`;
export const diaLargo = (iso: string, ahora = new Date()) => { const d = new Date(iso); return d.toLocaleDateString("es-ES", { day: "numeric", month: "long", ...(d.getFullYear() === ahora.getFullYear() ? {} : { year: "numeric" }) }); };

export interface Nudo { id: string; nombre: string; cuantos: number; dibujo: Tipo | "etiqueta" | "compartido"; filtro: Filtro }
/** Los nudos salen solo de lo que hay: tipos, la etiqueta más usada y lo compartido. Seis como mucho. */
export function nudos(piezas: readonly Pieza[]): Nudo[] {
  const cuenta = (filtro: Filtro) => piezas.filter((p) => cumple(p, filtro)).length, usos = new Map<string, number>();
  for (const p of piezas) for (const e of new Set(p.etiquetas)) usos.set(e, (usos.get(e) ?? 0) + 1);
  const etiqueta = [...usos].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))[0]?.[0];
  const extra: Nudo[] = [...(etiqueta ? [{ id: "etiqueta", nombre: `#${etiqueta}`, cuantos: 0, dibujo: "etiqueta" as const, filtro: { etiqueta } }] : []), { id: "compartido", nombre: "Compartido", cuantos: 0, dibujo: "compartido" as const, filtro: { compartidas: true as const } }].map((n) => ({ ...n, cuantos: cuenta(n.filtro) })).filter((n) => n.cuantos);
  const tipos: Nudo[] = TIPOS.map(([id, nombre]) => ({ id, nombre, cuantos: cuenta({ tipo: id }), dibujo: id, filtro: { tipo: id } })).filter((n) => n.cuantos).sort((a, b) => b.cuantos - a.cuantos);
  return [...tipos.slice(0, 6 - extra.length), ...extra];
}
export interface Suceso { clave: string; at: string; que: "Guardado" | "Cambiado"; pieza: Pieza }
/** Lo guardado y lo último que cambió de cada pieza. Las versiones de en medio no se saben y no se inventan. */
export function historial(piezas: readonly Pieza[], tope = 60): [string, Suceso[]][] {
  const todo = piezas.flatMap((p): Suceso[] => [{ clave: `${p.clave}:g`, at: p.creada, que: "Guardado", pieza: p }, ...(Date.parse(p.at) - Date.parse(p.creada) > 60_000 ? [{ clave: `${p.clave}:c`, at: p.at, que: "Cambiado" as const, pieza: p }] : [])]).sort((a, b) => b.at.localeCompare(a.at)).slice(0, tope);
  const dias = new Map<string, Suceso[]>();
  for (const s of todo) { const dia = diaLargo(s.at); dias.set(dia, [...dias.get(dia) ?? [], s]); }
  return [...dias];
}
/** La clave con la que el servidor conoce el archivo: la misma para permisos, fichas y Neo. */
export const claveDe = (p: Pieza) => p.origen === "drive" ? `drive:${p.id}` : p.clave;
