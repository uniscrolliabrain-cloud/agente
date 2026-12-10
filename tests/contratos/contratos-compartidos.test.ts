// CONTRATOS_COMPARTIDOS_V1 (plano) - fija los contratos C4 y C8 para que todos
// los aspectos construyan contra la misma pieza. Si cambias un contrato,
// actualiza estos tests y a todos sus consumidores (docs/plano/04-CONTRATOS-COMPARTIDOS.md).
import assert from "node:assert/strict";
import { test } from "node:test";
import { operationProposalSchema, authorityDecisionSchema } from "../../packages/domain/src/operation-proposal.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";

const base = {
  schemaVersion: 1, id: "p-1", tenantId: "empresa-a",
  proposer: { kind: "slow", actorId: "u-1", jobId: "job-1" },
  target: { kind: "capability", capabilityId: "send_email", contractDigest: "a".repeat(64) },
  input: { to: "cliente@ejemplo.test" }, rationale: "El cliente pidió la propuesta por email",
  evidence: [{ tenantId: "empresa-a", kind: "card", id: "card-1", revision: 1 }],
  idempotencyKey: "slow:job-1:0001", createdAt: "2026-12-09T10:00:00.000Z", authority: "none",
};

test("C4: una propuesta de Slow valida apunta a una capacidad o a un SOP publicado", () => {
  assert.equal(operationProposalSchema.parse(base).target.kind, "capability");
  assert.equal(operationProposalSchema.parse({ ...base, target: { kind: "sop", sopId: "follow-up-3-dias", version: 2 } }).target.kind, "sop");
});

test("C4: la propuesta nunca concede autoridad ni apunta a algo libre", () => {
  assert.throws(() => operationProposalSchema.parse({ ...base, authority: "granted" }));
  assert.throws(() => operationProposalSchema.parse({ ...base, target: { kind: "free_text", text: "haz lo que veas" } }));
  assert.throws(() => operationProposalSchema.parse({ ...base, target: { kind: "capability", capabilityId: "send_email" } }), "sin digest de contrato");
  assert.throws(() => operationProposalSchema.parse({ ...base, extra: true }), "estricto: sin campos sueltos");
});

test("C4: Slow necesita evidencia y de su misma empresa; un humano puede proponer sin ella", () => {
  assert.throws(() => operationProposalSchema.parse({ ...base, evidence: [] }));
  assert.throws(() => operationProposalSchema.parse({ ...base, evidence: [{ ...base.evidence[0], tenantId: "empresa-b" }] }));
  const human = operationProposalSchema.parse({ ...base, proposer: { kind: "human", actorId: "u-1", surface: "tareas" }, evidence: [] });
  assert.equal(human.proposer.kind, "human");
});

test("C5: la decision de la puerta es aceptada con recibo, pendiente con hash o denegada con motivo", () => {
  assert.equal(authorityDecisionSchema.parse({ status: "accepted", proposalId: "p-1", receiptId: "r-1" }).status, "accepted");
  assert.equal(authorityDecisionSchema.parse({ status: "pending_approval", proposalId: "p-1", reviewId: "rv-1", revision: "b".repeat(64) }).status, "pending_approval");
  assert.throws(() => authorityDecisionSchema.parse({ status: "pending_approval", proposalId: "p-1", reviewId: "rv-1" }), "sin hash no hay revision");
  assert.throws(() => authorityDecisionSchema.parse({ status: "denied", proposalId: "p-1" }), "denegar exige motivo");
});

const contract = { id: "factura.emitir", name: "Emitir factura", kind: "tool", risk: "high", requiresApproval: true,
  sideEffects: [{ kind: "external_write", target: "facturacion", reversible: false }] };
const manifest = { packageName: "@agntia/gestoria", version: "0.1.0", contractVersion: 1, origin: "agntia-gestoria", capabilities: [contract] };
const executor = async () => ({ output: { numero: "F-1" }, externalRef: "F-1" });

test("C8: un paquete valido trae un ejecutor por cada capacidad declarada", () => {
  const { capabilities } = validateCapabilityPackage({ manifest, executors: { "factura.emitir": executor } });
  assert.equal(capabilities[0].id, "factura.emitir");
  assert.equal(capabilities[0].requiresApproval, true);
});

test("C8: se rechazan paquetes incoherentes", () => {
  assert.throws(() => validateCapabilityPackage({ manifest, executors: {} }), /EXECUTOR_MISSING/);
  assert.throws(() => validateCapabilityPackage({ manifest, executors: { "factura.emitir": executor, "otra": executor } }), /UNDECLARED/);
  assert.throws(() => validateCapabilityPackage({ manifest: { ...manifest, capabilities: [contract, contract] }, executors: { "factura.emitir": executor } }), /DUPLICATE/);
  assert.throws(() => validateCapabilityPackage({ manifest: { ...manifest, contractVersion: 2 }, executors: { "factura.emitir": executor } }));
});
