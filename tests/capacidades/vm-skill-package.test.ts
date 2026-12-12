// AG3 MT05: adaptadores de skills de la VM como paquete C8. Sin VM real: el
// ordenador se sustituye por un doble que registra el comando recibido.
import test from "node:test";
import assert from "node:assert/strict";
import { createVmSkillPackage, type VerifiedSkillSandbox } from "../../apps/server/src/engine/capabilities/vm-skill-package.ts";
import { validateCapabilityPackage } from "../../packages/domain/src/capability-package.ts";

const blobs = {
  "factura/main.py": "1e293bdcd3609650765a9d5bec9e481bb9e44829",
  "whatsapp-reply-prepare/main.py": "4d9cc7f7f4eb76f34376b5c024c887cdd45a4e3c",
};
const ctx = (over: Partial<{ tenantId: string; actorId: string; idempotencyKey: string }> = {}) => ({
  tenantId: "t1", actorId: "a1", idempotencyKey: "k-123456", signal: new AbortController().signal, ...over,
});
function sandbox(stdout: (command: string) => string, over: Partial<VerifiedSkillSandbox> = {}) {
  const commands: string[] = [];
  const box: VerifiedSkillSandbox = {
    tenantId: "t1", actorId: "a1", owner: "t1:a1", verifiedBlobs: blobs,
    computer: { execute: async (_owner, raw) => {
      const command = (raw as { command: string }).command;
      commands.push(command);
      return { id: "rcpt-1", status: "succeeded", exitCode: 0, stdout: stdout(command), stderr: "", truncated: false } as never;
    } },
    ...over,
  };
  return { box, commands };
}

test("el paquete es un C8 válido y las escrituras exigen aprobación", () => {
  const pkg = createVmSkillPackage(async () => sandbox(() => "{}").box);
  const valid = validateCapabilityPackage(pkg);
  const factura = valid.capabilities.find((c) => c.id === "vm.factura");
  assert.equal(factura?.requiresApproval, true);
  assert.equal(valid.capabilities.find((c) => c.id === "vm.facturacion")?.requiresApproval, false);
});

test("la entrada con comillas no rompe el comando de shell", async () => {
  const { box, commands } = sandbox(() => JSON.stringify({ category: "x", draft: "y", note: "z" }));
  const pkg = createVmSkillPackage(async () => box);
  await pkg.executors["vm.whatsapp-reply-prepare"]({ message: "hola'; rm -rf / #", tone: "formal" }, ctx());
  assert.equal(commands.length, 1);
  assert.ok(commands[0].includes("'--message=hola'\\''; rm -rf / #'"), commands[0]);
});

test("sin integridad verificada del script no se ejecuta", async () => {
  const { box, commands } = sandbox(() => "{}", { verifiedBlobs: {} });
  const pkg = createVmSkillPackage(async () => box);
  await assert.rejects(pkg.executors["vm.whatsapp-reply-prepare"]({ message: "m" }, ctx()), /VM_SKILL_INTEGRITY_REQUIRED/);
  assert.equal(commands.length, 0);
});

test("el sandbox de otra empresa o actor se rechaza", async () => {
  const { box, commands } = sandbox(() => "{}", { tenantId: "t2" });
  const pkg = createVmSkillPackage(async () => box);
  await assert.rejects(pkg.executors["vm.whatsapp-reply-prepare"]({ message: "m" }, ctx()), /VM_SKILL_SCOPE_MISMATCH/);
  assert.equal(commands.length, 0);
});

test("sin clave de idempotencia no se ejecuta", async () => {
  const { box } = sandbox(() => "{}");
  const pkg = createVmSkillPackage(async () => box);
  await assert.rejects(pkg.executors["vm.whatsapp-reply-prepare"]({ message: "m" }, ctx({ idempotencyKey: "  " })), /VM_SKILL_CLAIM_REQUIRED/);
});

test("una escritura en otra ruta distinta de la reservada se rechaza", async () => {
  const { box } = sandbox(() => JSON.stringify({ number: "1", client: "c", amount: 1, vat: 0.21, total: 1.21, path: "/workspace/otra.html" }));
  const pkg = createVmSkillPackage(async () => box);
  await assert.rejects(pkg.executors["vm.factura"]({ client: "c", amount: 1 }, ctx()), /VM_SKILL_OUTPUT_PATH_MISMATCH/);
});

test("la factura devuelve el recibo y exige revisión", async () => {
  const { box } = sandbox((command) => {
    const path = /--out=([^']+)/.exec(command)?.[1] ?? "";
    return JSON.stringify({ number: "1", client: "c", amount: 1, vat: 0.21, total: 1.21, path });
  });
  const pkg = createVmSkillPackage(async () => box);
  const result = await pkg.executors["vm.factura"]({ client: "c", amount: 1 }, ctx());
  assert.equal(result.externalRef, "rcpt-1");
  assert.equal((result.output as { reviewRequired: boolean }).reviewRequired, true);
});

test("un comando fallido o truncado es un resultado incierto", async () => {
  const pkg = createVmSkillPackage(async () => ({
    ...sandbox(() => "{}").box,
    computer: { execute: async () => ({ id: "r2", status: "failed", stdout: "", stderr: "", truncated: false }) as never },
  }));
  await assert.rejects(pkg.executors["vm.whatsapp-reply-prepare"]({ message: "m" }, ctx()), /VM_SKILL_OUTCOME_UNKNOWN/);
});
