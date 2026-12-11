import { test } from "node:test";
import assert from "node:assert/strict";
import { preflightExistingOwner } from "../../scripts/lib/viva-owner-preflight.ts";

test("owner preflight queries exact normalized email without a global list",async()=>{
 const row={id:"founder",data:{id:"founder",email:"founder@example.test",active:true}};
 let duplicates=false;
 const db={list:async()=>[],get:async()=>null,rawQuery:async(sql:string,params:unknown[])=>{
  assert.match(sql,/LIMIT 2/);assert.deepEqual(params,["system","users","founder@example.test"]);
  return (duplicates?[row,{...row,id:"other"}]:[row]).map(data=>({data}));
 }};
 const input={email:" Founder@example.test ",expectedUserId:"founder",tenantId:"core12"};
 assert.equal((await preflightExistingOwner(db as never,input)).userId,"founder");
 duplicates=true;
 await assert.rejects(()=>preflightExistingOwner(db as never,input),/VIVA_OWNER_IDENTITY_AMBIGUOUS_OR_MISSING/);
});
