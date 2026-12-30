// ARCHIVOS_V1 - rutas de los permisos de los agentes, las fichas de los archivos y las preguntas a Neo. Solo las usa una persona.
import { Hono, type Context } from "hono";
import { z } from "zod";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import type { Complete } from "../mail/agent.ts";
import type { RagService } from "../engine/rag.ts";
import { AGENTES, DICE, esClave, OPERACIONES, type Operacion, type Valor } from "../../../../packages/domain/src/permisos-agentes.ts";
import { Archivos, type Conocimiento } from "./archivos.ts";
import type { Drive } from "./drive.ts";
import { fichaSchema, type FichaGuardada } from "./ficha-archivo.ts";
import { answerFrom, proposeFicha, type Ask } from "./ia.ts";
import { MEDIA } from "./permisos.ts";
import { human, read, type Env } from "./rutas.ts";

const clave = z.string().max(120).refine(esClave, "Ese sitio no existe"), valor = z.enum(["si", "preguntar", "no"]).nullable();
const permisos = z.partialRecord(z.enum(OPERACIONES), valor).refine((p) => Object.entries(p).every(([op, v]) => v !== "preguntar" || DICE[op as Operacion].pregunta), "Eso no se puede preguntar cada vez: es sí o no");

export interface ArchivosDeps { drive: Drive; conocimiento: Conocimiento; rag: Pick<RagService, "revisaCierres" | "searchReport">; complete: Complete; nombre: (userId: string) => Promise<string> }
export function archivosRoutes({ drive, conocimiento, rag, complete, nombre }: ArchivosDeps) {
  const app = new Hono<Env>(); app.use("*", human);
  const archivos = new Archivos(drive, conocimiento), db = drive.options.db, me = (c: Context<Env>) => c.get("owner"), ask = (c: Context<Env>): Ask => ({ complete, tenantId: c.get("ctx").tenantId, signal: c.req.raw.signal });
  const abre = (c: Context<Env>) => archivos.abre(me(c), clave.parse(c.req.param("clave")));
  const vista = (f: FichaGuardada | null | undefined) => f ? { ficha: f.ficha, autor: f.autor, version: f.version, updatedAt: f.updatedAt, propuesta: f.propuesta } : { ficha: null, autor: "", version: 0, updatedAt: null, propuesta: null };

  // ---- permisos
  /** Por dónde se hereda, de lo cercano a lo general, con su nombre. */
  const camino = async (who: string, en: string) => {
    if (en === "todo" || en === "empresa" || en.startsWith("coleccion:")) return { camino: [...(en.startsWith("coleccion:") ? [{ en, nombre: en.slice(10) }] : []), ...(en === "todo" ? [] : [{ en: "empresa", nombre: "Conocimiento" }]), { en: "todo", nombre: "Todos los archivos" }], carpeta: true, ajeno: false };
    const a = await archivos.abre(who, en), nombres = new Map((a.mio && a.access ? await drive.nodes(who) : []).map((n) => [`drive:${n.id}`, n.name]));
    return { camino: a.sitio.cadena.map((x) => ({ en: x, nombre: x === en ? a.nombre : x === "todo" ? "Todos los archivos" : x === "empresa" ? "Conocimiento" : nombres.get(x) ?? x.replace(/^coleccion:/, "") })), carpeta: a.carpeta, ajeno: !a.mio };
  };
  app.get("/permisos", async (c) => { const en = c.req.query("en"); return c.json({ reglas: await drive.permisos.reglas(me(c)), pedidos: await drive.permisos.pedidos(me(c)), ...(en ? await camino(me(c), clave.parse(en)) : {}) }); });
  app.put("/permisos", async (c) => {
    const who = me(c), i = await read(c, z.strictObject({ en: clave, quien: z.enum(["todos", ...AGENTES]), permisos, hasta: z.iso.datetime({ offset: true }).nullable().optional() }));
    await camino(who, i.en);
    const reglas = await drive.permisos.pone(who, i.en, i.quien, i.permisos as Partial<Record<Operacion, Valor | null>>, i.hasta);
    // La memoria se pone al día antes de contestar: cuando la pantalla dice «no», ya es que no.
    await drive.retire(who); await rag.revisaCierres(who);
    return c.json({ reglas });
  });
  app.post("/permisos/pedidos/:id", async (c) => c.json({ pedidos: await drive.permisos.contesta(me(c), z.string().regex(/^[a-f0-9]{40}$/).parse(c.req.param("id")), (await read(c, z.strictObject({ vale: z.boolean() }))).vale) }));

  // ---- fichas
  app.get("/fichas", async (c) => {
    const who = me(c), vivos = new Map((await archivos.todos(who)).filter((a) => a.mio && !a.carpeta).map((a) => [a.clave, a]));
    return c.json({ items: (await drive.fichas.todas(who)).flatMap((f) => { const a = vivos.get(f.id); return a ? [{ clave: f.id, nombre: a.nombre, at: a.at, ...vista(f) }] : []; }) });
  });
  app.get("/fichas/:clave", async (c) => { const a = await abre(c); return c.json({ nombre: a.nombre, mio: a.mio && !a.carpeta, ...vista(a.mio ? await drive.fichas.una(me(c), a.clave) : null) }); });
  const mia = async (c: Context<Env>) => { const a = await abre(c); if (!a.mio) throw new AppError("La ficha la escribe la persona dueña del archivo", 403); if (a.carpeta) throw new AppError("Las carpetas no llevan ficha", 422); return a; };
  app.put("/fichas/:clave", async (c) => {
    const a = await mia(c), who = me(c), i = await read(c, z.strictObject({ version: z.number().int().min(0), ficha: fichaSchema }));
    const saved = await drive.fichas.guarda(who, a.clave, i.ficha, i.version, await nombre(who));
    // Las etiquetas de Conocimiento son las de siempre: no hay dos listas distintas del mismo archivo.
    if (a.item) await db.compareAndSwap(who, MEDIA, a.item.id, {}, { tags: i.ficha.etiquetas.map((t) => t.slice(0, 40)), updatedAt: new Date().toISOString() }).catch((error: unknown) => backgroundFailure("etiquetas de la ficha", error));
    return c.json({ nombre: a.nombre, mio: true, ...vista(saved) });
  });
  app.delete("/fichas/:clave/propuesta", async (c) => { const a = await mia(c); return c.json({ nombre: a.nombre, mio: true, ...vista(await drive.fichas.descarta(me(c), a.clave)) }); });
  /** La IA escribe un borrador. No guarda nada. */
  app.post("/fichas/:clave/escribir", async (c) => {
    const a = await mia(c), who = me(c), i = await read(c, z.strictObject({ apunte: z.string().trim().max(4000).default(""), ficha: fichaSchema.nullable().default(null) }));
    await laiaLee(who, a);
    const texto = await archivos.texto(who, a), extra = a.item ? [a.item.description, a.item.tags.join(", ")].filter(Boolean).join("\n") : "";
    return c.json(await proposeFicha(ask(c), { nombre: a.nombre, texto, apunte: [i.apunte, extra].filter(Boolean).join("\n"), previa: i.ficha }));
  });
  /** Pulsar el botón ya es el sí de la persona; un no, sigue siendo no. */
  const laiaLee = async (who: string, a: { sitio: Parameters<Drive["permisos"]["valor"]>[3] }) => { if (await drive.permisos.valor(who, "laia", "leer", a.sitio) === "no") throw new AppError("LAIA no puede leer este archivo. Lo has cerrado en Permisos.", 403); };

  // ---- Neo
  app.post("/preguntar", async (c) => {
    const who = me(c), { pregunta } = await read(c, z.strictObject({ pregunta: z.string().trim().min(2, "¿Qué quieres saber?").max(1000) }));
    const { hits } = await rag.searchReport(who, pregunta, 10), trozos = hits.map((h, i) => ({ n: i + 1, de: h.sourceName, texto: h.text.slice(0, 1800), clave: /^propio:(.+)$/.exec(h.sourceId) ? `drive:${h.sourceId.slice(7)}` : h.sourceId.startsWith("pieza:") ? h.sourceId : `empresa:${h.sourceId.replace(/^ficha:/, "")}` }));
    if (!trozos.length) return c.json({ respuesta: "No encuentro nada sobre eso en lo que tus agentes pueden recordar.", fuentes: [] });
    const { respuesta, usados } = await answerFrom(ask(c), pregunta, trozos);
    return c.json({ respuesta, fuentes: trozos.filter((t) => usados.includes(t.n)).map(({ de, texto, clave: k }) => ({ clave: k, nombre: de, dice: texto.replace(/^#+ .*\n+/, "").slice(0, 400) })) });
  });
  return app;
}
