// Qué es un archivo de verdad: su identidad, su huella, el tipo que dicen sus bytes (no su nombre) y si está repetido.
import { createHash } from "node:crypto";

/** `id` es de Agntia y no cambia nunca. El de Damask va aparte: se puede cambiar de almacén sin perder nada. */
export interface Activo { id: string; nombre: string; mime: string; bytes: number; huella: string; carpeta: string | null; colecciones: string[]; creado: string; cambiado: string; origen: string; enDamask?: { instancia: string; espacio: string; activo: string } }
export const huellaDe = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

const ascii = (b: Uint8Array, desde: number, hasta: number) => String.fromCharCode(...b.subarray(desde, hasta));
/** El tipo por los primeros bytes. `null`: no se reconoce, y se trata como descarga sin abrir. */
export function tipoReal(b: Uint8Array): string | null {
  const x = (...n: number[]) => b.length >= n.length && n.every((v, i) => b[i] === v);
  if (ascii(b, 0, 5) === "%PDF-") return "application/pdf";
  if (x(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (x(0xff, 0xd8, 0xff)) return "image/jpeg";
  if (/^GIF8[79]a$/.test(ascii(b, 0, 6))) return "image/gif";
  if (ascii(b, 0, 4) === "RIFF") return ({ WEBP: "image/webp", "WAVE": "audio/wav", "AVI ": "video/x-msvideo" } as Record<string, string>)[ascii(b, 8, 12)] ?? null;
  if (ascii(b, 4, 8) === "ftyp") { const m = ascii(b, 8, 12); return /^(?:heic|heix|mif1)$/.test(m) ? "image/heic" : m === "avif" ? "image/avif" : m === "qt  " ? "video/quicktime" : m.startsWith("M4A") ? "audio/mp4" : "video/mp4"; }
  if (x(0x1a, 0x45, 0xdf, 0xa3)) return "video/webm";
  if (ascii(b, 0, 4) === "OggS") return "audio/ogg";
  if (ascii(b, 0, 3) === "ID3" || (b[0] === 0xff && ((b[1] ?? 0) & 0xe6) === 0xe2)) return "audio/mpeg";
  if (x(0x50, 0x4b, 0x03, 0x04)) return "application/zip";
  if (ascii(b, 0, 4) === "glTF") return "model/gltf-binary";
  if (x(0x4d, 0x5a) || x(0x7f, 0x45, 0x4c, 0x46)) return "application/x-executable";
  return null;
}
const DE_ZIP = /^application\/(?:vnd\.openxmlformats-|vnd\.oasis\.|epub\+zip|zip$)/;
/** ¿Dice el nombre lo mismo que los bytes? Un programa con nombre de foto se para aquí. */
export function comprueba(dicho: string, b: Uint8Array): { vale: boolean; real: string | null; motivo: string } {
  const real = tipoReal(b);
  if (real === "application/x-executable") return { vale: false, real, motivo: "Es un programa, no un documento." };
  if (!real) return /^(?:text\/|application\/(?:json|xml|octet-stream))/.test(dicho) ? { vale: true, real, motivo: "" } : { vale: false, real, motivo: "No es lo que dice su nombre, o está roto." };
  const familia = (m: string) => m.split("/")[0], vale = real === dicho || (real === "application/zip" && DE_ZIP.test(dicho)) || (/^(?:video|audio)$/.test(familia(real)!) && /^(?:video|audio)\//.test(dicho));
  return { vale, real, motivo: vale ? "" : `Dice ser ${dicho}, pero es ${real}.` };
}
/** Los mismos bytes con nombres distintos. */
export const repetidos = (xs: readonly Activo[]): Activo[][] => { const m = new Map<string, Activo[]>(); for (const a of xs) m.set(a.huella, [...(m.get(a.huella) ?? []), a]); return [...m.values()].filter((g) => g.length > 1).map((g) => g.sort((a, b) => a.creado.localeCompare(b.creado) || a.id.localeCompare(b.id))); };
/** Antes de unir un archivo con uno de Damask: ninguno de los dos puede estar ya unido a otro. */
export function puedeUnirse(xs: readonly Activo[], id: string, d: NonNullable<Activo["enDamask"]>): boolean {
  const mismo = (o: Activo["enDamask"]) => o?.instancia === d.instancia && o.espacio === d.espacio && o.activo === d.activo, suyo = xs.find((a) => a.id === id);
  return Boolean(suyo) && (!suyo!.enDamask || mismo(suyo!.enDamask)) && !xs.some((a) => a.id !== id && mismo(a.enDamask));
}
