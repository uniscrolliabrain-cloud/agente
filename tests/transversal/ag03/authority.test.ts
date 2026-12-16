import test from "node:test";
import assert from "node:assert/strict";
import { transferProfileDigest, createTransferAuthority } from "../../../apps/server/src/engine/transversal/authority/index.ts";
import { digest } from "../../../apps/server/src/engine/cognition/v2/storage.ts";
import type { TransferAuthority } from "../../../apps/server/src/engine/transversal/ports.ts";

test("profile digest uses the runtime canonical primitive", () => {
  const profile = { personaId: "marcos", displayName: "Marcos" };
  const professionalContext = { context: { topics: ["ventas"] }, revision: 1 };
  assert.equal(transferProfileDigest(profile, professionalContext), digest({ profile, professionalContext }));
  assert.notEqual(transferProfileDigest(profile, null), transferProfileDigest(profile, professionalContext));
});

test("factory conforms to the frozen port", () => {
  const authority: TransferAuthority = createTransferAuthority();
  assert.equal(typeof authority.decide, "function");
});

import type { AuthorityDependencies } from "../../../apps/server/src/engine/transversal/authority/index.ts";
import type { TransferProposal } from "../../../packages/domain/src/transversal.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";

const identity: CognitiveIdentity = { tenantId:"a", actorId:"u", owner:"u", purpose:"chat", policyRevision:"p1" };
const proposal: TransferProposal = {
  schemaVersion:1, proposalId:"p", idempotencyKey:"k", tenantId:"a", actorId:"u", threadId:"t", originRunId:"r",
  from:{kind:"default"}, to:{kind:"persona",personaId:"marcos"}, reason:"human_request",
  intent:{schemaVersion:1,kind:"transfer",mentions:[],classifier:"lexicon",confidence:1,inputDigest:"a".repeat(64),authority:"none"},
  expectedRevision:0,createdAt:"2026-12-16T00:00:00Z",authority:"none"
};
function deps(overrides: Partial<AuthorityDependencies> = {}): AuthorityDependencies {
  return {
    clock:{ now:()=>new Date(proposal.createdAt), id:()=>"decision" },
    current:async()=>true, policy:async()=>true,
    target:async()=>({status:"authorized",profileDigest:"b".repeat(64)}),
    options:async()=>[], record:async(_i,_k,_d,decision)=>decision,
    ...overrides
  };
}
test("authorized transfer carries exact profile and policy revision", async()=>{
  const result=await createTransferAuthority(deps()).decide(identity,proposal);
  assert.equal(result.status,"allowed");
  if(result.status==="allowed"){
    assert.equal(result.profileDigest,"b".repeat(64));
    assert.equal(result.policyRevision,"p1");
  }
});
for(const [name,patch,reason] of [
  ["foreign tenant",{tenantId:"b"},"TENANT_MISMATCH"],
  ["foreign actor",{actorId:"other"},"POLICY_DENIED"],
  ["same interlocutor",{to:proposal.from},"SAME_INTERLOCUTOR"],
  ["low confidence",{intent:{...proposal.intent,confidence:0.2}},"TARGET_AMBIGUOUS"],
] as const){
  test(name,async()=>{
    const result=await createTransferAuthority(deps()).decide(identity,{...proposal,...patch});
    assert.equal(result.status,"denied");
    if(result.status==="denied") assert.equal(result.reason,reason);
  });
}
for(const [status,reason] of [["missing","TARGET_NOT_FOUND"],["disabled","TARGET_DISABLED"],["unauthorized","TARGET_NOT_AUTHORIZED"]] as const){
  test(status,async()=>{
    const result=await createTransferAuthority(deps({target:async()=>({status})})).decide(identity,proposal);
    assert.equal(result.status,"denied");
    if(result.status==="denied") assert.equal(result.reason,reason);
  });
}
test("identity revoked during lookup",async()=>{
  let checks=0;
  const result=await createTransferAuthority(deps({current:async()=>++checks===1})).decide(identity,proposal);
  assert.equal(result.status,"denied");
  if(result.status==="denied") assert.equal(result.reason,"IDENTITY_REVOKED");
});
test("policy dependency failure never grants authority",async()=>{
  const result=await createTransferAuthority(deps({policy:async()=>{throw Error("unavailable")}})).decide(identity,proposal);
  assert.equal(result.status,"denied");
});
test("foreign human is denied",async()=>{
  const result=await createTransferAuthority(deps({target:async()=>({status:"unauthorized"})})).decide(identity,{...proposal,to:{kind:"human",actorId:"foreign"}});
  assert.equal(result.status,"denied");
});
