// MODELOS_CHAT_V1 - hablar directamente con cada modelo, tal como sale de fábrica: sin conectores ni datos de la empresa.
// Con «Coding» encendido en ese chat, el modelo puede leer el GitHub de la persona y escribir solo en ramas con su nombre (MODELOS_GITHUB_V1).
//
// Solo llama a un modelo cuando una persona envía un mensaje. Contesta el modelo elegido o se dice que ha fallado: nunca otro
// en su lugar. Cada persona ve solo sus chats. Las llaves salen de motores.ts.
import { randomUUID } from "node:crypto";
import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { type AjustesModelo, ajustesDe, APP_MODELO, type AppModelo, APPS_MODELO, type ChatModelo, type MensajeChat, type ModeloAppId, type ModeloChat, type ProyectoModelo, tituloDe, type VistaModelo } from "../../../packages/domain/src/modelos-chat.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { AppError } from "./errors.ts";
import type { ChatToolset } from "./engine/chat-tool.ts";
import type { Files } from "./files.ts";
import type { GitHubService } from "./github.ts";
import { type LaneProfile, OPENROUTER_BASE_URL } from "./llm-config.ts";
import { esDeCasa, perfilDe } from "./motores.ts";
import { RateLimiter } from "./rate-limit.ts";
import { zonaDe, ZONA_CASA } from "./zona.ts";

const CHATS = "modelo-chats", HOJAS = "modelo-mensajes", PROYECTOS = "modelo-proyectos", AJUSTES = "modelo-ajustes", GASTO = "modelo-gasto";
const MAX_CHATS = 1000, MAX_MENSAJES = 400, MAX_PROYECTOS = 100, FOTO = 6 * 1024 * 1024;
interface Hoja { id: string; mensajes: MensajeChat[] }
type Db = Store | TenantScopedStore;
type Parte = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
/** `extra_content` y `reasoning_details` son marcas de cada casa: hay que devolvérselas tal cual o rechazan la vuelta. */
interface Llamada { id: string; type: "function"; function: { name: string; arguments: string }; extra_content?: unknown }
export type Turno = { role: "system" | "user"; content: string | Parte[] } | { role: "assistant"; content: string | Parte[] | null; tool_calls?: Llamada[]; reasoning_details?: unknown[] } | { role: "tool"; tool_call_id: string; content: string };
/** Vueltas a GitHub, dinero y tiempo que puede gastar una sola respuesta. */
const VUELTAS = 12, TOPE_USD = 0.5, ESPERA_GITHUB = 600_000;
/** El nombre de cada uno en sus ramas: «qwen/…», «claude/…». */
export const ramaDe = (app: Pick<AppModelo, "id">) => app.id.replace(/^m-/, "");

/** Solo lo que necesita para situarse. El carácter es el suyo. */
export function deFabrica(app: AppModelo, modelo: ModeloChat, ajustes: AjustesModelo, proyecto?: Pick<ProyectoModelo, "nombre" | "instrucciones">, now = new Date(), zona = ZONA_CASA, herramientas?: string): string {
  const nombre = modelo.nombre.includes(app.nombre) ? modelo.nombre : `${app.nombre} ${modelo.nombre}`;
  return [
    `Eres ${nombre}, de ${app.casa}. Hoy es ${now.toLocaleDateString("es-ES", { timeZone: zona, weekday: "long", day: "numeric", month: "long", year: "numeric" })}. Contesta en el idioma de quien te escribe. ${herramientas ? "En este chat no tienes internet, solo GitHub." : "En este chat no tienes internet ni herramientas."}`,
    herramientas?.trim() ?? "",
    ajustes.largo === "corto" ? "Contesta corto: lo justo." : ajustes.largo === "largo" ? "Contesta con detalle." : "",
    ajustes.instrucciones ? `Lo que quien te escribe quiere que sepas y cómo quiere que le contestes:\n${ajustes.instrucciones}` : "",
    proyecto?.instrucciones ? `Este chat es del proyecto «${proyecto.nombre}»:\n${proyecto.instrucciones}` : "",
  ].filter(Boolean).join("\n\n");
}
/** Lo último de la charla que cabe. Siempre entra el mensaje de ahora. */
export function loQueCabe(mensajes: readonly MensajeChat[], letras: number): MensajeChat[] {
  const out: MensajeChat[] = []; let n = 0;
  for (const m of [...mensajes].reverse()) { n += m.texto.length + (m.foto ? 4000 : 0); if (out.length && n > letras) break; out.unshift(m); }
  while (out.length > 1 && out[0]!.de === "modelo") out.shift();
  return out;
}
/** La petición, igual para todos y cada casa con sus manías. */
export function peticion(p: LaneProfile, turnos: readonly Turno[], modelo: ModeloChat, a: AjustesModelo, tools?: readonly unknown[]): { url: string; body: Record<string, unknown> } {
  const google = p.provider === "google", nvidia = p.baseUrl?.includes("nvidia.com"), esfuerzo = { rapido: "low", normal: "medium", fondo: "high" }[a.esfuerzo];
  return {
    url: `${google ? "https://generativelanguage.googleapis.com/v1beta/openai" : p.baseUrl ?? OPENROUTER_BASE_URL}/chat/completions`,
    body: {
      model: p.model, messages: turnos, stream: true, max_tokens: p.provider === "ollama" ? 900 : a.esfuerzo === "fondo" ? 24_000 : 12_000,
      ...(tools?.length ? { tools } : {}),
      ...(modelo.calor && a.calor !== "normal" ? { temperature: a.calor === "preciso" ? 0.2 : 1.1 } : {}),
      ...(nvidia ? { chat_template_kwargs: { enable_thinking: a.esfuerzo === "fondo" } } : google ? { reasoning_effort: esfuerzo } : {}),
      ...(p.provider === "openrouter" ? { reasoning: { effort: esfuerzo }, usage: { include: true }, ...(p.model.endsWith(":free") ? {} : { provider: { data_collection: "deny" } }) } : {}),
    },
  };
}
export type Trozo = { texto: string } | { piensa: true } | { coste: number } | { fallo: string } | { llamadas: Llamada[]; razona: unknown[] };
/** Lee lo que llega a trozos. */
export async function* lee(body: ReadableStream<Uint8Array>): AsyncGenerator<Trozo> {
  const reader = body.getReader(), decoder = new TextDecoder(), llamadas: Llamada[] = [], sitio = new Map<number, Llamada>(), razona: unknown[] = []; let buf = "";
  try {
    for (;;) {
      const { done, value } = await reader.read(); buf += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buf.split(/\r?\n/); buf = done ? "" : lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim(); if (!raw || raw === "[DONE]") continue;
        let v: { error?: unknown; usage?: { cost?: unknown }; choices?: { delta?: { content?: unknown; reasoning?: unknown; reasoning_content?: unknown; reasoning_details?: unknown; tool_calls?: { index?: number; id?: string; function?: { name?: string; arguments?: string }; extra_content?: unknown }[] } }[] };
        try { v = JSON.parse(raw); } catch { continue; }
        if (v.error) yield { fallo: "corte" };
        const d = v.choices?.[0]?.delta;
        if (typeof d?.content === "string" && d.content) yield { texto: d.content };
        else if (d?.reasoning || d?.reasoning_content) yield { piensa: true };
        if (Array.isArray(d?.reasoning_details)) razona.push(...d.reasoning_details);
        for (const t of Array.isArray(d?.tool_calls) ? d.tool_calls : []) {
          const i = t.index ?? 0; let una = sitio.get(i);
          // Alguna casa repite el número en llamadas distintas: manda el identificador.
          if (!una || (t.id && una.id !== t.id)) { una = { id: t.id || randomUUID(), type: "function", function: { name: "", arguments: "" } }; sitio.set(i, una); llamadas.push(una); }
          una.function.name ||= t.function?.name ?? ""; una.function.arguments += t.function?.arguments ?? "";
          if (t.extra_content !== undefined) una.extra_content = t.extra_content;
        }
        if (typeof v.usage?.cost === "number") yield { coste: v.usage.cost };
      }
      if (done) { if (llamadas.length) yield { llamadas, razona }; return; }
    }
  } finally { void reader.cancel().catch(() => undefined); }
}
const porQue = (status: number) => status === 429 ? "Está lleno o se ha acabado su cupo de hoy. Prueba en un rato o elige otro modelo." : status === 402 ? "Se ha acabado el saldo de OpenRouter." : status === 401 || status === 403 ? "Su llave no vale ahora mismo." : status === 404 ? "Ese modelo no está disponible ahora." : status === 400 || status === 413 ? "No ha aceptado el mensaje. Prueba más corto o sin foto." : "No ha contestado. Prueba otra vez.";

/** Hace lo que pide el modelo y apunta lo que GitHub ha confirmado: lo guardado se cuenta por esto, no por lo que diga él. */
async function usa(set: ChatToolset, llamada: Llamada, hecho: Set<string>): Promise<string> {
  const tool = set.tools.find((t) => t.name === llamada.function.name); if (!tool) return JSON.stringify({ error: "Esa herramienta no existe." });
  let args: unknown; try { args = JSON.parse(llamada.function.arguments || "{}"); } catch { return JSON.stringify({ error: "La petición ha llegado cortada. Repítela más corta." }); }
  const sale = await tool.execute(args) as { saved?: string; branch?: string; url?: string } | undefined, repo = (args as { repo?: string } | null)?.repo;
  if (tool.name === "github_write_file" && sale?.saved) hecho.add(`- ${repo} · ${sale.branch} · ${sale.saved}`);
  if (tool.name === "github_open_pr" && sale?.url) hecho.add(`- ${sale.url}`);
  return JSON.stringify(sale ?? null);
}

export interface ModelosChatOptions { /** GitHub de quien habla, si lo ha conectado. */ github?: Pick<GitHubService, "toolset">; db: Db; files: Pick<Files, "get" | "bytes">; dirige: (owner: string, tenantId: string) => Promise<boolean>; env?: NodeJS.ProcessEnv; fetch?: typeof fetch; esperaMs?: number; /** Para la cuenta de Ajustes › Modelos. */ apunta?: (tenantId: string, model: string, usd: number) => Promise<void> }
type Vars = { Variables: { owner: string; ctx: { tenantId: string } } };
const uuid = z.uuid(), ajustesSchema = z.strictObject({ modelo: z.string().max(120), esfuerzo: z.enum(["rapido", "normal", "fondo"]), largo: z.enum(["corto", "normal", "largo"]), calor: z.enum(["preciso", "normal", "creativo"]), instrucciones: z.string().trim().max(4000) }).partial();
const proyectoSchema = z.strictObject({ nombre: z.string().trim().min(1, "Ponle un nombre").max(80), instrucciones: z.string().trim().max(8000) });

export function modelosChatRoutes({ github, db, files, dirige, env = process.env, fetch: http = fetch, esperaMs = 240_000, apunta }: ModelosChatOptions, limiter = new RateLimiter(90, 60 * 60 * 1000)) {
  const app = new Hono<Vars>(), hablando = new Set<string>();
  const cual = (c: Context<Vars>): AppModelo => { const a = APP_MODELO[c.req.param("app") as ModeloAppId]; if (!a) throw new AppError("Esa aplicación no existe", 404); return a; };
  const lee1 = async <T>(c: Context<Vars>, schema: z.ZodType<T>): Promise<T> => { const r = schema.safeParse(await c.req.json().catch(() => null)); if (!r.success) throw new AppError(r.error.issues[0]?.code === "too_big" ? "Es demasiado largo" : "Datos no válidos", 422); return r.data; };
  /** Los caros solo los usa quien dirige: cada respuesta cuesta mucho más. */
  const hay = async (c: Context<Vars>, a: AppModelo) => { const manda = await dirige(c.get("owner"), c.get("ctx").tenantId); return a.modelos.filter((m) => perfilDe(m.id, env) && (manda || m.nivel !== "potente")); };
  const ajustes = async (owner: string, a: AppModelo, modelos: readonly ModeloChat[]): Promise<AjustesModelo> => { const { id: _, ...saved } = await db.get<AjustesModelo & { id: string }>(owner, AJUSTES, a.id) ?? { id: "" }, now = { ...ajustesDe(a), ...saved }; return modelos.some((m) => m.id === now.modelo) ? now : { ...now, modelo: modelos[0]?.id ?? now.modelo }; };
  const chat = async (owner: string, a: AppModelo, id: string | undefined): Promise<ChatModelo> => { const one = uuid.safeParse(id).success ? await db.get<ChatModelo>(owner, CHATS, id!) : null; if (!one || one.app !== a.id) throw new AppError("Ese chat ya no existe", 404); return one; };
  const proyecto = async (owner: string, a: AppModelo, id: string | undefined): Promise<ProyectoModelo> => { const one = uuid.safeParse(id).success ? await db.get<ProyectoModelo>(owner, PROYECTOS, id!) : null; if (!one || one.app !== a.id) throw new AppError("Ese proyecto ya no existe", 404); return one; };
  const suyos = async <T extends { app: string; at: string }>(owner: string, kind: string, a: AppModelo) => (await db.list<T & { id: string }>(owner, kind, { limit: 5000 })).filter((x) => x.app === a.id).sort((x, y) => y.at.localeCompare(x.at));
  const mes = (a: AppModelo) => `${a.id}:${new Date().toISOString().slice(0, 7)}`;
  const suma = (owner: string, a: AppModelo, coste: number) => coste > 0 ? db.transaction(async (tx) => { const old = await tx.get<{ id: string; usd: number }>(owner, GASTO, mes(a)); await tx.put(owner, GASTO, { id: mes(a), usd: (old?.usd ?? 0) + coste }); }) : Promise.resolve();
  const vista = async (c: Context<Vars>, a: AppModelo): Promise<VistaModelo> => {
    const owner = c.get("owner"), modelos = await hay(c, a);
    const [chats, proyectos, mios, gasto] = await Promise.all([suyos<ChatModelo>(owner, CHATS, a), suyos<ProyectoModelo>(owner, PROYECTOS, a), ajustes(owner, a, modelos), db.get<{ id: string; usd: number }>(owner, GASTO, mes(a))]);
    return { chats, proyectos, ajustes: mios, modelos, gasto: gasto?.usd ?? 0 };
  };

  app.use("*", bodyLimit({ maxSize: 200_000, onError: (c) => c.json({ error: "Es demasiado largo" }, 413) }));
  app.use("*", async (c, next) => { await next(); c.header("Cache-Control", "no-store"); });
  app.get("/:app", async (c) => c.json(await vista(c, cual(c))));
  app.put("/:app/ajustes", async (c) => {
    const a = cual(c), input = await lee1(c, ajustesSchema), modelos = await hay(c, a), owner = c.get("owner");
    if (input.modelo && !modelos.some((m) => m.id === input.modelo)) throw new AppError("Ese modelo no lo puedes usar", 422);
    const next = { ...await ajustes(owner, a, modelos), ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)) };
    await db.put(owner, AJUSTES, { id: a.id, ...next }); return c.json(next);
  });
  app.get("/:app/chats/:id", async (c) => { const one = await chat(c.get("owner"), cual(c), c.req.param("id")); return c.json({ chat: one, mensajes: (await db.get<Hoja>(c.get("owner"), HOJAS, one.id))?.mensajes ?? [] }); });
  app.patch("/:app/chats/:id", async (c) => {
    const a = cual(c), owner = c.get("owner"), one = await chat(owner, a, c.req.param("id")), input = await lee1(c, z.strictObject({ titulo: z.string().trim().min(1).max(120), proyecto: uuid.nullable(), fijado: z.boolean() }).partial());
    if (input.proyecto) await proyecto(owner, a, input.proyecto);
    const next: ChatModelo = { ...one, ...(input.titulo ? { titulo: input.titulo } : {}), ...(input.proyecto !== undefined ? { proyecto: input.proyecto } : {}), ...(input.fijado !== undefined ? { fijado: input.fijado } : {}) };
    await db.put(owner, CHATS, next); return c.json(next);
  });
  const borra = async (owner: string, id: string) => { await db.remove(owner, HOJAS, id); await db.remove(owner, CHATS, id); };
  app.delete("/:app/chats/:id", async (c) => { const one = await chat(c.get("owner"), cual(c), c.req.param("id")); await borra(c.get("owner"), one.id); return c.json({ ok: true }); });
  app.delete("/:app/chats", async (c) => { const owner = c.get("owner"); for (const x of await suyos<ChatModelo>(owner, CHATS, cual(c))) await borra(owner, x.id); return c.json({ ok: true }); });
  app.post("/:app/proyectos", async (c) => {
    const a = cual(c), owner = c.get("owner"), input = await lee1(c, proyectoSchema.partial({ instrucciones: true }));
    if ((await suyos<ProyectoModelo>(owner, PROYECTOS, a)).length >= MAX_PROYECTOS) throw new AppError("Ya tienes demasiados proyectos", 409);
    return c.json(await db.put<ProyectoModelo>(owner, PROYECTOS, { id: randomUUID(), app: a.id, nombre: input.nombre, instrucciones: input.instrucciones ?? "", at: new Date().toISOString() }), 201);
  });
  app.patch("/:app/proyectos/:id", async (c) => { const owner = c.get("owner"), one = await proyecto(owner, cual(c), c.req.param("id")), input = await lee1(c, proyectoSchema.partial()); return c.json(await db.put<ProyectoModelo>(owner, PROYECTOS, { ...one, ...(input.nombre ? { nombre: input.nombre } : {}), ...(input.instrucciones !== undefined ? { instrucciones: input.instrucciones } : {}) })); });
  /** Quitar un proyecto no borra sus chats: quedan sueltos. */
  app.delete("/:app/proyectos/:id", async (c) => { const a = cual(c), owner = c.get("owner"), one = await proyecto(owner, a, c.req.param("id")); for (const x of await suyos<ChatModelo>(owner, CHATS, a)) if (x.proyecto === one.id) await db.put(owner, CHATS, { ...x, proyecto: null }); await db.remove(owner, PROYECTOS, one.id); return c.json({ ok: true }); });

  const decir = z.strictObject({ chat: uuid.optional(), proyecto: uuid.optional(), texto: z.string().trim().max(60_000), foto: uuid.optional(), /** Repetir o corregir: se quita desde ese mensaje y se sigue de ahí. */ desde: uuid.optional(), /** Botón «Coding»: solo entonces lleva las herramientas de GitHub. */ coding: z.boolean().optional() });
  app.post("/:app/decir", async (c) => {
    const a = cual(c), owner = c.get("owner"), input = await lee1(c, decir), modelos = await hay(c, a), mios = await ajustes(owner, a, modelos), modelo = modelos.find((m) => m.id === mios.modelo), perfil = modelo && perfilDe(modelo.id, env);
    if (!modelo || !perfil) throw new AppError(`Falta la llave de ${a.nombre} en el servidor`, 503);
    if (!input.texto && !input.foto) throw new AppError("Escribe algo", 422);
    if (!limiter.take(`${c.get("ctx").tenantId}:${owner}`).allowed) throw new AppError("Has escrito mucho en poco rato. Descansa unos minutos.", 429);
    const old = input.chat ? await chat(owner, a, input.chat) : null, before = old ? (await db.get<Hoja>(owner, HOJAS, old.id))?.mensajes ?? [] : [];
    const at = input.desde ? before.findIndex((x) => x.id === input.desde && x.de === "persona") : before.length;
    if (at < 0) throw new AppError("Ese mensaje ya no está", 404);
    const suyo = old ? old.proyecto : input.proyecto ? (await proyecto(owner, a, input.proyecto)).id : null, proj = suyo ? await proyecto(owner, a, suyo).catch(() => undefined) : undefined;
    if (!old && (await suyos<ChatModelo>(owner, CHATS, a)).length >= MAX_CHATS) throw new AppError("Tienes demasiados chats. Borra alguno.", 409);
    const foto = input.foto ? await files.get(owner, input.foto) : input.desde ? before[at]?.foto : undefined;
    if (input.foto && foto && "mimeType" in foto && !/^image\/(png|jpeg|webp|gif)$/.test(foto.mimeType)) throw new AppError("Solo se pueden enviar fotos", 422);
    if (foto && !modelo.fotos) throw new AppError(`${modelo.nombre} no ve fotos. Elige otro modelo en Ajustes.`, 422);
    const now = new Date().toISOString(), mio: MensajeChat = { id: randomUUID(), de: "persona", texto: input.texto, at: now, ...(foto ? { foto: { id: foto.id, nombre: "name" in foto ? foto.name : foto.nombre } } : {}) };
    const hilo = [...before.slice(0, at), mio].slice(-MAX_MENSAJES), este: ChatModelo = old ? { ...old, at: now, ...(at === 0 ? { titulo: tituloDe(input.texto) } : {}) } : { id: randomUUID(), app: a.id, titulo: tituloDe(input.texto || "Una foto"), proyecto: suyo, fijado: false, at: now };
    if (input.coding !== undefined) este.coding = input.coding;
    if (este.coding && esDeCasa(modelo.id)) throw new AppError(`${modelo.nombre} no sabe usar GitHub. Apaga Coding o usa otro modelo.`, 422);
    if (hablando.has(este.id)) throw new AppError("Espera a que acabe de contestar", 409);
    hablando.add(este.id);
    const turnos: Turno[] = [], corte = new AbortController(); let set: ChatToolset | null = null, sistema = (_: string | undefined): Turno => ({ role: "system", content: "" });
    try {
      set = !este.coding ? null : await github?.toolset({ tenantId: c.get("ctx").tenantId, actorId: owner }, owner, corte.signal, { soloRama: ramaDe(a) }) ?? null;
      if (este.coding && !set) throw new AppError("Conecta tu GitHub en Ajustes › GitHub para usar Coding.", 409);
      const zona = await zonaDe(db as Store, owner); sistema = (herramientas) => ({ role: "system", content: deFabrica(a, modelo, mios, proj, new Date(), zona, herramientas) });
      turnos.push(sistema(set?.instructions));
      const cabe = loQueCabe(hilo, esDeCasa(modelo.id) ? 7000 : 160_000), conFoto = new Set(cabe.filter((x) => x.foto && modelo.fotos).slice(-4).map((x) => x.id));
      for (const x of cabe) {
        const bytes = conFoto.has(x.id) ? await files.bytes(owner, x.foto!.id).catch(() => null) : null, tipo = bytes && (bytes[0] === 0x89 ? "png" : bytes[0] === 0x52 ? "webp" : bytes[0] === 0x47 ? "gif" : "jpeg");
        if (x === mio && x.foto && (!bytes || bytes.length > FOTO)) throw new AppError("Esa foto pesa demasiado", 413);
        turnos.push({ role: x.de === "modelo" ? "assistant" : "user", content: bytes && bytes.length <= FOTO ? [...(x.texto ? [{ type: "text" as const, text: x.texto }] : []), { type: "image_url" as const, image_url: { url: `data:image/${tipo};base64,${bytes.toString("base64")}` } }] : x.texto || "(una foto)" });
      }
      // Lo que ha escrito la persona se guarda antes de llamar: si falla, no se pierde.
      await db.put<Hoja>(owner, HOJAS, { id: este.id, mensajes: hilo }); await db.put<ChatModelo>(owner, CHATS, este);
    } catch (error) { hablando.delete(este.id); throw error; }
    return streamSSE(c, async (salida) => {
      const reloj = setTimeout(() => corte.abort(), set ? Math.max(esperaMs, ESPERA_GITHUB) : esperaMs), late = setInterval(() => void salida.writeSSE({ data: "{}" }).catch(() => undefined), 20_000); salida.onAbort(() => corte.abort());
      const manda = (v: unknown) => salida.writeSSE({ data: JSON.stringify(v) }).catch(() => undefined);
      let texto = "", coste = 0, fallo = "", pensando = false; const hecho = new Set<string>();
      try {
        await manda({ empieza: { chat: este, mensaje: mio } });
        const tools = set?.tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: z.toJSONSchema(t.parameters) } }));
        for (let vuelta = 0, puede = Boolean(tools?.length); !fallo; vuelta += 1) {
          const sigue = puede && vuelta < VUELTAS && coste < TOPE_USD, { url, body } = peticion(perfil, turnos, modelo, mios, puede ? tools : undefined);
          // Al llegar al tope cuenta lo que ha hecho, sin más vueltas.
          if (puede && !sigue) body.tool_choice = "none";
          const r = await http(url, { method: "POST", redirect: "error", signal: corte.signal, headers: { "content-type": "application/json", authorization: `Bearer ${perfil.apiKey}` }, body: JSON.stringify(body) });
          // Hay modelos que no admiten herramientas: contestan sin ellas y lo saben.
          if (puede && vuelta === 0 && [400, 404, 422].includes(r.status)) { await r.body?.cancel(); puede = false; turnos[0] = sistema(undefined); continue; }
          if (!r.ok || !r.body) { fallo = porQue(r.status); await r.body?.cancel(); break; }
          let dicho = "", pide: Extract<Trozo, { llamadas: Llamada[] }> | undefined;
          for await (const x of lee(r.body)) {
            if ("texto" in x) { const t = !dicho && texto ? `\n\n${x.texto}` : x.texto; dicho += x.texto; texto += t; await manda({ t }); }
            else if ("piensa" in x) { if (!pensando) { pensando = true; await manda({ piensa: true }); } }
            else if ("coste" in x) coste += x.coste;
            else if ("llamadas" in x) pide = x;
            else fallo = "Se ha cortado a la mitad.";
          }
          if (!pide || !set || !sigue || fallo) break;
          if (!pensando) { pensando = true; await manda({ piensa: true }); }
          turnos.push({ role: "assistant", content: dicho || null, tool_calls: pide.llamadas, ...(pide.razona.length ? { reasoning_details: pide.razona } : {}) });
          for (const una of pide.llamadas) turnos.push({ role: "tool", tool_call_id: una.id, content: await usa(set, una, hecho) });
        }
        if (!texto && !fallo) fallo = "Se ha quedado en blanco. Prueba otra vez.";
      } catch { fallo = salida.aborted ? "parada" : corte.signal.aborted ? "Ha tardado demasiado. Prueba otra vez." : "No ha contestado. Prueba otra vez."; }
      finally {
        clearTimeout(reloj); clearInterval(late);
        if (hecho.size) { const nota = `${texto ? "\n\n" : ""}**Guardado en GitHub:**\n${[...hecho].join("\n")}`; texto += nota; await manda({ t: nota }); }
        try {
          const suyo: MensajeChat | null = texto ? { id: randomUUID(), de: "modelo", texto, at: new Date().toISOString(), modelo: modelo.id, ...(fallo ? { parada: true as const } : {}) } : null;
          // Si el chat se borró mientras contestaba, no vuelve.
          if (suyo && await db.get(owner, CHATS, este.id)) await db.put<Hoja>(owner, HOJAS, { id: este.id, mensajes: [...hilo, suyo] });
          await suma(owner, a, coste); await apunta?.(c.get("ctx").tenantId, modelo.id, coste);
          await manda({ acaba: { mensaje: suyo, ...(fallo ? { fallo } : {}) } });
        } finally { hablando.delete(este.id); }
      }
    });
  });
  return app;
}
/** Las que se pueden abrir en este servidor. */
export const appsConLlave = (env: NodeJS.ProcessEnv = process.env): ModeloAppId[] => APPS_MODELO.filter((a) => a.modelos.some((m) => perfilDe(m.id, env))).map((a) => a.id);
