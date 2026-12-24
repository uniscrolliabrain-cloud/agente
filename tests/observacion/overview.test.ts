// OBSERVATION_OVERVIEW_V1: el informe de entrada compone datos reales, aisla empresas y no inventa estados.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { buildObservationOverview, readToolLinks } from "../../apps/server/src/engine/observation/overview.ts";
import { WORKSPACE_CATALOG } from "../../apps/web/src/workspaces/observability-v1/workspace-registry.ts";

test("overview: sin actividad, estado no-data, 30 espacios y markdown", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const o = await h.json<Record<string, any>>("a", "/api/observation/overview");
  assert.equal(o.kind, "observation-overview");
  assert.equal(o.schemaVersion, 1);
  assert.equal(o.authority, "none");
  assert.equal(o.tenantId, EMPRESAS.a);
  assert.equal(o.state, "no-data");
  assert.ok(o.findings.some((f: any) => f.id === "activity:none"), "el silencio se declara, no se pinta como éxito");
  assert.equal(o.sources.find((s: any) => s.id === "census").state, "ok");
  assert.equal(o.workspaces.length, 30);
  const counts = (state: string) => o.workspaces.filter((w: any) => w.state === state).length;
  assert.deepEqual([counts("ready"), counts("partial"), counts("no-source")], [24, 2, 4]);
  assert.equal(Object.keys(WORKSPACE_CATALOG).length, 30);
  for (const w of o.workspaces) assert.deepEqual([w.label, w.state], [WORKSPACE_CATALOG[w.id]?.label, WORKSPACE_CATALOG[w.id]?.state], `catálogo web y servidor coinciden en ${w.id}`);
  assert.ok(o.connections.find((c: any) => c.id === "github-actions").url.startsWith("https://github.com/"));
  const md = await (await h.pedir("a", "/api/observation/overview?window=24h&format=md")).text();
  assert.match(md, /Informe de observabilidad/);
  assert.match(md, /Sin actividad registrada en el periodo/);
});

test("overview: alerta critica con evidencia y aislamiento entre empresas", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const A = EMPRESAS.a;
  await h.db.put(`${A}:${A}`, "idempotency-claims", { id: "c1", tenantId: A, owner: "u", capabilityId: "email.send",
    status: "outcome_unknown", outcome: null, operation: { kind: "task", id: "t-c1" } });
  const o = await h.json<Record<string, any>>("a", "/api/observation/overview?window=7d");
  assert.equal(o.state, "attention");
  const first = o.findings[0];
  assert.equal(first.id, "alert:efectos-inciertos");
  assert.equal(first.severity, "critical");
  assert.equal(first.next.workspace, "efectos");
  assert.equal(first.evidence.value, 1);
  assert.equal(first.evidence.threshold, 0);
  const b = await h.json<Record<string, any>>("b", "/api/observation/overview");
  assert.equal(b.tenantId, EMPRESAS.b);
  assert.ok(!b.findings.some((f: any) => f.id === "alert:efectos-inciertos"), "la otra empresa no ve los recibos de A");
});

test("overview: enlaces publicos permitidos y salud de exportadores sin secretos", () => {
  const links = readToolLinks({ GRAFANA_URL: "https://grafana.example/", SENTRY_ORG: "acme", SENTRY_PROJECT: "agente",
    GRAFANA_SERVICE_ACCOUNT_TOKEN: "secreto-grafana-123", SENTRY_DSN: "https://public@o0.ingest.sentry.io/1",
    SENTRY_AUTH_TOKEN: "secreto-sentry-456", METRICS_TOKEN: "secreto-metrics-789" });
  assert.equal(links.grafana.url, "https://grafana.example");
  assert.equal(links.grafana.state, "configured");
  assert.equal(links.sentry.url, "https://sentry.io/organizations/acme/issues/");
  assert.equal(links.sentry.detail, "Proyecto: agente");
  const bad = readToolLinks({ GRAFANA_URL: "http://user:pass@grafana.example/?x=1", SENTRY_ORG: "../acme" });
  assert.equal(bad.grafana.url, null);
  assert.equal(bad.grafana.state, "invalid");
  assert.equal(bad.sentry.url, null);
  assert.equal(bad.sentry.state, "invalid");

  const o = buildObservationOverview({
    tenantId: "t", period: { from: "2026-12-01T00:00:00.000Z", until: "2026-12-08T00:00:00.000Z" },
    census: null, alerts: [], links,
    exporters: { state: "ok", health: { role: "api", stopped: false,
      otlp: { status: "invalid_configuration", stats: null }, sentry: { status: "disabled", stats: null } } },
    generatedAt: "2026-12-08T00:00:00.000Z",
  });
  assert.equal(o.state, "degraded");
  assert.ok(o.findings.some((f) => f.id === "source:census-unavailable"));
  assert.ok(o.findings.some((f) => f.id === "health:otlp-invalid"));
  assert.equal(o.connections.find((c) => c.id === "otlp")?.state, "invalid");
  assert.equal(o.connections.find((c) => c.id === "sentry")?.state, "disabled");
  assert.equal(o.connections.find((c) => c.id === "grafana")?.url, "https://grafana.example");
  const text = JSON.stringify(o);
  for (const forbidden of ["secreto-grafana-123", "secreto-sentry-456", "secreto-metrics-789", "GRAFANA_SERVICE_ACCOUNT_TOKEN", "SENTRY_DSN", "METRICS_TOKEN", "SENTRY_AUTH_TOKEN"])
    assert.ok(!text.includes(forbidden), `el resumen no debe incluir ${forbidden}`);
});
