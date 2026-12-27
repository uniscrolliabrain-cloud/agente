// Circuito gobernado del paquete nativo agntia-formacion: instalacion por pin,
// bundle de empresa, rol ejecutor, recibo y aislamiento entre empresas. Sin red.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "./harness.ts";
import { buildCapabilityInstallations } from "../../apps/server/src/capability-installations.ts";
import { createFormacionCapabilityPackage } from "../../apps/server/src/engine/capabilities/formacion-package.ts";
import { FORM_CAPABILITY_IDS } from "../../apps/server/src/engine/capabilities/formacion-core.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const ENV_KEYS = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"] as const;

async function conEntorno(t: test.TestContext) {
  const old = ENV_KEYS.map((k) => process.env[k]);
  t.after(() => ENV_KEYS.forEach((k, i) => { if (old[i] === undefined) delete process.env[k]; else process.env[k] = old[i]; }));
  Object.assign(process.env, { TENANT_CAPABILITY_BUNDLES: "required", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2" });
}

function pinFor() {
  const { manifest } = createFormacionCapabilityPackage();
  return { packageName: manifest.packageName, version: manifest.version, origin: manifest.origin, manifestDigest: digest(manifest) };
}

function operacion(id: string, role: string, contractDigest: string, input: Record<string, unknown>, key: string) {
  return {
    schemaVersion: 2, id: `formacion-${key}`, surface: "formacion", rationale: "Capacidad de formacion verificada en prueba",
    target: { kind: "capability", capabilityId: id, contractDigest }, input, evidence: [], idempotencyKey: key, executorRoleId: role,
  };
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
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "agent-roles", {
    id, name: id, sops: [], active: true, allowedTools: [capabilityId],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: now, updatedAt: now,
  });
}

test("formacion: 11 capacidades instaladas por C8 y ejecutadas por el worker con recibo", async (t) => {
  await conEntorno(t);
  const h = await arrancar({ app: { capabilityInstallations: buildCapabilityInstallations(JSON.stringify([pinFor()])) } });
  t.after(() => h.cerrar());
  const evidencia = h.server.installedCapabilityEvidence.filter((e) => e.packageName === "agntia-formacion");
  assert.equal(evidencia.length, 11);
  assert.equal(evidencia.length, FORM_CAPABILITY_IDS.length);
  assert.ok(evidencia.some((e) => e.nativeId === "formacion.guion.validar" &&
    e.pin?.manifestDigest === pinFor().manifestDigest && e.pin.artifactDigest === undefined));
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "capability-bundles", {
    id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [...FORM_CAPABILITY_IDS],
  });
  await h.db.put(EMPRESAS.b + ":" + EMPRESAS.b, "capability-bundles", {
    id: "active", tenantId: EMPRESAS.b, version: 1, capabilityIds: [],
  });
  const id = "formacion.objetivo.proponer";
  await rol(h, "formacion-rol", id);
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract);
  const body = operacion(id, "formacion-rol", digest(contract), { ficha: "G-001" }, "formacion-vertical-0001");
  const cruzada = await h.json<{ status: string }>("b", "/api/operations", { method: "POST", body: { ...body, idempotencyKey: "formacion-cruzada-0001" } });
  assert.equal(cruzada.status, "denied");
  const accepted = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(accepted.status, "accepted", JSON.stringify(accepted));
  const task = await esperarTarea(h, accepted.taskId, EMPRESAS.a, h.ownerId);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  const estado = JSON.stringify(task?.state);
  assert.match(estado, /Ficha resumida de cliente/);
  assert.match(estado, /"certificates_issued":false/);
  assert.ok(task?.evidence.length && task.evidence.length >= 1);
  assert.equal(await h.db.get(EMPRESAS.b + ":" + h.ownerId, "tasks", accepted.taskId), null);
});

test("formacion: ficha inexistente falla la tarea sin resultado inventado", async (t) => {
  await conEntorno(t);
  const h = await arrancar({ app: { capabilityInstallations: buildCapabilityInstallations(JSON.stringify([pinFor()])) } });
  t.after(() => h.cerrar());
  const id = "formacion.ficha.obtener";
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "capability-bundles", {
    id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [id],
  });
  await rol(h, "formacion-ficha", id);
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract);
  const body = operacion(id, "formacion-ficha", digest(contract), { id: "G-999" }, "formacion-inexistente-0001");
  const accepted = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(accepted.status, "accepted", JSON.stringify(accepted));
  const task = await esperarTarea(h, accepted.taskId, EMPRESAS.a, h.ownerId);
  assert.equal(task?.status, "failed");
  assert.match(String(task?.error ?? ""), /FORMACION_FICHA_NOT_FOUND/);
  assert.ok(!JSON.stringify(task?.state ?? {}).includes("Ficha resumida de cliente"));
});
