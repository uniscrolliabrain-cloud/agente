// GESTORIA_FICHAS_V1 - el repaso de la gestoría dentro de cada aplicación. La pantalla solo dice dónde está: las cuentas
// salen de las fichas que esa persona puede ver, y aquí se decide qué capacidad se usa. Solo lee y calcula; no presenta nada.
import { randomUUID } from "node:crypto";
import { Hono, type Context } from "hono";
import { impuestos, MODULO_IDS, type Ficha, type ModuloId } from "../../../packages/domain/src/fichas.ts";
import { createGestoriaCapabilityPackage, resolveGestoriaHostPortsFromEnv, type GestoriaHostPorts } from "./engine/capabilities/gestoria-package.ts";
import { AppError } from "./errors.ts";
import type { Fichas, QuienEs } from "./fichas.ts";
import { RateLimiter } from "./rate-limit.ts";

type Obj = Record<string, unknown>;
export interface Linea { texto: string; valor?: string; mira?: boolean }
export interface Repaso { titulo: string; lineas: Linea[]; nota: string }
interface Paso { titulo: string; cap: string; entrada: Obj; lee: (r: Obj) => Linea[] }
export type Corre = (tenantId: string, actorId: string, cap: string, input: Obj, signal: AbortSignal) => Promise<Obj>;

const n = (v: unknown) => typeof v === "number" ? v : 0, s = (v: unknown) => typeof v === "string" ? v : "", dinero = (v: unknown) => Number(v).toLocaleString("es-ES", { style: "currency", currency: "EUR", useGrouping: "always" as never });
const filas = (v: unknown): Obj[] => Array.isArray(v) ? v.filter((x): x is Obj => typeof x === "object" && x !== null) : [];
const dia = (v: string) => v.split("-").reverse().join("/");
const TRAMO: Record<string, string> = { no_vencidas: "Aún en plazo", "1_30": "Hasta 30 días tarde", "31_60": "De 31 a 60 días", "61_90": "De 61 a 90 días", mas_90: "Más de 90 días" };
const TOCA: Record<string, string> = { proximo_vencer: "Aviso amable, vence pronto", vencido_1_15: "Recordatorio amable", vencido_16_30: "Recordatorio serio, con la factura", vencido_mas_30: "Míralo con tu asesoría" };
const CLAUSULA: Record<string, string> = { partes: "Con quién", objeto: "Qué se hace", precio: "Precio", duracion: "Cuándo acaba" };

const pendientes = (list: Obj[], hoy: string): Paso[] => list.length ? [
  { titulo: "Lo que te deben", cap: "gestoria.cobro.antiguedad", entrada: { facturas: list, fecha_corte: hoy }, lee: (r) => Object.entries(r.tramos as Obj).filter(([, v]) => Number(v) > 0).map(([k, v]) => ({ texto: TRAMO[k] ?? k, valor: dinero(v), mira: k !== "no_vencidas" })) },
  { titulo: "Qué hacer con cada uno", cap: "gestoria.cobro.recordatorios", entrada: { facturas: list, fecha_corte: hoy }, lee: (r) => filas(r.plan).slice(0, 12).map((x) => ({ texto: s(x.factura) || s(x.cliente), valor: TOCA[s(x.tramo)] ?? "", mira: n(x.dias_vencido) > 15 })) },
] : [];
const OBLIGA: Record<string, string> = { fiscal: "Impuestos", accounting: "Cuentas", corporate: "Sociedad", labour: "Trabajo", privacy: "Datos personales" };
const obligaciones: Paso = { titulo: "Lo que te puede tocar", cap: "gestoria.fiscal.calendario", entrada: {}, lee: (r) => filas(r.obligations).filter((o) => o.applicability === "applies" || o.applicability === "needs_facts").slice(0, 14)
  .map((o) => ({ texto: s(o.title), valor: o.applicability === "needs_facts" ? "Faltan datos de tu empresa" : s(o.due_date) ? dia(s(o.due_date)) : OBLIGA[s(o.category)] ?? "Revisar", mira: o.applicability === "needs_facts" })) };

/** Qué se le pide a la gestoría en cada sitio. Los módulos que no están aquí no tienen repaso. */
export const REPASOS: Partial<Record<ModuloId, (items: Ficha[], hoy: string) => Paso[]>> = {
  cobros: (all, hoy) => pendientes(all.filter((f) => ["Pendiente", "Reclamado"].includes(f.estado) && s(f.datos.vence)).slice(0, 500).map((f) => ({ cliente: f.nombre, factura: f.nombre.slice(0, 60), importe: n(f.datos.importe), vencimiento: s(f.datos.vence) })), hoy),
  facturas: (all, hoy) => [...pendientes(all.filter((f) => f.estado === "Pendiente" && f.datos.tipo === "Emitida" && s(f.datos.vence)).slice(0, 500).map((f) => ({ cliente: f.nombre, factura: (s(f.datos.numero) || f.nombre).slice(0, 60), importe: Math.max(0, impuestos(f.datos).total), vencimiento: s(f.datos.vence) })), hoy), obligaciones],
  tesoreria: (all) => { const of = (estado: string, tipo: string) => all.filter((f) => f.estado === estado && f.datos.tipo === tipo).map((f) => n(f.datos.importe)), sum = (l: number[]) => l.reduce((a, b) => a + b, 0);
    return [{ titulo: "Cómo acabas", cap: "gestoria.contabilidad.caja_prevision", entrada: { saldo_inicial: Math.round((sum(of("Hecho", "Entra")) - sum(of("Hecho", "Sale"))) * 100) / 100, entradas: of("Previsto", "Entra").slice(0, 2000), salidas: of("Previsto", "Sale").slice(0, 2000) },
      lee: (r) => [{ texto: "Tienes", valor: dinero(r.saldo_inicial) }, { texto: "Va a entrar", valor: dinero(r.total_entradas) }, { texto: "Va a salir", valor: dinero(r.total_salidas) }, { texto: "Te queda", valor: dinero(r.saldo_final_previsto), mira: r.necesidad_financiacion === true }] }]; },
  gastos: (all) => { const list = all.filter((f) => f.estado !== "Rechazado").slice(0, 60); return list.length ? [{ titulo: "En qué cuenta va cada gasto", cap: "gestoria.contabilidad.gasto_clasificar", entrada: { conceptos: list.map((f) => ({ concepto: [f.nombre, s(f.datos.tipo)].filter(Boolean).join(" - ").slice(0, 300), importe: n(f.datos.importe) })) },
    lee: (r) => filas(r.propuestas).map((x, i) => ({ texto: list[i]?.nombre ?? s(x.concepto), valor: x.cuenta_propuesta ? `${s(x.cuenta_propuesta)} · ${s(x.nombre_cuenta)}` : "Míralo tú", mira: !x.cuenta_propuesta })) }] : []; },
  contratos: (all) => all.filter((f) => f.estado !== "Terminado").slice(0, 8).map((f) => ({ titulo: f.nombre, cap: "gestoria.legal.contrato_checklist", entrada: { partes: s(f.datos.con), objeto: f.nombre, precio: f.datos.importe === undefined ? "" : String(f.datos.importe), duracion: s(f.datos.fin) },
    lee: (r) => { const missing = Array.isArray(r.faltan) ? r.faltan.map((x) => CLAUSULA[String(x)] ?? String(x)) : []; return missing.length ? missing.map((texto) => ({ texto, valor: "Falta en la ficha", mira: true })) : [{ texto: "Lo básico está apuntado", valor: "Bien" }]; } })),
  personal: (all) => all.some((f) => f.estado === "Por entrar") ? [{ titulo: "Antes de que entre alguien", cap: "gestoria.laboral.contrato_checklist", entrada: { tipo_contrato: "indefinido" }, lee: (r) => filas(r.checklist).map((x) => ({ texto: s(x.item), valor: "Revisar" })) }] : [],
  inventario: (all) => all.filter((f) => f.estado !== "Retirado" && typeof f.datos.cantidad === "number" && typeof f.datos.minimo === "number" && f.datos.cantidad <= f.datos.minimo && f.datos.minimo > 0).slice(0, 8).map((f) => ({ titulo: f.nombre, cap: "odoo.stock.reorder", entrada: { stock_actual: f.datos.cantidad, stock_minimo: f.datos.minimo, stock_maximo: n(f.datos.minimo) * 2 },
    lee: (r) => [{ texto: "Pide, para tener el doble del mínimo", valor: Number(r.cantidad_a_pedir).toLocaleString("es-ES"), mira: true }] })),
  tienda: (all) => { const list = all.filter((f) => f.estado === "A la venta" && f.datos.iva !== "Incluido" && n(f.datos.precio) > 0 && typeof f.datos.coste === "number").slice(0, 60); return list.length ? [{ titulo: "Lo que ganas con cada uno", cap: "odoo.sale.margin", entrada: { lineas: list.map((f) => ({ cantidad: 1, precio_unitario: f.datos.precio, coste_unitario: f.datos.coste })) },
    lee: (r) => filas(r.lineas).map((x, i) => ({ texto: list[i]?.nombre ?? "", valor: dinero(x.margen), mira: Number(x.margen) <= 0 })) }] : []; },
  cumplimiento: () => [obligaciones],
};
const NOTA = "Es una ayuda para prepararte. No presenta nada ni sustituye a tu asesoría.";
/** Una cuenta que falla no tumba las demás, pero se dice. */
export async function repasa(modulo: ModuloId, items: Ficha[], corre: (cap: string, input: Obj) => Promise<Obj>, hoy = new Date().toISOString().slice(0, 10)): Promise<Repaso[]> {
  const pasos = REPASOS[modulo]?.(items.filter((f) => !f.archivada), hoy) ?? [], out: Repaso[] = [];
  for (let i = 0; i < pasos.length; i += 4) out.push(...await Promise.all(pasos.slice(i, i + 4).map(async (p): Promise<Repaso> => { try { return { titulo: p.titulo, lineas: p.lee(await corre(p.cap, p.entrada)), nota: "" }; } catch { return { titulo: p.titulo, lineas: [], nota: "Esto no se ha podido calcular ahora." }; } })));
  return out;
}
/** Sin conexión con la gestoría devuelve nulo, y las pantallas no enseñan el botón. */
export function conectaGestoria(ports: GestoriaHostPorts | undefined): { unida: (tenantId: string) => boolean; corre: Corre } | null {
  if (!ports) return null;
  const { executors } = createGestoriaCapabilityPackage(ports);
  return { unida: (tenantId) => Object.hasOwn(ports.bindings, tenantId), corre: async (tenantId, actorId, cap, input, signal) => {
    const r = await executors[cap]!(input, { tenantId, actorId, idempotencyKey: randomUUID(), signal } as Parameters<(typeof executors)[string]>[1]) as { output: { result: Obj } };
    return r.output.result;
  } };
}
export function gestoriaDelEntorno(env: Record<string, string | undefined> = process.env) { try { return conectaGestoria(resolveGestoriaHostPortsFromEnv(env)); } catch { return null; } }
export function gestoriaRoutes(fichas: Fichas, quienEs: QuienEs, gestoria: ReturnType<typeof conectaGestoria>) {
  type Env = { Variables: { owner: string; ctx: { tenantId: string } } };
  const app = new Hono<Env>(), limiter = new RateLimiter(30, 60_000);
  const who = async (c: Context<Env>) => { c.header("Cache-Control", "no-store"); const q = await quienEs(c.get("owner"), c.get("ctx").tenantId); if (!q) throw new AppError("No tienes acceso", 403); return q; };
  // Los datos fiscales son de quien dirige, aunque la ficha la vea más gente.
  app.get("/", async (c) => { const q = await who(c), on = q.dirige && gestoria?.unida(c.get("ctx").tenantId) === true; return c.json({ unida: on, donde: on ? Object.keys(REPASOS) : [] }); });
  app.post("/:modulo", async (c) => {
    const q = await who(c), m = MODULO_IDS.find((x) => x === c.req.param("modulo")), tenantId = c.get("ctx").tenantId;
    if (!m || !REPASOS[m]) throw new AppError("Aquí no hay repaso", 404);
    if (!q.dirige) throw new AppError("Solo lo ve quien dirige la empresa", 403);
    if (!gestoria?.unida(tenantId)) throw new AppError("La gestoría aún no está unida a tu empresa", 409);
    if (!limiter.take(`${tenantId}:${q.id}`).allowed) throw new AppError("Espera un momento y prueba otra vez", 429);
    const signal = AbortSignal.any([c.req.raw.signal, AbortSignal.timeout(20_000)]);
    return c.json({ repasos: await repasa(m, await fichas.lista(m, q), (cap, input) => gestoria.corre(tenantId, q.id, cap, input, signal)), nota: NOTA });
  });
  return app;
}
