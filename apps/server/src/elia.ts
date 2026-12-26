// ELIA_V1 - la charla con Elia, un personaje de Agntia World. Su voz es un modelo que corre en este servidor (Ollama).
//
// Solo conversa: no tiene herramientas, no ve datos de la empresa y no trabaja si nadie le habla. El modelo pone la charla.
// Lo que tiene que ser verdad (el programa, su isla, sus historias y lo que recuerda) sale de sus fichas tal cual: un
// modelo tan pequeño se inventa botones. Cuando esté entrenado se le podrá dejar más.
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import type { AgentMemory } from "../../../packages/domain/src/agent.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { esSecreto, limpia, RESPUESTAS, revisa, seSale, type Aviso } from "./elia-cuidado.ts";
import { FICHAS_ELIA, IDENTIDAD, MUESTRAS, SOBRE_ELLA, VIVENCIAS, type FichaElia } from "./elia-ficha.ts";
import { PRIVATE_MEMORIES_COLLECTION, type MemoryService } from "./engine/memory.ts";
import { terms } from "./engine/search/analyzer.ts";
import { AppError } from "./errors.ts";
import { RateLimiter } from "./rate-limit.ts";

const KIND = "elia-chats", CHAT = "charla", GUARDA = 200, TURNOS = 8, MAX_RECUERDOS = 200;
export interface Linea { id: string; de: "persona" | "elia"; texto: string; at: string; aviso?: Aviso }
interface Charla { id: string; lineas: Linea[] }
export interface Turno { role: "system" | "user" | "assistant"; content: string }
type Db = Store | TenantScopedStore;

/** Las fichas que tocan lo que se pregunta. Pesan más las palabras clave y las que salen en pocas fichas. */
const INDICE = FICHAS_ELIA.map((ficha) => ({ ficha, claves: new Set(terms(ficha.claves)), texto: new Set(terms(ficha.texto)) }));
export function busca(text: string, max = 2): FichaElia[] {
  const asked = [...new Set(terms(text))], rare = (w: string) => 1 / Math.sqrt(INDICE.filter((i) => i.claves.has(w)).length || 1);
  const found = INDICE.map((i) => ({ ficha: i.ficha, score: asked.reduce((n, w) => n + (i.claves.has(w) ? 3 * rare(w) : i.texto.has(w) ? .8 : 0), 0) })).filter((x) => x.score >= 1.5).sort((a, b) => b.score - a.score);
  return found.filter((x) => x.score >= found[0]!.score * .55).slice(0, max).map((x) => x.ficha);
}

/** Solo se guarda lo que la persona cuenta de sí misma, con sus palabras: así no se puede inventar un recuerdo. */
const DE_MI = /\b(me llamo|mi nombre es|ll[aá]mame|soy (de|un|una|muy)|vivo en|tengo (un|una|dos|tres|\d+) |mi (hij[oa]|madre|padre|pareja|marido|mujer|novi[oa]|herman[oa]|perr[oa]|gat[oa]|abuel[oa]|amig[oa]|trabajo|empresa|sueño|cumpleaños)|me (gusta|encanta|da miedo|preocupa|duele)|odio |echo de menos|estoy (triste|feliz|cansad[oa]|contento|contenta|nervios[oa]|preocupad[oa])|recuerda que|acu[eé]rdate de que|no (te )?olvides que|mañana (tengo|voy|empiezo)|he (conseguido|terminado|perdido|empezado))/i;
export function loQueCuenta(text: string): string | null {
  const phrase = text.split(/(?<=[.!?\n])\s+/).map((s) => s.trim()).filter((s) => s.length > 7 && !/[?¿]/.test(s) && DE_MI.test(s)).join(" ").slice(0, 240);
  return phrase && !esSecreto(phrase) ? phrase : null;
}
const dia = (at: string | number) => new Date(at).toLocaleDateString("es-ES", { timeZone: "Atlantic/Canary", day: "numeric", month: "long" });
const hora = (at: number) => new Date(at).toLocaleString("es-ES", { timeZone: "Atlantic/Canary", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
/** Solo los que hablan de lo mismo: si se le ponen delante los demás, los mete en todas las respuestas. */
export function eligeRecuerdos(all: readonly AgentMemory[], text: string, max: number): AgentMemory[] {
  const asked = new Set(terms(text));
  return all.map((m) => ({ m, n: terms(m.text).filter((w) => asked.has(w)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, max).map((x) => x.m);
}
const PREGUNTA = /[?¿]|\b(c[oó]mo|d[oó]nde|expl[ií]ca|ens[eé][ñn]a|cu[eé]nta|h[aá]bla|descr[ií]be)/i;
const DE_USO = /\b(qui[eé]n es|c[oó]mo|d[oó]nde|qu[eé] es|qu[eé] son|qu[eé] hay|para qu[eé] (sirve|vale)|qui[eé]n(es)? (ve|puede|lo ve|est[aá]|son)|se puede|puedo|cu[aá]nt[oa]s?|expl[ií]ca|ens[eé][ñn]ame|sabes (usar|algo))/i;
const ENCARGO = /\b(puedes|podr[ií]as|quiero que|haz|hazme|cr[eé]a|cr[eé]ame|crearme|hacerme|m[aá]nda|m[aá]ndame|env[ií]a|env[ií]ame|escr[ií]beme|ap[uú]ntame|b[oó]rrame|p[aá]game)\b/i;
const DEL_PROGRAMA = /\b(export\w*|import\w*|bot[oó]n|pantalla|programa|aplicaci[oó]n|app|integra\w*|conect\w*|configur\w*|instal\w*|descarg\w*|imprim\w*|sincroniz\w*|agntiapro|men[uú]|archivos?|photoshop|word|google|instagram|api)\b/i;
const HISTORIA = /\b(cu[eé]nta(me|nos)|historia|cuento|aventura)\b/i;
const MEMORIA = /\b(te acuerdas|recuerdas|qu[eé] sabes de m[ií]|qu[eé] te (dije|cont[eé])|te he (contado|dicho)|c[oó]mo me llamo)\b/i;
export const NO_LO_SE = ["Eso no lo sé, y prefiero decírtelo a inventarme un botón. Pregúntale a LAIA en el Chat.", "Ahí no llego: no lo tengo apuntado. LAIA, en el Chat, quizá sí lo sepa.", "Pues no lo sé. Lo apunto en mi cuaderno, que es donde guardo las preguntas buenas. Prueba con LAIA."] as const;

/** De una ficha, lo que responde a una pregunta que sigue a otra: «¿y quién lo ve?». */
function frase(texto: string, text: string): string | null {
  const asked = terms(text), best = texto.split(/(?<=[.])\s+/).map((s) => ({ s, n: terms(s).filter((w) => asked.includes(w)).length })).sort((a, b) => b.n - a.n)[0]!;
  return best.n ? best.s : null;
}
/** Lo fijo va delante para que el modelo lo lea una sola vez; lo que cambia va con la última frase. */
export const FIJO: readonly Turno[] = [{ role: "system", content: IDENTIDAD }, ...MUESTRAS.flatMap(({ dice, elia }): Turno[] => [{ role: "user", content: dice }, { role: "assistant", content: elia }])];
export interface Guion { /** Contesta sin modelo. */ fija?: string; turnos: Turno[] }
/** Entre 8 y 16 frases: se corta a saltos para que el modelo no tenga que releerlo todo en cada respuesta. */
function reciente(lineas: readonly Linea[]): Linea[] { const all = lineas.filter((l) => !l.aviso); return all.slice(Math.max(0, Math.floor((all.length - TURNOS) / TURNOS) * TURNOS)); }
export function guion(input: { text: string; name?: string | undefined; lineas: readonly Linea[]; recuerdos: readonly AgentMemory[]; lugar?: string | undefined; now?: number }): Guion {
  const { lineas, text, name, recuerdos } = input, last = reciente(lineas), before = last.filter((l) => l.de === "persona").at(-1)?.texto ?? "";
  const fija = (texto: string): Guion => ({ fija: texto, turnos: [] }), turno = <T,>(all: readonly T[]): T => all[Math.floor(lineas.length / 2) % all.length]!;
  const uso = DE_USO.test(text), encargo = ENCARGO.test(text), pide = PREGUNTA.test(text), found = busca(text), vivida = found.find((x) => VIVENCIAS.includes(x)), propia = found.find((x) => SOBRE_ELLA.includes(x)), saber = found.find((x) => !VIVENCIAS.includes(x) && !SOBRE_ELLA.includes(x));
  const grave = lineas.slice(-6).some((l) => l.aviso === "peligro"), cuando = input.now ?? Date.now();
  if (!grave) {
    if (/^\W*c[oó]mo me llamo\W*$/i.test(text)) return fija(name ? `${name}. Lo tengo escrito en la primera página del cuaderno.` : "No me lo has dicho. ¿Cómo te llamas?");
    if (MEMORIA.test(text) && pide) {
      const sure = eligeRecuerdos(recuerdos, text.replace(MEMORIA, " "), 2);
      if (/ de m[ií]\W*$/i.test(text) && recuerdos.length) return fija(`Tengo apuntado esto: ${recuerdos.slice(0, 3).map((m) => `«${m.text}»`).join(", ")}. Del resto solo tengo sospechas.`);
      return fija(sure.length ? `Claro. El ${dia(sure[0]!.createdAt)} me dijiste: «${sure[0]!.text}»${sure[1] ? ` Y también: «${sure[1].text}»` : ""}` : "No, y me da pena. Prefiero decírtelo a inventarme un recuerdo. ¿Me lo cuentas?");
    }
    if (/\bqu[eé] (hora|d[ií]a) es\b/i.test(text)) return fija(`Es ${hora(cuando)}. Los relojes y yo no nos hablamos, pero ese lo he mirado bien.`);
    if (/^\W*y\b/i.test(text) && pide && DE_USO.test(before)) {
      const prev = busca(before, 1)[0], same = prev && !VIVENCIAS.includes(prev) ? frase(prev.texto, text) : null;
      if (same) return fija(same); if (prev && !found.length) return fija(turno(NO_LO_SE));
    }
    if (/\b(qui[eé]n eres|c[oó]mo te llamas)\b/i.test(text)) return fija(SOBRE_ELLA[0]!.texto);
    if (HISTORIA.test(text) && !(saber && uso)) return fija((vivida ?? turno(VIVENCIAS)).texto);
    if (saber && (uso || encargo) && saber === found[0]) return fija(`${encargo && !uso ? "Yo eso no puedo hacerlo, pero te digo dónde está. " : ""}${saber.texto}`);
    if (propia && pide && propia === found[0]) return fija(propia.texto);
    if (vivida && uso && vivida === found[0]) return fija(vivida.texto);
    if (DEL_PROGRAMA.test(text) && (uso || encargo)) return fija(turno(NO_LO_SE));
  }
  const nota = [
    name && !last.length ? `Quien me habla se llama ${name}.` : "", input.lugar ? `Estoy ${input.lugar}.` : "",
    ...eligeRecuerdos(recuerdos.filter((m) => !last.some((l) => l.texto.includes(m.text))), text, 1).map((m) => `Me contó el ${dia(m.createdAt)}: «${m.text}»`),
    grave ? "Hace un momento me ha contado algo muy serio: nada de juegos, hablo claro y le animo a hablar con alguien de confianza." : "",
  ].filter(Boolean).join("\n");
  return { turnos: [...FIJO, ...last.map((l): Turno => ({ role: l.de === "elia" ? "assistant" : "user", content: l.texto.slice(0, 300) })), { role: "user", content: nota ? `[${nota}]\n${text}` : text }] };
}

/** Un modelo pequeño a veces se queda enganchado: llama a la persona por otro nombre o empieza siempre igual. */
export function pegada(answer: string, lineas: readonly Linea[], name?: string): boolean {
  const start = (t: string) => terms(t.split(/\s+/).slice(0, 2).join(" ")).join(" "), called = /^¿?(\p{Lu}\p{Ll}+),/u.exec(answer)?.[1], before = lineas.filter((l) => l.de === "elia" && !l.aviso).slice(-3);
  return Boolean(called && called !== name && lineas.some((l) => l.de === "persona" && l.texto.includes(called))) || before.some((l) => l.texto === answer || (start(answer) !== "" && start(l.texto) === start(answer) && answer.length > 20));
}

export interface EliaOptions { db: Db; memory: Pick<MemoryService, "rememberPrivate">; nameOf?: (owner: string) => Promise<string | undefined>; url?: string; model?: string; on?: boolean; fetch?: typeof fetch; waitMs?: number }
export function createElia({ db, memory, nameOf, url = process.env.ELIA_URL?.trim() || "http://127.0.0.1:11434", model = process.env.ELIA_MODEL?.trim() || "salamandra", on = process.env.ELIA !== "0", fetch: transport = fetch, waitMs = 90_000 }: EliaOptions) {
  // Lo que se le cuenta no sale de esta máquina.
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)) throw Error("ELIA_URL_NOT_LOCAL");
  const suyo = (owner: string) => `elia:${owner}`, talking = new Set<string>();
  let line: Promise<unknown> = Promise.resolve(), waiting = 0;
  const ask = async (messages: readonly Turno[], tokens: number, signal: AbortSignal): Promise<string> => {
    const response = await transport(`${url}/api/chat`, { method: "POST", redirect: "error", signal, headers: { "content-type": "application/json" },
      body: JSON.stringify({ model, messages, stream: false, options: { temperature: .35, top_p: .9, repeat_penalty: 1.1, num_predict: tokens, num_ctx: 4096 } }) });
    if (!response.ok) { await response.body?.cancel(); throw Error(`ELIA_MODEL_${response.status}`); }
    return ((await response.json()) as { message?: { content?: string } }).message?.content ?? "";
  };
  /** Una respuesta cada vez: el servidor es pequeño y lo comparte con todo lo demás. */
  const turn = <T,>(work: () => Promise<T>): Promise<T> => {
    if (waiting >= 4) throw new AppError("Elia está hablando con varias personas. Prueba en un momento.", 429);
    waiting++;
    const mine = line.then(work, work).finally(() => { waiting--; });
    line = mine.catch(() => undefined);
    return mine;
  };
  const say = (messages: readonly Turno[], tokens = 110) => turn(() => ask(messages, tokens, AbortSignal.timeout(waitMs)));
  const chat = async (owner: string) => (await db.get<Charla>(owner, KIND, CHAT))?.lineas ?? [];
  const recuerdos = async (owner: string) => (await db.list<AgentMemory>(suyo(owner), PRIVATE_MEMORIES_COLLECTION, { limit: MAX_RECUERDOS })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    chat, recuerdos,
    async despierta(): Promise<boolean> {
      if (!on) return false;
      const r = await transport(`${url}/api/tags`, { redirect: "error", signal: AbortSignal.timeout(1500) }).then((x) => x.ok ? x.json() as Promise<{ models?: { name: string }[] }> : null, () => null).catch(() => null);
      return Boolean(r?.models?.some((m) => m.name === model || m.name === `${model}:latest`));
    },
    /** Al abrir su pantalla se carga y lee quién es: así la primera respuesta no tarda. */
    async prepara(): Promise<void> { if (on && waiting === 0) await say(FIJO, 1).catch(() => undefined); },
    async contesta(owner: string, text: string, lugar?: string): Promise<{ lineas: Linea[]; recuerdo: boolean }> {
      if (!on) throw new AppError("Elia está dormida ahora mismo.", 503);
      if (talking.has(owner)) throw new AppError("Elia todavía te está contestando.", 409);
      talking.add(owner);
      try {
        const lineas = await chat(owner), known = await recuerdos(owner), aviso = revisa(text), asked = new Date().toISOString();
        let answer: string;
        if (aviso) answer = RESPUESTAS[aviso];
        else {
          const name = await nameOf?.(owner).catch(() => undefined);
          const plan = guion({ text, name, lineas, recuerdos: known, lugar });
          if (plan.fija) answer = plan.fija;
          else {
            const think = async (turnos: readonly Turno[]) => limpia(await say(turnos).catch((e: unknown) => { if (e instanceof AppError) throw e; throw new AppError("Elia no contesta ahora mismo. Prueba en un momento.", 503); }));
            const wrong = (t: string) => !t || seSale(t) || esSecreto(t);
            answer = await think(plan.turnos);
            // Segunda vuelta sin la charla anterior, que es lo que la despista.
            if (wrong(answer) || pegada(answer, lineas, name)) answer = await think([...FIJO, plan.turnos.at(-1)!]);
            if (wrong(answer)) answer = "He entendido todas las palabras; lo que no he conseguido es ponerlas de acuerdo. ¿Me lo dices de otra forma?";
          }
        }
        const mark = aviso ? { aviso } : {};
        const added: Linea[] = [{ id: crypto.randomUUID(), de: "persona", texto: text, at: asked, ...mark }, { id: crypto.randomUUID(), de: "elia", texto: answer, at: new Date().toISOString(), ...mark }];
        await db.put<Charla>(owner, KIND, { id: CHAT, lineas: [...lineas, ...added].slice(-GUARDA) });
        const cuenta = aviso || known.length >= MAX_RECUERDOS ? null : loQueCuenta(text);
        const saved = cuenta ? (await memory.rememberPrivate(suyo(owner), cuenta, { source: "Elia" })).created : false;
        return { lineas: added, recuerdo: saved };
      } finally { talking.delete(owner); }
    },
    async borraCharla(owner: string) { await db.remove(owner, KIND, CHAT); },
    async olvida(owner: string, id: string) { await db.remove(suyo(owner), PRIVATE_MEMORIES_COLLECTION, id); },
  };
}

export function eliaRoutes(elia: ReturnType<typeof createElia>, limiter = new RateLimiter(120, 60 * 60 * 1000)) {
  const app = new Hono<{ Variables: { owner: string } }>();
  app.use("*", bodyLimit({ maxSize: 8000, onError: (c) => c.json({ error: "Es demasiado largo" }, 413) }));
  app.use("*", async (c, next) => { await next(); c.header("Cache-Control", "no-store"); });
  app.get("/", async (c) => { const [lineas, despierta] = await Promise.all([elia.chat(c.get("owner")), elia.despierta()]); return c.json({ lineas, despierta }); });
  app.post("/", async (c) => {
    const owner = c.get("owner"), input = z.strictObject({ texto: z.string().trim().min(1).max(1500), lugar: z.string().trim().max(120).optional() }).safeParse(await c.req.json().catch(() => null));
    if (!input.success) throw new AppError("Escribe algo más corto", 422);
    if (!limiter.take(`elia:${owner}`).allowed) throw new AppError("Elia necesita descansar un rato. Vuelve luego.", 429);
    return c.json(await elia.contesta(owner, input.data.texto, input.data.lugar));
  });
  app.post("/despertar", async (c) => { if (limiter.take(`elia:${c.get("owner")}`).allowed) await elia.prepara(); return c.json({ ok: true }); });
  app.delete("/", async (c) => { await elia.borraCharla(c.get("owner")); return c.json({ ok: true }); });
  app.get("/recuerdos", async (c) => c.json({ recuerdos: (await elia.recuerdos(c.get("owner"))).map(({ id, text, createdAt }) => ({ id, texto: text, at: createdAt })) }));
  app.delete("/recuerdos/:id", async (c) => { await elia.olvida(c.get("owner"), c.req.param("id")); return c.json({ ok: true }); });
  return app;
}
