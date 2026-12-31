// DRIVE_V1 - lo que no depende de la pantalla.
import type { DriveItem } from "../../api/espacio";
import { txt, local } from "../../i18n";

export type Look = "carpeta" | "documento" | "pdf" | "foto" | "video" | "audio" | "texto" | "otro";
export const lookOf = (n: Pick<DriveItem, "kind" | "mime">): Look => n.kind !== "archivo" ? n.kind : n.mime === "application/pdf" ? "pdf" : /^image\/(?:png|jpeg|webp|gif|avif)$/.test(n.mime) ? "foto" : n.mime.startsWith("video/") ? "video" : n.mime.startsWith("audio/") ? "audio" : /^text\/(?:plain|csv|markdown)$/.test(n.mime) ? "texto" : "otro";
export const sizeOf = (bytes: number): string => { for (const [unit, name, digits] of [[1024 ** 3, "GB", 1], [1024 ** 2, "MB", 1], [1024, "KB", 0]] as const) if (bytes >= unit) return `${(bytes / unit).toLocaleString(local(), { maximumFractionDigits: digits })} ${name}`; return `${bytes} bytes`; };
export const dayOf = (iso: string, now = new Date()): string => {
  const d = new Date(iso), days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86_400_000);
  if (days <= 0) return txt("hoy, {hora}", { hora: d.toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" }) });
  return days === 1 ? txt("ayer") : d.toLocaleDateString(local(), { day: "numeric", month: "short", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
};
export const lineOf = (n: DriveItem): string => [n.kind === "archivo" ? sizeOf(n.size) : n.kind === "documento" ? txt("Documento") : txt("Carpeta"), dayOf(n.updatedAt), n.mio ? n.share && n.share.quien !== "nadie" ? txt("compartido") : "" : txt("de otra persona")].filter(Boolean).join(" · ");
/** Carpetas primero y, dentro de cada grupo, como contaría una persona: 2 antes que 10. */
export const sorted = (items: DriveItem[]): DriveItem[] => [...items].sort((a, b) => Number(b.kind === "carpeta") - Number(a.kind === "carpeta") || a.name.localeCompare(b.name, "es", { numeric: true, sensitivity: "base" }));
export const freshName = (name: string, taken: string[]): string => { const used = new Set(taken.map((x) => x.toLowerCase())); let out = name; for (let i = 2; used.has(out.toLowerCase()); i++) out = `${name} ${i}`; return out; };
/** Una versión nueva es el mismo archivo cambiado: mismo tipo y hasta 100 MB. Vacío si vale; si no, lo que se le dice a la persona. */
const mismo: Record<string, string> = { jpeg: "jpg", htm: "html", tiff: "tif" }, finDe = (name: string) => { const f = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? ""; return mismo[f] ?? f; };
export const valeComoVersion = (name: string, file: Pick<File, "name" | "size">): string =>
  finDe(name) !== finDe(file.name) ? txt("Tiene que ser del mismo tipo{tipo}. Si es otra cosa, súbela como archivo nuevo.", { tipo: finDe(name) ? `: .${finDe(name)}` : "" }) : file.size > 100 * 1024 * 1024 ? txt("Una versión puede pesar hasta 100 MB.") : !file.size ? txt("Ese archivo está vacío.") : "";
