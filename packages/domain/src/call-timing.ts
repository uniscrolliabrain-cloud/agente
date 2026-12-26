// TIEMPOS_LLAMADA_V1 - lo que tarda el servidor en cada tramo de una respuesta hablada.
// Solo viaja en las llamadas y solo lleva milisegundos: nunca texto ni identidad.
export const CALL_TIMING_EVENT = "agntia.call.timing";
export const CALL_STAGES = ["routeMs", "admitMs", "snapshotMs", "dispatchMs", "firstTokenMs", "totalMs", "laiaMs", "presenterMs", "aheadMs"] as const;
export type CallServerTiming = Partial<Record<(typeof CALL_STAGES)[number], number>>;

export function parseCallTiming(value: unknown): CallServerTiming {
  const out: CallServerTiming = {};
  if (!value || typeof value !== "object") return out;
  for (const stage of CALL_STAGES) {
    const ms = (value as Record<string, unknown>)[stage];
    if (typeof ms === "number" && Number.isFinite(ms) && ms >= 0) out[stage] = Math.round(ms);
  }
  return out;
}
