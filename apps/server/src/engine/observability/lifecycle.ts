import { startKernelMetricsSink } from "./hooks.ts";
import { globalMetrics } from "../../metrics/registry.ts";
import { startOtelExporter, type OtelExporter } from "../events/exporters/otel.ts";

export function startProcessTelemetry(role: "api" | "task-worker" | "cognition-worker",
  env: NodeJS.ProcessEnv = process.env, transport?: typeof fetch) {
  const local = startKernelMetricsSink(globalMetrics);
  let exporter: OtelExporter | undefined;
  let status: "disabled" | "enabled" | "invalid_configuration" = "disabled";
  if (env.AGENTE_OTEL_ENABLED === "true") {
    try {
      const endpoint = new URL(env.AGENTE_OTEL_METRICS_ENDPOINT ?? "");
      const allowed = new URL(env.AGENTE_OTEL_ALLOWED_ORIGIN ?? "");
      if (allowed.protocol !== "https:" || allowed.origin !== endpoint.origin ||
          allowed.username || allowed.password || allowed.pathname !== "/" || allowed.search || allowed.hash)
        throw Error("OTEL_ORIGIN_DENIED");
      const token = env.AGENTE_OTEL_BEARER_TOKEN?.trim();
      const basic = env.AGENTE_OTEL_BASIC_AUTH?.trim();
      if (token && basic) throw Error("OTEL_AUTH_AMBIGUOUS");
      if (basic && !/^[A-Za-z0-9+/]+={0,2}$/.test(basic)) throw Error("OTEL_AUTH_INVALID");
      const headers = token ? { Authorization: "Bearer " + token } : basic ? { Authorization: "Basic " + basic } : undefined;
      exporter = startOtelExporter({ endpoint: endpoint.toString(), serviceName: "agente." + role,
        headers, transport });
      status = "enabled";
    } catch {
      status = "invalid_configuration";
      // Never log configuration values, URLs or credentials.
      console.warn("[telemetry] external exporter configuration rejected");
    }
  }
  // Process-local health only. No tenant, actor or endpoint labels.
  const fields = ["received","accepted","exported","rejected","discarded","uncertain","queued","inFlight"] as const;
  for (const field of fields) globalMetrics.gauge("agente_otel_" + field.toLowerCase(), "Process-local OTLP " + field);
  globalMetrics.gauge("agente_otel_enabled", "External telemetry configured");
  globalMetrics.gauge("agente_otel_config_invalid", "External telemetry configuration rejected");
  globalMetrics.gauge("agente_otel_stalled", "External telemetry transport stalled");
  function publishHealth() {
    const stats = exporter?.stats();
    for (const field of fields) globalMetrics.set("agente_otel_" + field.toLowerCase(), stats?.[field] ?? 0);
    globalMetrics.set("agente_otel_enabled", status === "enabled" && !stats?.stopped ? 1 : 0);
    globalMetrics.set("agente_otel_config_invalid", status === "invalid_configuration" ? 1 : 0);
    globalMetrics.set("agente_otel_stalled", stats?.stalled ? 1 : 0);
  }
  publishHealth();
  const timer = setInterval(publishHealth, 1000);
  timer.unref();
  let stopped = false;
  return { status, stats: () => exporter?.stats(), stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    exporter?.stop();
    local.stop();
    publishHealth();
  } };
}
