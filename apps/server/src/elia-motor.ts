// ELIA_MOTOR_V1 - con qué piensa Elia: un modelo de esta máquina (Ollama) o uno de fuera. Cambia el motor, no ella.
import type { Turno } from "./elia.ts";
import { AppError } from "./errors.ts";
import { cadena, esDeCasa, MOTOR_ID, perfilDe, pregunta } from "./motores.ts";

const CASA = "casa/";
/** El de partida si está la llave gratis de NVIDIA y nadie ha elegido otro. */
export const DE_FUERA = "nvidia-gratis/nemotron-3.5-super-vl-120b-a12b";
/** Lo que se espera a uno de fuera antes de probar el siguiente. */
const FUERA_MS = 20_000;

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
    return response.json() as Promise<{ message?: { content?: string }; logprobs?: { logprob: number }[] }>;
  };
  const installed = async (): Promise<string[]> => {
    const r = await transport(`${url}/api/tags`, { redirect: "error", signal: AbortSignal.timeout(1500) }).then((x) => x.ok ? x.json() as Promise<{ models?: { name: string }[] }> : null).catch(() => null);
    return (r?.models ?? []).map((m) => CASA + m.name.replace(/:latest$/, "")).filter((id) => MOTOR_ID.test(id));
  };
  return {
    base: !env.ELIA_MODEL?.trim() && perfilDe(DE_FUERA, env) ? DE_FUERA : CASA + model, installed,
    libre: () => waiting === 0,
    async despierta(motor: string) { return esDeCasa(motor) ? (await installed()).includes(motor) : Boolean(perfilDe(motor, env)); },
    /** `calor`: cuánto se atreve a improvisar. `fe`: cuánto se fía de lo que ha dicho; solo lo cuenta el de casa. */
    async di(motor: string, messages: readonly Turno[], tokens: number, calor?: number): Promise<{ texto: string; fe?: number }> {
      if (esDeCasa(motor)) return turn(async () => {
        const said = await post(`${url}/api/chat`, { model: motor.slice(CASA.length), messages, stream: false, logprobs: true, ...(calor === undefined ? {} : { options: { temperature: calor, top_p: .92, repeat_penalty: 1.1, num_predict: tokens, num_ctx: 4096 } }) }), l = said.logprobs ?? [];
        return { texto: said.message?.content ?? "", ...(l.length ? { fe: l.reduce((n, x) => n + x.logprob, 0) / l.length } : {}) };
      });
      const perfiles = cadena(motor, env); if (!perfiles.length) throw Error("ELIA_KEY_MISSING");
      // Los gratis se agotan o se caen: contesta el siguiente gratis.
      let fallo: unknown;
      for (const perfil of perfiles) try { return { texto: await pregunta(perfil, messages, tokens, { fetch: transport, signal: AbortSignal.timeout(Math.min(waitMs, FUERA_MS)) }) }; } catch (e) { fallo = e; }
      throw fallo;
    },
  };
}
