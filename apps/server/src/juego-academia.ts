// Luau Academy: el mapa, las lecciones, la corrección, el XP, la racha, las insignias y el dominio por competencia.
//
// LUAU_ACADEMIA_V1 - cada persona lleva su progreso. El servidor corrige y guarda; el aparato solo pinta lo que
// recibe. Gonzo recibe la lección abierta para explicar en el chat, pero no puede cambiar notas ni respuestas.
import { Hono } from "hono";
import { z } from "zod";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import { COMPETENCIAS, EJERCICIOS, INSIGNIAS, LECCIONES, MUNDOS, MUNDO_DE, ejercicioPublico, evalua } from "./juego-academia-datos.ts";
import type { Ejercicio, Mundo } from "./juego-academia-datos.ts";

const CASA = "juego-casa", ACADEMIA = "academia", CURSOS = "cursos";
type Db = Pick<TenantScopedStore, "get" | "put">;

export type EstadoDominio = "introducida" | "practicando" | "consolidando" | "dominada" | "necesita_repaso";
interface Evidencia { intentos: number; aciertos: number; fallos: number; formatos: string[]; sinPista: number; ultimo: "bien" | "mal" | null }
interface Sesion { tipo: "leccion" | "reto" | "repaso"; mundo: string; nodo: string; ejercicios: string[]; indice: number; errores: number; pistas: number; aciertos: number; xpGanado: number }
interface Progreso { id: string; xp: number; racha: { dias: number; ultimo: string | null; mejor: number }; insignias: string[]; competencias: Record<string, Evidencia>; hechos: Record<string, number>; resueltos: Record<string, true>; sesion: Sesion | null }

const nuevo = (id: string): Progreso => ({ id, xp: 0, racha: { dias: 0, ultimo: null, mejor: 0 }, insignias: [], competencias: {}, hechos: {}, resueltos: {}, sesion: null });
async function leeProgreso(db: Db, yo: string): Promise<Progreso> {
  const p = await db.get<Progreso>(CASA, ACADEMIA, yo);
  return p ? { ...nuevo(yo), ...p, racha: { ...nuevo(yo).racha, ...p.racha } } : nuevo(yo);
}
const dia = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const ayer = (ms: number) => dia(ms - 86_400_000);
export interface FinAcademia { nodo: string; tipo: string; titulo: string; xpGanado: number; aciertos: number; total: number; errores: number; pistas: number; competencias: { id: string; nombre: string; estado: EstadoDominio }[]; siguiente: { id: string; titulo: string } | null }

export function estadoDe(ev: Evidencia | undefined): EstadoDominio {
  if (!ev) return "introducida";
  if (ev.ultimo === "mal") return ev.aciertos > 0 ? "necesita_repaso" : "introducida";
  if (ev.aciertos >= 3 && ev.formatos.length >= 3 && ev.sinPista >= 3) return "dominada";
  if (ev.aciertos >= 2 && ev.formatos.length >= 2) return "consolidando";
  if (ev.aciertos >= 1) return "practicando";
  return "introducida";
}

const indiceMundo = (m: Mundo) => MUNDOS.findIndex((x) => x.id === m.id);
/** Un mundo se abre cuando el anterior está entero. Los mundos «próximamente» no abren nada. */
export function mundoAbierto(m: Mundo, p: Progreso): boolean {
  const i = indiceMundo(m);
  if (i <= 0) return true;
  return MUNDOS.slice(0, i).every((x) => !x.pronto && x.lecciones.length > 0 && x.lecciones.every((l) => (p.hechos[l.id] ?? 0) > 0));
}
export type TipoNodo = "leccion" | "reto" | "repaso" | "pronto";
export type EstadoNodo = "hecho" | "ahora" | "disponible" | "bloqueado";
export interface NodoVisto { id: string; tipo: TipoNodo; titulo: string; descripcion: string; estado: EstadoNodo }

export function nodosDe(m: Mundo, p: Progreso): NodoVisto[] {
  if (m.pronto) return [{ id: `pronto-${m.id}`, tipo: "pronto", titulo: "Próximamente", descripcion: m.lema, estado: "bloqueado" }];
  const abierto = mundoAbierto(m, p), nodos: NodoVisto[] = [];
  let anteriores = abierto;
  for (const l of m.lecciones) {
    const hecho = (p.hechos[l.id] ?? 0) > 0;
    nodos.push({ id: l.id, tipo: "leccion", titulo: l.titulo, descripcion: l.objetivo, estado: hecho ? "hecho" : anteriores ? "ahora" : "bloqueado" });
    anteriores = anteriores && hecho;
  }
  if (m.reto) {
    const hecho = (p.hechos[m.reto.id] ?? 0) > 0;
    nodos.push({ id: m.reto.id, tipo: "reto", titulo: m.reto.titulo, descripcion: m.reto.objetivo, estado: hecho ? "hecho" : anteriores ? "ahora" : "bloqueado" });
  }
  const hechas = m.lecciones.filter((l) => (p.hechos[l.id] ?? 0) > 0).length;
  nodos.push({ id: `repaso:${m.id}`, tipo: "repaso", titulo: "Repaso", descripcion: "Mezcla de lo que ya has visto, con lo que más te ha costado.", estado: hechas >= 2 ? ((p.hechos[`repaso:${m.id}`] ?? 0) > 0 ? "hecho" : "disponible") : "bloqueado" });
  return nodos;
}

function siguienteDe(p: Progreso): { id: string; titulo: string } | null {
  for (const m of MUNDOS) {
    if (m.pronto) continue;
    const n = nodosDe(m, p).find((x) => x.estado === "ahora");
    if (n) return { id: n.id, titulo: n.titulo };
  }
  return null;
}

const leccionDe = (s: Sesion): { titulo: string; objetivo: string; guion: string } => {
  if (s.tipo === "repaso") { const m = MUNDOS.find((x) => x.id === s.mundo); return { titulo: `Repaso del Mundo ${m?.n ?? ""}`, objetivo: "Repasar lo que ya has visto y lo que más te ha costado.", guion: "Toca repaso. Sin prisa: si algo falla, lo miras y seguimos." }; }
  const l = LECCIONES.get(s.nodo);
  return { titulo: l?.titulo ?? "Lección", objetivo: l?.objetivo ?? "", guion: l?.guion ?? "Vamos a por ello." };
};

function vista(p: Progreso, ahoraMs: number) {
  const hoy = dia(ahoraMs), activa = p.racha.ultimo === hoy || p.racha.ultimo === ayer(ahoraMs);
  let sesion: { nodo: string; tipo: Sesion["tipo"]; mundo: string; indice: number; total: number; titulo: string; objetivo: string; guion: string; ejercicio: ReturnType<typeof ejercicioPublico> } | null = null;
  if (p.sesion) {
    const s = p.sesion, id = s.ejercicios[s.indice], e = id ? EJERCICIOS.get(id) : undefined;
    if (e) { const l = leccionDe(s); sesion = { nodo: s.nodo, tipo: s.tipo, mundo: s.mundo, indice: s.indice, total: s.ejercicios.length, titulo: l.titulo, objetivo: l.objetivo, guion: l.guion, ejercicio: ejercicioPublico(e) }; }
  }
  return {
    xp: p.xp,
    racha: activa ? p.racha.dias : 0, rachaActiva: activa, mejorRacha: p.racha.mejor,
    insignias: INSIGNIAS.map((i) => ({ ...i, ganada: p.insignias.includes(i.id) })),
    competencias: Object.entries(COMPETENCIAS).map(([id, nombre]) => ({ id, nombre, estado: estadoDe(p.competencias[id]), intentos: p.competencias[id]?.intentos ?? 0 })),
    sesion,
    siguiente: siguienteDe(p),
    mundos: MUNDOS.map((m) => ({ id: m.id, n: m.n, titulo: m.titulo, lema: m.lema, icono: m.icono, color: m.color, pronto: Boolean(m.pronto), desbloqueado: mundoAbierto(m, p), hechos: m.lecciones.filter((l) => (p.hechos[l.id] ?? 0) > 0).length, total: m.lecciones.length, nodos: nodosDe(m, p) })),
  };
}

/** Elige tres ejercicios de las lecciones ya hechas, primero los de competencias flojas y con formatos distintos. */
function ejerciciosDeRepaso(m: Mundo, p: Progreso): string[] {
  const todos = m.lecciones.filter((l) => (p.hechos[l.id] ?? 0) > 0).flatMap((l) => l.ejercicios);
  const peso = (e: Ejercicio) => { const st = estadoDe(p.competencias[e.competencia]); return st === "necesita_repaso" ? 0 : st === "practicando" ? 1 : st === "introducida" ? 2 : st === "consolidando" ? 3 : 4; };
  const orden = [...todos].sort((a, b) => peso(a) - peso(b) || a.id.localeCompare(b.id));
  const salen: Ejercicio[] = [];
  for (let ronda = 0; ronda < 2 && salen.length < 3; ronda++) for (const e of orden) {
    if (salen.length >= 3) break;
    if (salen.some((x) => x.id === e.id)) continue;
    if (ronda === 0 && salen.some((x) => x.tipo === e.tipo)) continue;
    salen.push(e);
  }
  return salen.map((e) => e.id);
}

async function cierraCurso(db: Db, yo: string) {
  const c = await db.get<{ id: string; activo: number | null; hechos: Record<string, number> }>(CASA, CURSOS, yo);
  if (c && c.activo !== null) await db.put(CASA, CURSOS, { ...c, activo: null });
}
/** Al abrir un curso de Gonzo se cierra la clase de la Academia, para que el chat no reciba dos tarjetas. */
export async function cierraAcademia(db: Db, yo: string) {
  const p = await db.get<Progreso>(CASA, ACADEMIA, yo);
  if (p?.sesion) await db.put(CASA, ACADEMIA, { ...p, sesion: null });
}

function tarjetaDe(s: Sesion, p: Progreso, m: Mundo): string {
  const l = leccionDe(s), e = EJERCICIOS.get(s.ejercicios[s.indice]!)!;
  const vistas = (s.tipo === "repaso" ? m.lecciones.filter((x) => (p.hechos[x.id] ?? 0) > 0) : m.lecciones.slice(0, Math.max(0, m.lecciones.findIndex((x) => x.id === s.nodo) + 1))).map((x) => COMPETENCIAS[x.competencia] ?? x.competencia);
  return [
    "ESTÁS DANDO UNA CLASE DE LUAU ACADEMY",
    "- Quien aprende construye su camino. Tú explicas, preguntas y animas; el servidor corrige los ejercicios y guarda el XP. No puedes marcar nada como logrado ni cambiar respuestas.",
    "- Una idea cada vez. Primero una analogía o un ejemplo, después el nombre técnico y al final una pregunta. Frases cortas y humor ligero, sin hablarle como a un niño pequeño.",
    "- Si te interrumpe o dice que no entiende, responde a eso y vuelve al mismo punto. No cambies de lección ni adelantes sintaxis que no se ha explicado.",
    "- No resuelvas el ejercicio que tiene delante: dale una pista o un ejemplo parecido. Si insiste, explícale el porqué y deja que lo escriba él.",
    `CLASE ACTUAL: Mundo ${m.n}, «${m.titulo}». ${s.tipo === "leccion" ? "Lección" : s.tipo === "reto" ? "Reto" : "Repaso"}: «${l.titulo}». Objetivo: ${l.objetivo}`,
    `Gancho de Gonzo para abrir: «${l.guion}»`,
    `Ahora está en el ejercicio ${s.indice + 1} de ${s.ejercicios.length}: «${e.pregunta}». Tipo: ${e.tipo}. Practica: ${COMPETENCIAS[e.competencia] ?? e.competencia}.`,
    `Pistas ya dadas en esta lección: ${s.pistas}.`,
    `Ya se ha presentado: ${[...new Set(vistas)].join("; ") || "nada todavía"}.`,
  ].join("\n");
}

/** Lo que recibe Gonzo en el chat cuando hay una clase abierta. Sin clase abierta, nada. */
export async function academiaAbierta(db: Db, yo: string): Promise<string | undefined> {
  const p = await leeProgreso(db, yo), s = p.sesion;
  if (!s || !s.ejercicios[s.indice]) return undefined;
  const m = s.tipo === "repaso" ? MUNDOS.find((x) => x.id === s.mundo) : MUNDO_DE.get(s.nodo);
  return m ? tarjetaDe(s, p, m) : undefined;
}

const abrirBody = z.strictObject({ nodo: z.string().trim().min(1).max(80) });
const responderBody = z.strictObject({ ejercicio: z.string().trim().min(1).max(80), respuesta: z.unknown(), pista: z.number().int().min(0).max(3).optional() });
type Env = { Variables: { owner: string; ctx: { tenantId: string; actor: { kind: string } } } };

/** Va montada dentro de la casa, que ya comprueba que quien entra es de este espacio. */
export function academiaRoutes(db: Db, ahora: () => number = Date.now) {
  const app = new Hono<Env>();
  const pon = async (p: Progreso) => { await db.put(CASA, ACADEMIA, p); return vista(p, ahora()); };
  const dar = (p: Progreso, id: string, nuevas: string[]) => { if (!p.insignias.includes(id)) { p.insignias.push(id); nuevas.push(id); } };

  app.get("/academia", async (c) => c.json(vista(await leeProgreso(db, c.get("owner")), ahora())));

  app.post("/academia/abrir", async (c) => {
    const yo = c.get("owner"), leido = abrirBody.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError("Datos no válidos", 422);
    const p = await leeProgreso(db, yo), { nodo } = leido.data;
    let mundo: Mundo | undefined, tipo: TipoNodo | undefined;
    for (const m of MUNDOS) { const n = nodosDe(m, p).find((x) => x.id === nodo); if (n) { mundo = m; tipo = n.tipo; break; } }
    if (!mundo || !tipo) throw new AppError("Ese nodo no existe", 404);
    if (tipo === "pronto") throw new AppError("Este mundo todavía no está abierto", 409);
    const visto = nodosDe(mundo, p).find((x) => x.id === nodo)!;
    if (visto.estado === "bloqueado") throw new AppError("Todavía no está abierto. Acaba antes el pasito anterior.", 409);
    if (p.sesion?.nodo === nodo && p.sesion.ejercicios[p.sesion.indice]) return c.json(await pon(p));
    let ejercicios: string[];
    if (tipo === "repaso") ejercicios = ejerciciosDeRepaso(mundo, p);
    else { const l = nodo === mundo.reto?.id ? mundo.reto : LECCIONES.get(nodo); if (!l) throw new AppError("Esa lección no existe", 404); ejercicios = l.ejercicios.map((e) => e.id); }
    if (!ejercicios.length) throw new AppError("Ese nodo todavía no tiene ejercicios", 409);
    p.sesion = { tipo, mundo: mundo.id, nodo, ejercicios, indice: 0, errores: 0, pistas: 0, aciertos: 0, xpGanado: 0 };
    await cierraCurso(db, yo);
    return c.json(await pon(p));
  });

  app.post("/academia/responder", async (c) => {
    const yo = c.get("owner"), leido = responderBody.safeParse(await c.req.json().catch(() => null));
    if (!leido.success) throw new AppError("Datos no válidos", 422);
    const p = await leeProgreso(db, yo), s = p.sesion, { ejercicio: id, respuesta, pista = 0 } = leido.data;
    if (!s || s.ejercicios[s.indice] !== id) throw new AppError("Esa pregunta ya no está abierta. Vuelve a abrir la lección.", 409);
    const e = EJERCICIOS.get(id), m = s.tipo === "repaso" ? MUNDOS.find((x) => x.id === s.mundo) : MUNDO_DE.get(s.nodo);
    if (!e || !m) throw new AppError("Esa pregunta no existe", 404);
    const bien = evalua(e, respuesta), ev = p.competencias[e.competencia] ?? { intentos: 0, aciertos: 0, fallos: 0, formatos: [], sinPista: 0, ultimo: null };
    ev.intentos += 1; if (!ev.formatos.includes(e.tipo)) ev.formatos.push(e.tipo);
    if (bien) { ev.aciertos += 1; ev.ultimo = "bien"; if (pista === 0) ev.sinPista += 1; } else { ev.fallos += 1; ev.ultimo = "mal"; }
    p.competencias[e.competencia] = ev;
    if (pista > 0) s.pistas = Math.max(s.pistas, pista);
    const now = ahora(), nuevas: string[] = [];
    if (!bien) {
      s.errores += 1;
      const v = await pon(p);
      return c.json({ correcto: false, feedback: e.incorrecto, explicacion: e.explicacion, xpGanado: 0, nuevasInsignias: [], fin: null, vista: v });
    }
    // Premio de participación: solo la primera vez que se acierta cada ejercicio. El dominio se mide aparte.
    let xpGanado = 0;
    if (!p.resueltos[e.id]) { p.resueltos[e.id] = true; xpGanado = 5; p.xp += xpGanado; }
    const hoy = dia(now), r = p.racha;
    if (r.ultimo !== hoy) { r.dias = r.ultimo === ayer(now) ? r.dias + 1 : 1; r.ultimo = hoy; }
    r.mejor = Math.max(r.mejor, r.dias);
    s.aciertos += 1; s.xpGanado += xpGanado; s.indice += 1;
    let fin: FinAcademia | null = null;
    if (s.indice >= s.ejercicios.length) {
      const primera = (p.hechos[s.nodo] ?? 0) === 0;
      p.hechos[s.nodo] = (p.hechos[s.nodo] ?? 0) + 1;
      const bonus = s.tipo === "leccion" ? (primera ? 15 : 0) : s.tipo === "reto" ? (primera ? 25 : 0) : (primera ? 10 : 0);
      p.xp += bonus; xpGanado += bonus; s.xpGanado += bonus;
      if (s.tipo === "leccion") {
        dar(p, "primer-paso", nuevas);
        if (s.errores === 0 && s.pistas === 0) dar(p, "sin-pistas", nuevas);
        const hechas = Object.entries(p.hechos).filter(([k, v]) => /^m\d+-l\d+$/.test(k) && v > 0).length;
        if (hechas >= 10) dar(p, "diez-lecciones", nuevas);
        const m0 = MUNDOS[0]!;
        if (m0.lecciones.every((l) => (p.hechos[l.id] ?? 0) > 0)) dar(p, "mundo-0", nuevas);
      }
      if (p.racha.dias >= 3) dar(p, "racha-3", nuevas);
      if (p.competencias["luau.print"] && estadoDe(p.competencias["luau.print"]) === "dominada") dar(p, "print-maestro", nuevas);
      fin = { nodo: s.nodo, tipo: s.tipo, titulo: leccionDe(s).titulo, xpGanado: s.xpGanado, aciertos: s.aciertos, total: s.ejercicios.length, errores: s.errores, pistas: s.pistas,
        competencias: [...new Set(s.ejercicios.map((x) => EJERCICIOS.get(x)!.competencia))].map((id) => ({ id, nombre: COMPETENCIAS[id] ?? id, estado: estadoDe(p.competencias[id]) })),
        siguiente: siguienteDe(p) };
      p.sesion = null;
    }
    const v = await pon(p);
    return c.json({ correcto: true, feedback: e.correcto, explicacion: e.explicacion, xpGanado, nuevasInsignias: nuevas.map((id) => INSIGNIAS.find((x) => x.id === id)).filter(Boolean), fin, vista: v });
  });

  app.post("/academia/cerrar", async (c) => { const p = await leeProgreso(db, c.get("owner")); p.sesion = null; return c.json(await pon(p)); });
  return app;
}
