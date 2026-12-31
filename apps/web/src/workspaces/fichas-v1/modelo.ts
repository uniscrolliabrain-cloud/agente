// FICHAS_V1 - leer y escribir los datos como los escribiría una persona.
import { despues, impuestos, MODULOS, type Campo, type Ficha, type Modulo, type Valor } from "@agente/domain/fichas";
import { local, txt, txtDato } from "../../i18n";

export const euros = (n: number) => n.toLocaleString(local(), { style: "currency", currency: "EUR", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, useGrouping: "always" as never });
/** «1.200,50», «1200.5» y «30 €» son números. Lo que no se entiende es null. */
export function numero(text: string): number | null {
  let t = text.replace(/[\s€]/g, "");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replaceAll(".", "").replace(",", "."); else t = t.replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
export function escrito(campo: Campo, value: Valor | undefined, clientes: ReadonlyMap<string, string>): string {
  if (value === undefined) return "";
  if (campo.tipo === "euros") return euros(Number(value));
  if (campo.tipo === "numero") return Number(value).toLocaleString(local());
  if (campo.tipo === "fecha") return new Date(`${value}T12:00:00`).toLocaleDateString(local(), { day: "numeric", month: "short", year: "numeric" });
  if (campo.tipo === "cliente") return clientes.get(String(value)) ?? txt("Un cliente que ya no está");
  return String(value);
}
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function busca(items: readonly Ficha[], text: string): Ficha[] {
  const words = plain(text).split(/\s+/).filter(Boolean);
  return items.filter((f) => { const all = plain([f.nombre, f.estado, ...Object.values(f.datos)].join(" ")); return words.every((w) => all.includes(w)); });
}
export function total(m: Modulo, items: readonly Ficha[]): number | null {
  if (m.id === "facturas") return null; // arriba salen lo que te deben y lo que debes
  return m.suma ? items.reduce((n, f) => n + (typeof f.datos[m.suma!] === "number" ? Number(f.datos[m.suma!]) : 0), 0) : null;
}
export function csv(m: Modulo, items: readonly Ficha[], clientes: ReadonlyMap<string, string>): string {
  // Lo que empieza por =, +, - o @ se lee como texto: en Excel sería una fórmula.
  const safe = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
  const cell = (c: Campo, v: Valor | undefined) => typeof v === "number" ? String(v).replace(".", ",") : safe(c.tipo === "fecha" ? String(v ?? "") : escrito(c, v, clientes));
  return "\ufeff" + [[txtDato(m.titulo), txt("Estado"), ...m.campos.map((c) => txtDato(c.nombre))].map(safe), ...items.map((f) => [safe(f.nombre), safe(txtDato(f.estado)), ...m.campos.map((c) => cell(c, f.datos[c.id]))])].map((row) => row.join(";")).join("\r\n");
}
export type Borrador = Record<string, string>;
export const borrador = (m: Modulo, f?: Pick<Ficha, "datos">): Borrador => Object.fromEntries(m.campos.map((c) => { const v = f?.datos[c.id]; return [c.id, v === undefined ? "" : typeof v === "number" ? String(v).replace(".", ",") : v]; }));
/** Solo lo que ha cambiado, listo para guardar. Si algo no se entiende, dice qué. */
export function cambios(m: Modulo, before: Borrador, now: Borrador): { datos: Record<string, Valor | null> } | { mal: string } {
  const datos: Record<string, Valor | null> = {};
  for (const c of m.campos) {
    const text = (now[c.id] ?? "").trim();
    if (text === (before[c.id] ?? "").trim()) continue;
    if (!text) { datos[c.id] = null; continue; }
    if (c.tipo === "euros" || c.tipo === "numero") { const n = numero(text); if (n === null) return { mal: txt("Escribe un número en «{campo}»", { campo: txtDato(c.nombre) }) }; datos[c.id] = n; } else datos[c.id] = text;
  }
  return { datos };
}
/** Los estados que esta persona puede poner desde donde está. */
export function puede(m: Modulo, dirige: boolean, actual: string, estado: string): boolean {
  if (estado === actual || dirige) return true;
  if (m.decide.includes(actual)) return m.tras?.[actual]?.includes(estado) ?? false;
  const after = despues(m); return !m.decide.includes(estado) && after.includes(actual) === after.includes(estado);
}
/** Un mensaje listo para enviar. Lo envía la persona desde su correo o su WhatsApp. */
export function mensaje(m: Modulo, f: Ficha): string | null {
  const d = f.datos;
  if (m.id === "cobros") return txt("Hola: te recuerdo el pago de «{nombre}»{importe}{vence}.{enlace} Gracias.", { nombre: f.nombre, importe: typeof d.importe === "number" ? txt(", {cantidad}", { cantidad: euros(d.importe) }) : "", vence: typeof d.vence === "string" ? txt(", para el {fecha}", { fecha: dia(d.vence) }) : "", enlace: d.enlace ? txt(" Puedes pagarlo aquí: {enlace}", { enlace: String(d.enlace) }) : "" });
  if (m.id === "posventa") return txt("Hola: ¿qué tal te va con «{nombre}»?", { nombre: f.nombre });
  if (m.id === "atencion") return typeof d.respuesta === "string" ? d.respuesta : txt("Hola: te escribo por «{nombre}».", { nombre: f.nombre });
  if (m.id === "seleccion") return txt("Hola, {nombre}: te escribo por tu candidatura{puesto}.", { nombre: f.nombre, puesto: typeof d.puesto === "string" ? txt(" para {puesto}", { puesto: d.puesto }) : "" });
  return null;
}
const dia = (v: string) => new Date(`${v}T12:00:00`).toLocaleDateString(local(), { day: "numeric", month: "long" });
/** Para WhatsApp: un móvil o fijo de aquí sin prefijo es de España. */
export const internacional = (tel: string) => { const n = tel.replace(/[^+\d]/g, "").replace(/^00/, "+"); return n.startsWith("+") ? n.slice(1) : n.length === 9 ? `34${n}` : n; };
export { impuestos, MODULOS };
