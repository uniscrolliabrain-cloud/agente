import assert from "node:assert/strict";
import { test } from "node:test";
import { WorkspaceRegistry } from "../apps/server/src/engine/workspace/registry.ts";
test("G29 distinguishes registered workspace from presentation fallback",()=>{
  const registry=new WorkspaceRegistry();
  assert.equal(registry.registeredForRole("finanzas")?.defaultView,"control-center");
  assert.equal(registry.registeredForRole("unknown"),null);
  assert.equal(registry.forRole("unknown").defaultView,"chat");
  const template={roleId:"finance",defaultView:"tasks" as const,label:"Finance"};
  const custom=new WorkspaceRegistry([template]);
  template.label="Changed";
  assert.equal(custom.registeredForRole("finance")?.label,"Finance");
  assert.throws(()=>new WorkspaceRegistry([template,template]),/WORKSPACE_ROLE_AMBIGUOUS/);
});
