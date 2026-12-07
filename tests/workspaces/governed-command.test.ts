// WORKSPACE_GOVERNED_COMMAND_TEST_V1 - un comando de workspace solo se ejecuta
// por una operacion gobernada vinculada en el mapa cerrado; nunca por
// module.handle. Campaign core-20, aspecto 01, PS-06.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { GovernedCommandBinding } from "../../apps/server/src/engine/workspaces/governed-command-map.ts";
import { createGovernedCommandPort } from "../../apps/server/src/engine/workspaces/governed-command-port.ts";

const context = {
  tenantId: "t1",
  owner: "u1",
  actorId: "u1",
  actorKind: "user",
  workspaceId: "03-hubspot",
  permissions: [],
} as never;
const envelope = { workspaceId: "03-hubspot", command: "upsert_lead", version: 1, payload: {} } as never;
let handled = 0;
const module = {
  manifest: { id: "03-hubspot" },
  commands: {
    upsert_lead: {
      commandId: "upsert_lead",
      version: 1,
      handle: async () => {
        handled++;
        return { status: "ok" };
      },
    },
  },
} as never;
const binding: GovernedCommandBinding = {
  workspaceId: "03-hubspot",
  commandId: "upsert_lead",
  version: 1,
  capabilityId: "crm.upsert_lead",
  risk: "write",
};

function port(options: { authorized?: boolean; bindings?: GovernedCommandBinding[] } = {}) {
  const audits: string[] = [];
  const executed: string[] = [];
  const execute = createGovernedCommandPort({
    authorize: async () => options.authorized ?? true,
    execute: async (b) => {
      executed.push(b.capabilityId);
      return { status: "ok", entityId: "lead-1" };
    },
    audit: async (entry) => {
      audits.push(`${entry.action}:${String(entry.payload.reason ?? entry.payload.capabilityId)}`);
    },
    ...(options.bindings ? { bindings: options.bindings } : {}),
  });
  return { execute, audits, executed };
}

test("with the shipped empty map every command is rejected and audited, nothing runs", async () => {
  const { execute, audits, executed } = port();
  assert.deepEqual(await execute(module, context, envelope), {
    status: "rejected",
    reason: "WORKSPACE_COMMAND_NOT_GOVERNED",
  });
  assert.deepEqual(audits, ["workspace.command.denied:WORKSPACE_COMMAND_NOT_GOVERNED"]);
  assert.equal(executed.length, 0);
  assert.equal(handled, 0);
});

test("a bound command without current authority is denied before the runtime", async () => {
  const { execute, audits, executed } = port({ authorized: false, bindings: [binding] });
  assert.equal((await execute(module, context, envelope)).reason, "WORKSPACE_COMMAND_FORBIDDEN");
  assert.equal(executed.length, 0);
  assert.deepEqual(audits, ["workspace.command.denied:WORKSPACE_COMMAND_FORBIDDEN"]);
});

test("a bound and authorized command runs through the governed executor, not module.handle", async () => {
  const { execute, audits, executed } = port({ bindings: [binding] });
  assert.deepEqual(await execute(module, context, envelope), { status: "ok", entityId: "lead-1" });
  assert.deepEqual(executed, ["crm.upsert_lead"]);
  assert.deepEqual(audits, ["workspace.command.ok:crm.upsert_lead"]);
  assert.equal(handled, 0);
});

test("a different version of a bound command is not governed", async () => {
  const { execute } = port({ bindings: [binding] });
  assert.equal(
    (await execute(module, context, { ...(envelope as object), version: 2 } as never)).reason,
    "WORKSPACE_COMMAND_NOT_GOVERNED",
  );
});
