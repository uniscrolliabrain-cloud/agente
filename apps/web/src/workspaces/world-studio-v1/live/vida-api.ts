// VIDA_V1 - pide la vida del jugador al servidor; en la demo, las mismas reglas corren en este navegador.
import { type AccionVida, alDiaIa, aplica, type Apunte, bolsilloDicho, type CuentaIa, cuentaIaNueva, ECONOMIA_IA, mundoNuevo, type Vida, vidaNueva } from "../../../../../../packages/domain/src/vida";
import { apiFetch, isDemoSession } from "../../../api/client";

/** La ficha tal como la ve su dueño. */
export type MiVida = Omit<Vida, "claves" | "owner">;
export interface Respuesta { vida: MiVida; limpieza: number; ahora: number; mensaje?: string; aprende?: string; logro?: string }
export interface Linea extends Apunte { id: string; saldo: number; at: string }
export interface Habitante { quien: string; nombre: string; oficio: string; dinero: number; conseguido: string[]; ultimos: { dia: string; cuanto: number; porque: string }[]; dicho: string }
export interface VidaApi { lee(): Promise<Respuesta>; hace(accion: AccionVida): Promise<Respuesta>; cuentas(): Promise<Linea[]>; habitantes(): Promise<Habitante[]> }

const clave = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).slice(0, 40);
const servidor: VidaApi = {
  lee: () => apiFetch("/api/mundos/vida"),
  hace: (accion) => apiFetch("/api/mundos/vida", { method: "POST", body: { clave: clave(), accion } }),
  cuentas: async () => (await apiFetch<{ apuntes: Linea[] }>("/api/mundos/vida/cuentas")).apuntes,
  habitantes: async () => (await apiFetch<{ habitantes: Habitante[] }>("/api/mundos/vida/habitantes")).habitantes,
};
const KEY = "agntia.vida.v1";
interface Guardado { vida: Vida; limpieza: number; libro: Linea[]; ias: Record<string, CuentaIa> }
const abre = (): Guardado => { const ahora = Date.now(); try { const g = JSON.parse(localStorage.getItem(KEY) ?? "null") as Guardado | null; if (g?.vida?.necesidades) return g; } catch { /* se empieza de nuevo */ } return { vida: vidaNueva("vida", "demo", ahora), limpieza: mundoNuevo().limpieza, libro: [], ias: {} }; };
const cierra = (g: Guardado) => { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch { /* sin sitio, dura lo que la pestaña */ } };
const local: VidaApi = {
  lee: async () => { const g = abre(); return { vida: g.vida, limpieza: g.limpieza, ahora: Date.now() }; },
  hace: async (accion) => {
    const g = abre(), ahora = Date.now(), r = aplica(g.vida, accion, ahora); let saldo = g.vida.dinero; const nuevas = r.apuntes.map((a, i): Linea => ({ ...a, id: `${r.vida.version}-${i}`, saldo: (saldo += a.cuanto), at: new Date(ahora).toISOString() }));
    const n: Guardado = { ...g, vida: r.vida, limpieza: Math.min(100, Math.max(0, g.limpieza + r.limpieza)), libro: [...nuevas.reverse(), ...g.libro].slice(0, 25) }; cierra(n);
    return { vida: n.vida, limpieza: n.limpieza, ahora, mensaje: r.mensaje, ...(r.aprende ? { aprende: r.aprende } : {}), ...(r.logro ? { logro: r.logro } : {}) };
  },
  cuentas: async () => abre().libro,
  habitantes: async () => { const g = abre(), ahora = Date.now(), l = Object.entries(ECONOMIA_IA).map(([quien, e]) => { const c = g.ias[quien] = alDiaIa(g.ias[quien] ?? cuentaIaNueva(quien, ahora), quien, ahora); return { quien, nombre: e.nombre, oficio: e.oficio, dinero: c.dinero, conseguido: c.conseguido, ultimos: c.ultimos.slice(-4).reverse(), dicho: bolsilloDicho(c, quien) }; }); cierra(g); return l; },
};
export const vidaPara = (): VidaApi => (isDemoSession() || !localStorage.getItem("agente_auth") ? local : servidor);
