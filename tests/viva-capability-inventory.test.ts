import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { ALL_WORKSPACES } from "../packages/workspaces/src/index.ts";
import { reconcileCapabilityInventory } from "../apps/server/src/engine/execution/capability-inventory.ts";
const root=new URL("../docs/manual/resources/actors/capabilities/",import.meta.url);
const inventory=JSON.parse(readFileSync(new URL("workspace-capabilities.json",root),"utf8"));
const candidates=JSON.parse(readFileSync(new URL("sop-candidates.json",root),"utf8"));
const empty={schemaVersion:"1.0",revision:1,bindings:[]};
const compile=(i=inventory,c=candidates,lexicon:unknown=empty)=>reconcileCapabilityInventory(i,c,ALL_WORKSPACES,
  [{capabilityId:"read_mail_thread",version:"1.0.0",sopCompatible:true}],lexicon);
test("FRACTAL inventory covers every source declaration exactly once by candidate or residual",()=>{
  const report=compile();
  assert.deepEqual(report.counts,{declarations:217,unique:216,candidates:36,covered:121,residual:96});
  assert.equal(report.rows.filter(r=>r.nativeId==="refund.issue").length,2);
  assert.equal(report.rows.every(r=>r.authority==="none"&&r.maturity==="unmapped"),true);
  assert.equal(report.candidates.every(c=>!c.compileReady),true);
  assert.equal(report.digest,compile().digest);
});
test("unknown, overlapping or missing coverage fails closed",()=>{
  const bad=structuredClone(candidates);
  bad.residual.pop();
  assert.throws(()=>compile(inventory,bad),/PATTERN_INVENTORY_INCOMPLETE/);
  const overlap=structuredClone(candidates);
  overlap.residual.push({source:"01-gmail",nativeId:"email.search",status:"unassigned-to-candidate"});
  assert.throws(()=>compile(inventory,overlap),/PATTERN_RESIDUAL_INVALID/);
});
test("only explicit source-scoped semantic bindings resolve, never an executable SOP",()=>{
  const semantic={family:"capability",key:"read-mail"};
  const result=compile(inventory,candidates,{schemaVersion:"1.0",revision:2,bindings:[
    {source:"01-gmail",nativeId:"email.read",semantic},
    {source:"capability-registry",nativeId:"read_mail_thread",semantic}]});
  const row=result.rows.find(r=>r.source==="01-gmail"&&r.nativeId==="email.read");
  assert.equal(row?.maturity,"catalog-match");
  assert.equal(row?.authority,"none");
  assert.equal(result.rows.filter(r=>r.maturity==="catalog-match").length,1);
  assert.ok(result.candidates.every(c=>!c.compileReady));
});
