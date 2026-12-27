// ELIA_MOTOR_V1 - con qué piensa Elia: un modelo de esta máquina (Ollama) o uno de fuera. Cambia el motor, no ella.
import type { Turno } from "./elia.ts";
import { AppError } from "./errors.ts";
import { esDeCasa, MOTOR_ID, perfilDe, pregunta } from "./motores.ts";

const CASA = "casa/";

export interface MotorOptions { url: string; model: string; env: NodeJS.ProcessEnv; fetch?: typeof fetch; waitMs: number }
export function createMotor({ url, model, env, fetch: transport = fetch, waitMs }: MotorOptions) {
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
  const post = async (to: string, body: unknown) => {
    const response = await transport(to, { method: "POST", redirect: "error", signal: AbortSignal.timeout(waitMs), headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) { await response.body?.cancel(); throw Error(`ELIA_MODEL_${response.status}`); }
    return response.json() as Promise<{ message?: { content?: string } }>;
  };
  const installed = async (): Promise<string[]> => {
    const r = await transport(`${url}/api/tags`, { redirect: "error", signal: AbortSignal.timeout(1500) }).then((x) => x.ok ? x.json() as Promise<{ models?: { name: string }[] }> : null).catch(() => null);
    return (r?.models ?? []).map((m) => CASA + m.name.replace(/:latest$/, "")).filter((id) => MOTOR_ID.test(id));
  };
  return {
    base: CASA + model, installed,
    libre: () => waiting === 0,
    async despierta(motor: string) { return esDeCasa(motor) ? (await installed()).includes(motor) : Boolean(perfilDe(motor, env)); },
    async di(motor: string, messages: readonly Turno[], tokens: number): Promise<string> {
      if (esDeCasa(motor)) return turn(async () => (await post(`${url}/api/chat`, { model: motor.slice(CASA.length), messages, stream: false, options: { temperature: .35, top_p: .9, repeat_penalty: 1.1, num_predict: tokens, num_ctx: 4096 } })).message?.content ?? "");
      const perfil = perfilDe(motor, env); if (!perfil) throw Error("ELIA_KEY_MISSING");
      return pregunta(perfil, messages, tokens, { fetch: transport, signal: AbortSignal.timeout(waitMs) });
    },
  };
}
