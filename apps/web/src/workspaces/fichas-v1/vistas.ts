// VISTAS_V1 - las cuentas que hay detrás de cada pantalla. Solo salen de lo apuntado; nada se inventa ni se estima en silencio.
import { hecho, impuestos, proxima, type Ficha, type ModuloId } from "@agente/domain/fichas";
import { local, txt } from "../../i18n";

export const HOY = () => new Date().toISOString().slice(0, 10);
const cents = (n: number) => Math.round(n * 100) / 100;
export const num = (v: unknown) => typeof v === "number" ? v : 0;
export const fecha = (f: Ficha, id: string): string | null => typeof f.datos[id] === "string" ? String(f.datos[id]) : null;
/** Días que faltan; negativo si ya pasó. */
export const faltan = (day: string, today = HOY()) => Math.round((Date.parse(day) - Date.parse(today)) / 864e5);
export const mas = (day: string, n: number) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
export function cuando(day: string, today = HOY()): string {
  const n = faltan(day, today);
  return n === 0 ? txt("hoy") : n === 1 ? txt("mañana") : n === -1 ? txt("ayer") : n < 0 ? txt("hace {n} días", { n: -n }) : n < 60 ? txt("en {n} días", { n }) : txt("en {n} meses", { n: Math.round(n / 30) });
}
export const corto = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(local(), { day: "numeric", month: "short" });
export const porFecha = (id: string) => (a: Ficha, b: Ficha) => (fecha(a, id) ?? "9999").localeCompare(fecha(b, id) ?? "9999");

/** IVA de un trimestre, por la fecha de la factura. Los borradores y las anuladas no cuentan. */
export interface Trimestre { id: string; cobrado: number; pagado: number; resultado: number; retenido: number; facturas: number; sinFecha: number }
export const trimestreDe = (day: string) => `${day.slice(0, 4)}-${Math.ceil(Number(day.slice(5, 7)) / 3)}`;
export const otroTrimestre = (id: string, by: number) => { const n = Number(id.slice(0, 4)) * 4 + Number(id.slice(5)) - 1 + by; return `${Math.floor(n / 4)}-${n % 4 + 1}`; };
export function iva(items: readonly Ficha[], id: string): Trimestre {
  const valen = items.filter((f) => !f.archivada && ["Pendiente", "Pagada"].includes(f.estado)), mine = valen.filter((f) => { const d = fecha(f, "fecha"); return d !== null && trimestreDe(d) === id; });
  const sum = (tipo: string, k: "iva" | "irpf") => cents(mine.filter((f) => f.datos.tipo === tipo).reduce((n, f) => n + impuestos(f.datos)[k], 0)), cobrado = sum("Emitida", "iva"), pagado = sum("Recibida", "iva");
  return { id, cobrado, pagado, resultado: cents(cobrado - pagado), retenido: sum("Emitida", "irpf"), facturas: mine.length, sinFecha: valen.filter((f) => !fecha(f, "fecha")).length };
}
/** Cuánto te deben según lo que lleva vencido. */
export const TRAMOS = [txt("Aún en plazo"), txt("Hasta 30 días"), txt("De 31 a 60"), txt("Más de 60")] as const;
export const tramo = (f: Ficha, today = HOY()): number => { const v = fecha(f, "vence"), n = v ? -faltan(v, today) : 0; return n <= 0 ? 0 : n <= 30 ? 1 : n <= 60 ? 2 : 3; };
export const antiguedad = (items: readonly Ficha[], today = HOY()) => TRAMOS.map((nombre, i) => { const own = items.filter((f) => tramo(f, today) === i); return { nombre, cuantos: own.length, euros: cents(own.reduce((n, f) => n + num(f.datos.importe), 0)) }; });
/** El dinero día a día: lo que hay hoy y lo previsto. Lo previsto que ya pasó cuenta hoy; lo que no tiene fecha se dice aparte. */
export interface Punto { dia: string; saldo: number; que: string[] }
export function caja(items: readonly Ficha[], today = HOY()): { puntos: Punto[]; peor: Punto; sinFecha: number } {
  const signo = (f: Ficha) => f.datos.tipo === "Entra" ? num(f.datos.importe) : f.datos.tipo === "Sale" ? -num(f.datos.importe) : 0, live = items.filter((f) => !f.archivada);
  let saldo = cents(live.filter((f) => f.estado === "Hecho").reduce((n, f) => n + signo(f), 0));
  const puntos: Punto[] = [{ dia: today, saldo, que: [txt("Lo que hay hoy")] }], next = live.filter((f) => f.estado === "Previsto"), dated = next.filter((f) => fecha(f, "fecha")).sort(porFecha("fecha"));
  for (const f of dated) {
    const d = fecha(f, "fecha")!, dia = d < today ? today : d, last = puntos.at(-1)!; saldo = cents(saldo + signo(f));
    if (last.dia === dia && puntos.length > 1) { last.saldo = saldo; last.que.push(f.nombre); } else puntos.push({ dia, saldo, que: [f.nombre] });
  }
  return { puntos, peor: puntos.reduce((a, b) => b.saldo < a.saldo ? b : a), sinFecha: next.length - dated.length };
}
/** Gastos de un mes por tipo, y los últimos seis meses. Lo rechazado no cuenta. */
export function gastos(items: readonly Ficha[], mes: string) {
  const valen = items.filter((f) => !f.archivada && f.estado !== "Rechazado"), de = (f: Ficha) => (fecha(f, "fecha") ?? f.creada).slice(0, 7), sum = (list: readonly Ficha[]) => cents(list.reduce((n, f) => n + num(f.datos.importe), 0));
  const mine = valen.filter((f) => de(f) === mes), tipos = [...new Set(mine.map((f) => String(f.datos.tipo ?? "Otros")))].map((tipo) => ({ tipo, euros: sum(mine.filter((f) => String(f.datos.tipo ?? "Otros") === tipo)) })).sort((a, b) => b.euros - a.euros);
  const meses = Array.from({ length: 6 }, (_, i) => { const d = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)) - 6 + i, 1)).toISOString().slice(0, 7); return { mes: d, euros: sum(valen.filter((f) => de(f) === d)) }; });
  return { total: sum(mine), tipos, meses, items: mine };
}
/** Lo que falta para la meta y a qué paso hay que ir. */
export function ritmo(va: number, meta: number, fin: string | null, today = HOY()): string | null {
  const left = meta - va; if (!(meta > 0) || left <= 0 || !fin) return null;
  const days = faltan(fin, today); if (days <= 0) return null;
  const per = left / days, say = (n: number) => (n < 10 ? Math.ceil(n * 10 - 1e-9) / 10 : Math.ceil(n - 1e-9)).toLocaleString(local());
  return per >= 1 || days < 14 ? txt("{cantidad} al día para llegar", { cantidad: say(per) }) : txt("{cantidad} por semana para llegar", { cantidad: say(per * 7) });
}
/** Qué toca en cada mes, contando las veces que se repite. */
export function calendario(modulo: ModuloId, items: readonly Ficha[], meses = 12, today = HOY()): { mes: string; toca: { ficha: Ficha; dia: string }[] }[] {
  const out = Array.from({ length: meses }, (_, i) => ({ mes: new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1 + i, 1)).toISOString().slice(0, 7), toca: [] as { ficha: Ficha; dia: string }[] }));
  for (const ficha of items) {
    let dia = fecha(ficha, "toca");
    for (let i = 0; dia && i < 400; i++) {
      const at = dia < today ? today : dia, box = out.find((m) => m.mes === at.slice(0, 7)); if (!box && at.slice(0, 7) > out.at(-1)!.mes) break;
      if (box && !box.toca.some((x) => x.ficha === ficha)) box.toca.push({ ficha, dia });
      dia = dia < today ? hecho(modulo, ficha, today).datos.toca as string | null ?? null : proxima(ficha.datos.cada, dia);
    }
  }
  for (const m of out) m.toca.sort((a, b) => a.dia.localeCompare(b.dia));
  return out;
}
/** Lunes de la semana de ese día. */
export const lunes = (day: string) => mas(day, -((new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Por dónde va un contrato, de 0 a 1. */
export const recorrido = (f: Ficha, today = HOY()): number | null => { const a = fecha(f, "inicio"), b = fecha(f, "fin"); return a && b && b > a ? Math.max(0, Math.min(1, faltan(today, a) / faltan(b, a))) : null; };
