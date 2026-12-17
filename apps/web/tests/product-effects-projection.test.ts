import test from "node:test";
import assert from "node:assert/strict";
import {projectPendingEffects} from "../src/product/decisions/effects-projection.ts";
import {effectLabel} from "../src/product/decisions/model.ts";
const row={id:"r",capability:"c",operation:"op",state:"accepted_unconfirmed",at:"2026-12-17T00:00:00Z"};
const sample={total:1,totals:{accepted_unconfirmed:1},byCapability:[],toReconcile:[row]};
test("pending receipt metadata never supplies external evidence",()=>{
 const r=projectPendingEffects(sample)[0]!;
 assert.equal(r.evidence,undefined);assert.equal(r.ref.revision,undefined);
 assert.match(effectLabel(r),/pendiente de confirmación/);
 assert.equal(projectPendingEffects({...sample,toReconcile:[{...row,state:"confirmed"}]})[0]?.state,"unknown");
});
test("duplicate or invalid receipt is rejected",()=>{
 assert.throws(()=>projectPendingEffects({...sample,toReconcile:[row,row]}));
 assert.throws(()=>projectPendingEffects({...sample,toReconcile:[{...row,at:"invalid"}]}));
});
