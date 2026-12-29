// OBSERVATION_ALERTS_V1 - reglas de alerta como datos, evaluadas sobre el censo de
// la empresa. Las mismas reglas existen para Prometheus en
// infra/observability/prometheus/agntia-alertas.yml; aqui se ven sin desplegar nada.
// "no-data" distingue el silencio (no hay actividad que medir) de una averia.
import type { CognitiveCensus } from "./census.ts";
import { globalMetrics } from "../../metrics/registry.ts";

globalMetrics.gauge("agente_observation_alert_firing", "1 si la regla de alerta de observacion esta disparada (ultima evaluacion)");

export interface AlertRule {
  id: string; title: string; severity: "info" | "warning" | "critical";
  /** Valor medido, o null si no hay datos para medirlo. */
  measure: (c: CognitiveCensus) => number | null;
  /** Dispara si el valor supera (above) o queda por debajo (below) del umbral. */
  direction: "above" | "below"; threshold: number; explanation: string;
}
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
const ratio = (part: number, total: number) => total ? part / total : null;

export const ALERT_RULES: readonly AlertRule[] = [
  { id: "slow-no-observa", title: "Slow no observa los chats", severity: "warning", direction: "below", threshold: 0.8,
    measure: (c) => c.circuit.observedTurnRatio,
    explanation: "Fracción de turnos completados que Slow ya ha observado. Por debajo, los chats no alimentan memoria ni tarjetas." },
  { id: "slow-falla", title: "Fallos de Slow", severity: "warning", direction: "above", threshold: 0.1,
    measure: (c) => ratio(c.circuit.slow.jobs.failed ?? 0, sum(c.circuit.slow.jobs)),
    explanation: "Fracción de trabajos de Slow en estado fallido." },
  { id: "slow-lento", title: "Slow tarda demasiado", severity: "info", direction: "above", threshold: 120_000,
    measure: (c) => c.slow.p95Ms, explanation: "p95 de la duración de un trabajo de Slow en el periodo, en milisegundos." },
  { id: "kernel-rechaza", title: "El kernel rechaza mucho", severity: "warning", direction: "above", threshold: 0.3,
    measure: (c) => ratio(c.circuit.kernel.decisions.denied ?? 0, sum(c.circuit.kernel.decisions)),
    explanation: "Fracción de decisiones del kernel denegadas. Si sube, hay agentes proponiendo cosas que la política no permite." },
  { id: "runtime-falla", title: "Tareas del runtime fallidas", severity: "critical", direction: "above", threshold: 0.15,
    measure: (c) => { const t = c.circuit.runtime.tasks, total = t.reduce((s, x) => s + x.count, 0);
      return ratio(t.filter((x) => x.status === "failed" || x.status === "error").reduce((s, x) => s + x.count, 0), total); },
    explanation: "Fracción de tareas del runtime que terminaron en fallo en el periodo." },
  { id: "sop-falla", title: "SOPs que fallan", severity: "warning", direction: "above", threshold: 0.2,
    measure: (c) => ratio(c.procedures.sops.filter((s) => s.status === "failed" || s.status === "error").reduce((a, s) => a + s.count, 0),
      c.procedures.sops.reduce((a, s) => a + s.count, 0)),
    explanation: "Fracción de ejecuciones de SOP fallidas en el periodo." },
  { id: "efectos-inciertos", title: "Efectos sin confirmar", severity: "critical", direction: "above", threshold: 0,
    measure: (c) => c.effects.total ? (c.effects.totals.uncertain ?? 0) + (c.effects.totals.accepted_unconfirmed ?? 0) : null,
    explanation: "Recibos de negocio inciertos o aceptados sin confirmar: hay que reconciliarlos antes de reintentar nada." },
  { id: "metodo-obsoleto", title: "Agentes usando un método obsoleto", severity: "warning", direction: "above", threshold: 0,
    measure: (c) => c.learning.methodUse.length ? c.learning.methodUse.filter((m) => m.stale).length : null,
    explanation: "Turnos que aplicaron una revisión de método ya retirada o superada por otra confirmada." },
  { id: "bus-cartas-muertas", title: "Eventos en carta muerta", severity: "critical", direction: "above", threshold: 0,
    measure: (c) => c.bus.consumers.length ? c.bus.problems.filter((p) => p.status === "dead_letter").length : null,
    explanation: "Eventos que un consumidor del bus abandonó tras agotar reintentos: el circuito no los ha procesado." },
  { id: "avisos-apartados", title: "Avisos apartados", severity: "warning", direction: "above", threshold: 0,
    measure: (c) => c.bus.setAside.length,
    explanation: "Avisos que un oyente dejó aparte tras tres intentos. Lo que pasó está guardado; falta lo que venía después. Se reintentan a mano." },
  { id: "bus-retraso", title: "Consumidor del bus atascado", severity: "warning", direction: "above", threshold: 100,
    measure: (c) => c.bus.consumers.length ? Math.max(0, ...c.bus.consumers.map((x) => x.lag ?? 0)) : null,
    explanation: "Eventos que el consumidor más retrasado aún no ha procesado." },
  { id: "sin-dogfooding", title: "La empresa no usa el runtime", severity: "info", direction: "below", threshold: 1,
    measure: (c) => c.circuit.fast.total,
    explanation: "Turnos de chat registrados. Cero significa que la empresa no está trabajando a través del runtime." },
];

export function evaluateAlerts(c: CognitiveCensus, rules: readonly AlertRule[] = ALERT_RULES) {
  return rules.map((r) => {
    const value = r.measure(c);
    const firing = value !== null && (r.direction === "above" ? value > r.threshold : value < r.threshold);
    return { id: r.id, title: r.title, severity: r.severity, threshold: r.threshold, explanation: r.explanation,
      value, state: value === null ? "no-data" as const : firing ? "firing" as const : "ok" as const };
  });
}

export function publishAlertMetrics(tenant: string, alerts: ReturnType<typeof evaluateAlerts>): void {
  for (const a of alerts) globalMetrics.set("agente_observation_alert_firing", a.state === "firing" ? 1 : 0, { tenant, alert: a.id });
}
