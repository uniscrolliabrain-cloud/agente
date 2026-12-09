import assert from "node:assert/strict";
import {test} from "node:test";
import {parseSopCatalog} from "../src/components/chat-ux-v2/sop-catalog-model.ts";
const item={id:"same",name:"Informe",active:true,version:1,steps:[{prompt:"private"}]};
test("catalog rejects wrong tenant and duplicate IDs",()=>{const p={tenantId:"A",items:[item],truncated:false};assert.throws(()=>parseSopCatalog(p,"B"));assert.throws(()=>parseSopCatalog({...p,items:[item,item]},"A"));});
test("metadata cannot carry prompts or execution authority",()=>{const p=parseSopCatalog({tenantId:"A",items:[item],truncated:false},"A");assert.deepEqual(p.items,[{id:"same",name:"Informe",active:true,version:1}]);});
