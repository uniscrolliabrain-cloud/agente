// VISTAS_CHAT_V1 - valores tal como se dicen. Nunca se enseña un identificador ni un objeto.
import { txt, local } from "../i18n";
const DAY = 86_400_000;
const relative = new Intl.RelativeTimeFormat(local(), { numeric: "auto" });
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** «hoy», «ayer», «hace 12 días»; a partir de un mes, la fecha. Lo que no es una fecha se deja como viene. */
export function ago(value: string | undefined, now = new Date()): string {
  if (!value) return "";
  const at = new Date(value);
  if (Number.isNaN(at.getTime())) return value;
  const days = Math.round((midnight(at) - midnight(now)) / DAY);
  return Math.abs(days) <= 30 ? relative.format(days, "day")
    : at.toLocaleDateString(local(), { day: "numeric", month: "short", ...(at.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
}
export function cellText(value: unknown, type = "text", now = new Date()): string {
  if (value === null || value === undefined || value === "" || typeof value === "object") return "—";
  if (typeof value === "boolean") return value ? txt("Sí") : txt("No");
  if (typeof value === "number") return value.toLocaleString(local());
  return type === "date" ? ago(String(value), now) : String(value);
}
