// La hora de cada persona: recuerda la zona de su navegador para que lo programado «a las 9» sea a sus 9.
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";

/** Sin zona conocida se usa la de la casa, la misma de los correos y avisos. */
export const ZONA_CASA = "Atlantic/Canary";
const KIND = "settings", ID = "reloj";
const HORA = 3_600_000;

/** Minutos que lleva de adelanto esa zona en ese momento. Se calcula una vez por hora y zona. */
const vistos = new Map<string, number>();
function adelanto(at: number, zona: string): number {
  const hora = Math.floor(at / HORA) * HORA, clave = `${zona} ${hora}`;
  let ms = vistos.get(clave);
  if (ms === undefined) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(hora).map((x) => [x.type, x.value]));
    ms = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute)) - hora;
    if (vistos.size > 5_000) vistos.clear();
    vistos.set(clave, ms);
  }
  return ms;
}
/** Lo que marca el reloj de esa zona, leído con los campos UTC de la fecha. */
export const enSuHora = (at: Date, zona: string): Date => zona === "UTC" ? at : new Date(at.getTime() + adelanto(at.getTime(), zona));
export const zonaOk = (zona: unknown): zona is string => {
  if (typeof zona !== "string" || zona.length > 64) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: zona }); return true; } catch { return false; }
};
type Db = Pick<Store | TenantScopedStore, "get" | "put">;
export const zonaDe = async (db: Db, owner: string): Promise<string> => {
  const row = await db.get<{ zona?: unknown }>(owner, KIND, ID);
  return zonaOk(row?.zona) ? row.zona : ZONA_CASA;
};
/** La dice el navegador al hablar; solo se escribe si cambia. */
export async function recuerdaZona(db: Db, owner: string, zona: unknown): Promise<void> {
  if (!zonaOk(zona) || (await db.get<{ zona?: unknown }>(owner, KIND, ID))?.zona === zona) return;
  await db.put(owner, KIND, { id: ID, zona });
}
