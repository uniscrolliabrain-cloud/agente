// SPRINT_MODELOS_V1 - los dos pasos de modelo de un sprint (preparar y revisar)
// usan una entrada propia en modelos.ts. Primero el modelo gratis con límite de
// 45 s; si falla o su JSON no vale, entra DeepSeek. Si el gratis agota su tope
// del día, las llamadas siguientes van directas a DeepSeek. La clave es la de
// los carriles (openRouterLaneKey), nunca la de JEV.
import { openRouterLaneKey, SPRINT_MODELOS } from "../../../modelos.ts";
import { parseModelJson } from "../../cognition/v2/provider.ts";

const FREE_TIMEOUT_MS = 45_000;
const FALLBACK_TIMEOUT_MS = 120_000;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

let freeExhaustedDay = "";

/** Solo para pruebas: olvida el tope diario del modelo gratis en este proceso. */
export function resetSprintModelState(): void {
  freeExhaustedDay = "";
}

export function sprintFreeExhausted(now: Date | number = Date.now()): boolean {
  return freeExhaustedDay === dayKey(now);
}

function dayKey(now: Date | number): string {
  return new Date(now).toISOString().slice(0, 10);
}

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

export interface SprintModelOptions<T> {
  system: string;
  user: string;
  parse: (value: unknown) => T;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: FetchLike;
  now?: () => number;
}

export interface SprintModelResult<T> {
  value: T;
  model: string;
  attempts: { model: string; ok: boolean; reason?: string }[];
}

function isQuotaOrRateLimit(status: number, body: string): boolean {
  return status === 429 || status === 402 || /free[^.]{0,40}(?:limit|quota|exhausted)|rate.?limit|quota|too many requests/i.test(body);
}

async function callOpenRouter(model: string, key: string, system: string, user: string, timeoutMs: number, fetchImpl: FetchLike): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(OPENROUTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    });
    const text = await response.text();
    if (!response.ok) throw Object.assign(new Error(`OPENROUTER_HTTP_${response.status}: ${text.slice(0, 300)}`), { status: response.status, body: text });
    let data: unknown;
    try { data = JSON.parse(text); } catch { throw new Error("OPENROUTER_INVALID_RESPONSE"); }
    const content = (data as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) throw new Error("OPENROUTER_EMPTY_RESPONSE");
    return content;
  } finally {
    clearTimeout(timer);
  }
}

/** Pide JSON al modelo gratis (45 s) y, si falla o el JSON no valida, a DeepSeek. */
export async function runSprintJson<T>(options: SprintModelOptions<T>): Promise<SprintModelResult<T>> {
  const env = options.env ?? process.env;
  const key = openRouterLaneKey(env);
  if (!key) throw new Error("SPRINT_LLM_KEY_MISSING: falta la clave OpenRouter de los carriles (FAST_LLM_API_KEY o SLOW_LLM_API_KEY)");
  const fetchImpl: FetchLike = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const now = options.now ?? (() => Date.now());
  const day = dayKey(now());
  const attempts: SprintModelResult<T>["attempts"] = [];
  let lastError = "sin respuesta";
  for (const [index, model] of SPRINT_MODELOS.entries()) {
    const primary = index === 0;
    if (primary && freeExhaustedDay === day) {
      attempts.push({ model, ok: false, reason: "tope diario agotado: pasa directo a la reserva" });
      continue;
    }
    try {
      const content = await callOpenRouter(model, key, options.system, options.user, primary ? FREE_TIMEOUT_MS : FALLBACK_TIMEOUT_MS, fetchImpl);
      let raw: unknown;
      try { raw = parseModelJson(content); } catch { throw new Error("SPRINT_JSON_INVALID: la respuesta no es JSON"); }
      const value = options.parse(raw);
      attempts.push({ model, ok: true });
      return { value, model, attempts };
    } catch (error) {
      const message = error instanceof Error ? error.message : "error de modelo";
      const status = (error as { status?: number }).status ?? 0;
      const body = String((error as { body?: unknown }).body ?? message);
      if (primary && (isQuotaOrRateLimit(status, body) || /tope diario|quota/i.test(message))) freeExhaustedDay = day;
      attempts.push({ model, ok: false, reason: message.slice(0, 240) });
      lastError = message;
    }
  }
  throw new Error(`SPRINT_MODEL_FAILED: ni el modelo gratis ni la reserva dieron un JSON válido (${lastError.slice(0, 200)})`);
}

export function sprintModelNames(): readonly string[] {
  return SPRINT_MODELOS;
}
