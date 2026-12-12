import { agentPersonaSchema } from "../packages/domain/src/agent-persona.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readOrganizationInstances } from "../apps/server/src/engine/agents/personas/organization-instances.ts";
import { PersonaRegistry } from "../apps/server/src/engine/agents/personas/registry.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";

import { canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";

function compositionFor(tenantId: string): Parameters<typeof readOrganizationInstances>[3] {
  const input = {
    tenantId, revision: 1,
    positions: [{ id: "supervision", title: "Supervisión", parent: null,
      occupants: [{ kind: "agent" as const, identityId: "agntia-laia" }] }],
  };
  const catalogDigest = "a".repeat(64);
  const profileRevisions: Array<[string, number]> = [];
  return {
    ...input, catalogDigest, profileRevisions, kind: "mixed-organization-proposal",
    digest: sha256(canonical([input, catalogDigest, profileRevisions])),
    authority: "none", installable: false,
  };
}

test("G06.02: unresolved organization references never become publication evidence", async () => {
  const scope = { tenantId: "company-a", actorId: "u1" };
  const composition = compositionFor(scope.tenantId);
  const db = { select: async () => { throw Error("unexpected database read"); } };
  const registry = new PersonaRegistry();
  let checks = 0;
  const read = () => readOrganizationInstances(db, registry, scope, composition, new Map(), async () => { checks++; });
  await assert.rejects(read, /AGNTES_ORG_SCOPE/);
  const result = await runInTenantScope(scope, read);
  assert.deepEqual(result.instances, [{ identityId: "agntia-laia", status: "unresolved" }]);
  assert.equal(checks, 2);
  assert.equal(result.authority, "none");
  assert.equal(result.revision,1);
  assert.deepEqual(result.positions[0].occupants,[{kind:"agent",identityId:"agntia-laia",instance:{identityId:"agntia-laia",status:"unresolved"}}]);
});


test("G07: eviction during principal revalidation invalidates organization projection", async () => {
  const scope = { tenantId: "company-a", actorId: "u1" };
  const composition = compositionFor(scope.tenantId);
  const registry = new PersonaRegistry();
  const digest = "b".repeat(64);
  registry.register(scope.tenantId, agentPersonaSchema.parse({ id: "laia", displayName: "Laia", role: "Assistant", personality: { tone: "Clear" }, capabilities: { scope: "descriptive" }, metadata: { identityId: "agntia-laia", revision: 1, digest } }), {} as Parameters<PersonaRegistry["register"]>[2], { enabled: false });
  let checks = 0;
  await assert.rejects(() => runInTenantScope(scope, () => readOrganizationInstances(
    { select: async () => { throw Error("unexpected database read"); } }, registry, scope, composition,
    new Map([["agntia-laia", { revision: 1, digest }]]),
    async () => { if (++checks === 2) registry.remove(scope.tenantId, "laia"); },
  )), /AGNTES_ORG_INSTANCE_CHANGED/);
});

test("organization position projection never treats a human declaration as verified",async()=>{
 const scope={tenantId:"company-a",actorId:"u1"};
 const base=compositionFor(scope.tenantId);
 const positions=base.positions.map(p=>({...p,occupants:[{kind:"human" as const,userId:"u2"}]}));
 const profileRevisions: Array<[string, number]>=[["u2",1]];
 const composition={...base,positions,profileRevisions,digest:sha256(canonical([{tenantId:base.tenantId,revision:base.revision,positions},base.catalogDigest,profileRevisions]))};
 const result=await runInTenantScope(scope,()=>readOrganizationInstances({select:async()=>{throw Error("unexpected database read");}},new PersonaRegistry(),scope,composition,new Map(),async()=>{}));
 assert.deepEqual(result.positions[0].occupants,[{kind:"human",userId:"u2",status:"declared-not-verified"}]);
 assert.equal(result.authority,"none");
});
