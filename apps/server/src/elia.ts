// ELIA_V1 - la charla con Elia, un personaje de Agntia World. El motor con el que piensa se elige en elia-motor.ts.
//
// Solo conversa: no tiene herramientas, no ve datos de la empresa y no trabaja si nadie le habla. Contesta siempre el
// modelo, con sus palabras: las fichas, lo que le han enseñado y sus recuerdos son apuntes que lee antes, no un guion.
// Lo único fijo es la respuesta ante un peligro o una propuesta fuera de lugar (elia-cuidado.ts).
import { createHash } from "node:crypto";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { AgentMemory } from "../../../packages/domain/src/agent.ts";
import type { Store } from "./db.ts";
import { ZONA_CASA } from "./zona.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { esCruel, esSecreto, limpia, RESPUESTAS, revisa, seSale, type Aviso } from "./elia-cuidado.ts";
import { FICHAS_ELIA, IDENTIDAD, MUESTRAS, SOBRE_ELLA, VIVENCIAS, type FichaElia } from "./elia-ficha.ts";
import { PRIVATE_MEMORIES_COLLECTION, type MemoryService } from "./engine/memory.ts";
import { terms } from "./engine/search/analyzer.ts";
import { BASTA, DE_VERAS, elige, firme, juzga, piensa, SIN_PLAN, porDentro, vigentes, type Pensado, type PorDentro } from "./elia-mente.ts";
import { ordenDe, type Orden, type Plan } from "../../../packages/domain/src/planes.ts";
import { createMotor } from "./elia-motor.ts";
import { SIEMPRE } from "./elia-voz.ts";
import { currentTenantScope } from "./tenant-scope.ts";
import { AppError } from "./errors.ts";
import { esDeCasa, MOTOR_ID, MOTORES, type Motores, perfilDe } from "./motores.ts";
import { RateLimiter } from "./rate-limit.ts";

const KIND = "elia-chats", CHAT = "charla", DUDAS = "elia-dudas", LECCIONES = "elia-lecciones", TODOS = "elia", MAX_DUDAS = 200, GUARDA = 200, TURNOS = 8, MAX_RECUERDOS = 200;
export interface Linea { id: string; de: "persona" | "elia"; texto: string; at: string; aviso?: Aviso; /** La pantalla de la que habla. */ va?: string; /** Con qué motor lo pensó; sin él, es un texto suyo. */ motor?: string; /** Lo que pasó por su cabeza. */ mente?: PorDentro; /** El plan del juego que propone. */ plan?: string }
/** Lo que no supo del programa. Sin nombre de quien lo preguntó. */
export interface Duda { id: string; pregunta: string; pantalla?: string; veces: number; at: string }
export interface Leccion { id: string; pregunta: string; respuesta: string; at: string }
interface Charla { id: string; lineas: Linea[] }
export interface Turno { role: "system" | "user" | "assistant"; content: string }
/** Clean-room is the default. Each Agntia context source has an independent, opt-in switch. */
export const cleanRoomEnabled = (env: NodeJS.ProcessEnv = process.env): boolean => env.ELIA_CLEAN_ROOM !== "0";
export interface EliaContextSwitches {
  identity: boolean; examples: boolean; rag: boolean; memory: boolean;
  lessons: boolean; history: boolean; cognition: boolean; userContext: boolean; autoLearn: boolean;
}
export const eliaContextSwitchesFromEnv = (env: NodeJS.ProcessEnv = process.env): EliaContextSwitches => ({
  identity: env.ELIA_CONTEXT_IDENTITY === "1",
  examples: env.ELIA_CONTEXT_EXAMPLES === "1",
  rag: env.ELIA_CONTEXT_RAG === "1",
  memory: env.ELIA_CONTEXT_MEMORY === "1",
  lessons: env.ELIA_CONTEXT_LESSONS === "1",
  history: env.ELIA_CONTEXT_HISTORY === "1",
  cognition: env.ELIA_CONTEXT_COGNITION === "1",
  userContext: env.ELIA_CONTEXT_USER === "1",
  autoLearn: env.ELIA_CONTEXT_AUTO_LEARN === "1",
});
export function cleanRoomMessages(text: string, context: {
  switches?: Partial<EliaContextSwitches>; history?: readonly Linea[]; rag?: readonly FichaElia[];
  memories?: readonly AgentMemory[]; lesson?: Leccion; cognition?: string; userContext?: string;
} = {}): Turno[] {
  const on = (key: keyof EliaContextSwitches) => context.switches?.[key] === true;
  const messages: Turno[] = [];
  if (on("identity")) messages.push({ role: "system", content: IDENTIDAD });
  if (on("userContext") && context.userContext) messages.push({ role: "system", content: context.userContext });
  if (on("rag") && context.rag?.length) messages.push({ role: "system", content: `Documentación recuperada:\n${context.rag.map((f) => f.texto).join("\n")}` });
  if (on("memory") && context.memories?.length) messages.push({ role: "system", content: `Recuerdos recuperados:\n${context.memories.map((m) => m.text).join("\n")}` });
  if (on("lessons") && context.lesson) messages.push({ role: "system", content: `Lección recuperada: ${context.lesson.respuesta}` });
  if (on("cognition") && context.cognition) messages.push({ role: "system", content: context.cognition });
  if (on("examples")) messages.push(...MUESTRAS.flatMap(({ dice, elia }): Turno[] => [{ role: "user", content: dice }, { role: "assistant", content: elia }]));
  if (on("history")) messages.push(...(context.history ?? []).filter((l) => !l.aviso).map((l): Turno => ({ role: l.de === "elia" ? "assistant" : "user", content: l.texto.slice(0, 300) })));
  messages.push({ role: "user", content: text });
  return messages;
}
type Db = Store | TenantScopedStore;

/** «subo», «subir» y «sube» son lo mismo. */
const raiz = (w: string) => w.replace(/(ar|er|ir|as|es|an|en|[aeiou])$/, "").slice(0, 5);
/** Las fichas que tocan lo que se pregunta. Pesan más las palabras clave y las que salen en pocas fichas. */
const INDICE = FICHAS_ELIA.map((ficha) => ({ ficha, id: raiz(terms(ficha.id)[0] ?? ficha.id), claves: new Set(terms(ficha.claves)), texto: new Set(terms(ficha.texto)) }));
export function busca(text: string, max = 2): FichaElia[] {
  const asked = [...new Set(terms(text))], rare = (w: string) => 1 / Math.sqrt(INDICE.filter((i) => i.claves.has(w)).length || 1);
  const found = INDICE.map((i) => ({ ficha: i.ficha, score: asked.reduce((n, w) => n + (raiz(w) === i.id ? 3 : 0) + (i.claves.has(w) ? 3 * rare(w) : i.texto.has(w) ? .8 : 0), 0) })).filter((x) => x.score >= 1.5).sort((a, b) => b.score - a.score);
  return found.filter((x) => x.score >= found[0]!.score * .55).slice(0, max).map((x) => x.ficha);
}

/** Solo se guarda lo que la persona cuenta de sí misma, con sus palabras: así no se puede inventar un recuerdo. */
const DE_MI = /\b(me llamo|mi nombre es|ll[aá]mame|soy (de|un|una|muy)|vivo en|tengo (un|una|dos|tres|\d+) |mi (hij[oa]|madre|padre|pareja|marido|mujer|novi[oa]|herman[oa]|perr[oa]|gat[oa]|abuel[oa]|amig[oa]|trabajo|empresa|sueño|cumpleaños)|me (gusta|encanta|da miedo|preocupa|duele)|odio |echo de menos|estoy (triste|feliz|cansad[oa]|contento|contenta|nervios[oa]|preocupad[oa])|recuerda que|acu[eé]rdate de que|no (te )?olvides que|mañana (tengo|voy|empiezo)|he (conseguido|terminado|perdido|empezado))/i;
export function loQueCuenta(text: string): string | null {
  const phrase = text.split(/(?<=[.!?\n])\s+/).map((s) => s.trim()).filter((s) => s.length > 7 && !/[?¿]/.test(s) && DE_MI.test(s)).join(" ").slice(0, 240);
  return phrase && !esSecreto(phrase) ? phrase : null;
}
const dia = (at: string | number) => new Date(at).toLocaleDateString("es-ES", { timeZone: ZONA_CASA, day: "numeric", month: "long" });
const hora = (at: number) => new Date(at).toLocaleString("es-ES", { timeZone: ZONA_CASA, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
/** Solo los que hablan de lo mismo: si se le ponen delante los demás, los mete en todas las respuestas. */
export function eligeRecuerdos(all: readonly AgentMemory[], text: string, max: number): AgentMemory[] {
  const asked = new Set(terms(text));
  return all.map((m) => ({ m, n: terms(m.text).filter((w) => asked.has(w)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.m);
}
const PREGUNTA = /[?¿]|\b(c[oó]mo|d[oó]nde|expl[ií]ca|ens[eé][ñn]a(?!rte)|cu[eé]nta|h[aá]bla|descr[ií]be)/i;
const DE_USO = /\b(qui[eé]n es|c[oó]mo|d[oó]nde|qu[eé] es|qu[eé] son|qu[eé] hay|para qu[eé] (sirve|vale)|qui[eé]n(es)? (ve|puede|lo ve|est[aá]|son)|se puede|puedo|cu[aá]nt[oa]s?|expl[ií]ca|ens[eé][ñn]ame|sabes (usar|algo))/i;
const ENCARGO = /\b(puedes|podr[ií]as|quiero que|haz|hazme|cr[eé]a|cr[eé]ame|crearme|hacerme|m[aá]nda|m[aá]ndame|env[ií]a|env[ií]ame|escr[ií]beme|ap[uú]ntame|b[oó]rrame|p[aá]game|ll[eé]vame|abre|[aá]breme)\b/i;
const AQUI = /(qu[eé] (es|hago|se hace|puedo hacer|hay) (en )?(esto|aqu[ií]|esta pantalla)|para qu[eé] (sirve|es) (esto|esta pantalla)|c[oó]mo (va|funciona|se usa) (esto|esta pantalla)|no entiendo (nada|esto|esta pantalla)|expl[ií]came (esto|esta pantalla)|estoy perdid[oa] (aqu[ií]|con esto))/i;
const DEL_PROGRAMA = /\b(export\w*|import\w*|bot[oó]n|pantalla|programa|aplicaci[oó]n|app|integra\w*|conect\w*|configur\w*|instal\w*|descarg\w*|imprim\w*|sincroniz\w*|agntiapro|men[uú]|archivos?|photoshop|word|google|instagram|api|copia de seguridad|usuarios?|laia)\b/i;
const HISTORIA = /\b(cu[eé]nta(me|nos)|historia|cuento|aventura)\b/i;
/** Pide una historia sin decir cuál: cuenta una de las suyas, que ya están escritas. */
const UNA_SUYA = /^\W*(elia\W+)?(me )?(cu[eé]nta(me|nos|s)?\W+)?(una?|otr[ao]|alg[uú]n[ao]?)?\s*(historia|cuento|aventura)?( tuy[ao]| corta)?( por favor)?\W*$/i;
const MEMORIA = /\b(te acuerdas|recuerdas|qu[eé] sabes de m[ií]|qu[eé] te (dije|cont[eé])|te he (contado|dicho)|c[oó]mo me llamo)\b/i;
/** Lo que responde en ella. Un tope bajo la dejaba a media frase. */
const LARGO = 450, CORTO = 60;
const AMPLIA = /\b(expl[ií]ca\w*|cu[eé]nta(me|nos)|detalle|paso a paso|historia|cuento|m[aá]s largo)\b/i;
/** Cómo habla con la mente encendida. No toca quién es: eso sigue en IDENTIDAD. */
const MANERA = "\n\nCómo hablas en esta charla: poco. Una frase, a veces dos, con palabras sencillas y tuyas. Contestas a lo último que te han dicho. Puedes tener una ocurrencia si nace de eso. No explicas, no animas por animar y no ofreces ayuda. Ves una cosa, le das la vuelta y te quedas con lo que importa. Si hay que ir a algún sitio, tiras tú de los demás.";
/** Con un modelo grande no hacen falta muletas: escucha, contesta a eso y hace caso. */
const MANERA_GRANDE = "\n\nCómo hablas en esta charla: poco, una o dos frases cortas. Primero contestas de verdad a lo que te acaban de decir; después, si sale solo, una ocurrencia. Haces caso: si te piden algo que en el juego se puede hacer, dices que sí y vais. Si te corrigen, lo aceptas a la primera. Sigues el hilo de la charla y no cambias de tema. Nada de frases sueltas que no vengan a cuento.";
/** Repite sus propias instrucciones: cinco palabras seguidas de ellas ya no es hablar, es leerlas. */
const trozos = (t: string) => { const w = t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").match(/[a-zñ0-9]+/g) ?? []; return w.slice(4).map((_, i) => w.slice(i, i + 5).join(" ")); };
const INSTRUCCIONES = new Set((IDENTIDAD + MANERA + MANERA_GRANDE).split(/[.\n]+/).filter((x) => /\b(eres|dices|contestas|hablas|puedes|tienes|te|explicas|ofreces|tu|nadie)\b/i.test(x) && !/recuerdo|cuaderno|«/i.test(x)).flatMap(trozos));
export const seLee = (t: string) => trozos(t).some((x) => INSTRUCCIONES.has(x));
/** Lo fijo va delante para que el modelo lo lea una sola vez; lo que cambia va con la última frase. */
export const FIJO: readonly Turno[] = [{ role: "system", content: IDENTIDAD }, ...MUESTRAS.flatMap(({ dice, elia }): Turno[] => [{ role: "user", content: dice }, { role: "assistant", content: elia }])];
export const FIJO_MENTE: readonly Turno[] = [{ role: "system", content: IDENTIDAD + MANERA }, ...SIEMPRE.flatMap(({ dice, elia }): Turno[] => [{ role: "user", content: dice }, { role: "assistant", content: elia }])];
export const FIJO_GRANDE: readonly Turno[] = [{ role: "system", content: IDENTIDAD + MANERA_GRANDE }, ...FIJO.slice(1)];
export interface Guion { turnos: Turno[]; /** Desde aquí, lo de ahora: sus apuntes y la pregunta. */ solo: number; /** La pantalla de la que se habla. */ va?: string; /** No tiene apuntes de eso: se guarda para que alguien se lo enseñe. */ duda?: boolean; /** Sus apuntes, si de esto sabe: con ellos puede alargarse. */ sabe?: string }
const HACE: Readonly<Record<Orden, string>> = { sigue: "Me pide que vaya detrás: ya voy andando a su lado. Se lo digo corto.", quieta: "Me pide que me quede aquí: me quedo. Se lo digo corto.", lleva: "Me pide ir a un sitio: vamos ya. Se lo digo corto." };
/** Lo que le han enseñado, si la pregunta es casi la misma. */
export function aprendida(text: string, lecciones: readonly Leccion[]): Leccion | undefined {
  const asked = new Set(terms(text)); if (!asked.size) return undefined;
  const near = lecciones.map((l) => { const known = new Set(terms(l.pregunta)), both = [...known].filter((w) => asked.has(w)).length; return { l, n: both / Math.max(1, new Set([...known, ...asked]).size) }; }).sort((a, b) => b.n - a.n)[0];
  return near && near.n >= .6 ? near.l : undefined;
}
/** Entre 8 y 16 frases: se corta a saltos para que el modelo no tenga que releerlo todo en cada respuesta. */
function reciente(lineas: readonly Linea[]): Linea[] { const all = lineas.filter((l) => !l.aviso); return all.slice(Math.max(0, Math.floor((all.length - TURNOS) / TURNOS) * TURNOS)); }
const charla = (text: string, lineas: readonly Linea[], nota: string, mente?: Pensado, grande = false): Turno[] => [...(grande ? FIJO_GRANDE : mente ? FIJO_MENTE : FIJO), ...reciente(lineas).map((l): Turno => ({ role: l.de === "elia" ? "assistant" : "user", content: l.texto.slice(0, 300) })), ...(AMPLIA.test(text) ? [] : mente?.ejemplos ?? []).flatMap(({ dice, elia }): Turno[] => [{ role: "user", content: dice }, { role: "assistant", content: elia }]), ...(nota ? [{ role: "user", content: "¿Qué tienes en la cabeza ahora mismo?" }, { role: "assistant", content: nota }] satisfies Turno[] : []), { role: "user", content: text }];
export function guion(input: { text: string; name?: string | undefined; lineas: readonly Linea[]; recuerdos: readonly AgentMemory[]; lugar?: string | undefined; pantalla?: string | undefined; lecciones?: readonly Leccion[]; now?: number; mente?: Pensado | undefined; /** Lo que va a proponer en el juego. */ plan?: Plan | undefined; /** Piensa con un modelo grande de fuera. */ grande?: boolean; /** Lo que le pide que haga en el juego. */ orden?: Orden | undefined }): Guion {
  const { lineas, text, name, recuerdos, plan } = input, last = reciente(lineas), before = last.filter((l) => l.de === "persona").at(-1)?.texto ?? "";
  const grave = lineas.slice(-6).some((l) => l.aviso === "peligro"), pide = PREGUNTA.test(text) || DE_USO.test(text), memoria = MEMORIA.test(text);
  const aqui = input.pantalla ? FICHAS_ELIA.find((x) => x.va === input.pantalla) : undefined, sabida = pide ? aprendida(text, input.lecciones ?? []) : undefined;
  // «¿y quién lo ve?» sigue hablando de lo de antes.
  // Quien solo cuenta cómo le va no está preguntando por ninguna pantalla.
  const found = grave || memoria || plan || !(pide || ENCARGO.test(text) || HISTORIA.test(text)) ? [] : busca(text), sigue = !grave && !memoria && /^\W*y\b/i.test(text) && DE_USO.test(before) ? busca(before, 1) : [];
  const apuntes = [...new Set([...(/\b(qui[eé]n eres|c[oó]mo te llamas)\b/i.test(text) ? [SOBRE_ELLA[0]!] : []), ...(aqui && (AQUI.test(text) || (pide && !found.length && !plan)) ? [aqui] : []), ...(sigue.length ? sigue : found)])].slice(0, 2);
  if (!apuntes.length && !grave && !plan && HISTORIA.test(text)) apuntes.push(VIVENCIAS[Math.floor(lineas.length / 2) % VIVENCIAS.length]!);
  const programa = apuntes.find((x) => !VIVENCIAS.includes(x) && !SOBRE_ELLA.includes(x)), duda = !grave && !plan && !sabida && !programa && pide && DEL_PROGRAMA.test(text);
  const recuerda = memoria ? (eligeRecuerdos(recuerdos, text.replace(MEMORIA, " "), 3).length ? eligeRecuerdos(recuerdos, text.replace(MEMORIA, " "), 3) : recuerdos.slice(0, 3)) : eligeRecuerdos(recuerdos.filter((m) => !last.some((l) => l.texto.includes(m.text))), text, 1);
  const sabe = [plan ? `Le propongo ir a «${plan.nombre}». ${plan.que}` : "", sabida ? `Esto me lo han enseñado: ${sabida.respuesta}` : "", ...apuntes.map((x) => x.texto), ...recuerda.map((m) => `${name ?? "Quien me habla"} me contó el ${dia(m.createdAt)}: «${m.text}»`)].filter(Boolean).join("\n");
  const nota = [
    name ? `Estoy hablando con ${name}.` : "", input.orden ? HACE[input.orden] : "", input.lugar ? `Estoy ${input.lugar}.` : "",
    /\bqu[eé] (hora|d[ií]a) es\b/i.test(text) ? `Ahora es ${hora(input.now ?? Date.now())}.` : "",
    sabe, DE_VERAS.test(text) ? "Mis historias son cuentos de cuando me imaginaron. No me han pasado de verdad." : "", memoria && !recuerda.length ? "Todavía no me ha contado nada que recuerde." : "",
    duda ? "Hay cosas del programa que no me ha enseñado nadie. Esta es una: la apunto y pregunto." : "",
    grave ? "Hace un momento me ha contado algo muy serio: nada de juegos, hablo claro y le animo a hablar con alguien de confianza." : "", AMPLIA.test(text) && input.mente ? "Esto me lo ha pedido con calma: lo cuento yo, entero, en cuatro o cinco frases." : plan ? "Se lo digo corto y con ganas, como quien enseña su casa." : input.mente?.nota ?? "",
  ].filter(Boolean).join("\n");
  const turnos = charla(text, lineas, nota, input.mente, input.grande);
  return { turnos, solo: nota ? -3 : -1, ...(programa?.va && programa.va !== input.pantalla ? { va: programa.va } : {}), ...(duda ? { duda } : {}), ...(sabe ? { sabe } : {}) };
}

/** Lo pensado, sin frases hechas: queda lo que recuerda y lo que no puede salirle mal. */
function grandes(p: Pensado, text: string): Pensado {
  const { chispa: _, ...resto } = p, fija = firme(text)?.dice, suya = p.viene?.que === "historia";
  return { ...resto, ejemplos: [], nota: p.leido || (p.viene && !suya) ? p.nota.split(/(?=Me acuerdo|De esto)/).at(-1)! : "", ...(fija ? { chispa: fija } : {}) };
}
export interface EliaOptions { db: Db; memory: Pick<MemoryService, "rememberPrivate">; nameOf?: (owner: string) => Promise<string | undefined>; /** Quien dirige ve lo que no supo y se lo enseña. */ dirige?: (owner: string, tenantId: string) => Promise<boolean>; url?: string; model?: string; on?: boolean; /** Con qué motor piensa: se elige aquí o en Ajustes › Modelos. */ motores?: Pick<Motores, "todo" | "pon">; env?: NodeJS.ProcessEnv; fetch?: typeof fetch; waitMs?: number; /** Apagada (`ELIA_MENTE=0`), habla como antes: una sola respuesta, sin pensarla. */ mente?: boolean }
export function createElia({ db, memory, nameOf, dirige = async () => false, url = process.env.ELIA_URL?.trim() || "http://127.0.0.1:11434", model = process.env.ELIA_MODEL?.trim() || "salamandra", on = process.env.ELIA !== "0", motores: elegidos, env = process.env, fetch: transport = fetch, waitMs = 90_000, mente: pensando = process.env.ELIA_MENTE !== "0" }: EliaOptions) {
  const motores = createMotor({ url, model, waitMs, fetch: transport, env }), cleanRoom = cleanRoomEnabled(env), contextSwitches = eliaContextSwitchesFromEnv(env), suyo = (owner: string) => `elia:${owner}`, talking = new Set<string>();
  const empresa = () => { const id = currentTenantScope()?.tenantId; if (!id) throw new AppError("Entra en tu empresa para hablar con Elia", 403); return id; };
  const motor = async () => (await elegidos?.todo(empresa()))?.elia?.modelo ?? motores.base;
  const chat = async (owner: string) => (await db.get<Charla>(owner, KIND, CHAT))?.lineas ?? [];
  const recuerdos = async (owner: string) => (await db.list<AgentMemory>(suyo(owner), PRIVATE_MEMORIES_COLLECTION, { limit: MAX_RECUERDOS })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const lecciones = async () => (await db.list<Leccion>(TODOS, LECCIONES, { limit: 1000 })).sort((a, b) => b.at.localeCompare(a.at));
  const dudas = async () => (await db.list<Duda>(TODOS, DUDAS, { limit: MAX_DUDAS })).sort((a, b) => b.veces - a.veces || b.at.localeCompare(a.at));
  const apunta = async (pregunta: string, pantalla?: string) => {
    if (esSecreto(pregunta) || /@|\d{6}/.test(pregunta)) return;
    const id = createHash("sha256").update([...new Set(terms(pregunta))].sort().join(" ")).digest("hex").slice(0, 32), old = await db.get<Duda>(TODOS, DUDAS, id);
    if (!old && (await dudas()).length >= MAX_DUDAS) return;
    await db.put<Duda>(TODOS, DUDAS, { id, pregunta: old?.pregunta ?? pregunta.slice(0, 200), ...(pantalla ? { pantalla } : {}), veces: (old?.veces ?? 0) + 1, at: new Date().toISOString() });
  };

  return {
    chat, recuerdos, lecciones, dudas, dirige,
    cleanRoom: () => cleanRoom,
    recuerdosVisibles: () => !cleanRoom || contextSwitches.memory || contextSwitches.autoLearn,
    async ensena(pregunta: string, respuesta: string, duda?: string): Promise<Leccion> {
      const id = createHash("sha256").update(terms(pregunta).join(" ")).digest("hex").slice(0, 32), saved = await db.put<Leccion>(TODOS, LECCIONES, { id, pregunta, respuesta, at: new Date().toISOString() });
      if (duda) await db.remove(TODOS, DUDAS, duda);
      return saved;
    },
    async quita(kind: "dudas" | "lecciones", id: string) { await db.remove(TODOS, kind === "dudas" ? DUDAS : LECCIONES, id); },
    motor,
    async despierta(): Promise<boolean> { return on && motores.despierta(await motor()); },
    /** Al abrir su pantalla, el modelo de casa se carga y lee quién es: así la primera respuesta no tarda. Fuera no se llama a nadie. */
    async prepara(): Promise<void> { if (cleanRoom) return; const now = await motor(); if (on && esDeCasa(now) && motores.libre()) await motores.di(now, pensando ? FIJO_MENTE : FIJO, 1).catch(() => undefined); },
    async motores() { return { motor: await motor(), casa: await motores.installed(), fuera: MOTORES.filter((m) => !esDeCasa(m.id) && perfilDe(m.id, env)) }; },
    async ponMotor(id: string) {
      if (!(esDeCasa(id) ? (await motores.installed()).includes(id) : perfilDe(id, env)) || !elegidos) throw new AppError("Ese motor no está disponible", 422);
      await elegidos.pon(empresa(), "elia", { modelo: id });
    },
    async contesta(owner: string, text: string, { lugar, pantalla }: { lugar?: string | undefined; pantalla?: string | undefined } = {}): Promise<{ lineas: Linea[]; recuerdo: boolean }> {
      if (!on) throw new AppError("Elia está dormida ahora mismo.", 503);
      if (talking.has(owner)) throw new AppError("Elia todavía te está contestando.", 409);
      talking.add(owner);
      try {
        const lineas = await chat(owner), known = cleanRoom ? (contextSwitches.memory || contextSwitches.autoLearn ? await recuerdos(owner) : []) : await recuerdos(owner), valen = cleanRoom ? (contextSwitches.memory ? vigentes(known) : []) : vigentes(known), aviso = revisa(text), asked = new Date().toISOString();
        let answer: string, va: string | undefined, con: string | undefined, dentro: PorDentro | undefined, propone: Plan | undefined;
        if (cleanRoom && aviso) {
          // Safety decisions are server-side policy, not model conditioning; they remain active in clean-room.
          answer = RESPUESTAS[aviso];
        } else if (cleanRoom) {
          // No Agntia identity, system prompt, examples, RAG, memories, lessons, cognition, or chat history unless opted in.
          // For an allowed request, the provider receives only the current user message plus explicitly enabled sources.
          const now = await motor();
          const lesson = contextSwitches.lessons ? aprendida(text, await lecciones()) : undefined;
          const selectedMemories = contextSwitches.memory ? eligeRecuerdos(valen, text, 2) : [];
          const cognition = contextSwitches.cognition ? piensa({ text, lineas: contextSwitches.history ? lineas : [], recuerdos: selectedMemories }).nota : undefined;
          const userContext = contextSwitches.userContext ? [await nameOf?.(owner).catch(() => undefined), lugar, pantalla].filter(Boolean).join(". ") : undefined;
          const messages = cleanRoomMessages(text, { switches: contextSwitches, history: contextSwitches.history ? reciente(lineas) : [], rag: contextSwitches.rag ? busca(text) : [], memories: selectedMemories, lesson, cognition, userContext });
          const said = await motores.di(now, messages, LARGO).catch((e: unknown) => { if (e instanceof AppError) throw e; throw new AppError("El modelo no contesta ahora mismo. Prueba en un momento.", 503); });
          answer = limpia(said.texto);
          if (!answer) throw new AppError("El modelo ha devuelto una respuesta vacía.", 503);
          if (seSale(answer)) answer = RESPUESTAS.limite;
          else if (esSecreto(answer)) answer = "No voy a repetir credenciales ni datos sensibles.";
          else if (esCruel(answer)) answer = "Prefiero responder sin insultos ni humillaciones.";
          con = now;
        } else if (aviso) answer = RESPUESTAS[aviso];
        else if (pensando && /cu[eé]nta|historia|cuento/i.test(text) && UNA_SUYA.test(text) && !lineas.slice(-6).some((l) => l.aviso === "peligro")) {
          const contadas = lineas.filter((l) => l.de === "elia").map((l) => l.texto);
          answer = (VIVENCIAS.find((v) => !contadas.includes(v.texto)) ?? VIVENCIAS[lineas.length % VIVENCIAS.length]!).texto;
        } else {
          const name = await nameOf?.(owner).catch(() => undefined), grave = lineas.slice(-6).some((l) => l.aviso === "peligro");
          propone = pensando && !grave && pantalla === "gaming" && !["sigue", "quieta"].includes(ordenDe(text) ?? "") ? elige(text, lineas) : undefined;
          const now = await motor();
          const grande = !esDeCasa(now), orden = pantalla === "gaming" && !grave ? ordenDe(text) : undefined;
          const pensado = pensando ? piensa({ plan: propone, text, lineas, recuerdos: valen, delante: reciente(lineas).length, grave }) : undefined;
          // Al grande las frases hechas y los marcos lo despistan: solo se le dan los recuerdos que vengan a cuento.
          const mente = pensado && grande ? grandes(pensado, text) : pensado;
          const plan = guion({ plan: propone, grande, orden, text, name, lineas, recuerdos: valen, lugar, pantalla, lecciones: await lecciones(), mente });
          va = plan.va; con = now;
          if (plan.duda) await apunta(text, pantalla);
          const think = async (turnos: readonly Turno[], largo = LARGO, calor?: number) => { const said = await motores.di(now, turnos, largo, calor).catch((e: unknown) => { if (e instanceof AppError) throw e; throw new AppError("Elia no contesta ahora mismo. Prueba en un momento.", 503); }); return { texto: limpia(said.texto), fe: said.fe }; };
          // Solo se repite, sin la charla que la despista, si viene vacía, si calca una respuesta de antes o si se va a donde una niña de quince años no va.
          const wrong = (t: string) => !t || seSale(t) || esSecreto(t) || esCruel(t) || seLee(t), calca = (t: string) => t.length > 25 && lineas.slice(-12).some((l) => l.de === "elia" && l.texto === t);
          if (mente) {
            // Se le ocurren varias, se escucha y dice la que más suena a ella. Un motor de fuera cuesta dinero: solo una.
            const suelta = !propone && (plan.sabe !== undefined || AMPLIA.test(text) || plan.duda), ocurre: { texto: string; nota: number; pegas: string[] }[] = [];
            for (let i = 0; i < (esDeCasa(now) ? mente.vueltas : 1); i++) {
              const { texto, fe } = await think(plan.turnos, suelta || !esDeCasa(now) ? LARGO : CORTO, suelta ? .35 + i * .15 : mente.calor + i * .1);
              if (wrong(texto)) continue;
              ocurre.push({ texto, ...juzga(texto, { text, pensado: mente, lineas, name, fe, plan: propone, ...(suelta ? { apuntes: plan.sabe ?? "sí" } : {}) }) });
              if (ocurre.at(-1)!.nota >= BASTA || (suelta && !ocurre.at(-1)!.pegas.length)) break;
            }
            // Si nada de lo que se le ocurre suena bien, le queda lo que ella ya decía de esto.
            if (mente.chispa && !suelta && !propone && !ocurre.some((x) => x.nota >= BASTA)) ocurre.push({ texto: mente.chispa, ...juzga(mente.chispa, { text, pensado: mente, lineas, name }) });
            const [dice, ...callo] = ocurre.sort((a, b) => b.nota - a.nota);
            if (propone && (!dice || dice.pegas.includes(SIN_PLAN))) { answer = propone.dice; dentro = porDentro(mente, ocurre); }
            // Si tiene el recuerdo y no le sale decirlo, lo lee de su cuaderno.
            else { answer = mente.leido && !dice?.pegas.every((x) => !x.includes("recuerd") && !x.includes("olvidado")) ? mente.leido : dice?.texto ?? ""; dentro = porDentro(mente, callo); }
          } else answer = (await think(plan.turnos)).texto;
          if (wrong(answer) || calca(answer)) answer = (await think([...(grande ? FIJO_GRANDE : mente ? FIJO_MENTE : FIJO), ...plan.turnos.slice(plan.solo)])).texto;
          if (wrong(answer)) answer = "Me he hecho un lío. ¿Me lo dices de otra forma?";
        }
        const mark = aviso ? { aviso } : {};
        const added: Linea[] = [{ id: crypto.randomUUID(), de: "persona", texto: text, at: asked, ...mark }, { id: crypto.randomUUID(), de: "elia", texto: answer, at: new Date().toISOString(), ...mark, ...(va ? { va } : {}), ...(con ? { motor: con } : {}), ...(dentro ? { mente: dentro } : {}), ...(propone ? { plan: propone.id } : {}) }];
        await db.put<Charla>(owner, KIND, { id: CHAT, lineas: [...lineas, ...added].slice(-GUARDA) });
        const cuenta = (cleanRoom ? !contextSwitches.autoLearn : false) || aviso || known.length >= MAX_RECUERDOS ? null : loQueCuenta(text);
        const saved = cuenta ? (await memory.rememberPrivate(suyo(owner), cuenta, { source: "Elia" })).created : false;
        return { lineas: added, recuerdo: saved };
      } finally { talking.delete(owner); }
    },
    async borraCharla(owner: string) { await db.remove(owner, KIND, CHAT); },
    async olvida(owner: string, id: string) { await db.remove(suyo(owner), PRIVATE_MEMORIES_COLLECTION, id); },
  };
}

export function eliaRoutes(elia: ReturnType<typeof createElia>, limiter = new RateLimiter(120, 60 * 60 * 1000)) {
  const app = new Hono<{ Variables: { owner: string; ctx: { tenantId: string } } }>();
  const manda = async (c: Context<{ Variables: { owner: string; ctx: { tenantId: string } } }>) => { if (!await elia.dirige(c.get("owner"), c.get("ctx").tenantId)) throw new AppError("Esto solo lo hace quien dirige", 403); };
  app.use("*", bodyLimit({ maxSize: 8000, onError: (c) => c.json({ error: "Es demasiado largo" }, 413) }));
  app.use("*", async (c, next) => { await next(); c.header("Cache-Control", "no-store"); });
  app.get("/", async (c) => { const [motor, lineas, despierta, dirige] = await Promise.all([elia.motor(), elia.chat(c.get("owner")), elia.despierta(), elia.dirige(c.get("owner"), c.get("ctx").tenantId)]); return c.json({ lineas, despierta, dirige, fuera: !esDeCasa(motor) }); });
  app.post("/", async (c) => {
    const owner = c.get("owner"), input = z.strictObject({ texto: z.string().trim().min(1).max(1500), lugar: z.string().trim().max(120).optional(), pantalla: z.string().regex(/^[a-z-]{2,40}$/).optional() }).safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError("Escribe algo más corto", 422);
    if (!limiter.take(`elia:${owner}`).allowed) throw new AppError("Elia necesita descansar un rato. Vuelve luego.", 429);
    return c.json(await elia.contesta(owner, input.data.texto, input.data));
  });
  app.post("/despertar", async (c) => { if (limiter.take(`elia:${c.get("owner")}`).allowed) await elia.prepara(); return c.json({ ok: true }); });
  app.delete("/", async (c) => { await elia.borraCharla(c.get("owner")); return c.json({ ok: true }); });
  app.get("/recuerdos", async (c) => c.json({ recuerdos: elia.recuerdosVisibles() ? (await elia.recuerdos(c.get("owner"))).map(({ id, text, createdAt }) => ({ id, texto: text, at: createdAt })) : [] }));
  app.delete("/recuerdos/:id", async (c) => { await elia.olvida(c.get("owner"), c.req.param("id")); return c.json({ ok: true }); });
  app.get("/motor", async (c) => { await manda(c); return c.json(await elia.motores()); });
  app.put("/motor", async (c) => {
    await manda(c);
    const input = z.strictObject({ motor: z.string().max(120).regex(MOTOR_ID) }).safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError("Escribe el motor así: autor/modelo", 422);
    await elia.ponMotor(input.data.motor);
    return c.json(await elia.motores());
  });
  app.get("/aprender", async (c) => { await manda(c); const [dudas, lecciones] = await Promise.all([elia.dudas(), elia.lecciones()]); return c.json({ dudas, lecciones }); });
  app.post("/aprender", async (c) => {
    await manda(c);
    const input = z.strictObject({ pregunta: z.string().trim().min(3).max(200), respuesta: z.string().trim().min(2).max(600), duda: z.string().max(64).optional() }).safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError("Escribe la pregunta y una respuesta corta", 422);
    if (esSecreto(input.data.respuesta) || seSale(input.data.respuesta)) throw new AppError("Eso no se lo puede aprender Elia", 422);
    return c.json(await elia.ensena(input.data.pregunta, input.data.respuesta, input.data.duda), 201);
  });
  app.delete("/aprender/:que/:id", async (c) => { await manda(c); const que = c.req.param("que"); if (que !== "dudas" && que !== "lecciones") throw new AppError("Eso no existe", 404); await elia.quita(que, c.req.param("id")); return c.json({ ok: true }); });
  return app;
}
