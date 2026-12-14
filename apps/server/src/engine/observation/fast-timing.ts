// OBSERVATION_FAST_TIMING_V1 - el tiempo de cada etapa de un turno de Fast como
// histograma (por empresa, persona y etapa). Solo memoria del proceso: no anade
// I/O al camino rapido. Grafana lo lee desde /metrics.
import { globalMetrics } from "../../metrics/registry.ts";

const NAME = "agente_fast_turn_ms";
globalMetrics.histogram(NAME, "Tiempo de cada etapa de un turno de Fast en milisegundos",
  [50, 100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000]);
const STAGES = { admitMs: "admit", snapshotMs: "snapshot", dispatchMs: "dispatch", firstTokenMs: "first_token", totalMs: "total" } as const;

export function recordFastTurnTiming(tenant: string, persona: string | null | undefined, timing: Partial<Record<keyof typeof STAGES, number>>): void {
  for (const [field, stage] of Object.entries(STAGES)) {
    const value = timing[field as keyof typeof STAGES];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0)
      globalMetrics.observe(NAME, value, { tenant, persona: persona ?? "none", stage });
  }
}
