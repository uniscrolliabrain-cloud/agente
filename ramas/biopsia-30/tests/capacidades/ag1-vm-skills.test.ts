// MT03: actual C8 VM adapter, fake Computer port, no Docker or providers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createVmSkillPackage, type VerifiedSkillSandbox } from "../../apps/server/src/engine/capabilities/vm-skill-package.ts";
import { classifyAdapterFailure } from "../../apps/server/src/engine/execution/outcome.ts";
import type { CapabilityExecutionContext } from "../../packages/domain/src/capability-package.ts";
import type { ComputerCommand } from "../../packages/domain/src/computer.ts";

const blob = "4d9cc7f7f4eb76f34376b5c024c887cdd45a4e3c";
const file = "whatsapp-reply-prepare/main.py";
const ctx = (signal = new AbortController().signal): CapabilityExecutionContext =>
  ({ tenantId: "a", actorId: "actor", idempotencyKey: "claim-a", signal });
const input = { message: "Hola ' mundo", tone: "cercano" };
const receipt = (patch: Partial<ComputerCommand> = {}): ComputerCommand => ({
  id: "receipt-a", command: "", cwd: "/workspace", status: "succeeded", exitCode: 0,
  stdout: JSON.stringify({ category: "general", draft: "Hola", note: "Borrador" }),
  stderr: "", truncated: false, startedAt: "2026-12-12T00:00:00Z", ...patch,
});
function fixture(patch: Partial<VerifiedSkillSandbox> = {}, result = receipt()) {
  const calls: { owner: string; command: string; key?: string; signal?: AbortSignal }[] = [];
  const sandbox: VerifiedSkillSandbox = {
    tenantId: "a", actorId: "actor", owner: "owner-a", verifiedBlobs: { [file]: blob },
    computer: { async execute(owner, raw, opts) {
      calls.push({ owner, command: (raw as { command: string }).command, key: opts?.idempotencyKey, signal: opts?.signal });
      return result;
    } }, ...patch,
  };
  return { calls, sandbox, pkg: createVmSkillPackage(async () => sandbox) };
}
test("VM package declares eight distinct skills; draft writes require approval", () => {
  const { pkg } = fixture();
  assert.equal(pkg.manifest.capabilities.length, 8);
  assert.equal(Object.keys(pkg.executors).length, 8);
  for (const c of pkg.manifest.capabilities) {
    assert.equal(typeof pkg.executors[c.id], "function");
    if (c.sideEffects.some(s => s.kind === "write")) assert.equal(c.requiresApproval, true);
  }
});
test("VM rejects foreign sandbox and altered or missing script before dispatch", async () => {
  const patches: Partial<VerifiedSkillSandbox>[] = [{ tenantId: "b" }, { actorId: "other" }, { owner: "" }, { verifiedBlobs: {} }, { verifiedBlobs: { [file]: "0".repeat(40) } }];
  for (const patch of patches) {
    const { pkg, calls } = fixture(patch);
    await assert.rejects(() => pkg.executors["vm.whatsapp-reply-prepare"]!(input, ctx()), /VM_SKILL_(SCOPE_MISMATCH|INTEGRITY_REQUIRED)/);
    assert.equal(calls.length, 0);
  }
});
test("VM passes same cancellation signal and stable scoped claim key, retains draft receipt", async () => {
  const { pkg, calls } = fixture();
  const c = ctx();
  const run = pkg.executors["vm.whatsapp-reply-prepare"]!;
  const result = await run(input, c);
  await run(input, c);
  assert.equal(calls[0]?.owner, "owner-a");
  assert.equal(calls[0]?.signal, c.signal);
  assert.match(calls[0]?.key ?? "", /^[a-f0-9]{64}$/);
  assert.equal(calls[0]?.key, calls[1]?.key);
  assert.equal(result.externalRef, "receipt-a");
  assert.equal((result.output as { reviewRequired: boolean }).reviewRequired, true);
});
test("VM cancellation before dispatch and during resolver never invokes Computer", async () => {
  const ac = new AbortController();
  const { pkg, sandbox, calls } = fixture();
  ac.abort();
  await assert.rejects(() => pkg.executors["vm.whatsapp-reply-prepare"]!(input, ctx(ac.signal)));
  const mid = new AbortController();
  const p = createVmSkillPackage(async () => { mid.abort(); return sandbox; });
  await assert.rejects(() => p.executors["vm.whatsapp-reply-prepare"]!(input, ctx(mid.signal)));
  assert.equal(calls.length, 0);
});
test("VM uncertain receipt, malformed output and truncated response cannot confirm effect", async () => {
  for (const patch of [{ status: "interrupted" as const }, { status: "timed_out" as const }, { exitCode: 1 }, { exitCode: undefined }, { truncated: true }, { stdout: "{}" }, { stdout: "not JSON" }]) {
    const { pkg } = fixture({}, receipt(patch));
    await assert.rejects(() => pkg.executors["vm.whatsapp-reply-prepare"]!(input, ctx()), error => {
      assert.equal(classifyAdapterFailure(error).outcome, "unknown");
      assert.equal(classifyAdapterFailure(error).retrySafe, false);
      return true;
    });
  }
});

test("VM cancellation during execution cannot be reported as confirmed even with successful command receipt", async () => {
  const ac = new AbortController();
  const { sandbox } = fixture();
  const pkg = createVmSkillPackage(async () => ({ ...sandbox, computer: { async execute() { ac.abort(); return receipt(); } } }));
  await assert.rejects(() => pkg.executors["vm.whatsapp-reply-prepare"]!(input, ctx(ac.signal)), /VM_SKILL_OUTCOME_UNKNOWN/);
});

test("VM publishes an output schema for the returned draft envelope", async () => {
  const { pkg } = fixture();
  const contract = pkg.manifest.capabilities.find(c => c.id === "vm.whatsapp-reply-prepare")!;
  const result = await pkg.executors[contract.id]!(input, ctx());
  const schema = contract.outputs.schema as { required: string[]; properties: Record<string, unknown> };
  assert.deepEqual([...schema.required].sort(), Object.keys(result.output as object).sort());
  assert.deepEqual(schema.properties.reviewRequired, { type: "boolean", const: true });
});

test("VM retains the command receipt when JSON or draft validation fails after dispatch", async () => {
  for (const stdout of ["{}", "not JSON"]) {
    const { pkg } = fixture({}, receipt({ stdout }));
    await assert.rejects(() => pkg.executors["vm.whatsapp-reply-prepare"]!(input,ctx()), {
      message: "VM_SKILL_OUTPUT_INVALID", outcome: "unknown", receiptId: "receipt-a",
    });
  }
});
