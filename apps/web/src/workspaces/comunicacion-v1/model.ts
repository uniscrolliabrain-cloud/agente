// COMUNICACION_V1 - fechas, nombres y direcciones. Sin efectos ni imágenes.
import type { Folder, MailHome, MailPerson, MailThread, Split } from "../../api/correo";

export type View = { kind: "threads"; folder: Folder; split?: Split } | { kind: "drafts"; state: "por_aprobar" | "borrador" | "programado" };
export const TABS: { id: string; label: string; view: View }[] = [
  { id: "importante", label: "Importante", view: { kind: "threads", folder: "recibidos", split: "importante" } },
  { id: "aprobar", label: "Por aprobar", view: { kind: "drafts", state: "por_aprobar" } },
  { id: "otros", label: "Otros", view: { kind: "threads", folder: "recibidos", split: "otros" } },
  { id: "enviados", label: "Enviados", view: { kind: "threads", folder: "enviados" } },
];
export const MORE: { id: string; label: string; view: View }[] = [
  { id: "destacados", label: "Destacados", view: { kind: "threads", folder: "destacados" } },
  { id: "pospuestos", label: "Pospuestos", view: { kind: "threads", folder: "pospuestos" } },
  { id: "borradores", label: "Borradores", view: { kind: "drafts", state: "borrador" } },
  { id: "programados", label: "Programados", view: { kind: "drafts", state: "programado" } },
  { id: "archivo", label: "Archivo", view: { kind: "threads", folder: "archivo" } },
  { id: "spam", label: "Spam", view: { kind: "threads", folder: "spam" } },
  { id: "papelera", label: "Papelera", view: { kind: "threads", folder: "papelera" } },
];
export const placeOf = (id: string) => [...TABS, ...MORE].find((x) => x.id === id) ?? TABS[0]!;

const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY = 86_400_000;
/** «Hoy», «Ayer», «Esta semana» o el mes. */
export function dayGroup(iso: string, now = new Date()): string {
  const d = new Date(iso), days = Math.round((start(now) - start(d)) / DAY);
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  if (days < 7) return "Esta semana";
  const month = d.toLocaleDateString("es-ES", { month: "long", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
  return month.charAt(0).toLocaleUpperCase("es") + month.slice(1);
}
export function shortTime(iso: string, now = new Date()): string {
  const d = new Date(iso), days = Math.round((start(now) - start(d)) / DAY);
  if (days <= 1) return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  return days < 7 ? d.toLocaleDateString("es-ES", { weekday: "short" }) : d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}
export const fullTime = (iso: string) => new Date(iso).toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
export function grouped<T>(items: readonly T[], at: (item: T) => string, now = new Date()): { name: string; items: T[] }[] {
  const out: { name: string; items: T[] }[] = [];
  for (const item of items) { const name = dayGroup(at(item), now); if (out.at(-1)?.name === name) out.at(-1)!.items.push(item); else out.push({ name, items: [item] }); }
  return out;
}

export const nameOf = (p: MailPerson | undefined) => p?.name.trim() || p?.email.split("@")[0] || "Sin nombre";
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("es") ?? "").join("") || "?";
const TONES = ["#8b54c9", "#e08a5b", "#3d9488", "#5574c8", "#cc6f9c", "#b58a35", "#5f9e6e"];
/** La misma persona, siempre el mismo color. */
export const toneOf = (key: string) => TONES[[...key.toLowerCase()].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length]!;
export function peopleOf(t: MailThread): string {
  const names = t.people.map(nameOf);
  return names.length <= 1 ? names[0] ?? "Sin destinatario" : names.length === 2 ? `${names[0]} y ${names[1]}` : `${names[0]} y ${names.length - 1} más`;
}
/** De una lista escrita a mano a direcciones. Admite «Ana <ana@x.es>», comas, espacios y saltos de línea. */
export function readAddresses(text: string): { good: string[]; rest: string } {
  const good: string[] = [], rest: string[] = [];
  for (const part of text.replace(/[^<>,;\n]*<([^<>]+)>/g, " $1 ").split(/[\s,;]+/).filter(Boolean)) (/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(part) ? good : rest).push(part.toLowerCase());
  return { good: [...new Set(good)], rest: rest.join(" ") };
}
export const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`);

/** Cuándo volver a ver un correo o cuándo enviarlo. Horas de trabajo, en la hora de aquí. */
export function moments(now = new Date()): { label: string; hint: string; at: Date }[] {
  const on = (days: number, hour: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour), out: { label: string; at: Date }[] = [];
  if (now.getHours() < 17) out.push({ label: "Esta tarde", at: on(0, 18) });
  out.push({ label: "Mañana", at: on(1, 9) });
  const monday = ((8 - now.getDay()) % 7) || 7;
  if (monday > 1) out.push({ label: "El lunes", at: on(monday, 9) });
  out.push({ label: "Dentro de una semana", at: on(7, 9) });
  return out.map((x) => ({ ...x, hint: x.at.toLocaleString("es-ES", { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }));
}
/** El buzón desde el que se escribe: el elegido si puede enviar; si no, el propio. */
export function writingBox(home: MailHome, chosen: string | null) {
  const can = home.boxes.filter((b) => b.active);
  return can.find((b) => b.id === chosen && b.canSend) ?? can.find((b) => b.kind === "persona" && b.canSend) ?? can.find((b) => b.canSend) ?? can[0];
}
/** Lo que se le pide al asistente para arreglar un texto que ya está escrito. */
export const REWRITE = { Acortar: "Hazlo bastante más corto sin perder ningún dato.", Tono: "Hazlo más cercano y cálido, sin perder ningún dato.", Corregir: "Corrige solo las faltas y la puntuación. No cambies el estilo ni el contenido." } as const;
export const REWRITE_MAX = 1700;
export const rewriteOrder = (how: keyof typeof REWRITE, text: string) => `${REWRITE[how]} Devuelve este mismo correo ya cambiado, sin comentarios:\n\n${text}`;
