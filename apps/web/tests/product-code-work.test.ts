import test from "node:test";
import assert from "node:assert/strict";
import {readCodeWork,workEvidence,workLabel,filterCodeWork} from "../src/product/code/work.ts";
const row={taskId:"a",title:"Revisión del código",status:"succeeded",updatedAt:"2026-12-17T00:00:00Z",recent:[]};
test("read validates source response and rejects duplicate work IDs",()=>{
 assert.throws(()=>readCodeWork({enabled:true,items:[row,row]}));
 assert.throws(()=>readCodeWork({enabled:true,items:[{...row,recent:[3]}]}));
 assert.equal(readCodeWork({enabled:false,items:[row]}).items.length,1);
});
test("completion never certifies review or publication",()=>{
 assert.equal(workEvidence(row),"unverified");
 assert.equal(workEvidence({...row,status:"outcome_unknown"}),"unknown");
 assert.equal(workLabel({...row,status:"scheduled"}),"En espera de ejecución");
 assert.equal(workLabel({...row,status:"unrecognized"}),"Estado sin confirmar");
});
test("search uses title, not internal ID",()=>{
 assert.equal(filterCodeWork([row],"revision").length,1);
 assert.equal(filterCodeWork([row],"task-id-a").length,0);
});
