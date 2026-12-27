import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { arrancar, EMPRESAS } from "./harness.ts";
import { buildCapabilityInstallations } from "../../apps/server/src/capability-installations.ts";
import { createGestoriaCapabilityPackage, type GestoriaFetch } from "../../apps/server/src/engine/capabilities/gestoria-package.ts";
import { GESTORIA_CAPABILITIES } from "../../apps/server/src/engine/capabilities/gestoria-catalog.generated.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const COMPANY_A = "a".repeat(32);
const COMPANY_B = "b".repeat(32);
const TOKEN_A = "viewer-token-empresa-a-1234";
const TOKEN_B = "viewer-token-empresa-b-5678";
const flags = { official_filing: false, invoice_issuance: false, journal_posting: false, firmado: false, external_side_effects: false, persisted: false };

async function gestoriaStub() {
  const requests: Array<{ method: string; path: string; token: string; body: unknown }> = [];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const token = String(req.headers.authorization ?? "").replace(/^Bearer /, "");
    const path = req.url ?? "";
    let body: unknown = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { body = raw; }
    requests.push({ method: req.method ?? "", path, token, body });
    const actor = token === TOKEN_A ? { id: "viewer-a", role: "viewer", companies: [COMPANY_A] }
      : token === TOKEN_B ? { id: "viewer-b", role: "viewer", companies: [COMPANY_B] } : null;
    const json = (status: number, payload: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(payload));
    };
    if (!actor) return json(401, { detail: "No autenticado" });
    if (path === "/api/status") return json(200, { actor });
    const match = /^\/api\/companies\/([a-f0-9]{32})\/capabilities\/([^/]+)\/run$/.exec(path);
    if (req.method !== "POST" || !match || match[1] !== actor.companies[0]) return json(404, { detail: "No encontrado" });
    const id = decodeURIComponent(match[2]!);
    if (id === "odoo.sale.order.list") return json(424, { code: "capability_unavailable", message: "requiere conexion Odoo", retryable: false, reconciliation_required: false });
    if (!GESTORIA_CAPABILITIES.some(c => (c as { id: string }).id === id)) return json(404, { detail: "Capacidad no encontrada" });
    return json(200, {
      company_id: actor.companies[0], capability_id: id, capability_version: "1.0.0", status: "ok",
      result: { marker: "GESTORIA_VERTICAL_MARKER", recibido: body, capacidad: id }, flags, notice: "stub",
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as { port: number };
  return { server, requests, baseUrl: `http://127.0.0.1:${address.port}/` };
}

function pinFor() {
  const { manifest } = createGestoriaCapabilityPackage({
    baseUrl: "https://gestoria.invalid",
    bindings: { demo: { companyId: COMPANY_A, serviceActorId: "viewer-a", token: TOKEN_A } },
    fetchImpl: (async () => { throw new Error("sin red al componer"); }) as GestoriaFetch,
  });
  return { packageName: manifest.packageName, version: manifest.version, origin: manifest.origin, manifestDigest: digest(manifest) };
}

const ENV_KEYS = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE",
  "GESTORIA_URL", "GESTORIA_CAPABILITY_BINDINGS_JSON"] as const;

async function conEntorno(t: test.TestContext, entorno: Record<string, string>) {
  const old = ENV_KEYS.map(k => process.env[k]);
  t.after(() => ENV_KEYS.forEach((k, i) => { if (old[i] === undefined) delete process.env[k]; else process.env[k] = old[i]; }));
  Object.assign(process.env, { TENANT_CAPABILITY_BUNDLES: "required", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2", ...entorno });
}

function operacion(id: string, role: string, contractDigest: string, input: Record<string, unknown>, key: string) {
  return { schemaVersion: 2, id: `gestoria-${key}`, surface: "gestoria", rationale: "Capacidad de gestoria verificada en prueba",
    target: { kind: "capability", capabilityId: id, contractDigest }, input, evidence: [], idempotencyKey: key, executorRoleId: role };
}

async function esperarTarea(h: Awaited<ReturnType<typeof arrancar>>, taskId: string, tenant: string, owner: string) {
  for (let i = 0; i < 10; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(tenant + ":" + owner, "tasks", taskId);
    if (task?.status === "succeeded" || task?.status === "failed") return task;
  }
  return h.db.get<AgentTask>(tenant + ":" + owner, "tasks", taskId);
}

async function rol(h: Awaited<ReturnType<typeof arrancar>>, id: string, capabilityId: string) {
  const now = new Date().toISOString();
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "agent-roles", { id, name: id, sops: [], active: true, allowedTools: [capabilityId],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: now, updatedAt: now });
}

test("gestoria: 167 capacidades instaladas por C8 y ejecutadas por el worker con recibo", async t => {
  const stub = await gestoriaStub();
  t.after(() => { stub.server.closeAllConnections(); stub.server.close(); });
  await conEntorno(t, {
    GESTORIA_URL: stub.baseUrl,
    GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({
      [EMPRESAS.a]: { companyId: COMPANY_A, serviceActorId: "viewer-a", token: TOKEN_A },
      [EMPRESAS.b]: { companyId: COMPANY_B, serviceActorId: "viewer-b", token: TOKEN_B },
    }),
  });
  const h = await arrancar({ app: { capabilityInstallations: buildCapabilityInstallations(JSON.stringify([pinFor()])) } });
  t.after(() => h.cerrar());
  const evidencia = h.server.installedCapabilityEvidence.filter(e => e.packageName === "agntia-gestoria");
  assert.equal(evidencia.length, 167);
  assert.ok(evidencia.some(e => e.nativeId === "gestoria.verifactu.huella_alta" && e.pin?.manifestDigest === pinFor().manifestDigest && e.pin.artifactDigest === undefined));
  assert.ok(evidencia.some(e => e.nativeId === "odoo.sale.order.list"));
  const ids = (GESTORIA_CAPABILITIES as Array<{ id: string }>).map(c => c.id);
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "capability-bundles", { id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: ids });
  await h.db.put(EMPRESAS.b + ":" + EMPRESAS.b, "capability-bundles", { id: "active", tenantId: EMPRESAS.b, version: 1, capabilityIds: [] });
  const owner = h.ownerId;
  const id = "gestoria.verifactu.huella_alta";
  await rol(h, "gestoria-rol", id);
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract);
  const body = operacion(id, "gestoria-rol", digest(contract), { nif_emisor: "89890001K", num_serie: "12345678/G33" }, "gestoria-vertical-0001");
  assert.equal((await h.json<{ status: string }>("b", "/api/operations", { method: "POST", body: { ...body, idempotencyKey: "gestoria-cruzada-0001" } })).status, "denied");
  const accepted = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(accepted.status, "accepted", JSON.stringify(accepted));
  const task = await esperarTarea(h, accepted.taskId, EMPRESAS.a, owner);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.match(JSON.stringify(task?.state), /GESTORIA_VERTICAL_MARKER/);
  assert.ok(task?.evidence.length && task.evidence.length >= 1);
  assert.equal(await h.db.get(EMPRESAS.b + ":" + owner, "tasks", accepted.taskId), null);
  const posts = stub.requests.filter(r => r.method === "POST");
  assert.equal(posts.length, 1);
  assert.equal(posts[0]!.path, `/api/companies/${COMPANY_A}/capabilities/${id}/run`);
  assert.equal(posts[0]!.token, TOKEN_A);
  assert.deepEqual(posts[0]!.body, { nif_emisor: "89890001K", num_serie: "12345678/G33" });
  assert.ok(stub.requests.some(r => r.path === "/api/status" && r.token === TOKEN_A));
});

test("gestoria: capacidad Odoo no disponible falla la tarea sin resultado inventado", async t => {
  const stub = await gestoriaStub();
  t.after(() => { stub.server.closeAllConnections(); stub.server.close(); });
  await conEntorno(t, {
    GESTORIA_URL: stub.baseUrl,
    GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ [EMPRESAS.a]: { companyId: COMPANY_A, serviceActorId: "viewer-a", token: TOKEN_A } }),
  });
  const h = await arrancar({ app: { capabilityInstallations: buildCapabilityInstallations(JSON.stringify([pinFor()])) } });
  t.after(() => h.cerrar());
  const id = "odoo.sale.order.list";
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "capability-bundles", { id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [id] });
  await rol(h, "gestoria-odoo", id);
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract);
  const body = operacion(id, "gestoria-odoo", digest(contract), {}, "gestoria-odoo-0001");
  const accepted = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(accepted.status, "accepted", JSON.stringify(accepted));
  const task = await esperarTarea(h, accepted.taskId, EMPRESAS.a, h.ownerId);
  assert.equal(task?.status, "failed");
  assert.match(String(task?.error ?? ""), /GESTORIA_HTTP_424/);
  assert.ok(!JSON.stringify(task?.state ?? {}).includes("GESTORIA_VERTICAL_MARKER"));
});

test("gestoria: sin vinculacion confiable para el tenant la ejecucion falla cerrada sin red", async t => {
  const stub = await gestoriaStub();
  t.after(() => { stub.server.closeAllConnections(); stub.server.close(); });
  await conEntorno(t, {
    GESTORIA_URL: stub.baseUrl,
    GESTORIA_CAPABILITY_BINDINGS_JSON: JSON.stringify({ [EMPRESAS.b]: { companyId: COMPANY_B, serviceActorId: "viewer-b", token: TOKEN_B } }),
  });
  const h = await arrancar({ app: { capabilityInstallations: buildCapabilityInstallations(JSON.stringify([pinFor()])) } });
  t.after(() => h.cerrar());
  const id = "gestoria.fiscal.calendario";
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "capability-bundles", { id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [id] });
  await rol(h, "gestoria-sin-binding", id);
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract);
  const body = operacion(id, "gestoria-sin-binding", digest(contract), {}, "gestoria-sin-binding-0001");
  const accepted = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(accepted.status, "accepted", JSON.stringify(accepted));
  const task = await esperarTarea(h, accepted.taskId, EMPRESAS.a, h.ownerId);
  assert.equal(task?.status, "failed");
  assert.match(String(task?.error ?? ""), /GESTORIA_COMPANY_BINDING_REQUIRED/);
  assert.equal(stub.requests.length, 0);
});
