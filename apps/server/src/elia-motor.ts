// ELIA_MOTOR_V1 - con qué piensa Elia: un modelo de esta máquina (Ollama) o uno de fuera (OpenRouter). Cambia el motor, no ella.
import type { Turno } from "./elia.ts";
import { AppError } from "./errors.ts";
import { OPENROUTER_BASE_URL } from "./llm-config.ts";

/** «casa/salamandra» o el id de OpenRouter, «autor/modelo». */
export const MOTOR_ID = /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._:-]*$/i;
const CASA = "casa/";
export const esDeCasa = (motor: string) => motor.startsWith(CASA);
/** Los que se ofrecen. Cualquier otro de OpenRouter se puede escribir a mano. */
export const DE_FUERA: readonly { id: string; nombre: string }[] = [
  { id: "anthropic/claude-haiku-5.5", nombre: "Claude Haiku 5.5" }, { id: "anthropic/claude-sonnet-5.6", nombre: "Claude Sonnet 5.6" },
  { id: "openai/gpt-6.1-terra", nombre: "GPT 6.1 Terra" }, { id: "google/gemini-4-hydrogen", nombre: "Gemini 4 Hydrogen" },
  { id: "meta/muse-ember-1.1", nombre: "Muse Ember 1.1" }, { id: "deepseek/deepseek-v4.1-flash-1214", nombre: "DeepSeek 4.1 Flash" }, { id: "mistralai/mistral-5-flash", nombre: "Mistral 5 Flash" },
];

export interface MotorOptions { url: string; model: string; key?: () => string | undefined; fetch?: typeof fetch; waitMs: number }
export function createMotor({ url, model, key = () => undefined, fetch: transport = fetch, waitMs }: MotorOptions) {
  // El de casa es de casa: lo que se le cuenta no sale de esta máquina.
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)) throw Error("ELIA_URL_NOT_LOCAL");
  let line: Promise<unknown> = Promise.resolve(), waiting = 0;
  /** En casa, una respuesta cada vez: el servidor es pequeño y lo comparte con todo lo demás. */
  const turn = <T,>(work: () => Promise<T>): Promise<T> => {
    if (waiting >= 4) throw new AppError("Elia está hablando con varias personas. Prueba en un momento.", 429);
    waiting++;
    const mine = line.then(work, work).finally(() => { waiting--; });
    line = mine.catch(() => undefined);
    return mine;
  };
  const post = async (to: string, headers: Record<string, string>, body: unknown) => {
    const response = await transport(to, { method: "POST", redirect: "error", signal: AbortSignal.timeout(waitMs), headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
    if (!response.ok) { await response.body?.cancel(); throw Error(`ELIA_MODEL_${response.status}`); }
    return response.json() as Promise<{ message?: { content?: string }; choices?: { message?: { content?: unknown } }[] }>;
  };
  const installed = async (): Promise<string[]> => {
    const r = await transport(`${url}/api/tags`, { redirect: "error", signal: AbortSignal.timeout(1500) }).then((x) => x.ok ? x.json() as Promise<{ models?: { name: string }[] }> : null).catch(() => null);
    return (r?.models ?? []).map((m) => CASA + m.name.replace(/:latest$/, "")).filter((id) => MOTOR_ID.test(id));
  };
  return {
    base: CASA + model, installed,
    fuera: () => key() ? DE_FUERA : [],
    libre: () => waiting === 0,
    async despierta(motor: string) { return esDeCasa(motor) ? (await installed()).includes(motor) : Boolean(key()); },
    async di(motor: string, messages: readonly Turno[], tokens: number): Promise<string> {
      if (esDeCasa(motor)) return turn(async () => (await post(`${url}/api/chat`, {}, { model: motor.slice(CASA.length), messages, stream: false, options: { temperature: .35, top_p: .9, repeat_penalty: 1.1, num_predict: tokens, num_ctx: 4096 } })).message?.content ?? "");
      const secret = key(); if (!secret) throw Error("ELIA_KEY_MISSING");
      // Los de fuera piensan antes de hablar y ese pensamiento también cuenta en el tope.
      const said = (await post(`${OPENROUTER_BASE_URL}/chat/completions`, { authorization: `Bearer ${secret}` }, { model: motor, messages, max_tokens: tokens + 700, reasoning: { effort: "low" }, provider: { data_collection: "deny" } })).choices?.[0]?.message?.content;
      return typeof said === "string" ? said : "";
    },
  };
}
