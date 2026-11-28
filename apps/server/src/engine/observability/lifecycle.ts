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
      const token = env.AGENTE_OTEL_BEARER_TOKEN;
      exporter = startOtelExporter({ endpoint: endpoint.toString(), serviceName: "agente." + role,
        headers: token ? { Authorization: "Bearer " + token } : {}, transport });
      status = "enabled";
    } catch {
      status = "invalid_configuration";
      // Never log configuration values, URLs or credentials.
      console.warn("[telemetry] external exporter configuration rejected");
    }
  }
  return { status, stats: () => exporter?.stats(), stop() { exporter?.stop(); local.stop(); } };
}
