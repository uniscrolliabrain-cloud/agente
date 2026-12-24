// WORKSPACE_REGISTRY_V1 - una sola lista de los 30 espacios de diagnostico y su fuente.
// Debe coincidir con OVERVIEW_WORKSPACES del servidor (overview.ts); un test lo comprueba.
export type WorkspaceAvailability = "ready" | "partial" | "no-source" | "error";
export const WORKSPACE_CATALOG: Record<string, { label: string; state: WorkspaceAvailability }> = {
  trazas: { label: "Traza completa", state: "ready" },
  thoughts: { label: "Thoughts", state: "ready" },
  contexto: { label: "Contexto y snapshots", state: "ready" },
  entregas: { label: "Entregas y recibos", state: "partial" },
  panorama: { label: "Panorama cognitivo", state: "ready" },
  agentes: { label: "Agentes", state: "ready" },
  informes: { label: "Informes", state: "ready" },
  cuaderno: { label: "Cuaderno y métodos", state: "ready" },
  evolucion: { label: "Empresa en el tiempo", state: "ready" },
  entrenamiento: { label: "Entrenamiento", state: "ready" },
  efectos: { label: "Efectos y recibos", state: "ready" },
  capacidades: { label: "Capacidades", state: "ready" },
  procedimientos: { label: "SOPs y workflows", state: "ready" },
  consumo: { label: "Consumo de modelos", state: "ready" },
  fast: { label: "Fast", state: "ready" },
  slow: { label: "Slow", state: "ready" },
  jev: { label: "JEV", state: "ready" },
  tarjetas: { label: "Tarjetas", state: "ready" },
  rag: { label: "RAG", state: "no-source" },
  grafo: { label: "Grafo", state: "ready" },
  memoria: { label: "Memoria longitudinal", state: "ready" },
  codigo: { label: "Código", state: "ready" },
  integraciones: { label: "Fábrica de integraciones", state: "no-source" },
  kernel: { label: "Kernel", state: "ready" },
  bus: { label: "Bus de eventos", state: "ready" },
  metricas: { label: "Métricas y SLO", state: "ready" },
  alertas: { label: "Alertas y readiness", state: "ready" },
  rls: { label: "Aislamiento y RLS", state: "no-source" },
  egress: { label: "Secretos y egress", state: "partial" },
  auditoria: { label: "Auditoría y cumplimiento", state: "no-source" },
};
const values = Object.values(WORKSPACE_CATALOG);
export const WORKSPACE_TOTALS = {
  total: values.length,
  ready: values.filter((w) => w.state === "ready").length,
  partial: values.filter((w) => w.state === "partial").length,
  noSource: values.filter((w) => w.state === "no-source").length,
};
