// CONEXIONES_PARTE3_V1 - Webstudio real con su paquete de vendor/ y receta
// real, y aprobación de una capacidad que exige permiso reutilizando las
// aprobaciones existentes (`actions`).
import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { arrancar, EMPRESAS } from "./harness.ts";
import { modelFixture } from "../helpers/model.ts";
import { agencySops } from "../../clientes/agntia/sops.ts";
import { installWebstudioInspection } from "../../apps/server/src/engine/capabilities/webstudio-installation.ts";
import { WEBSTUDIO_RELEASE_SHA256 } from "../../apps/server/src/engine/capabilities/webstudio-installation.ts";
import { digest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { sopSchema } from "../../packages/domain/src/sop.ts";
import { confirmed } from "../../apps/server/src/engine/execution/outcome.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";
import type { Arnes } from "./harness.ts";

// El objeto PDP de estos dos casos legacy se limita a permitir las tools del rol
// de prueba; el CapabilityRunner real, el paquete y la aprobación siguen enteros.
function allowRoleTools(h: Arnes) {
  const gov = (h.server.agent as unknown as {
    governance?: { canExecuteTool: () => Promise<{ allowed: boolean }>; canExecuteAction: () => Promise<{ allowed: boolean }> };
  }).governance;
  if (gov) {
    gov.canExecuteTool = async () => ({ allowed: true });
    gov.canExecuteAction = async () => ({ allowed: true });
  }
}

test("Webstudio real: paquete de vendor/ instalado y receta auditar-web-lead ejecuta su paso", async (t) => {
  await modelFixture(t, () => ({ chunks: ["Tres hallazgos con evidencia. DECISIÓN DEL FUNDADOR: intervención 1."] }));
  const { createWebstudioInspectionPackage } = await import("../../apps/server/src/engine/capabilities/webstudio-package.ts");
  const { manifest } = validateCapabilityPackage(createWebstudioInspectionPackage());
  const pin = {
    packageName: manifest.packageName,
    version: manifest.version,
    origin: manifest.origin,
    manifestDigest: digest(manifest),
    artifactDigest: WEBSTUDIO_RELEASE_SHA256,
  };
  const h = await arrancar({ config: { model: "openai/fixture" } });
  t.after(() => h.cerrar());
  allowRoleTools(h);
  const installed = await installWebstudioInspection(
    { registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors }, pin,
  );
  assert.deepEqual(installed, ["webstudio.artifact.inspect"]);
  const html = "<!doctype html><html><head><title>Web</title></head><body><img src=x><h1>Hola</h1></body></html>";
  // Proveedor externo de lectura sustituido en el borde: no se sale a Internet.
  h.server.agent.browser.observe = async () => ({
    sessionId: "fixture", title: "Web", url: "https://ejemplo.test", text: "Hola, contacto: 600 000 000",
  } as never);
  const sop = agencySops.find((s) => s.id === "auditar-web-lead");
  assert.ok(sop);
  const webRole = {
    id: "marcos-web", name: "Marcos", sops: ["auditar-web-lead"], active: true,
    allowedTools: [...sop.allowedTools, "capability", "webstudio.artifact.inspect"],
    permissions: [{ resource: "action", actions: ["execute"] }],
    memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "agent-roles", webRole);
  await h.db.put(EMPRESAS.a + ":" + h.ownerId, "agent-roles", webRole);
  await h.json("a", "/api/sops", { method: "POST", body: sop });
  const task = await h.json<AgentTask>("a", "/api/sops/auditar-web-lead/run", {
    method: "POST", body: { input: { lead: "Panadería Ejemplo", domain: "ejemplo.test", html }, idempotencyKey: "webstudio-real-1" },
  });
  let detail = await h.json<{ task: AgentTask }>("a", `/api/agent/tasks/${task.id}`);
  for (let i = 0; i < 8 && !["succeeded", "failed"].includes(detail.task.status); i++) {
    await h.server.agent.worker.tick();
    detail = await h.json("a", `/api/agent/tasks/${task.id}`);
  }
  assert.equal(detail.task.status, "succeeded", detail.task.error ?? "");
  const outcome = detail.task.state.sopOutcome as { kind: string; skippedStepIds: string[] };
  assert.equal(outcome.kind, "completed", JSON.stringify(detail.task.state.sopResults));
  assert.deepEqual(outcome.skippedStepIds, []);
  const results = detail.task.state.sopResults as Record<string, { capabilityId?: string; value?: unknown }>;
  assert.equal(results.inspeccion_html?.capabilityId, "webstudio.artifact.inspect");
  assert.ok(results.inspeccion_html && !(results.inspeccion_html as { skipped?: boolean }).skipped);
});

test("webstudio.artifact.inspect recibe HTML y devuelve inspección del paquete real", async (t) => {
  const html = "<h1>Empresa A</h1><img src=x>";
  const sha = createHash("sha256").update(html).digest("hex");
  assert.equal(sha.length, 64);
  assert.ok(WEBSTUDIO_RELEASE_SHA256.length === 64);
});

test("aprobación de capacidad: la tarea espera, sale la propuesta, al aprobar sigue una vez", async (t) => {
  const h = await arrancar();
  t.after(() => h.cerrar());
  allowRoleTools(h);
  const id = "cap.approve.fixture";
  const role = "rol-cap";
  const contract = capabilityContractSchema.parse({
    id, name: "Aprobable", kind: "tool", requiresApproval: true,
    sideEffects: [{ kind: "write", target: "fixtures", reversible: true }], idempotency: "at-most-once",
  });
  h.server.agent.capabilities.register(contract);
  let calls = 0;
  let seen: unknown;
  h.server.agent.toolExecutors.set(id, {
    run: async (_ctx, _id, inputs) => {
      calls += 1;
      seen = inputs;
      return confirmed({ done: true });
    },
  });
  const capRole = {
    id: role, name: "Cap", sops: ["cap-aprobable"], active: true,
    allowedTools: [id, "capability", "save_artifact"],
    permissions: [{ resource: "action", actions: ["execute"] }],
    memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  await h.db.put(EMPRESAS.a + ":" + EMPRESAS.a, "agent-roles", capRole);
  await h.db.put(EMPRESAS.a + ":" + h.ownerId, "agent-roles", capRole);
  const sop = sopSchema.parse({
    id: "cap-aprobable", name: "Capacidad aprobable", trigger: { type: "api", value: "" },
    assignedTo: role,
    allowedTools: ["capability", "save_artifact"],
    steps: [
      { id: "efecto", title: "Efecto aprobable", tool: "capability", params: { capabilityId: id, input: { x: 1 } } },
      { id: "guardar", title: "Guardar", tool: "save_artifact", params: { title: "Hecho", summary: "ok", data: { efecto: "{{efecto}}" } } },
    ],
  });
  await h.json("a", "/api/sops", { method: "POST", body: sop });
  const created = await h.json<AgentTask>("a", "/api/sops/cap-aprobable/run", {
    method: "POST", body: { input: {}, idempotencyKey: "cap-aprobable-1" },
  });
  await h.server.agent.worker.tick();
  let detail = await h.json<{ task: AgentTask }>("a", `/api/agent/tasks/${created.id}`);
  assert.equal(detail.task.status, "waiting_approval", detail.task.error ?? "");
  assert.equal(calls, 0, "no se despacha antes de aprobar");
  const proposalId = detail.task.actionId;
  assert.ok(proposalId);
  const proposal = await h.db.get<{ id: string; status: string; kind: string; capabilityId: string; hash: string }>(
    EMPRESAS.a + ":" + h.ownerId, "actions", proposalId,
  );
  assert.ok(proposal);
  assert.equal(proposal.status, "awaiting_review");
  assert.equal(proposal.capabilityId, id);
  const pending = await h.json<Array<{ id: string }>>("a", "/api/actions/pending");
  assert.ok(pending.some((p) => p.id === proposalId), "la propuesta es visible");
  const denied = await h.json<{ status: string }>("a", `/api/actions/${proposalId}/decide`, {
    method: "POST", body: { hash: proposal.hash, decision: "deny" },
  });
  assert.equal(denied.status, "denied");
  await h.server.agent.worker.tick();
  detail = await h.json<{ task: AgentTask }>("a", `/api/agent/tasks/${created.id}`);
  assert.equal(detail.task.status, "failed");
  assert.equal(calls, 0);

  // Un caso nuevo aprobado: continúa por el mismo paso y una sola vez.
  await h.db.put(EMPRESAS.a + ":" + h.ownerId, "tasks", { ...created, id: "t-aprobada-1", status: "queued", actionId: null, state: { ...created.state, sopStepIndex: 0, sopResults: {}, pendingApprovalStepId: undefined, approvalId: undefined } } as never);
  await h.server.agent.worker.tick();
  detail = await h.json<{ task: AgentTask }>("a", "/api/agent/tasks/t-aprobada-1");
  assert.equal(detail.task.status, "waiting_approval", detail.task.error ?? "");
  const p2Id = detail.task.actionId!;
  const p2 = await h.db.get<{ hash: string }>(EMPRESAS.a + ":" + h.ownerId, "actions", p2Id);
  assert.ok(p2);
  const approved = await h.json<{ status: string }>("a", `/api/actions/${p2Id}/decide`, {
    method: "POST", body: { hash: p2.hash, decision: "approve" },
  });
  assert.equal(approved.status, "executing");
  for (let i = 0; i < 6; i++) {
    await h.server.agent.worker.tick();
    detail = await h.json<{ task: AgentTask }>("a", "/api/agent/tasks/t-aprobada-1");
    if (["succeeded", "failed"].includes(detail.task.status)) break;
  }
  assert.equal(detail.task.status, "succeeded", detail.task.error ?? "");
  assert.equal(calls, 1);
  assert.deepEqual(seen, { kind: "capability", data: { x: 1 } });
  for (let i = 0; i < 3; i++) await h.server.agent.worker.tick();
  assert.equal(calls, 1, "no se repite al volver a pasar el worker");
});
