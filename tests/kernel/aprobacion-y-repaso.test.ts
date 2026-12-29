// INT-1A: el repaso automático no puede cancelar algo que una persona ya aprobó y sigue pendiente de hacerse.
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS } from "../capacidades/harness.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const A = EMPRESAS.a, B = EMPRESAS.b, ID = "demo.nota.guardar", ROL = "rol";
type Fila = { status: string };

async function preparar(t: { after(fn: () => void | Promise<void>): void }, efecto?: (h: Awaited<ReturnType<typeof arrancar>>) => Promise<void>) {
  const nuevo = { TENANT_CAPABILITY_BUNDLES: "required", VIVA_DOMAIN_PUBLICATION_REQUIRED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2" };
  for (const [k, v] of Object.entries(nuevo)) {
    const antes = process.env[k];
    t.after(() => { if (antes === undefined) delete process.env[k]; else process.env[k] = antes; });
    process.env[k] = v;
  }
  const h = await arrancar();
  t.after(() => h.cerrar());
  let efectos = 0;
  const contract = capabilityContractSchema.parse({ id: ID, name: ID, kind: "tool", risk: "low", requiresApproval: true,
    idempotency: "idempotent", sideEffects: [{ kind: "write", target: "notes", reversible: true }] });
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@demo/notas", version: "1.0.0", contractVersion: 1, origin: "test", capabilities: [contract] },
    executors: { [ID]: async () => { efectos++; await efecto?.(h); return { output: { ok: true }, externalRef: "nota-1", outcome: "confirmed" as const }; } },
  };
  await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors },
    [{ packageName: "@demo/notas", version: "1.0.0", origin: "test", manifestDigest: digest(pkg.manifest) }], [pkg]);
  const at = new Date().toISOString();
  await h.db.put(`${A}:${A}`, "capability-bundles", { id: "active", tenantId: A, version: 1, capabilityIds: [ID] });
  await h.db.put(`${A}:${A}`, "agent-roles", { id: ROL, name: "R", sops: [], active: true, allowedTools: [ID],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: at, updatedAt: at });
  const owner = `${A}:${h.ownerId}`;
  const propuesta = await h.json<{ reviewId: string; revision: string }>("a", "/api/operations", { method: "POST", body: {
    schemaVersion: 2, id: "p", surface: "n", rationale: "Guardar", target: { kind: "capability", capabilityId: ID, contractDigest: digest(contract) },
    input: { x: 1 }, evidence: [], idempotencyKey: "aprobacion-repaso-1", executorRoleId: ROL } });
  const aprobar = () => h.pedir("a", `/api/operations/reviews/${propuesta.reviewId}/decide`, { method: "POST", body: { revision: propuesta.revision, decision: "approve" } });
  const repaso = async () => { await h.server.agent.db.recoverInterruptedActions(); await h.server.agent.actions.reconcileDispatchIntents(); };
  const trabajar = async (id: string) => {
    for (let i = 0; i < 6; i++) {
      await h.server.agent.worker.tick();
      const task = await h.db.get<AgentTask>(owner, "tasks", id);
      if (task && ["succeeded", "failed"].includes(task.status)) return task;
    }
    return h.db.get<AgentTask>(owner, "tasks", id);
  };
  const revision = async () => (await h.db.get<Fila>(owner, "actions", propuesta.reviewId))?.status;
  return { h, owner, aprobar, repaso, trabajar, revision, efectos: () => efectos };
}

test("lo aprobado se hace una vez aunque el repaso pase antes de empezar", async (t) => {
  const c = await preparar(t);
  const { status, taskId } = await (await c.aprobar()).json() as { status: string; taskId: string };
  assert.equal(status, "accepted");
  await c.repaso();
  assert.equal(await c.revision(), "executing");
  assert.equal((await c.trabajar(taskId))?.status, "succeeded");
  await c.repaso();
  assert.equal(await c.revision(), "succeeded");
  assert.equal(c.efectos(), 1);
});

test("lo aprobado acaba bien aunque el repaso pase mientras se hace", async (t) => {
  const c = await preparar(t, async (h) => { await h.server.agent.db.recoverInterruptedActions(); });
  const { taskId } = await (await c.aprobar()).json() as { taskId: string };
  assert.equal((await c.trabajar(taskId))?.status, "succeeded");
  assert.equal(await c.revision(), "succeeded");
  assert.equal(c.efectos(), 1);
});

test("un corte entre el sí y soltar la tarea se recupera al aprobar otra vez, con repaso por medio", async (t) => {
  const c = await preparar(t);
  const agente = c.h.server.agent;
  const corte = t.mock.method(agente, "releaseOperation", async () => { throw Error("corte"); });
  assert.ok((await c.aprobar()).status >= 400);
  corte.mock.restore();
  await c.repaso();
  assert.equal(await c.revision(), "executing");
  const otra = await (await c.aprobar()).json() as { status: string; taskId: string };
  assert.equal(otra.status, "accepted");
  assert.equal((await c.trabajar(otra.taskId))?.status, "succeeded");
  assert.equal(c.efectos(), 1);
});

test("si el resultado queda en duda, la revisión acaba incierta y no se repite", async (t) => {
  const c = await preparar(t, async () => { throw Error("sin respuesta"); });
  const { taskId } = await (await c.aprobar()).json() as { taskId: string };
  const task = await c.trabajar(taskId);
  assert.notEqual(task?.status, "succeeded");
  await c.repaso();
  assert.equal(await c.revision(), "outcome_unknown");
  await c.trabajar(taskId);
  assert.equal(c.efectos(), 1);
});

test("el repaso solo respeta permisos con su tarea viva, de su empresa y de su persona", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  const o = `${A}:u1`, viejo = new Date(Date.now() - 3_600_000).toISOString();
  const accion = async (id: string, extra: object, estado?: string, dueño = o) => {
    await h.db.put(o, "actions", { id, status: "executing", hash: "h", taskId: `t-${id}`, ...extra });
    if (estado) await h.db.put(dueño, "tasks", { id: `t-${id}`, status: estado });
  };
  const operacion = { operationDecisionId: "d" }, permiso = { approvalKind: "capability" };
  for (const s of ["queued", "running", "paused", "scheduled", "waiting_input", "waiting_approval"]) await accion(`viva-${s}`, operacion, s);
  for (const s of ["succeeded", "failed", "cancelled"]) await accion(`muerta-${s}`, operacion, s);
  await accion("sin-tarea", operacion);
  await accion("otra-empresa", operacion, "queued", `${B}:u1`);
  await accion("otra-persona", operacion, "queued", `${A}:u2`);
  await accion("correo", {}, "waiting_approval");
  await accion("correo-sin-despacho", {}, "waiting_approval");
  await accion("permiso-vivo", permiso, "waiting_approval");
  await accion("permiso-muerto", permiso, "failed");
  for (const id of ["permiso-vivo", "permiso-muerto", "correo"]) await h.db.put(o, "action-dispatch", { id, actionId: id, tenantId: A, status: "pending",
    hash: "h", decidedBy: "u1", decidedAt: viejo, workerId: "w", attemptId: "i", leaseExpiresAt: viejo });
  const mirar = async () => Object.fromEntries((await h.db.list<Fila & { id: string }>(o, "actions", { limit: 100 })).map((a) => [a.id, a.status]));
  const vivas = (a: Record<string, string>) => Object.keys(a).filter((id) => a[id] === "executing").sort();
  const esperadas = ["permiso-vivo", "viva-paused", "viva-queued", "viva-running", "viva-scheduled", "viva-waiting_approval", "viva-waiting_input"];

  await h.server.agent.actions.reconcileDispatchIntents();
  const tras = await mirar();
  assert.equal(tras["permiso-vivo"], "executing", "el permiso sigue vivo aunque caduque el plazo de despacho");
  assert.equal(tras["permiso-muerto"], "outcome_unknown");
  assert.equal(tras.correo, "outcome_unknown", "un envío colgado sigue siendo incierto");

  await h.server.agent.db.recoverInterruptedActions();
  const fin = await mirar();
  assert.deepEqual(vivas(fin), esperadas);
  assert.ok(Object.keys(fin).filter((id) => !esperadas.includes(id)).every((id) => fin[id] === "outcome_unknown"));
});
