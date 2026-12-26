// OBSERVATION_OVERVIEW_V1 - informe de entrada: compone censo, alertas y salud de
// exportadores en un resumen corto para personas y agentes. No crea reglas nuevas:
// los hallazgos de negocio salen de evaluateAlerts. Solo lectura, sin autoridad.
import type { CognitiveCensus } from "./census.ts";

export type OverviewWindow = "24h" | "7d" | "30d";
export type OverviewState = "ok" | "attention" | "degraded" | "no-data";
export type Severity = "info" | "warning" | "critical";
export type SourceState = "ok" | "no-data" | "unavailable" | "forbidden";
export type ConnectionState = "configured" | "disabled" | "invalid" | "degraded" | "unknown";
export type WorkspaceState = "ready" | "partial" | "no-source" | "error";

export interface OverviewAlert {
  id: string; title: string; severity: Severity; threshold: number;
  explanation: string; value: number | null; state: "ok" | "firing" | "no-data";
}
export interface ExportersHealth {
  role?: string; stopped: boolean;
  otlp: { status: "disabled" | "enabled" | "invalid_configuration"; stats: { stalled?: boolean; stopped?: boolean } | null };
  sentry: { status: "disabled" | "enabled" | "invalid_configuration"; stats: { stalled?: boolean; stopped?: boolean } | null };
}
export interface ToolLink { url: string | null; state: "configured" | "invalid" | "unknown"; detail?: string }
export interface ToolLinks { grafana: ToolLink; sentry: ToolLink; actions: ToolLink }
export interface OverviewFinding {
  id: string; severity: Severity; title: string; summary: string;
  evidence: { ref: string; metric: string; value: number | null; threshold: number | null };
  since: string | null; next: { workspace: string; label: string };
}
export interface OverviewSource { id: string; state: SourceState; observedAt: string | null; ref: string }
export interface OverviewConnection { id: string; label: string; state: ConnectionState; url: string | null; detail: string }
export interface OverviewWorkspace { id: string; label: string; state: WorkspaceState; source: string | null }
export interface ObservationOverview {
  kind: "observation-overview"; schemaVersion: 1; authority: "none";
  generatedAt: string; tenantId: string; period: { from: string; until: string };
  state: OverviewState; headline: string;
  sources: OverviewSource[]; findings: OverviewFinding[];
  connections: OverviewConnection[]; workspaces: OverviewWorkspace[];
}

/** Catálogo de espacios. Debe coincidir con workspace-registry.ts de la web. */
export const OVERVIEW_WORKSPACES: readonly { id: string; label: string; state: WorkspaceState; source: string | null }[] = [
  { id: "trazas", label: "Traza completa", state: "ready", source: "turns" },
  { id: "thoughts", label: "Thoughts", state: "ready", source: "census.thoughts" },
  { id: "contexto", label: "Contexto y snapshots", state: "ready", source: "turns.prompts" },
  { id: "entregas", label: "Entregas y recibos", state: "partial", source: "census.effects" },
  { id: "panorama", label: "Panorama cognitivo", state: "ready", source: "census" },
  { id: "agentes", label: "Agentes", state: "ready", source: "census.agents" },
  { id: "informes", label: "Informes", state: "ready", source: "reports" },
  { id: "cuaderno", label: "Cuaderno y métodos", state: "ready", source: "census.notebook" },
  { id: "evolucion", label: "Empresa en el tiempo", state: "ready", source: "census.evolution" },
  { id: "entrenamiento", label: "Entrenamiento", state: "ready", source: "census.learning" },
  { id: "efectos", label: "Efectos y recibos", state: "ready", source: "census.effects" },
  { id: "capacidades", label: "Capacidades", state: "ready", source: "census.capabilities" },
  { id: "procedimientos", label: "SOPs y workflows", state: "ready", source: "sops" },
  { id: "consumo", label: "Consumo de modelos", state: "ready", source: "census.consumption" },
  { id: "fast", label: "Fast", state: "ready", source: "census.circuit" },
  { id: "slow", label: "Slow", state: "ready", source: "census.slow" },
  { id: "jev", label: "JEV", state: "ready", source: "circuit.jev" },
  { id: "tarjetas", label: "Tarjetas", state: "ready", source: "census.cards" },
  { id: "rag", label: "RAG", state: "no-source", source: null },
  { id: "grafo", label: "Grafo", state: "ready", source: "circuit.graph" },
  { id: "memoria", label: "Memoria longitudinal", state: "ready", source: "census.memory" },
  { id: "codigo", label: "Código", state: "ready", source: "github-actions" },
  { id: "integraciones", label: "Fábrica de integraciones", state: "no-source", source: null },
  { id: "kernel", label: "Kernel", state: "ready", source: "census.kernel" },
  { id: "bus", label: "Bus de eventos", state: "ready", source: "circuit.bus" },
  { id: "metricas", label: "Métricas y SLO", state: "ready", source: "exporters" },
  { id: "alertas", label: "Alertas y readiness", state: "ready", source: "alerts" },
  { id: "rls", label: "Aislamiento y RLS", state: "no-source", source: null },
  { id: "egress", label: "Secretos y egress", state: "partial", source: "circuit.jev" },
  { id: "auditoria", label: "Auditoría y cumplimiento", state: "no-source", source: null },
];
const WORKSPACE = new Map(OVERVIEW_WORKSPACES.map((w) => [w.id, w]));
const ACTIONS_URL = "https://github.com/uniscrolliabrain-cloud/agente/actions/workflows/observe-code.yml";

const ALERT_WORKSPACE: Record<string, string> = {
  "slow-no-observa": "slow", "slow-falla": "slow", "slow-lento": "slow",
  "kernel-rechaza": "kernel", "runtime-falla": "kernel", "sop-falla": "procedimientos",
  "efectos-inciertos": "efectos", "metodo-obsoleto": "entrenamiento",
  "bus-cartas-muertas": "bus", "bus-retraso": "bus", "sin-dogfooding": "panorama",
};

function httpsBase(raw: string | undefined): ToolLink {
  if (raw === undefined || raw.trim() === "") return { url: null, state: "unknown" };
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) return { url: null, state: "invalid" };
    return { url: u.toString().replace(/\/+$/, ""), state: "configured" };
  } catch { return { url: null, state: "invalid" }; }
}

/** Enlaces públicos permitidos. Los secretos (tokens, DSN) no se leen aqui. */
export function readToolLinks(env: Record<string, string | undefined>): ToolLinks {
  const grafana = httpsBase(env.GRAFANA_URL);
  const org = env.SENTRY_ORG?.trim(), project = env.SENTRY_PROJECT?.trim();
  let sentry: ToolLink = { url: null, state: "unknown" };
  if (org) {
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(org) || (project && !/^[A-Za-z0-9_.-]{1,100}$/.test(project)))
      sentry = { url: null, state: "invalid" };
    else sentry = { url: `https://sentry.io/organizations/${org}/issues/`, state: "configured",
      ...(project ? { detail: `Proyecto: ${project}` } : {}) };
  }
  return { grafana, sentry, actions: { url: ACTIONS_URL, state: "configured" } };
}

function connectionState(status: ExportersHealth["otlp"]["status"], health: ExportersHealth | null,
  exporter: { status: ExportersHealth["otlp"]["status"]; stats: { stalled?: boolean; stopped?: boolean } | null } | undefined): ConnectionState {
  if (!health || !exporter) return "unknown";
  if (status === "invalid_configuration") return "invalid";
  if (status === "disabled") return "disabled";
  if (health.stopped || exporter.stats?.stalled || exporter.stats?.stopped) return "degraded";
  return "configured";
}
const statusDetail = (state: ConnectionState, label: string) =>
  state === "configured" ? `${label} configurado en este proceso; no certifica recepción en el proveedor.`
    : state === "disabled" ? `${label} desactivado en este proceso.`
    : state === "invalid" ? `${label} rechazó la configuración.`
    : state === "degraded" ? `${label} con transporte bloqueado o detenido.`
    : `Sin estado verificado de ${label}.`;

function activityOf(c: CognitiveCensus): number {
  return c.circuit.fast.total + c.slow.jobsInPeriod + c.operations.length +
    Object.values(c.circuit.kernel.decisions).reduce((a, b) => a + b, 0) +
    Object.values(c.circuit.slow.jobs).reduce((a, b) => a + b, 0);
}

const SEVERITY_RANK: Record<Severity, number> = { critical: 0, warning: 1, info: 2 };

export function buildObservationOverview(input: {
  tenantId: string; period: { from: string; until: string };
  census: CognitiveCensus | null; alerts: readonly OverviewAlert[];
  exporters: { state: "ok" | "forbidden" | "unavailable"; health: ExportersHealth | null };
  links: ToolLinks; generatedAt?: string;
}): ObservationOverview {
  const generatedAt = input.generatedAt ?? new Date().toISOString();
  const { census, alerts, exporters, links } = input;
  const findings: OverviewFinding[] = [];
  const next = (workspace: string) => ({ workspace, label: WORKSPACE.get(workspace)?.label ?? workspace });

  if (!census) {
    findings.push({ id: "source:census-unavailable", severity: "info", title: "No se pudo leer el censo de la empresa",
      summary: "La fuente principal no respondió. El informe muestra solo el estado de las herramientas; no hay cifras de actividad.",
      evidence: { ref: "/api/observation/census", metric: "census.available", value: 0, threshold: 1 },
      since: null, next: next("panorama") });
  } else {
    for (const a of alerts) {
      if (a.state !== "firing") continue;
      findings.push({ id: `alert:${a.id}`, severity: a.severity, title: a.title, summary: a.explanation,
        evidence: { ref: "/api/observation/alerts", metric: a.id, value: a.value, threshold: a.threshold },
        since: null, next: next(ALERT_WORKSPACE[a.id] ?? "alertas") });
    }
  }

  if (exporters.state === "ok" && exporters.health) {
    const health = exporters.health;
    if (health.stopped) findings.push({ id: "health:telemetry-stopped", severity: "warning",
      title: "Exportadores de telemetría detenidos",
      summary: "El proceso dejó de exportar métricas y errores. Grafana y Sentry no recibirán datos nuevos.",
      evidence: { ref: "/api/observation/overview", metric: "telemetry.stopped", value: 1, threshold: 0 },
      since: null, next: next("metricas") });
    for (const [key, label, p] of [["otlp", "OTLP / Grafana", health.otlp], ["sentry", "Sentry", health.sentry]] as const) {
      if (p.status === "invalid_configuration") findings.push({ id: `health:${key}-invalid`, severity: "warning",
        title: `${label} con configuración inválida`,
        summary: "El exportador rechazó su configuración al arrancar. Revisa los nombres de variables en el servidor, sin copiar valores a informes.",
        evidence: { ref: "/api/observation/overview", metric: `${key}.invalid_configuration`, value: 1, threshold: 0 },
        since: null, next: next("metricas") });
      else if (p.status === "enabled" && p.stats?.stalled) findings.push({ id: `health:${key}-stalled`, severity: "warning",
        title: `${label} con la cola de exportación bloqueada`,
        summary: "La exportación no avanza. Los eventos pueden retenerse hasta llenar la capacidad y luego descartarse.",
        evidence: { ref: "/api/observation/overview", metric: `${key}.stalled`, value: 1, threshold: 0 },
        since: null, next: next("metricas") });
    }
  }

  const activity = census ? activityOf(census) : null;
  if (census && activity === 0 && !findings.some((f) => f.severity !== "info")) {
    findings.push({ id: "activity:none", severity: "info", title: "Sin actividad registrada en el periodo",
      summary: "No hay turnos, trabajos de Slow ni decisiones del kernel en el periodo. Es silencio, no una confirmación de que todo funcione.",
      evidence: { ref: "/api/observation/census", metric: "fast.total", value: 0, threshold: 1 },
      since: null, next: next("panorama") });
  }
  findings.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || a.id.localeCompare(b.id));

  const urgent = findings.filter((f) => f.severity === "critical" || f.severity === "warning").length;
  const state: OverviewState = !census ? "degraded" : urgent > 0 ? "attention" : activity === 0 ? "no-data" : "ok";
  const headline = state === "degraded" ? "Lectura parcial: no se pudo consultar el censo de la empresa."
    : state === "attention" ? (urgent === 1 ? "1 señal requiere atención en el periodo." : `${urgent} señales requieren atención en el periodo.`)
    : state === "no-data" ? "No hay actividad registrada en el periodo."
    : "Sin señales que requieran atención en el periodo.";

  const health = exporters.state === "ok" ? exporters.health : null;
  const otlpState = connectionState(health?.otlp.status ?? "disabled", health, health?.otlp);
  const sentryState = connectionState(health?.sentry.status ?? "disabled", health, health?.sentry);
  // Sin salud de exportadores (no operador o fuente no disponible) no se afirma un estado del exportador.
  // El enlace configurado por SENTRY_ORG puede seguir viéndose, pero el estado queda como desconocido.
  const sentryConnState: ConnectionState = links.sentry.state === "invalid" ? "invalid" : health ? sentryState : "unknown";

  return {
    kind: "observation-overview", schemaVersion: 1, authority: "none",
    generatedAt, tenantId: input.tenantId, period: input.period, state, headline,
    sources: [
      { id: "census", state: census ? "ok" : "unavailable", observedAt: census ? generatedAt : null, ref: "/api/observation/census" },
      { id: "alerts", state: census ? "ok" : "unavailable", observedAt: census ? generatedAt : null, ref: "/api/observation/alerts" },
      { id: "exporters", state: exporters.state, observedAt: health ? generatedAt : null, ref: "/api/observation/overview" },
    ],
    findings,
    connections: [
      { id: "grafana", label: "Grafana", state: links.grafana.state, url: links.grafana.url,
        detail: links.grafana.state === "configured" ? "Panel externo configurado con GRAFANA_URL." : links.grafana.state === "invalid" ? "GRAFANA_URL no es una URL https pública válida." : "GRAFANA_URL sin configurar." },
      { id: "sentry", label: "Sentry", state: sentryConnState,
        url: links.sentry.url,
        detail: links.sentry.state === "invalid" ? "SENTRY_ORG o SENTRY_PROJECT no son válidos."
          : health ? statusDetail(sentryState, "Sentry")
          : links.sentry.state === "configured" ? "SENTRY_ORG configurado; estado del exportador no disponible para esta sesión."
          : "Estado del exportador no disponible para esta sesión." },
      { id: "otlp", label: "OTLP / Grafana", state: otlpState, url: null, detail: health ? statusDetail(otlpState, "OTLP") : "Estado del exportador no disponible para esta sesión." },
      { id: "github-actions", label: "GitHub Actions", state: links.actions.state, url: links.actions.url,
        detail: "Informes diarios del repositorio." },
    ],
    workspaces: OVERVIEW_WORKSPACES.map((w) => ({ ...w })),
  };
}

export function overviewMarkdown(o: ObservationOverview): string {
  const lines = ["# Informe de observabilidad", "",
    `- Estado: ${o.state}`, `- ${o.headline}`,
    `- Periodo: ${o.period.from} → ${o.period.until}`, `- Generado: ${o.generatedAt}`,
    `- Autoridad: ${o.authority} (lectura sin autoridad operativa)`, "",
    "## Hallazgos", ...(o.findings.length ? o.findings.map((f) =>
      `- [${f.severity}] ${f.title}: ${f.summary} (evidencia: ${f.evidence.ref} · ${f.evidence.metric} = ${f.evidence.value ?? "—"} · umbral ${f.evidence.threshold ?? "—"})`)
      : ["- Ninguno."]), "",
    "## Fuentes", ...o.sources.map((s) => `- ${s.id}: ${s.state}${s.observedAt ? ` · ${s.observedAt}` : ""}`), "",
    "## Conexiones", ...o.connections.map((c) => `- ${c.label}: ${c.state}${c.url ? ` · ${c.url}` : ""} — ${c.detail}`), "",
    "## Espacios",
    `- Listos: ${o.workspaces.filter((w) => w.state === "ready").length} · Parciales: ${o.workspaces.filter((w) => w.state === "partial").length} · Sin fuente: ${o.workspaces.filter((w) => w.state === "no-source").length}`,
    ...o.workspaces.map((w) => `- ${w.label} (${w.id}): ${w.state}${w.source ? ` · ${w.source}` : ""}`)];
  return lines.join("\n");
}
