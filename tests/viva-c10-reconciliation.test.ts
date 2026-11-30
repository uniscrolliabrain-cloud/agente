import assert from "node:assert/strict";
import {test} from "node:test";
import {buildReconciliation,readGitPin,readReconciliationInput} from "../scripts/lib/viva-reconciliation.ts";

const input=readReconciliationInput() as {sources:Record<string,{path:string;commit:string;blob:string}>;observed:Record<string,number|boolean>;unresolved:{patchsets:string[]}[]};
const load=()=>buildReconciliation(readReconciliationInput());
test("C10 reconciliation covers all named identities, declaration pairs, SOP designs, visual surfaces and waves",{timeout:90000},async()=>{
 const r=await load();
 assert.equal(r.actors.length,25);
 assert.equal(r.actors.filter(a=>a.resolution==="quarantined").length,1);
 assert.equal(r.actors.find(a=>a.nativeId==="agntia-juan-finanzas")?.resolution,"quarantined");
 assert.equal(r.relationships.length,33);
 assert.equal(r.declarations.length,217);
 assert.equal(r.declarations.filter(a=>a.nativeId==="refund.issue").length,2);
 assert.equal(r.declarations.filter(a=>a.resolution==="deferred-residual").length,96);
 assert.equal(r.sops.length,36);
 assert.ok(r.sops.every(s=>!s.compileReady));
 assert.equal(r.surfaces.length,104);
 assert.equal(r.surfaceGap.count,6);
 assert.equal(r.surfaceGap.nativeId,null);
 assert.equal(r.fields.length,278);
 assert.equal(r.patchsets.length,53);
 assert.equal(new Set(r.patchsets.map(p=>p.id)).size,53);
 assert.equal(r.counts.professionalReferenceCountDerived,5208);
 assert.equal(r.counts.professionalReferenceRowsVerified,false);
 assert.equal(r.certification,"NO_GO");
 for(const rows of [r.actors,r.relationships,r.declarations,r.sops,r.surfaces,r.fields,r.patchsets])
   assert.ok(rows.every(row=>row.authority==="none"&&row.evidence.status==="NOT_RUN"&&row.owner.length>0));
 assert.ok(r.unresolved.some(b=>b.severity==="P0"));
});
test("source pin mismatch rejects before accepting editorial data",()=>{
 const p=input.sources.identity!;
 assert.throws(()=>readGitPin({...p,blob:"0".repeat(40)}),/RECONCILIATION_PIN/);
});
test("wrong denominator cannot be called reconciled",{timeout:90000},async()=>{
 const changed=structuredClone(input);
 changed.observed.observedWorkspaces=106;
 await assert.rejects(buildReconciliation(changed),/RECONCILIATION_COUNT_DRIFT/);
});
test("crosswalk with missing declaration is rejected",{timeout:90000},async()=>{
 const cross=input.sources.crosswalk!;
 await assert.rejects(buildReconciliation(input,async p=>{
   const text=readGitPin(p);
   if(p.blob!==cross.blob)return text;
   const edited=JSON.parse(text);edited.records.pop();return JSON.stringify(edited);
 }),/RECONCILIATION_CROSSWALK_SET/);
});
