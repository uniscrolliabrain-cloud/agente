// KERNEL K3–K6: circuito con la app real (PGlite): propuesta humana por HTTP ->
// puerta -> tarea durable -> TaskWorker -> CapabilityRunner -> recibo. Sin
// proveedores externos. Se usa una capacidad interna existente (save_artifact).
import test from "node:test";
import assert from "node:assert/strict";
import { arrancar, EMPRESAS, type Arnes } from "../capacidades/harness.ts";
import { capabilityContractSchema } from "../../packages/domain/src/capability.ts";
import { digest as contractDigest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import type { AgentTask } from "../../packages/domain/src/agent.ts";

const ROLE = "ejecutor";
// Modo de destino: bundle por empresa obligatorio y runner gobernado.
function modoGobernado(t: { after(fn: () => void): void }) {
  const keys = ["TENANT_CAPABILITY_BUNDLES", "VIVA_DOMAIN_PUBLICATION_REQUIRED", "CAPABILITY_RUNNER_PROFILE"] as const;
  const prev = keys.map((key) => process.env[key]);
  t.after(() => keys.forEach((key, i) => { if (prev[i] === undefined) delete process.env[key]; else process.env[key] = prev[i]; }));
  process.env.TENANT_CAPABILITY_BUNDLES = "required";
  process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED = "false";
  process.env.CAPABILITY_RUNNER_PROFILE = "governed_v2";
}
async function preparar(h: Arnes, allowedTools: string[]) {
  for (const tenantId of [EMPRESAS.a, EMPRESAS.b])
    await h.db.put(`${tenantId}:${tenantId}`, "capability-bundles", { id: "active", tenantId, version: 1, capabilityIds: ["save_artifact"] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", {
    id: ROLE, name: "Ejecutor", sops: [], active: true, allowedTools,
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  });
}
async function digestDe(h: Arnes, id: string) {
  const contract = await h.server.agent.capabilities.get(id);
  assert.ok(contract, `capacidad ${id} registrada`);
  return contractDigest(capabilityContractSchema.parse(contract));
}
const propuesta = (digest: string, over: Record<string, unknown> = {}) => ({
  schemaVersion: 2, id: "p-1", surface: "tareas", rationale: "Guardar el resumen del dia",
  target: { kind: "capability", capabilityId: "save_artifact", contractDigest: digest },
  input: { title: "Resumen", summary: "Todo en orden", data: { ok: true } },
  evidence: [], idempotencyKey: "kernel-circuito-0001", executorRoleId: ROLE, ...over,
});

test("circuito: un humano propone, la puerta acepta, el worker ejecuta con el runner y deja recibo", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, ["save_artifact"]);
  const digest = await digestDe(h, "save_artifact");

  assert.equal((await h.pedir("a", "/api/operations", { method: "POST", body: { ...propuesta(digest), tenantId: "empresa-b" } })).status, 422,
    "el cuerpo no puede fijar la empresa");
  const decision = await h.json<{ status: string; taskId: string; receiptId: string }>("a", "/api/operations", { method: "POST", body: propuesta(digest) });
  assert.equal(decision.status, "accepted");
  const receiptPath="/api/operations/tasks/"+decision.taskId+"/receipts/run";
  assert.equal((await h.json<{status:string}>("a",receiptPath)).status,"unconfirmed");
  assert.equal((await h.pedir("b",receiptPath)).status,404);
  const repetida = await h.json<{ taskId: string }>("a", "/api/operations", { method: "POST", body: propuesta(digest) });
  assert.equal(repetida.taskId, decision.taskId, "misma clave, misma tarea");

  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  for (let i = 0; i < 5; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
  assert.equal(task?.kind, "operation");
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.equal(task?.evidence.length, 1, "un recibo por paso");
  const receipt=await h.json<{status:string;outcome:string;taskId:string;contractDigest:string;evidence:{receiptDigest:string}}>("a",receiptPath);
  assert.equal(receipt.status,"confirmed");assert.equal(receipt.outcome,"confirmed");assert.equal(receipt.taskId,decision.taskId);
  assert.equal(receipt.contractDigest,digest);assert.match(receipt.evidence.receiptDigest,/^[a-f0-9]{64}$/);
  const artefactos = await h.db.list<{ title: string }>(owner, "agent-artifacts");
  assert.deepEqual(artefactos.map((a) => a.title), ["Resumen"]);
});

test("circuito: digest viejo, rol sin la capacidad y otra empresa se deniegan sin crear tareas", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  await preparar(h, []);
  const digest = await digestDe(h, "save_artifact");
  const pedir = async (body: Record<string, unknown>, empresa: "a" | "b" = "a") =>
    h.json<{ status: string; reason?: string }>(empresa, "/api/operations", { method: "POST", body });
  assert.deepEqual(await pedir(propuesta("0".repeat(64), { idempotencyKey: "kernel-digest-01" })), { status: "denied", proposalId: "p-1", reason: "TARGET_NOT_INSTALLED" });
  assert.equal((await pedir(propuesta(digest, { idempotencyKey: "kernel-rol-0001" }))).reason, "EXECUTOR_ROLE_DENIED");
  assert.equal((await pedir(propuesta(digest, { idempotencyKey: "kernel-otra-001" }), "b")).reason, "EXECUTOR_ROLE_DENIED",
    "el rol de la empresa A no existe en la B");
  assert.deepEqual(await h.db.list(`${EMPRESAS.a}:${h.ownerId}`, "tasks"), []);
  assert.equal((await h.pedir("a", "/api/operations/reviews/x/decide", { method: "POST", body: { revision: "0".repeat(64), decision: "approve" } })).status, 404);
});

// --- Paquete C8 con aprobacion: revision humana generica (A06) -----------------
import { installCapabilityPackages } from "../../apps/server/src/engine/capabilities/package-tools.ts";
import type { CapabilityPackage } from "../../packages/domain/src/capability-package.ts";

test("circuito con revision: un paquete instalado con aprobacion queda pendiente, se aprueba con el hash y se ejecuta una vez", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  const calls: unknown[] = [];
  const id = "demo.nota.guardar";
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@demo/notas", version: "1.0.0", contractVersion: 1, origin: "test",
      capabilities: [capabilityContractSchema.parse({ id, name: id, kind: "tool", risk: "low", requiresApproval: true,
        idempotency: "idempotent", sideEffects: [{ kind: "write", target: "notes", reversible: true }] })] },
    executors: { [id]: async (input, ctx) => { calls.push({ input, tenantId: ctx.tenantId }); return { output: { saved: true }, externalRef: "nota-1" }; } },
  };
  const installed = await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors },
    [{ packageName: "@demo/notas", version: "1.0.0", origin: "test", manifestDigest: contractDigest(pkg.manifest) }], [pkg]);
  assert.deepEqual(installed, [id]);
  for (const tenantId of [EMPRESAS.a, EMPRESAS.b])
    await h.db.put(`${tenantId}:${tenantId}`, "capability-bundles", { id: "active", tenantId, version: 1, capabilityIds: [id] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", { id: ROLE, name: "Ejecutor", sops: [], active: true, allowedTools: [id],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  const digest = contractDigest(capabilityContractSchema.parse(pkg.manifest.capabilities[0]));
  const body = { schemaVersion: 2, id: "p-nota", surface: "notas", rationale: "Guardar nota del cliente",
    target: { kind: "capability", capabilityId: id, contractDigest: digest }, input: { texto: "hola" },
    evidence: [], idempotencyKey: "kernel-revision-0001", executorRoleId: ROLE };

  const pending = await h.json<{ status: string; reviewId: string; revision: string }>("a", "/api/operations", { method: "POST", body });
  assert.equal(pending.status, "pending_approval");
  const reviews=await h.json<{items:{id:string;revision:string;tenantId:string}[]}>("a","/api/operations/reviews?limit=1");
  assert.deepEqual(reviews.items.map(x=>[x.id,x.revision,x.tenantId]),[[pending.reviewId,pending.revision,EMPRESAS.a]]);
  assert.deepEqual((await h.json<{items:unknown[]}>("b","/api/operations/reviews?limit=1")).items,[]);
  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  assert.deepEqual(await h.db.list(owner, "tasks"), [], "nada se ejecuta antes de aprobar");
  const decide = (empresa: "a" | "b", revision: string) =>
    h.pedir(empresa, `/api/operations/reviews/${pending.reviewId}/decide`, { method: "POST", body: { revision, decision: "approve" } });
  assert.equal((await decide("b", pending.revision)).status, 404, "otra empresa no ve la revision");
  assert.equal((await decide("a", "0".repeat(64))).status, 409, "hash distinto");
  const approved = await (await decide("a", pending.revision)).json() as { status: string; taskId: string };
  assert.equal(approved.status, "accepted");

  for (let i = 0; i < 5; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", approved.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", approved.taskId);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.deepEqual(calls, [{ input: { texto: "hola" }, tenantId: EMPRESAS.a }]);
  const review = await h.db.get<{ status: string }>(owner, "actions", pending.reviewId);
  assert.equal(review?.status, "succeeded", "la aprobacion se consume una vez");
});

test("proceso como datos: un procedimiento v2 guardado encadena dos capacidades de un paquete sin codigo nuevo", async (t) => {
  modoGobernado(t);
  const h = await arrancar();
  t.after(() => h.cerrar());
  const saved: unknown[] = [];
  const up = "demo.texto.mayusculas", keep = "demo.nota.anotar";
  const contract = (id: string, effects: { kind: "read" | "write"; target: string; reversible: boolean }[]) =>
    capabilityContractSchema.parse({ id, name: id, kind: "tool", risk: "low", idempotency: "idempotent", sideEffects: effects });
  const pkg: CapabilityPackage = {
    manifest: { packageName: "@demo/texto", version: "1.0.0", contractVersion: 1, origin: "test",
      capabilities: [contract(up, []), contract(keep, [{ kind: "write", target: "notes", reversible: true }])] },
    executors: {
      [up]: async (input) => ({ output: { texto: String((input as { texto: string }).texto).toUpperCase() } }),
      [keep]: async (input) => { saved.push(input); return { output: { ok: true } }; },
    },
  };
  await installCapabilityPackages({ registry: h.server.agent.capabilities, executors: h.server.agent.toolExecutors },
    [{ packageName: "@demo/texto", version: "1.0.0", origin: "test", manifestDigest: contractDigest(pkg.manifest) }], [pkg]);
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "capability-bundles", { id: "active", tenantId: EMPRESAS.a, version: 1, capabilityIds: [up, keep] });
  await h.db.put(`${EMPRESAS.a}:${EMPRESAS.a}`, "agent-roles", { id: ROLE, name: "Ejecutor", sops: ["saludo"], active: true, allowedTools: [up, keep],
    permissions: [{ resource: "action", actions: ["execute"] }], memories: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  await h.db.put(`${EMPRESAS.a}:kernel`, "procedures", { schemaVersion: 2, id: "saludo", version: 1, name: "Saludo",
    steps: [
      { id: "mayus", capabilityId: up, input: { texto: "{{input.nombre}}" }, required: true },
      { id: "nota", capabilityId: keep, input: { texto: "Hola {{steps.mayus.value.texto}}" }, required: true },
    ] });
  const decision = await h.json<{ status: string; taskId: string }>("a", "/api/operations", { method: "POST", body: {
    schemaVersion: 2, id: "p-saludo", surface: "procesos", rationale: "Saludar", target: { kind: "sop", sopId: "saludo", version: 1 },
    input: { nombre: "ana" }, evidence: [], idempotencyKey: "kernel-proceso-0001", executorRoleId: ROLE } });
  assert.equal(decision.status, "accepted");
  const owner = `${EMPRESAS.a}:${h.ownerId}`;
  for (let i = 0; i < 6; i++) {
    await h.server.agent.worker.tick();
    const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
    if (task?.status === "succeeded" || task?.status === "failed") break;
  }
  const task = await h.db.get<AgentTask>(owner, "tasks", decision.taskId);
  assert.equal(task?.status, "succeeded", task?.error ?? "");
  assert.deepEqual(saved, [{ texto: "Hola ANA" }]);
  assert.equal(task?.evidence.length, 2);
});

test("P03 D06 HTTP catalog excludes missing executors and revoked roles across tenants",async(t)=>{
 modoGobernado(t);const h=await arrancar();t.after(()=>h.cerrar());await preparar(h,["save_artifact"]);
 const path="/api/operations/capabilities?roleId="+ROLE;
 const visible=await h.json<{tenantId:string;authority:string;capabilities:{id:string;contractDigest:string}[]}>("a",path);
 assert.equal(visible.tenantId,EMPRESAS.a);assert.equal(visible.authority,"none");
 assert.deepEqual(visible.capabilities.map(x=>x.id),["save_artifact"]);assert.equal(visible.capabilities[0]?.contractDigest,await digestDe(h,"save_artifact"));
 assert.deepEqual((await h.json<{capabilities:unknown[]}>("b",path)).capabilities,[]);
 h.server.agent.toolExecutors.delete("save_artifact");
 assert.deepEqual((await h.json<{capabilities:unknown[]}>("a",path)).capabilities,[]);
 const d=await h.json<{status:string;reason:string}>("a","/api/operations",{method:"POST",body:propuesta(await digestDe(h,"save_artifact"))});
 assert.equal(d.status,"denied");assert.equal(d.reason,"TARGET_NOT_INSTALLED");
 assert.deepEqual(await h.db.list(`${EMPRESAS.a}:${h.ownerId}`,"tasks"),[]);
});
