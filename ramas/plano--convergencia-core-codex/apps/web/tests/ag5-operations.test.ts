import {test} from "node:test";
import assert from "node:assert/strict";
import {validateOperationDecision,decisionLabel,validateReview,reviewAvailability,submitOperation,decideOperationReview,type HumanOperationDraft} from "../src/api/operations.ts";
import {setSession} from "../src/api/client.ts";
const hash="a".repeat(64),draft:HumanOperationDraft={schemaVersion:2,id:"proposal",target:{kind:"capability",capabilityId:"example",contractDigest:hash},input:{value:1},rationale:"test",evidence:[],idempotencyKey:"stable-key",executorRoleId:"role",surface:"test"};
const review={id:hash,proposalId:"proposal",tenantId:"A",revision:"b".repeat(64),expiresAt:"2099-01-01T00:00:00Z",status:"awaiting_review" as const,content:{value:1}};
test("admission is not success; exact proposal correlation",()=>{
 const d=validateOperationDecision({status:"accepted",proposalId:"proposal",receiptId:"receipt"},"proposal");
 assert.match(decisionLabel(d),/efecto no confirmado/);
 assert.throws(()=>validateOperationDecision(d,"other"));
 assert.throws(()=>validateOperationDecision({...d,effect:"success"},"proposal"));
 assert.equal(reviewAvailability().status,"unavailable");
});
test("review rejects tenant mismatch, malformed revision and expiration",()=>{
 assert.equal(validateReview(review,"A").revision,review.revision);
 assert.throws(()=>validateReview(review,"B"),{status:403});
 assert.throws(()=>validateReview({...review,revision:"bad"},"A"));
 assert.throws(()=>validateReview(review,"A",Date.parse(review.expiresAt)),{status:409});
});
test("operations preserve exact draft and review revision, never demo or stale session",async t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,"localStorage"),storage=new Map<string,string>();
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 t.after(()=>{if(old)Object.defineProperty(globalThis,"localStorage",old);else Reflect.deleteProperty(globalThis,"localStorage");});
 const signal=new AbortController().signal;
 let calls=0,change=false,status=200;
 t.mock.method(globalThis,"fetch",async(path:unknown,init:RequestInit)=>{
  calls++;assert.equal(new Headers(init.headers).get("X-Tenant-Id"),"A");
  assert.deepEqual(JSON.parse(String(init.body)),path==="/api/operations"?draft:{revision:review.revision,decision:"approve"});
  if(change)setSession({token:"same",mode:"live",tenantId:"B"});
  return new Response(JSON.stringify(status===200?{status:"accepted",proposalId:"proposal",receiptId:"receipt"}:{error:"denied"}),{status,headers:{"Content-Type":"application/json","X-Tenant-Id":"A"}});
 });
 setSession({token:"demo:interfaz",mode:"sample"});
 await assert.rejects(submitOperation(draft,signal),{status:403});assert.equal(calls,0);
 setSession({token:"same",mode:"live",tenantId:"A"});
 await assert.rejects(submitOperation({...draft,tenantId:"B"} as HumanOperationDraft,signal));
 assert.equal(calls,0);
 await submitOperation(draft,signal);await submitOperation(draft,signal);assert.equal(calls,2);
 await assert.rejects(decideOperationReview(review,"approve",signal),{status:409});
 assert.equal(calls,2,"metadata-only review cannot send an approval");
 const exactReview={...review,content:{...review.content,payloadAvailable:true}};
 await decideOperationReview(exactReview,"approve",signal);
 for(const code of [403,404,409]){status=code;await assert.rejects(decideOperationReview(exactReview,"approve",signal),{status:code});}
 status=200;change=true;await assert.rejects(submitOperation(draft,signal),{status:409});
});
