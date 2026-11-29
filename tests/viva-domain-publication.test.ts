import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "../apps/server/src/db.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";
import { CapabilityRegistry, TenantScopedCapabilityRegistry, capabilityScopeMode, dispatchCapabilityProvider } from "../apps/server/src/engine/capabilities/registry.ts";
import { CapabilityRunner } from "../apps/server/src/engine/execution/capability-runner.ts";
import type { ExecutionContext, PlanStep } from "../packages/domain/src/index.ts";
import { compileTenantDomain } from "../scripts/lib/viva-domain-plan.ts";
import { publishTenantDomain } from "../scripts/lib/viva-domain-publication.ts";
import { readPublishedDomain, resolvePublishedDomainCapabilities } from "../apps/server/src/engine/capabilities/domain-publication.ts";
import { capabilityContractSchema } from "../packages/domain/src/capability.ts";
import { resolveNativeSemanticBinding, resolveSemanticBindingAtRevision } from "../packages/domain/src/semantic-lexicon.ts";

const tenantId="domain-test";
const contract=capabilityContractSchema.parse({id:"read-record",name:"Read record",kind:"tool"});
function input(version=1,capabilityIds=["read-record"]) {
  return {tenantId,ontology:{tenantScope:tenantId,version,entities:["customer"],relations:[],capabilities:["read-record"],frozen:true},
    entities:[{id:"customer-a",tenantId,kind:"customer"}],relations:[],capabilityIds};
}
test("compilation binds full contract content; tenant and duplicate registry fail closed",()=>{
  const a=compileTenantDomain(input(),[contract]);
  assert.equal(a.digest,compileTenantDomain(input(),[contract]).digest);
  assert.notEqual(a.digest,compileTenantDomain(input(),[{...contract,permissions:["admin"]}]).digest);
  assert.throws(()=>compileTenantDomain(input(),[contract,contract]),/VIVA_CAPABILITY_REGISTRY_DUPLICATE/);
  assert.throws(()=>compileTenantDomain({...input(),tenantId:"other"},[contract]),/ONTOLOGY_TENANT_MISMATCH/);
  assert.throws(()=>compileTenantDomain({...input(),ontology:{...input().ontology,extra:true}},[contract]));
  assert.throws(()=>compileTenantDomain(input(),[]),/TENANT_CAPABILITY_UNKNOWN/);
});
test("domain publication is idempotent, history-bound and rejects same-version contract drift",async()=>{
  const db=await createStore();
  try {
    let registered=[contract];
    const ports={registered:async()=>registered,authorize:async(t:string,d:string)=>{assert.equal(t,tenantId);assert.match(d,/^[a-f0-9]{64}$/);}};
    const plan=compileTenantDomain(input(),registered);
    await assert.rejects(publishTenantDomain(db,input(),"0".repeat(64),ports),/VIVA_DOMAIN_APPROVAL_MISMATCH/);
    assert.equal(await db.get(tenantId,"domain-publications","active"),null);
    assert.equal((await publishTenantDomain(db,input(),plan.digest,ports)).changed,true);
    assert.equal((await publishTenantDomain(db,input(),plan.digest,ports)).changed,false);
    assert.equal((await resolvePublishedDomainCapabilities(db,tenantId,registered)).capabilities.length,1);
    registered=[{...contract,requiresApproval:true}];
    await assert.rejects(resolvePublishedDomainCapabilities(db,tenantId,registered),/VIVA_DOMAIN_CONTRACT_DRIFT/);
    await assert.rejects(publishTenantDomain(db,input(),compileTenantDomain(input(),registered).digest,ports),/VIVA_DOMAIN_REVISION_CONFLICT/);
    const revision2=compileTenantDomain(input(2,[]),registered);
    await publishTenantDomain(db,input(2,[]),revision2.digest,ports);
    assert.deepEqual((await resolvePublishedDomainCapabilities(db,tenantId,registered)).capabilities,[]);
    await assert.rejects(publishTenantDomain(db,input(),compileTenantDomain(input(),registered).digest,ports),/VIVA_DOMAIN_VERSION_CONFLICT/);
    const previous=await db.get(tenantId,"domain-revisions","1");
    assert.ok(previous);
    await db.put(tenantId,"domain-revisions",{id:"2",invalid:true});
    await assert.rejects(readPublishedDomain(db,tenantId),/VIVA_DOMAIN_HISTORY_DRIFT/);
    await assert.rejects(readPublishedDomain(db,"other"),/VIVA_DOMAIN_PUBLICATION_REQUIRED/);
  } finally {await db.close();}
});
test("authority failure at final publication boundary rolls back all records",async()=>{
  const db=await createStore();
  try {
    const plan=compileTenantDomain(input(),[contract]);
    let calls=0;
    await assert.rejects(publishTenantDomain(db,input(),plan.digest,{
      registered:async()=>[contract],
      authorize:async()=>{if(++calls===3)throw Error("REVOKED");},
    }),/REVOKED/);
    for(const [kind,id] of [["domain-publications","active"],["domain-revisions","1"],["capability-bundles","active"]])
      assert.equal(await db.get(tenantId,kind!,id!),null);
  } finally {await db.close();}
});
test("semantic bindings are explicit, exact, family-scoped and revision-bound",()=>{
  const lexicon=compileTenantDomain(input(),[contract]).semanticLexicon;
  assert.deepEqual(resolveNativeSemanticBinding(lexicon,"capability-registry","capability","read-record"),{family:"capability",key:"read-record"});
  assert.equal(resolveNativeSemanticBinding(lexicon,"capability-registry","entity","read-record"),null);
  assert.equal(resolveNativeSemanticBinding(lexicon,"capability-registry","capability","Read-Record"),null);
  assert.throws(()=>resolveSemanticBindingAtRevision(lexicon,2,"capability-registry",{family:"capability",key:"read-record"}),/SEMANTIC_LEXICON_REVISION_MISMATCH/);
});

const ctx:ExecutionContext={tenantId,owner:"owner",role:"agent",roleId:"role-1",requestId:"request-1",actorId:"actor-1"};
const step:PlanStep={id:"step-1",title:"Read",capabilityId:contract.id,inputs:{},dependsOn:[],status:"pending"};

test("publication-required alone selects tenant scope and excludes global-only capability from dispatch",async()=>{
  const db=await createStore();
  try {
    const mode=capabilityScopeMode({VIVA_DOMAIN_PUBLICATION_REQUIRED:"true"});
    assert.equal(mode,"published");
    assert.equal(capabilityScopeMode({TENANT_CAPABILITY_BUNDLES:"required"}),"tenant");
    assert.equal(capabilityScopeMode({}),"legacy");
    const global=new CapabilityRegistry();
    global.register(contract);
    const ports={registered:()=>global.list(),authorize:async()=>{}};
    const raw=input(1,[]);
    await publishTenantDomain(db,raw,compileTenantDomain(raw,[contract]).digest,ports);
    const scoped=new TenantScopedCapabilityRegistry({resolve:async t=>resolvePublishedDomainCapabilities(db,t,await global.list())},0);
    let calls=0;
    const executors=new Map([[contract.id,{run:async()=>{calls++;}}]]);
    const runner=new CapabilityRunner(global,executors as never,undefined,undefined,undefined,"legacy_v1",undefined,
      dispatchCapabilityProvider(mode,scoped));
    await assert.rejects(runner.run(ctx,step),/Capability read-record not found/);
    assert.equal(calls,0);
  } finally {await db.close();}
});

test("runner fences publication revision change even when the selected contract is unchanged",async()=>{
  const global=new CapabilityRegistry();
  global.register(contract);
  let reads=0,calls=0;
  const scoped=new TenantScopedCapabilityRegistry({resolve:async()=>({capabilities:[contract],version:++reads,publicationDigest:String(reads).repeat(64)})},0);
  const runner=new CapabilityRunner(global,new Map([[contract.id,{run:async()=>{calls++;}}]]) as never,undefined,undefined,undefined,"legacy_v1",undefined,scoped);
  await assert.rejects(runner.run(ctx,step),/TENANT_CAPABILITY_REVISION_CHANGED/);
  assert.equal(calls,0);
});

test("legacy publication remains readable for history but cannot dispatch until approved newer revision",async()=>{
  const db=await createStore();
  try {
    const {capabilityDigests: omitted,digest: ignored,...legacyBody}=compileTenantDomain(input(),[contract]);
    const legacyDigest=digest(legacyBody);
    const legacy={id:"active",tenantId,version:1,digest:legacyDigest,plan:{...legacyBody,digest:legacyDigest}};
    await db.put(tenantId,"domain-publications",legacy);
    await db.put(tenantId,"capability-bundles",legacyBody.capabilityBundle);
    await assert.rejects(readPublishedDomain(db,tenantId),/VIVA_DOMAIN_HISTORY_DRIFT/);
    await db.put(tenantId,"domain-revisions",{...legacy,id:"1"});
    assert.equal((await readPublishedDomain(db,tenantId)).digest,legacyDigest);
    await assert.rejects(resolvePublishedDomainCapabilities(db,tenantId,[contract]),/VIVA_DOMAIN_CONTRACT_DIGEST_REQUIRED/);
    const ports={registered:async()=>[contract],authorize:async()=>{}};
    await assert.rejects(publishTenantDomain(db,input(),compileTenantDomain(input(),[contract]).digest,ports),/VIVA_DOMAIN_REVISION_CONFLICT/);
    const next=compileTenantDomain(input(2),[contract]);
    await publishTenantDomain(db,input(2),next.digest,ports);
    assert.equal((await resolvePublishedDomainCapabilities(db,tenantId,[contract])).publicationDigest,next.digest);
    assert.deepEqual(await db.get(tenantId,"domain-revisions","1"),{...legacy,id:"1"});
  } finally {await db.close();}
});
