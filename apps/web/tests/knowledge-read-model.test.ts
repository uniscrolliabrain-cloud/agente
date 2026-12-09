import {test} from "node:test";
import assert from "node:assert/strict";
import {validateList,validateDetail,validRef,type Ref,type Detail} from "../src/workspaces/knowledge-v1/knowledge-read-model.ts";
const r:Ref={id:"m",tenantId:"A",revision:1,title:"Recuerdo",epistemic:"hypothesis",memoryKind:"semantic",lifecycle:"active",createdAt:"2026-12-09T00:00:00Z"};
test("foreign, expired and duplicate references fail closed",()=>{assert.throws(()=>validateList([r],"B","semantic"));assert.throws(()=>validateList([r,r],"A","semantic"));assert.equal(validRef({...r,expiresAt:"2000-01-01T00:00:00Z"},"A"),false);});
test("detail must preserve exact revision and tenant",()=>{const d:Detail={...r,kind:"memory",body:"x",evidence:[]};assert.equal(validateDetail(d,r,"A").body,"x");assert.throws(()=>validateDetail({...d,revision:2},r,"A"));assert.throws(()=>validateDetail({...d,evidence:[{id:"s",tenantId:"B",revision:1,kind:"card"}]},r,"A"));});
