import test from "node:test";
import assert from "node:assert/strict";
import { initialInterlocutorState, reduce } from "../../../apps/web/src/transversal/interlocutor-reducer";
import { parseInterlocutorEvent } from "../../../apps/web/src/transversal/custom-event";
import type { InterlocutorPresentation } from "../../../packages/domain/src/transversal";
const marcos = {kind:"persona",personaId:"marcos"} as const;
const laia = {kind:"persona",personaId:"laia"} as const;
const initial = () => initialInterlocutorState("thread1",laia,3);
const event = (overrides: Partial<InterlocutorPresentation> = {}): InterlocutorPresentation => ({
 schemaVersion:1, threadId:"thread1",proposalId:"p1",phase:"connecting",to:marcos,display:null,line:"Conectando con Marcos…",options:[],reason:null,revision:null,authority:"none",...overrides
});
test("valid CUSTOM",()=>assert.deepEqual(parseInterlocutorEvent({type:"CUSTOM",name:"agntia.interlocutor.v1",value:event()}),event()));
test("foreign event name",()=>assert.equal(parseInterlocutorEvent({type:"CUSTOM",name:"other",value:event()}),null));
test("reject extra data",()=>assert.equal(parseInterlocutorEvent({type:"CUSTOM",name:"agntia.interlocutor.v1",value:{...event(),extra:true}}),null));
test("foreign thread",()=>{const s=initial();assert.equal(reduce(s,event({threadId:"other"})),s)});
test("older revision",()=>{const s=initial();assert.equal(reduce(s,event({phase:"connected",revision:2})),s)});
test("hydrate from server",()=>{assert.equal(initial().revision,3);assert.deepEqual(initial().current,laia)});
test("connecting then connected",{todo:true},()=>{const s=reduce(initial(),event());assert.deepEqual(s.current,laia);assert.deepEqual(s.pending,marcos);const done=reduce(s,event({phase:"connected",revision:4}));assert.deepEqual(done.current,marcos);assert.equal(done.revision,4);assert.equal(done.pending,null)});
test("denied retains interlocutor",{todo:true},()=>{const s=reduce(reduce(initial(),event()),event({phase:"denied",reason:"POLICY_DENIED"}));assert.deepEqual(s.current,laia);assert.equal(s.pending,null);assert.equal(s.phase,"denied")});
test("clarify exposes options",{todo:true},()=>{const s=reduce(initial(),event({phase:"clarify",to:null,options:[{ref:marcos,display:{displayName:"Marcos",role:"Ventas",initials:"M",avatarUrl:null},matchedBy:"name",score:1}]}));assert.equal(s.presentation?.options.length,1);assert.deepEqual(s.current,laia)});
test("duplicate confirmation",{todo:true},()=>{const p=event({phase:"connected",revision:4});const s=reduce(initial(),p);assert.deepEqual(s.current,marcos);assert.equal(reduce(s,p),s)});
test("late connecting after confirmation",{todo:true},()=>{const s=reduce(initial(),event({phase:"connected",revision:4}));assert.deepEqual(s.current,marcos);assert.equal(reduce(s,event()),s)});
