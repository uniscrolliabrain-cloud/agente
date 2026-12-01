import assert from "node:assert/strict";
import { test } from "node:test";
import { childRepositoryNames } from "../packages/domain/src/child-inventory.ts";
import { compileChildSelection } from "../packages/domain/src/child-selection.ts";
test("G34 selection requires an exact observed manifest pin",()=>{
 const commit="a".repeat(40);
 const inventory=childRepositoryNames.map(repository=>repository==="agntia-video"?{repository,status:"manifest-observed",commit,version:"0.4.0",packageName:"@agntia/video",distribution:"typed-client"}:{repository,status:"unverified"});
 const selected={repository:"agntia-video",priority:1,commit,version:"0.4.0"};
 const input={tenantId:"demo",revision:1,selections:[selected]};
 assert.equal(compileChildSelection(input,inventory).installable,false);
 assert.equal(compileChildSelection({...input,selections:[]},inventory).selections.length,0);
 assert.throws(()=>compileChildSelection({...input,selections:[{...selected,version:"other"}]},inventory),/CHILD_SELECTION_PIN_UNVERIFIED/);
 assert.throws(()=>compileChildSelection({...input,selections:[selected,selected]},inventory),/CHILD_SELECTION_DUPLICATE/);
});
