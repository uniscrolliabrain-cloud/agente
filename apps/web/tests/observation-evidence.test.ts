// OBSERVATION_EVIDENCE_V1 - el validador web del informe exige el contrato estricto del servidor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { inspectOverview } from "../src/product/observation/evidence.ts";
import { buildObservationOverview, readToolLinks } from "../../server/src/engine/observation/overview.ts";

test("overview: el validador web exige contrato estricto", () => {
  const links = readToolLinks({ GRAFANA_URL: "https://grafana.example", SENTRY_ORG: "acme" });
  const base = buildObservationOverview({ tenantId: "t", period: { from: "2026-12-01T00:00:00.000Z", until: "2026-12-08T00:00:00.000Z" }, census: null, alerts: [], links, exporters: { state: "forbidden", health: null }, generatedAt: "2026-12-08T00:00:00.000Z" });
  assert.equal(inspectOverview(base, "t").tenantId, "t");
  assert.throws(() => inspectOverview({ ...base, tenantId: "otro" }, "t"), /Overview no verificable/);
  assert.throws(() => inspectOverview({ ...base, sources: [...base.sources, base.sources[0]!] }, "t"), /Fuentes no verificables/);
  assert.throws(() => inspectOverview({ ...base, connections: [...base.connections, base.connections[0]!] }, "t"), /Conexiones no verificables/);
  const grafana = base.connections.find((c) => c.id === "grafana")!;
  assert.throws(() => inspectOverview({ ...base, connections: base.connections.map((c) => c.id === "grafana" ? { ...c, url: grafana.url + "?token=x" } : c) }, "t"), /Conexiones no verificables/);
  const first = base.findings[0]!;
  assert.throws(() => inspectOverview({ ...base, findings: [{ ...first, next: { workspace: "no-existe", label: "X" } }] }, "t"), /Hallazgo no verificable/);
});
