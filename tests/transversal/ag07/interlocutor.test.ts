import test from "node:test";
import assert from "node:assert/strict";
import { initialInterlocutorState, reduce, endInterlocutorRun, reconcileInterlocutor } from "../../../apps/web/src/transversal/interlocutor-reducer.ts";
import { parseInterlocutorEvent } from "../../../apps/web/src/transversal/custom-event.ts";
import type { InterlocutorPresentation } from "../../../packages/domain/src/transversal.ts";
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
test("connecting then connected",()=>{const s=reduce(initial(),event());assert.deepEqual(s.current,laia);assert.deepEqual(s.pending,marcos);const done=reduce(s,event({phase:"connected",revision:4}));assert.deepEqual(done.current,marcos);assert.equal(done.revision,4);assert.equal(done.pending,null)});
test("denied retains interlocutor",()=>{const s=reduce(reduce(initial(),event()),event({phase:"denied",reason:"POLICY_DENIED"}));assert.deepEqual(s.current,laia);assert.equal(s.pending,null);assert.equal(s.phase,"denied")});
test("clarify exposes options",()=>{const s=reduce(initial(),event({phase:"clarify",to:null,options:[{ref:marcos,display:{displayName:"Marcos",role:"Ventas",initials:"M",avatarUrl:null},matchedBy:"name",score:1}]}));assert.equal(s.presentation?.options.length,1);assert.deepEqual(s.current,laia)});
test("duplicate confirmation",()=>{const p=event({phase:"connected",revision:4});const s=reduce(initial(),p);assert.deepEqual(s.current,marcos);assert.equal(reduce(s,p),s)});
test("late connecting after confirmation",()=>{const s=reduce(initial(),event({phase:"connected",revision:4}));assert.deepEqual(s.current,marcos);assert.equal(reduce(s,event()),s)});

test("confirmation requires revision and proposal",()=>{const s=initial();assert.equal(reduce(s,event({phase:"connected"})),s);assert.equal(reduce(s,event({phase:"connected",revision:4,proposalId:null})),s)});
test("unrelated denial cannot interrupt active proposal",()=>{const s=reduce(initial(),event());assert.equal(reduce(s,event({proposalId:"p2",phase:"denied",reason:"POLICY_DENIED"})),s)});
test("resolving cannot regress connecting",()=>{const s=reduce(initial(),event());assert.equal(reduce(s,event({phase:"resolving"})),s)});
test("confirmation cannot swap pending destination",()=>{const s=reduce(initial(),event());assert.equal(reduce(s,event({phase:"connected",revision:4,to:laia})),s)});
test("newer durable confirmation recovers missed transition",()=>{const s=reduce(initial(),event());const next=reduce(s,event({proposalId:"p2",phase:"connected",revision:5,to:laia}));assert.equal(next.revision,5);assert.equal(reduce(next,event()),next)});
test("malformed connecting ignored",()=>{const s=initial();assert.equal(reduce(s,event({to:null})),s)});
test("returned confirmed",()=>{const s=reduce(initial(),event({phase:"connected",revision:4}));const next=reduce(s,event({phase:"returned",proposalId:"p2",revision:5,to:laia}));assert.deepEqual(next.current,laia)});

test("interrupted connecting clears pending without claiming success",()=>{const s=endInterlocutorRun(reduce(initial(),event()));assert.deepEqual(s.current,laia);assert.equal(s.pending,null);assert.equal(s.presentation,null);assert.equal(s.revision,3)});
test("authenticated newer snapshot reconciles missed confirmation",()=>{const s=reconcileInterlocutor(reduce(initial(),event()),{threadId:"thread1",current:marcos,revision:4});assert.deepEqual(s.current,marcos);assert.equal(s.revision,4);assert.equal(s.presentation,null)});
test("snapshot cannot regress or change equal revision",()=>{const s=initial();assert.equal(reconcileInterlocutor(s,{threadId:"thread1",current:marcos,revision:2}),s);assert.equal(reconcileInterlocutor(s,{threadId:"thread1",current:marcos,revision:3}),s);assert.equal(reconcileInterlocutor(s,{threadId:"foreign",current:marcos,revision:4}),s)});
