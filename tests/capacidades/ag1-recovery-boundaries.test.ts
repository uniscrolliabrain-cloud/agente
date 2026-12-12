// MT05: executable characterization of reserved C5 boundaries. No production effects.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthorityGate, KERNEL_OWNER, type GatePorts } from "../../apps/server/src/engine/authority/gate.ts";
import { operationProposalSchema } from "../../packages/domain/src/operation-proposal.ts";
import { humanActorSchema } from "../../packages/domain/src/actor.ts";
import type { PolicyContext } from "../../apps/server/src/engine/authz/pdp.ts";

const context = (tenantId="a", id="alice"): PolicyContext => ({tenantId,actor:humanActorSchema.parse({
  kind:"human",id,userId:id,tenantId,roles:["owner"],profile:{name:id},active:true})});
const proposal = operationProposalSchema.parse({schemaVersion:2,id:"proposal",tenantId:"a",
  proposer:{kind:"human",actorId:"alice",surface:"test"},target:{kind:"capability",capabilityId:"fixture",
  contractDigest:"a".repeat(64)},input:{},rationale:"Local fixture",evidence:[],idempotencyKey:"mt05-key",
  createdAt:"2026-12-12T00:00:00Z",authority:"none",executorRoleId:"role"});
function fixture(review=false) {
  const rows=new Map<string,Record<string,unknown>>();
  const key=(owner:string,kind:string,id:string)=>JSON.stringify([owner,kind,id]);
  const tasks=new Map<string,{held:boolean}>();
  let role=true, failRelease=false, enqueueBeforeDecision=false, releases=0;
  const store:GatePorts["store"]={
    async get<T>(owner:string,kind:string,id:string){const v=rows.get(key(owner,kind,id));return v?structuredClone(v) as T:null;},
    async insertIfAbsent<T extends {id:string}>(owner:string,kind:string,value:T){
      const k=key(owner,kind,value.id);if(rows.has(k))return null;
      rows.set(k,structuredClone(value) as Record<string,unknown>);return structuredClone(value);
    },
    async compareAndSwap<T>(owner:string,kind:string,id:string,expected:Record<string,unknown>,patch:Record<string,unknown>){
      const k=key(owner,kind,id),v=rows.get(k);
      if(!v||Object.entries(expected).some(([p,x])=>v[p]!==x))return null;
      const next={...v,...structuredClone(patch)};rows.set(k,next);return structuredClone(next) as T;
    }
  };
  const ports:GatePorts={store,async resolveTarget(){return {kind:"capability",id:"fixture",digest:"a".repeat(64),
    tags:[],risk:"low",effects:["write"],requiresApproval:review,operation:"fixture"};},
    async validateInput(){return true;},async member(tenant,id){return tenant==="a"&&id==="alice"?{roles:["owner"],canApprove:true}:null;},
    async executorRole(){return role;},async rules(){return [];},async trigger(){return null;},
    async enqueue(req){if(!req.held&&!await store.get(KERNEL_OWNER,"operation-decisions",req.key))enqueueBeforeDecision=true;
      if(!tasks.has(req.key))tasks.set(req.key,{held:req.held});return {taskId:req.key};},
    async release(_owner,id){if(failRelease)throw Error("fixture release failure");tasks.get(id)!.held=false;releases++;},
    async audit(){},now:()=>new Date("2026-12-12T00:00:00Z")};
  return {gate:new AuthorityGate(ports),tasks,store,revokeRole:()=>{role=false;},failRelease:()=>{failRelease=true;},
    observed:()=>({enqueueBeforeDecision,releases})};
}
test("MT05 C5 same authorized proposal replays one admission, not terminal effect",async()=>{
  const f=fixture();const a=await f.gate.authorize(proposal,context());
  assert.equal(a.status,"accepted");assert.deepEqual(await f.gate.authorize(proposal,context()),a);
  assert.equal(f.tasks.size,1);
  await assert.rejects(()=>f.gate.authorize({...proposal,input:{changed:true}},context()),/OPERATION_IDEMPOTENCY_CONFLICT/);
});
test("K-SEC04 characterization: replay before tenant/actor validation exposes admission metadata",{todo:"reserved kernel defect; run explicitly for reproduction"},async t=>{
  const f=fixture();const a=await f.gate.authorize(proposal,context());
  assert.equal(a.status,"accepted");
  const foreign=await f.gate.authorize(proposal,context("b","bob"));
  if(foreign.status==="accepted")t.diagnostic("K-SEC04: foreign context returned accepted decision; fix belongs to Claude");
  assert.notEqual(foreign.status,"accepted","foreign context must never replay admission");
});
test("K-REC02 characterization: non-held enqueue must not precede durable accepted decision",{todo:"reserved kernel ordering"},async()=>{
  const f=fixture();await f.gate.authorize(proposal,context());
  assert.equal(f.observed().enqueueBeforeDecision,false,"worker can observe task before its decision exists");
});
test("K-REC02 release crash: accepted replay must not strand held task",{todo:"reserved recovery"},async()=>{
  const f=fixture(true);const a=await f.gate.authorize(proposal,context());
  assert.equal(a.status,"pending_approval");if(a.status!=="pending_approval")return;
  f.failRelease();
  await assert.rejects(()=>f.gate.decide(a.reviewId,a.revision,"approve",context()),/fixture release failure/);
  const replay=await f.gate.decide(a.reviewId,a.revision,"approve",context());
  assert.ok(replay.status!=="accepted"||[...f.tasks.values()].every(t=>!t.held),"accepted replay stranded held task");
});
test("K-SEC04 approval must revalidate revoked executor role",{todo:"reserved role revalidation"},async()=>{
  const f=fixture(true);const a=await f.gate.authorize(proposal,context());
  assert.equal(a.status,"pending_approval");if(a.status!=="pending_approval")return;
  f.revokeRole();const result=await f.gate.decide(a.reviewId,a.revision,"approve",context());
  assert.notEqual(result.status,"accepted");assert.equal(f.observed().releases,0);
});
