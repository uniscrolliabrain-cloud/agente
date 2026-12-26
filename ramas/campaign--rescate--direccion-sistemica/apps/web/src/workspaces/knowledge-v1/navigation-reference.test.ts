import {test} from "node:test";
import assert from "node:assert/strict";
import {knowledgeNavigationContext} from "./navigation-reference";
import type {Ref,Detail} from "./knowledge-read-model";
const now=Date.parse("2026-12-14T12:00:00Z");
const selected:Ref={id:"memory-1",tenantId:"company-a",revision:3,title:"Método",epistemic:"reported_fact",memoryKind:"procedural",lifecycle:"active",createdAt:"2026-12-14T10:00:00Z"};
const detail:Detail={...selected,kind:"memory",body:"Información privada",evidence:[]};
test("navigation proposes only the open authorized revision",()=>{
 assert.deepEqual(knowledgeNavigationContext("company-a",selected,detail,true,now),{surfaceId:"memory",resource:{id:"memory-1",revision:"3"}});
});
test("navigation does not retain resource across tenants, sessions or selections",()=>{
 for(const value of [
  knowledgeNavigationContext("company-b",selected,detail,true,now),
  knowledgeNavigationContext("company-a",selected,detail,false,now),
  knowledgeNavigationContext("company-a",null,detail,true,now),
  knowledgeNavigationContext("company-a",selected,null,true,now),
  knowledgeNavigationContext("company-a",{...selected,id:"memory-2"},detail,true,now),
  knowledgeNavigationContext("company-a",selected,{...detail,revision:4},true,now),
  knowledgeNavigationContext("company-a",selected,{...detail,expiresAt:"2026-12-14T11:00:00Z"},true,now),
  knowledgeNavigationContext("company-a",selected,{...detail,lifecycle:"revoked"},true,now),
 ]) assert.deepEqual(value,{surfaceId:"memory"});
});
