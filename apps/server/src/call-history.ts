// Guarda cuánto tardó cada respuesta de las llamadas y lo resume: lo normal, lo peor y cuánto acierta la respuesta adelantada.
//
// TIEMPOS_HISTORICO_V1 - solo milisegundos y contadores, de cada persona y para ella. Nunca lo que se dice ni con quién.
import { z } from "zod";

const ms = z.number().finite().min(0).max(600_000);
export const callTimesInput = z.strictObject({
  mode: z.enum(["voice", "video"]),
  turns: z.array(z.strictObject({ silence: ms, heard: ms.optional(), sent: ms.optional(), text: ms.optional(), asked: ms.optional(), audible: ms.optional(),
    ahead: z.enum(["usada", "lista", "pensando", "sigue", "mirar", "nada", "tirada"]).optional(), tries: z.number().int().min(0).max(20).optional() })).min(1).max(40),
});
export type CallTimes = z.infer<typeof callTimesInput>;
type Turn = CallTimes["turns"][number] & { mode: CallTimes["mode"]; day: string };
export interface CallHistory { id: string; turns: Turn[] }
const KEEP = 300;

export const addTimes = (before: CallHistory | null | undefined, input: CallTimes, now = new Date()): CallHistory =>
  ({ id: "ultimas", turns: [...(before?.turns ?? []), ...input.turns.map((turn) => ({ ...turn, mode: input.mode, day: now.toISOString().slice(0, 10) }))].slice(-KEEP) });

const at = (sorted: number[], part: number): number => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * part) - 1)]!;
const say = (value: number): string => `${(value / 1000).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
/** En palabras, para pegarlo en un mensaje. Vacío si aún no hay respuestas medidas. */
export function historyText(history: CallHistory | null | undefined): string {
  const turns = history?.turns ?? [], lines: string[] = [];
  for (const [mode, name] of [["voice", "Llamadas"], ["video", "Videollamadas"]] as const) {
    const mine = turns.filter((turn) => turn.mode === mode), all = mine.flatMap((turn) => turn.audible ?? []).sort((a, b) => a - b);
    if (!all.length) continue;
    lines.push(`${name}: normal ${say(at(all, 0.5))}, lo peor (5 %) ${say(at(all, 0.95))}, en ${all.length} respuestas`);
    const steps = (["silence", "heard", "sent", "text", "asked", "audible"] as const), names = ["esperar a que te calles", "voz a texto", "turno", "pensar", "primera frase", "crear la voz"];
    lines.push(...steps.flatMap((step, i) => {
      const gaps = mine.flatMap((turn) => { const to = turn[step], from = i ? turn[steps[i - 1]!] : 0; return to === undefined || from === undefined ? [] : [Math.max(0, to - from)]; }).sort((a, b) => a - b);
      return gaps.length ? [`- ${names[i]}: ${say(at(gaps, 0.5))}, lo peor ${say(at(gaps, 0.95))}`] : [];
    }));
  }
  const tried = turns.filter((turn) => turn.ahead && turn.tries);
  if (tried.length) {
    const count = new Map<string, number>();
    for (const turn of tried) count.set(turn.ahead!, (count.get(turn.ahead!) ?? 0) + 1);
    lines.push(`Respuesta adelantada: se aprovecha ${Math.round((count.get("usada") ?? 0) / tried.length * 100)} de cada 100 (${[...count].map(([why, n]) => `${why} ${n}`).join(", ")}; ${tried.reduce((sum, turn) => sum + turn.tries!, 0)} intentos)`);
  }
  return lines.length ? ["Tus últimas llamadas", ...lines].join("\n") : "";
}
