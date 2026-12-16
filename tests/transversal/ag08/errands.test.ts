import { test } from "node:test";
import assert from "node:assert/strict";
import { errandSchema } from "../../../packages/domain/src/transversal.ts";
import type { ErrandService } from "../../../apps/server/src/engine/transversal/ports.ts";
import { TransversalErrandService } from "../../../apps/server/src/engine/transversal/errands/index.ts";

const identity = { tenantId: "company-a", actorId: "founder", owner: "founder", policyRevision: "p1", purpose: "chat" as const };
const input: Parameters<ErrandService["propose"]>[1] = {
  threadId: "thread-1", originRunId: "run-1",
  from: { kind: "persona", personaId: "laia" },
  assignee: { kind: "persona", personaId: "ana" },
  instruction: "Prepara la campaña", bridge: null,
};
const service: ErrandService = new TransversalErrandService();

test("propose returns a valid governed errand", { todo: true }, async () => {
  const errand = errandSchema.parse(await service.propose(identity, input));
  assert.equal(errand.tenantId, identity.tenantId);
  assert.equal(errand.requestedBy, identity.actorId);
  assert.equal(errand.authority, "none");
  assert.notEqual(errand.state, "completed");
});
test("duplicate requests retain the same durable identity", { todo: true }, async () => {
  const first = await service.propose(identity, input);
  const second = await service.propose(identity, input);
  assert.equal(first.errandId, second.errandId);
});
test("read and list isolate tenants", { todo: true }, async () => {
  const errand = await service.propose(identity, input);
  const foreign = { ...identity, tenantId: "company-b" };
  assert.equal(await service.read(foreign, errand.errandId), null);
  assert.deepEqual(await service.listForThread(foreign, input.threadId), []);
});
test("read and list retain the original human origin", { todo: true }, async () => {
  const errand = await service.propose(identity, input);
  assert.deepEqual(await service.read(identity, errand.errandId), errand);
  assert.ok((await service.listForThread(identity, input.threadId)).some(e => e.errandId === errand.errandId));
  assert.deepEqual(errand.deliverTo, { actorId: identity.actorId, threadId: input.threadId });
});
// These cases require injectable authority, directory, persistence and delivery doubles in MT2.
for (const name of ["kernel accepted", "kernel pending approval", "kernel denied", "human assignee", "unauthorized persona", "illegal transition", "terminal delivery", "completion without execution receipt rejected"]) {
  test(name, { todo: true }, () => { assert.fail("MT2/MT3 dependency fixture not implemented"); });
}
