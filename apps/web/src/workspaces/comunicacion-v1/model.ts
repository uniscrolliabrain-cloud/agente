// COMUNICACION_V1 - fechas, nombres y direcciones. Sin efectos ni imágenes.
import type { Folder, MailPerson, MailThread, Split } from "../../api/correo";
import { local, txt } from "../../i18n";

export type View = { kind: "threads"; folder: Folder; split?: Split } | { kind: "drafts"; state: "por_aprobar" | "borrador" | "programado" };
export const TABS: { id: string; label: string; view: View }[] = [
  { id: "importante", label: txt("Importante"), view: { kind: "threads", folder: "recibidos", split: "importante" } },
  { id: "aprobar", label: txt("Por aprobar"), view: { kind: "drafts", state: "por_aprobar" } },
  { id: "otros", label: txt("Otros"), view: { kind: "threads", folder: "recibidos", split: "otros" } },
  { id: "enviados", label: txt("Enviados"), view: { kind: "threads", folder: "enviados" } },
];
export const MORE: { id: string; label: string; view: View }[] = [
  { id: "destacados", label: txt("Destacados"), view: { kind: "threads", folder: "destacados" } },
  { id: "pospuestos", label: txt("Pospuestos"), view: { kind: "threads", folder: "pospuestos" } },
  { id: "borradores", label: txt("Borradores"), view: { kind: "drafts", state: "borrador" } },
  { id: "programados", label: txt("Programados"), view: { kind: "drafts", state: "programado" } },
  { id: "archivo", label: txt("Archivo"), view: { kind: "threads", folder: "archivo" } },
  { id: "spam", label: txt("Spam"), view: { kind: "threads", folder: "spam" } },
  { id: "papelera", label: txt("Papelera"), view: { kind: "threads", folder: "papelera" } },
];
export const placeOf = (id: string) => [...TABS, ...MORE].find((x) => x.id === id) ?? TABS[0]!;

const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY = 86_400_000;
/** «Hoy», «Ayer», «Esta semana» o el mes. */
export function dayGroup(iso: string, now = new Date()): string {
  const d = new Date(iso), days = Math.round((start(now) - start(d)) / DAY);
  if (days <= 0) return txt("Hoy");
  if (days === 1) return txt("Ayer");
  if (days < 7) return txt("Esta semana");
  const month = d.toLocaleDateString(local(), { month: "long", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
  return month.charAt(0).toLocaleUpperCase("es") + month.slice(1);
}
export function shortTime(iso: string, now = new Date()): string {
  const d = new Date(iso), days = Math.round((start(now) - start(d)) / DAY);
  if (days <= 1) return d.toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });
  return days < 7 ? d.toLocaleDateString(local(), { weekday: "short" }) : d.toLocaleDateString(local(), { day: "numeric", month: "short" });
}
export const fullTime = (iso: string) => new Date(iso).toLocaleString(local(), { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
export function grouped<T>(items: readonly T[], at: (item: T) => string, now = new Date()): { name: string; items: T[] }[] {
  const out: { name: string; items: T[] }[] = [];
  for (const item of items) { const name = dayGroup(at(item), now); if (out.at(-1)?.name === name) out.at(-1)!.items.push(item); else out.push({ name, items: [item] }); }
  return out;
}

export const nameOf = (p: MailPerson | undefined) => p?.name.trim() || p?.email.split("@")[0] || txt("Sin nombre");
export const initials = (name: string) => name.split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("es") ?? "").join("") || "?";
const TONES = ["#8b54c9", "#e08a5b", "#3d9488", "#5574c8", "#cc6f9c", "#b58a35", "#5f9e6e"];
/** La misma persona, siempre el mismo color. */
export const toneOf = (key: string) => TONES[[...key.toLowerCase()].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length]!;
export function peopleOf(t: MailThread): string {
  const names = t.people.map(nameOf);
  return names.length <= 1 ? names[0] ?? txt("Sin destinatario") : names.length === 2 ? txt("{a} y {b}", { a: names[0]!, b: names[1]! }) : txt("{nombre} y {n} más", { nombre: names[0]!, n: names.length - 1 });
}
export const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toLocaleString(local(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`);

/** Cuándo volver a ver un correo o cuándo enviarlo. Horas de trabajo, en la hora de aquí. */
export function moments(now = new Date()): { label: string; hint: string; at: Date }[] {
  const on = (days: number, hour: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour), out: { label: string; at: Date }[] = [];
  if (now.getHours() < 17) out.push({ label: txt("Esta tarde"), at: on(0, 18) });
  out.push({ label: txt("Mañana"), at: on(1, 9) });
  const monday = ((8 - now.getDay()) % 7) || 7;
  if (monday > 1 && monday < 7) out.push({ label: txt("El lunes"), at: on(monday, 9) });
  out.push({ label: txt("Dentro de una semana"), at: on(7, 9) });
  return out.map((x) => ({ ...x, hint: x.at.toLocaleString(local(), { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) }));
}
