// MOTORES_V1 - con qué modelo piensa cada agente y si está encendido, elegido desde Ajustes › Modelos por quien dirige.
//
// Lo elegido va primero; detrás queda siempre la tabla de modelos.ts, por si falla antes de escribir nada.
import { Hono, type Context } from "hono";
import { z } from "zod";
import type { Store } from "./db.ts";
import { NAMES, PROFESSIONALS, professionalOf, type Professional } from "./engine/agents/personas/professional-brief.ts";
import { AppError } from "./errors.ts";
import { type LaneProfile, OPENROUTER_BASE_URL } from "./llm-config.ts";
import type { Gasto } from "./motores-gasto.ts";
import { modelosDeAgente, openRouterLaneKey } from "./modelos.ts";

/** «casa/…» es de esta máquina, «gratis/…» es Gemini con su llave gratis, «nvidia-gratis/…» es NVIDIA con la suya y el resto son ids de OpenRouter. */
export const MOTOR_ID = /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._:-]*$/i;
const CASA = "casa/", GRATIS = "gratis/", NVIDIA = "nvidia-gratis/", NVIDIA_URL = "https://integrate.api.nvidia.com/v1";
export const esDeCasa = (motor: string) => motor.startsWith(CASA);
export interface Motor { id: string; nombre: string; grupo: "casa" | "gratis" | "barato" | "potente" }
export const MOTORES: readonly Motor[] = [
  { id: "casa/salamandra", nombre: "Salamandra", grupo: "casa" },
  { id: "nvidia-gratis/nemotron-3.5-super-vl-120b-a12b", nombre: "Nemotron Super", grupo: "gratis" }, { id: "nvidia-gratis/nemotron-3.5-lightning-30b-a3b", nombre: "Nemotron Lightning", grupo: "gratis" },
  { id: "gratis/gemini-3.5-flash-lite", nombre: "Gemini 3.5 Flash Lite", grupo: "gratis" }, { id: "gratis/gemini-3.1-flash-lite", nombre: "Gemini 3.1 Flash Lite", grupo: "gratis" }, { id: "nvidia/nemotron-3.5-lightning:free", nombre: "Nemotron Lightning (OpenRouter)", grupo: "gratis" },
  { id: "nvidia/nemotron-3.5-super-vl:free", nombre: "Nemotron Super (OpenRouter)", grupo: "gratis" }, { id: "particle-ai/particle-1:free", nombre: "Particle 1", grupo: "gratis" }, { id: "recursive/flint-v1.1:free", nombre: "Flint 1.1", grupo: "gratis" }, { id: "z-ai/glm-5.3:free", nombre: "GLM 5.3", grupo: "gratis" },
  { id: "deepseek/deepseek-v4.1-flash-1214", nombre: "DeepSeek 4.1 Flash", grupo: "barato" }, { id: "qwen/qwen4-35b-a3b", nombre: "Qwen 4", grupo: "barato" }, { id: "mistralai/mistral-5-flash", nombre: "Mistral 5 Flash", grupo: "barato" },
  { id: "meta/muse-ember-1.1", nombre: "Muse Ember 1.1", grupo: "barato" }, { id: "minimax/minimax-m3.1-flash", nombre: "MiniMax 3.1 Flash", grupo: "barato" }, { id: "anthropic/claude-haiku-5.5", nombre: "Claude Haiku 5.5", grupo: "barato" },
  { id: "openai/gpt-6-luna", nombre: "GPT 6 Luna", grupo: "barato" }, { id: "amazon/ergo-1.0", nombre: "Amazon Ergo", grupo: "barato" },
  { id: "openai/gpt-6.2-sol", nombre: "GPT 6.2 Sol", grupo: "potente" }, { id: "anthropic/claude-opus-5.6", nombre: "Claude Opus 5.6", grupo: "potente" }, { id: "openai/gpt-6.3-astra", nombre: "GPT 6.3 Astra", grupo: "potente" },
];
const local = (env: NodeJS.ProcessEnv) => {
  const url = env.ELIA_URL?.trim() || "http://127.0.0.1:11434";
  // El de casa es de casa: lo que lee no sale de esta máquina.
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)) throw Error("ELIA_URL_NOT_LOCAL");
  return url;
};

/** Nulo si falta su llave: nunca se presta la de otro uso. */
export function perfilDe(motor: string, env: NodeJS.ProcessEnv = process.env): LaneProfile | undefined {
  if (!MOTOR_ID.test(motor)) return undefined;
  if (esDeCasa(motor)) return env.ELIA === "0" ? undefined : { provider: "ollama", model: motor.slice(CASA.length), apiKey: "casa", baseUrl: `${local(env)}/v1` };
  if (motor.startsWith(GRATIS)) { const apiKey = env.GEMINI_ELIA?.trim(); return apiKey ? { provider: "google", model: motor.slice(GRATIS.length), apiKey } : undefined; }
  if (motor.startsWith(NVIDIA)) { const apiKey = env.ENVIDIA_API?.trim(); return apiKey ? { provider: "openai", model: `nvidia/${motor.slice(NVIDIA.length)}`, apiKey, baseUrl: NVIDIA_URL } : undefined; }
  const apiKey = openRouterLaneKey(env);
  return apiKey ? { provider: "openrouter", model: motor, apiKey, baseUrl: OPENROUTER_BASE_URL } : undefined;
}

/** Los gratis se agotan (cupo diario, mucha gente): antes de pagar se prueban otros dos gratis, de otra casa si se puede. No vale para el de casa. */
export const esGratis = (motor: string) => motor.startsWith(GRATIS) || motor.startsWith(NVIDIA) || motor.endsWith(":free");
export function cadena(motor: string, env: NodeJS.ProcessEnv = process.env): LaneProfile[] {
  const first = perfilDe(motor, env);
  if (!first) return [];
  const more = esGratis(motor) ? ["nvidia-gratis/nemotron-3.5-super-vl-120b-a12b", "gratis/gemini-3.5-flash-lite", "nvidia/nemotron-3.5-lightning:free", "nvidia/nemotron-3.5-super-vl:free"].filter((id) => id !== motor && perfilDe(id, env)).slice(0, 2) : [];
  return [first, ...more.flatMap((id) => perfilDe(id, env) ?? [])];
}

/** Una pregunta suelta, sin herramientas, a un motor de fuera. */
export async function pregunta(profile: LaneProfile, messages: readonly { role: string; content: string }[], tokens: number, options: { fetch?: typeof fetch; signal: AbortSignal }): Promise<string> {
  const google = profile.provider === "google", url = google ? "https://generativelanguage.googleapis.com/v1beta/openai" : profile.baseUrl ?? OPENROUTER_BASE_URL;
  const response = await (options.fetch ?? fetch)(`${url}/chat/completions`, { method: "POST", redirect: "error", signal: options.signal, headers: { "content-type": "application/json", authorization: `Bearer ${profile.apiKey}` },
    // Los de fuera piensan antes de hablar y ese pensamiento también cuenta en el tope. A los de NVIDIA se les pide que no: tardan medio segundo en vez de diez.
    body: JSON.stringify({ model: profile.model, messages, max_tokens: tokens + 700, ...(profile.baseUrl === NVIDIA_URL ? { chat_template_kwargs: { enable_thinking: false } } : {}), ...(profile.provider !== "openrouter" ? {} : { reasoning: { effort: "low" }, ...(profile.model.endsWith(":free") ? {} : { provider: { data_collection: "deny" } }) }) }) });
  if (!response.ok) { await response.body?.cancel(); throw Error(`MODEL_${response.status}`); }
  const said = (await response.json() as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content;
  return typeof said === "string" ? said : "";
}

export const QUIENES = [...PROFESSIONALS, "elia", "slow"] as const;
export type Quien = (typeof QUIENES)[number];
interface Eleccion { modelo?: string | undefined; apagado?: boolean | undefined }
interface Guardado { id: string; quienes: Partial<Record<Quien, Eleccion>> }
/** LAIA recibe a todos y Slow no conversa: esos dos no se apagan. Elia se enciende con ELIA. */
const seApaga = (quien: Quien): quien is Professional => quien !== "laia" && quien !== "elia" && quien !== "slow";
export const apagado = (person: Professional) => `${NAMES[person]} está en pausa. Quien dirige la empresa puede encenderlo en Ajustes › Modelos.`;

export class Motores {
  constructor(private readonly db: Pick<Store, "get" | "transaction">, private readonly env: NodeJS.ProcessEnv = process.env) {}
  async todo(tenantId: string): Promise<Guardado["quienes"]> { return (await this.db.get<Guardado>(tenantId, "motores", "motores"))?.quienes ?? {}; }
  /** Los modelos de quien habla, en orden. Sin persona, o con una que no es de la casa, es LAIA. */
  async de(tenantId: string, personaId?: string): Promise<{ enPausa?: string; perfiles: LaneProfile[] | undefined }> {
    const person = personaId ? professionalOf(personaId) : "laia", mine = person ? (await this.todo(tenantId))[person] : undefined;
    const usual = modelosDeAgente(tenantId, personaId, this.env), chosen = mine?.modelo ? cadena(mine.modelo, this.env) : [];
    return { ...(person && seApaga(person) && mine?.apagado ? { enPausa: apagado(person) } : {}), perfiles: chosen.length ? [...chosen, ...(usual ?? []).filter((p) => !chosen.some((c) => c.model === p.model))] : usual };
  }
  async slow(tenantId: string): Promise<LaneProfile[]> { const id = (await this.todo(tenantId)).slow?.modelo; return id ? cadena(id, this.env) : []; }
  async pon(tenantId: string, quien: Quien, cambio: { modelo?: string | null | undefined; encendido?: boolean | undefined }): Promise<void> {
    if (cambio.encendido !== undefined && !seApaga(quien)) throw new AppError("Este no se apaga", 422);
    if (cambio.modelo && !perfilDe(cambio.modelo, this.env)) throw new AppError("Falta la llave de ese modelo en el servidor", 422);
    // Slow escribe fichas largas con una forma exacta: Salamandra no puede.
    if (cambio.modelo && quien === "slow" && esDeCasa(cambio.modelo)) throw new AppError("Salamandra es pequeño para Slow", 422);
    await this.db.transaction(async (tx) => {
      const now = (await tx.get<Guardado>(tenantId, "motores", "motores"))?.quienes ?? {}, next: Eleccion = { ...now[quien] };
      if (cambio.modelo !== undefined) next.modelo = cambio.modelo ?? undefined;
      if (cambio.encendido !== undefined) next.apagado = !cambio.encendido;
      await tx.put(tenantId, "motores", { id: "motores", quienes: { ...now, [quien]: next } });
    });
  }
  /** El mismo para todos, de una vez. Salamandra no sirve para Slow, que se queda como estaba. */
  async ponTodos(tenantId: string, modelo: string | null): Promise<void> {
    for (const quien of QUIENES) if (!(modelo && quien === "slow" && esDeCasa(modelo))) await this.pon(tenantId, quien, { modelo });
  }
  async ficha(tenantId: string, conversa: (person: Professional) => boolean) {
    const saved = await this.todo(tenantId);
    return {
      motores: MOTORES.filter((m) => perfilDe(m.id, this.env)),
      quienes: QUIENES.map((id) => { const person = id === "elia" || id === "slow" ? null : id; return { id, nombre: person ? NAMES[person] : id === "elia" ? "Elia" : "Slow", modelo: saved[id]?.modelo ?? null, encendido: !saved[id]?.apagado, seApaga: seApaga(id), activo: person ? conversa(person) : true }; }),
    };
  }
}

type Vars = { Variables: { owner: string; ctx: { tenantId: string } } };
export function motoresRoutes(motores: Motores, dirige: (owner: string, tenantId: string) => Promise<boolean>, conversa: (tenantId: string, owner: string, person: Professional) => boolean, gasto?: (tenantId: string) => Promise<Gasto>) {
  const app = new Hono<Vars>(), cambio = z.strictObject({ modelo: z.string().max(120).regex(MOTOR_ID).nullable().optional(), encendido: z.boolean().optional() });
  const ficha = (c: Context<Vars>) => { const { tenantId } = c.get("ctx"), owner = c.get("owner"); return motores.ficha(tenantId, (person) => conversa(tenantId, owner, person)); };
  app.use("*", async (c, next) => { if (!await dirige(c.get("owner"), c.get("ctx").tenantId)) throw new AppError("Esto solo lo cambia quien dirige", 403); await next(); c.header("Cache-Control", "no-store"); });
  app.get("/", async (c) => c.json(await ficha(c)));
  app.get("/gasto", async (c) => { if (!gasto) throw new AppError("No existe", 404); return c.json(await gasto(c.get("ctx").tenantId)); });
  app.put("/:quien", async (c) => {
    const todos = c.req.param("quien") === "todos", quien = QUIENES.find((q) => q === c.req.param("quien")), input = cambio.safeParse(await c.req.json().catch(() => null));
    if (!quien && !todos) throw new AppError("No existe", 404);
    if (!input.success) throw new AppError("Escribe el modelo así: autor/modelo", 422);
    if (quien) await motores.pon(c.get("ctx").tenantId, quien, input.data);
    else if (input.data.modelo === undefined) throw new AppError("Elige un modelo", 422);
    else await motores.ponTodos(c.get("ctx").tenantId, input.data.modelo);
    return c.json(await ficha(c));
  });
  return app;
}
