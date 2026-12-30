// VIDA_V1 - las reglas de la vida en el juego: necesidades, dinero, salud, trabajo, sueños y ayudar. Sin red, sin motor y sin IA.
// El servidor manda: aplica estas reglas con su propio reloj. La demo usa las mismas en el navegador.
import { z } from "zod";
import {
  ACTIVIDADES, type Actividad, BAJA, BILLETE, CLUBS, type Condicion, CONSEJOS, COSAS, ECONOMIA_IA, type Forma, FORMAS, HUERTOS, MAX_CLUBS, MAX_CULTIVOS, MINUTOS_CULTIVO, MINUTOS_ENTRE_PASOS,
  NECESIDADES, type Necesidad, PARADAS, REBAJA_SEGUNDA, type Residuo, RESIDUOS, SITIOS_VIDA, SUENOS, VECINOS_CIUDAD,
} from "./vida-datos.ts";

export * from "./vida-datos.ts";

export const DINERO_INICIAL = 1000, MAX_CREDITOS = 1_000_000, MAX_DE_UNA = 99;
/** Lo que se puede contar de una vez entre dos avisos del juego: con el juego cerrado el tiempo no pasa. */
export const MAX_LATIDO_MS = 45_000;
const CLAVES_GUARDADAS = 40;

export interface Haciendo { que: string; sitio: string; desde: number; hasta: number }
export interface Vida {
  id: string; owner: string; version: number;
  necesidades: Record<Necesidad, number>; forma: Record<Forma, number>;
  /** Créditos del juego. No se compran, no se retiran y no valen dinero de verdad. */ dinero: number;
  /** Se gana ayudando y no se compra. */ corazon: number; /** Puntos de salud. */ puntos: number;
  cosas: Record<string, number>; residuos: Record<Residuo, number>; huerta: { lista: number }[];
  haciendo: Haciendo | null; /** Cuántas veces se ha hecho cada cosa. */ hechos: Record<string, number>; hoy: { dia: string; veces: Record<string, number> };
  sueno: { id: string; paso: number; meta: string } | null; suenosCumplidos: string[];
  /** Por qué paso va cada persona a la que acompañas y cuándo fue el último. */ ayuda: Record<string, { paso: number; en: number; llevaba: Record<string, number> }>;
  clubs: string[]; misiones: string[]; claves: string[]; visto: number;
}
/** Lo que comparte todo el equipo: cómo de cuidado está el mundo. */
export interface MundoVivo { id: string; version: number; limpieza: number }
export const mundoNuevo = (): MundoVivo => ({ id: "mundo", version: 1, limpieza: 70 });
/** Una línea del libro de cuentas. No se cambia ni se borra. */
export interface Apunte { cuanto: number; porque: string }

export class ReglaError extends Error {}
const no = (mensaje: string): never => { throw new ReglaError(mensaje); };
const tope = (v: number, a = 0, b = 100) => Math.min(b, Math.max(a, v));
const cero = <K extends string>(l: readonly K[], v: number) => Object.fromEntries(l.map((k) => [k, v])) as Record<K, number>;
/** El día en la península y Canarias cambia casi a la vez; para contar «veces al día» vale uno. */
export const diaDe = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

export function vidaNueva(id: string, owner: string, ahora: number): Vida {
  return { id, owner, version: 1, necesidades: cero(NECESIDADES, 80), forma: cero(FORMAS, 10), dinero: DINERO_INICIAL, corazon: 0, puntos: 0, cosas: {}, residuos: cero(RESIDUOS, 0), huerta: [], haciendo: null, hechos: {}, hoy: { dia: diaDe(ahora), veces: {} }, sueno: null, suenosCumplidos: [], ayuda: {}, clubs: [], misiones: [], claves: [], visto: ahora };
}

const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/);
export const accionVidaSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("late") }),
  z.strictObject({ tipo: z.literal("comprar"), cosa: id, sitio: id }), z.strictObject({ tipo: z.literal("vender"), cosa: id, sitio: id }), z.strictObject({ tipo: z.literal("usar"), cosa: id }),
  z.strictObject({ tipo: z.literal("empezar"), que: id, sitio: id }), z.strictObject({ tipo: z.literal("acabar"), /** Lo bien que ha salido, de 0 a 1. */ pulso: z.number().min(0).max(1).default(0.5) }), z.strictObject({ tipo: z.literal("dejar") }),
  z.strictObject({ tipo: z.literal("plantar"), sitio: id }), z.strictObject({ tipo: z.literal("cosechar"), sitio: id }),
  z.strictObject({ tipo: z.literal("reciclar"), sitio: id }), z.strictObject({ tipo: z.literal("tirar") }),
  z.strictObject({ tipo: z.literal("sueno"), que: id, meta: z.string().trim().max(160).default("") }), z.strictObject({ tipo: z.literal("ayudar"), a: id }),
  z.strictObject({ tipo: z.literal("club"), que: id, entra: z.boolean() }), z.strictObject({ tipo: z.literal("autobus"), a: id }), z.strictObject({ tipo: z.literal("mision"), que: id }),
]);
export type AccionVida = z.infer<typeof accionVidaSchema>;
/** Con la misma clave, la misma cosa no se hace dos veces: un toque repetido o una red mala no cobran doble. */
export const pedidoVidaSchema = z.strictObject({ clave: z.string().regex(/^[A-Za-z0-9_-]{8,60}$/), accion: accionVidaSchema });

export interface Resultado { vida: Vida; apuntes: Apunte[]; mensaje: string; aprende?: string; limpieza: number; /** Un sueño o un paso cumplido, para celebrarlo. */ logro?: string }

/** ¿Se cumple? */
export function cumple(v: Vida, c: Condicion): boolean {
  if (c.tipo === "hecho") return (v.hechos[c.que] ?? 0) >= c.veces; if (c.tipo === "tener") return (v.cosas[c.que] ?? 0) > 0; if (c.tipo === "dinero") return v.dinero >= c.cuanto; if (c.tipo === "corazon") return v.corazon >= c.cuanto;
  if (c.tipo === "club") return v.clubs.includes(c.que); if (c.tipo === "forma") return v.forma[c.que] >= c.cuanto; return acompanados(v).length >= c.cuantos;
}
/** Cuánto llevas de una condición, para enseñarlo. */
export function llevas(v: Vida, c: Condicion): [number, number] {
  if (c.tipo === "hecho") return [Math.min(c.veces, v.hechos[c.que] ?? 0), c.veces]; if (c.tipo === "dinero") return [Math.min(c.cuanto, v.dinero), c.cuanto]; if (c.tipo === "corazon") return [Math.min(c.cuanto, v.corazon), c.cuanto];
  if (c.tipo === "forma") return [Math.min(c.cuanto, Math.floor(v.forma[c.que])), c.cuanto]; if (c.tipo === "ayudados") return [Math.min(c.cuantos, acompanados(v).length), c.cuantos]; return [cumple(v, c) ? 1 : 0, 1];
}
/** Las personas que ya han salido adelante contigo. */
export const acompanados = (v: Pick<Vida, "ayuda">): string[] => Object.entries(v.ayuda).filter(([a, q]) => VECINOS_CIUDAD[a] && q.paso >= VECINOS_CIUDAD[a].pasos.length).map(([a]) => a);
/** Cómo vas en conjunto, de 0 a 100. */
export const bienestar = (v: Pick<Vida, "necesidades">): number => Math.round(NECESIDADES.reduce((s, n) => s + v.necesidades[n], 0) / NECESIDADES.length);
/** Cuánto corres: sin cuidarte vas más lento; en forma y con bici, más deprisa. Nadie se muere ni se queda parado. */
export function brio(v: Vida): number {
  const peor = Math.min(v.necesidades.agua, v.necesidades.comida, v.necesidades.sueno), cansancio = peor < 25 ? 0.72 + (peor / 25) * 0.28 : 1;
  return Math.round((cansancio + (v.forma.resistencia / 100) * 0.12 + ((v.cosas.bici ?? 0) > 0 ? 0.08 : 0)) * 1000) / 1000;
}
/** Lo que diría ahora el asistente de salud, lo más urgente primero. */
export const consejos = (v: Pick<Vida, "necesidades">): { de: Necesidad; aviso: string; porque: string; haz: string }[] => NECESIDADES.filter((n) => v.necesidades[n] < 35).sort((a, b) => v.necesidades[a] - v.necesidades[b]).map((n) => ({ de: n, ...CONSEJOS[n] }));
export const precioEn = (cosa: string, sitio: string): number => { const c = COSAS[cosa]; return !c ? 0 : sitio === "segunda-vuelta" && cosa !== "bici-rota" ? Math.ceil(c.precio * REBAJA_SEGUNDA) : c.precio; };
/** Lo que te dan al venderla usada. Siempre menos que lo que cuesta allí: comprar y vender no fabrica dinero. */
export const precioVenta = (cosa: string): number => Math.floor((COSAS[cosa]?.precio ?? 0) * 0.35);
export const actividadesEn = (sitio: string): [string, Actividad][] => Object.entries(ACTIVIDADES).filter(([, a]) => a.en.includes(sitio));
export const cosasEn = (sitio: string): string[] => Object.keys(COSAS).filter((c) => COSAS[c]!.en.includes(sitio));
/** Lo que impide hacer algo ahora mismo, dicho para una persona. `null` si se puede. */
export function impide(v: Vida, que: string): string | null {
  const a = ACTIVIDADES[que]; if (!a) return "Eso no se puede hacer aquí";
  for (const c of a.pide ?? []) if (!(v.cosas[c] ?? 0)) return `Te hace falta: ${COSAS[c]!.nombre.toLowerCase()}`;
  for (const [c, n] of Object.entries(a.gasta ?? {})) if ((v.cosas[c] ?? 0) < n) return `Te falta: ${COSAS[c]!.nombre.toLowerCase()}`;
  if (a.alDia !== undefined && (v.hoy.veces[que] ?? 0) >= a.alDia) return "Por hoy ya está. Mañana, más";
  if ((a.cuesta ?? 0) > v.dinero) return "No te llega el dinero";
  if ((a.clase === "trabajo" || a.clase === "deporte") && Math.min(v.necesidades.sueno, v.necesidades.agua, v.necesidades.comida) < 12) return "Antes cuídate: bebe, come o descansa";
  return null;
}

/** Aplica una acción. No cambia la vida que recibe: devuelve otra. Lanza `ReglaError` con lo que hay que decir si no se puede. */
export function aplica(antes: Vida, accion: AccionVida, ahora: number): Resultado {
  const v: Vida = structuredClone(antes), apuntes: Apunte[] = []; let limpieza = 0, mensaje = "", aprende: string | undefined, logro: string | undefined;
  if (v.hoy.dia !== diaDe(ahora)) v.hoy = { dia: diaDe(ahora), veces: {} };
  const paso = Math.max(0, Math.min(MAX_LATIDO_MS, ahora - v.visto)) / 60_000; v.visto = Math.max(v.visto, ahora);
  for (const n of NECESIDADES) v.necesidades[n] = tope(v.necesidades[n] - BAJA[n] * paso);
  const dinero = (cuanto: number, porque: string) => { if (!cuanto) return; if (v.dinero + cuanto < 0) no("No te llega el dinero"); const nuevo = Math.min(MAX_CREDITOS, v.dinero + cuanto), real = nuevo - v.dinero; if (!real) return; v.dinero = nuevo; apuntes.push({ cuanto: real, porque }); };
  const pon = (c: string, n: number) => { const q = (v.cosas[c] ?? 0) + n; if (q < 0) no(`No tienes ${COSAS[c]?.nombre.toLowerCase() ?? "eso"}`); if (q > MAX_DE_UNA) no("Ya no te caben más"); if (q) v.cosas[c] = q; else delete v.cosas[c]; };
  const sube = (s: Actividad["sube"], k = 1) => { for (const [n, q] of Object.entries(s ?? {}) as [Necesidad, number][]) v.necesidades[n] = tope(v.necesidades[n] + (q > 0 ? q * k : q)); };
  const cuenta = (que: string) => { v.hechos[que] = (v.hechos[que] ?? 0) + 1; v.hoy.veces[que] = (v.hoy.veces[que] ?? 0) + 1; };
  const cosa = (c: string) => (Object.hasOwn(COSAS, c) ? COSAS[c]! : no("Eso no existe"));
  const sitio = (s: string) => { if (!Object.hasOwn(SITIOS_VIDA, s)) no("Ese sitio no existe"); return s; };
  switch (accion.tipo) {
    case "late": break;
    case "comprar": { const c = cosa(accion.cosa), s = sitio(accion.sitio); if (!c.en.includes(s)) no("Aquí no venden eso"); if (accion.cosa === "puesto" && v.cosas.puesto) no("Ya tienes tu puesto"); dinero(-precioEn(accion.cosa, s), `${c.nombre} · ${SITIOS_VIDA[s]}`); pon(accion.cosa, 1); if (s === "segunda-vuelta") limpieza = 1; mensaje = `${c.nombre}: tuyo`; aprende = c.dice; break; }
    case "vender": { const c = cosa(accion.cosa); if (sitio(accion.sitio) !== "segunda-vuelta") no("Las cosas usadas se venden en La Segunda Vuelta"); if (c.clase !== "tener" || accion.cosa === "puesto" || c.precio < 20) no("Eso no te lo compran"); pon(accion.cosa, -1); dinero(precioVenta(accion.cosa), `Vendes ${c.nombre.toLowerCase()}`); limpieza = 1; mensaje = `${c.nombre} vendida. Alguien le dará otra vida`; break; }
    case "usar": { const c = cosa(accion.cosa); if (!c.sube) no("Eso se guarda, no se gasta"); pon(accion.cosa, -1); sube(c.sube); if (c.deja) v.residuos[c.deja] = Math.min(99, v.residuos[c.deja] + 1); if (accion.cosa === "guiso" || accion.cosa === "manzana") v.puntos += 1; cuenta(c.clase === "beber" ? "beber" : "comer"); mensaje = c.clase === "beber" ? "Qué bien sienta" : "Rico"; break; }
    case "empezar": {
      const s = sitio(accion.sitio), a = Object.hasOwn(ACTIVIDADES, accion.que) ? ACTIVIDADES[accion.que]! : no("Eso no se puede hacer"); if (!a.en.includes(s)) no("Eso no se hace aquí"); if (v.haciendo && v.haciendo.hasta + 120_000 > ahora) no("Acaba antes lo que estás haciendo");
      const pega = impide(v, accion.que); if (pega) no(pega); v.haciendo = { que: accion.que, sitio: s, desde: ahora, hasta: ahora + a.segundos * 1000 }; mensaje = a.nombre; break;
    }
    case "dejar": v.haciendo = null; mensaje = "Lo dejas para otro rato"; break;
    case "acabar": {
      const h = v.haciendo ?? no("No estabas haciendo nada"), a = ACTIVIDADES[h.que] ?? no("Eso ya no existe"); if (ahora < h.hasta - 400) no("Todavía no has acabado"); const pega = impide(v, h.que); v.haciendo = null; if (pega) no(pega);
      const k = a.pulso ? 0.8 + accion.pulso * 0.4 : 1; for (const [c, n] of Object.entries(a.gasta ?? {})) pon(c, -n); for (const [c, n] of Object.entries(a.da ?? {})) pon(c, n);
      sube(a.sube, k); for (const [f, n] of Object.entries(a.forma ?? {}) as [Forma, number][]) v.forma[f] = tope(v.forma[f] + n * k); v.puntos += Math.round((a.puntos ?? 0) * k); v.corazon += a.corazon ?? 0; limpieza = a.limpia ?? 0;
      dinero(-(a.cuesta ?? 0), a.nombre); dinero(Math.round((a.paga ?? 0) * k), a.nombre); cuenta(h.que); mensaje = a.paga ? `${a.nombre}: +${Math.round(a.paga * k)} créditos` : a.corazon ? `${a.nombre}: +${a.corazon} de corazón` : `${a.nombre}: hecho`; aprende = a.aprende;
      // En tu club y en su día, se disfruta más.
      const club = v.clubs.map((c) => CLUBS[c]).find((c) => c?.actividad === h.que && c.dia === new Date(ahora).getUTCDay()); if (club) { sube({ amigos: 25, animo: 10 }); v.corazon += 1; mensaje = `${club.nombre}: ${club.dice}`; } break;
    }
    case "plantar": { if (!(HUERTOS as readonly string[]).includes(sitio(accion.sitio))) no("Aquí no se puede plantar"); if (v.huerta.length >= MAX_CULTIVOS) no("Tu trozo de huerto está lleno"); pon("semillas", -1); const abono = (v.cosas.compost ?? 0) > 0; if (abono) pon("compost", -1); v.huerta.push({ lista: ahora + MINUTOS_CULTIVO * 60_000 * (abono ? 0.5 : 1) }); cuenta("plantar"); mensaje = abono ? "Plantado con compost: crecerá el doble de rápido" : `Plantado. Vuelve en ${MINUTOS_CULTIVO} minutos`; aprende = "Las raíces buscan agua: mejor regar menos veces y más hondo."; break; }
    case "cosechar": { if (!(HUERTOS as readonly string[]).includes(sitio(accion.sitio))) no("Aquí no hay huerto"); const listas = v.huerta.filter((q) => q.lista <= ahora).length; if (!listas) no(v.huerta.length ? "Todavía está creciendo" : "No has plantado nada"); v.huerta = v.huerta.filter((q) => q.lista > ahora); pon("verdura", listas * 2); for (let i = 0; i < listas; i++) cuenta("cosechar"); sube({ animo: 10 }); v.puntos += listas; mensaje = `Recoges ${listas * 2} verduras tuyas`; aprende = "Lo que se cultiva cerca viaja menos y llega más fresco."; break; }
    case "reciclar": {
      if (!["punto-limpio", "huerto-barrio", "huerto"].includes(sitio(accion.sitio))) no("Llévalo al punto limpio"); const total = RESIDUOS.reduce((s, r) => s + v.residuos[r], 0); if (!total) no("No llevas nada que reciclar"); const compost = Math.floor(v.residuos.organico / 2);
      if (compost) pon("compost", Math.min(compost, MAX_DE_UNA - (v.cosas.compost ?? 0))); v.residuos = cero(RESIDUOS, 0); v.puntos += 1; v.corazon += total >= 3 ? 1 : 0; limpieza = Math.min(6, total); cuenta("reciclar"); mensaje = compost ? `Todo separado. Sacas ${compost} de compost` : "Todo separado en su sitio"; aprende = "Lo orgánico se vuelve abono; el envase y el papel, materia para hacer cosas nuevas."; break;
    }
    case "tirar": { const total = RESIDUOS.reduce((s, r) => s + v.residuos[r], 0); if (!total) no("No llevas nada que tirar"); v.residuos = cero(RESIDUOS, 0); limpieza = -Math.min(12, total * 2); cuenta("tirar"); mensaje = "Lo has tirado al suelo. Ahora la ciudad está más sucia"; aprende = "En el punto limpio del parque se recicla gratis."; break; }
    case "sueno": { const s = Object.hasOwn(SUENOS, accion.que) ? SUENOS[accion.que]! : no("Ese sueño no existe"); if (v.suenosCumplidos.includes(accion.que)) no("Ese ya lo has cumplido. ¡Elige otro!"); v.sueno = v.sueno?.id === accion.que ? { ...v.sueno, meta: accion.meta } : { id: accion.que, paso: 0, meta: accion.meta }; mensaje = `Tu sueño: ${s.nombre.toLowerCase()}`; break; }
    case "ayudar": {
      const q = Object.hasOwn(VECINOS_CIUDAD, accion.a) ? VECINOS_CIUDAD[accion.a]! : no("No conozco a esa persona"), va = v.ayuda[accion.a] ?? { paso: 0, en: 0, llevaba: {} }, s = q.pasos[va.paso] ?? no(`A ${q.nombre} ya le va bien`);
      if (va.paso && ahora - va.en < MINUTOS_ENTRE_PASOS * 60_000) no(`${q.nombre} necesita un rato. Vuelve en unos minutos`); if (s.haz && (v.hechos[s.haz] ?? 0) <= (va.llevaba[s.haz] ?? 0)) no(`Antes: ${ACTIVIDADES[s.haz]!.nombre.toLowerCase()}`); if (s.trae) pon(s.trae, -1);
      v.ayuda[accion.a] = { paso: va.paso + 1, en: ahora, llevaba: { ...v.hechos } }; const fin = va.paso + 1 >= q.pasos.length; v.corazon += fin ? 12 : 4; sube({ amigos: 20, animo: 12 }); cuenta("ayudar"); mensaje = fin ? q.final : `${q.nombre} te lo agradece: +4 de corazón`; if (fin) logro = `${q.nombre} ha salido adelante`; break;
    }
    case "club": { const c = Object.hasOwn(CLUBS, accion.que) ? CLUBS[accion.que]! : no("Ese club no existe"), dentro = v.clubs.includes(accion.que); if (accion.entra && !dentro) { if (v.clubs.length >= MAX_CLUBS) no(`Se puede estar en ${MAX_CLUBS} clubs a la vez`); v.clubs.push(accion.que); sube({ amigos: 15 }); mensaje = `Ya eres del ${c.nombre.toLowerCase()}`; } else if (!accion.entra && dentro) { v.clubs = v.clubs.filter((q) => q !== accion.que); mensaje = `Has dejado el ${c.nombre.toLowerCase()}`; } break; }
    case "autobus": { if (!Object.hasOwn(PARADAS, accion.a)) no("El autobús no para ahí"); dinero(-BILLETE, `Autobús a ${PARADAS[accion.a]}`); cuenta("autobus"); limpieza = 0; mensaje = `Próxima parada: ${PARADAS[accion.a]}`; aprende = (v.hechos.autobus ?? 0) === 1 ? "Un autobús lleno contamina mucho menos que un coche por persona." : undefined; break; }
    case "mision": { if (v.misiones.includes(accion.que)) no("Esa misión ya está cobrada"); if (v.misiones.length >= 200) no("Has hecho muchísimas misiones"); if ((v.hoy.veces.mision ?? 0) >= 5) no("Por hoy ya has cobrado cinco misiones"); v.misiones.push(accion.que); dinero(80, "Misión completada"); cuenta("mision"); sube({ animo: 15 }); mensaje = "Misión completada: +80 créditos"; break; }
  }
  if (accion.tipo !== "late" && v.sueno) {
    const s = SUENOS[v.sueno.id], q = s?.pasos[v.sueno.paso];
    if (s && q && cumple(v, q.pide)) { dinero(q.premio, `Sueño: ${q.texto.toLowerCase()}`); v.sueno = { ...v.sueno, paso: v.sueno.paso + 1 }; sube({ animo: 15 }); logro = `${q.texto}: conseguido`; aprende = q.aprende; if (v.sueno.paso >= s.pasos.length) { v.suenosCumplidos.push(v.sueno.id); v.sueno = null; v.corazon += 5; logro = `¡Sueño cumplido! ${s.nombre}`; } }
  }
  v.version = antes.version + 1;
  return { vida: v, apuntes, mensaje, limpieza, ...(aprende ? { aprende } : {}), ...(logro ? { logro } : {}) };
}
/** La misma petición otra vez: no se vuelve a hacer. */
export const yaHecho = (v: Vida, clave: string): boolean => v.claves.includes(clave);
export const apuntaClave = (v: Vida, clave: string): Vida => ({ ...v, claves: [...v.claves, clave].slice(-CLAVES_GUARDADAS) });

// ───────── Las IAs también cobran y gastan ─────────
export interface CuentaIa { id: string; version: number; dinero: number; /** Último día ya contado. */ dia: string; conseguido: string[]; ultimos: { dia: string; cuanto: number; porque: string }[] }
const DIA_MS = 86_400_000, MAX_DIAS = 60;
export const cuentaIaNueva = (quien: string, ahora: number): CuentaIa => ({ id: `ia-${quien}`, version: 1, dinero: 300, dia: diaDe(ahora - DIA_MS), conseguido: [], ultimos: [] });
function dado(t: string): number { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return ((Math.imul(h, 2246822507) ^ (h >>> 13)) >>> 0) / 4294967296; }
/** Pasa los días que falten: cobra entre semana, paga su casa, se da algún gusto y ahorra para lo suyo. Mismo día, mismo resultado. */
export function alDiaIa(c: CuentaIa, quien: string, ahora: number): CuentaIa {
  const e = ECONOMIA_IA[quien]; if (!e) return c; const hoy = Date.parse(diaDe(ahora)); let d = Math.max(Date.parse(c.dia) + DIA_MS, hoy - (MAX_DIAS - 1) * DIA_MS); if (d > hoy) return c;
  const q: CuentaIa = structuredClone(c); const pon = (dia: string, cuanto: number, porque: string) => { q.dinero += cuanto; q.ultimos.push({ dia, cuanto, porque }); };
  for (; d <= hoy; d += DIA_MS) {
    const dia = diaDe(d), sem = new Date(d).getUTCDay(), finde = sem === 0 || sem === 6; if (!finde) pon(dia, e.sueldo, `Sueldo: ${e.oficio.toLowerCase()}`); if (q.dinero >= e.casa) pon(dia, -e.casa, "Casa y comida");
    const [gusto, precio] = e.gustos[Math.floor(dado(`${quien}${dia}`) * e.gustos.length)]!; if (dado(`${dia}${quien}g`) < (finde ? 0.9 : 0.45) && q.dinero > precio + 60) pon(dia, -precio, gusto);
    const s = e.sueno.find(([n]) => !q.conseguido.includes(n)); if (s && q.dinero >= s[1] + 80) { pon(dia, -s[1], s[0]); q.conseguido.push(s[0]); } q.dia = dia;
  }
  q.ultimos = q.ultimos.slice(-10); q.version = c.version + 1; return q;
}
/** Lo que ese habitante sabe de su propio bolsillo cuando hablas con él. */
export function bolsilloDicho(c: CuentaIa, quien: string): string {
  const e = ECONOMIA_IA[quien]; if (!e) return ""; const s = e.sueno.find(([n]) => !c.conseguido.includes(n)), u = [...c.ultimos].reverse().find((q) => q.cuanto < 0 && q.porque !== "Casa y comida");
  return `En este mundo cobras un sueldo en créditos del juego. Tienes ${c.dinero}.${s ? ` Ahorras para ${s[0]} (${s[1]}).` : ""}${c.conseguido.length ? ` Ya has conseguido ${c.conseguido.at(-1)}.` : ""}${u ? ` Lo último en lo que gastaste: ${u.porque}.` : ""}`;
}
