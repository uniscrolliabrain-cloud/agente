import { createHash } from "node:crypto";
import type { TransversalPorts } from "../../../apps/server/src/engine/transversal/ports.ts";
import type { CognitiveIdentity } from "../../../packages/domain/src/cognition-v2.ts";
import type { InterlocutorCandidate, InterlocutorRef, ThreadInterlocutorState, TransferReceipt, Errand, TransversalDelivery, HumanMessage, ContextBridgeSegment } from "../../../packages/domain/src/transversal.ts";
import { INTERLOCUTOR_EVENT_NAME } from "../../../packages/domain/src/transversal.ts";

export const identity: CognitiveIdentity = { tenantId: "tenant-a", actorId: "founder", owner: "founder", policyRevision: "p1", purpose: "chat" };
export const persona = (personaId: string): InterlocutorRef => ({ kind: "persona", personaId });
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function referencePorts() {
  let seq = 0;
  const clock = { now: () => new Date("2026-12-16T12:00:00Z"), id: (p: string) => p + "-" + (++seq) };
  const now = () => clock.now().toISOString();
  const states = new Map<string, ThreadInterlocutorState>();
  const receipts = new Map<string, TransferReceipt>();
  const errands = new Map<string, Errand>();
  const deliveries = new Map<string, TransversalDelivery>();
  const messages = new Map<string, HumanMessage>();
  const disabled = new Set<string>();
  const revoked = new Set<string>();
  const events: string[] = [];
  const journal: Array<{ tenantId: string; actorId: string; threadId: string; segment: ContextBridgeSegment }> = [];
  const key = (i: CognitiveIdentity, id: string) => JSON.stringify([i.tenantId, i.actorId, id]);
  const check = (i: CognitiveIdentity) => { if (i.tenantId !== identity.tenantId) throw Error("TENANT_MISMATCH"); if (revoked.has(i.actorId)) throw Error("IDENTITY_REVOKED"); };
  const candidate = (name: string, ref: InterlocutorRef): InterlocutorCandidate => ({ ref, display: { displayName: name, role: name, initials: name[0]!, avatarUrl: null }, matchedBy: "name", score: 1 });
  const directory = [candidate("LAIA", persona("laia")), candidate("Ana", persona("ana")), candidate("Marcos", persona("marcos")), candidate("Juan", {kind:"human", actorId:"juan"})];
  const ports: TransversalPorts = {
    clock,
    directory: {
      async list(i) { check(i); return directory.filter(c => !disabled.has(c.display.displayName.toLowerCase())); },
      async resolve(i, mention) { const candidates = (await this.list(i)).filter(c => c.display.displayName.toLowerCase() === mention.toLowerCase()); return candidates.length === 1 ? {status:"resolved",candidate:candidates[0]!} : candidates.length > 1 ? {status:"ambiguous",candidates} : {status:"not_found",mention}; }
    },
    classifier: { async classify(i, input) {
      check(i); if(input.signal?.aborted) throw Error("ABORTED");
      const match = input.text.match(/(?:pásame con|ponme con|vuelve con|dile a)\s+(\w+)/i);
      const kind = !match ? "none" : /dile a/i.test(input.text) ? "errand" : /vuelve con/i.test(input.text) ? "return" : /ponme con Juan/i.test(input.text) ? "human_contact" : "transfer";
      return {schemaVersion:1,kind,mentions:match ? [{text:match[1]!,start:match.index! + match[0].length-match[1]!.length,end:match.index!+match[0].length}]:[],...(kind==="errand"?{errandText:input.text}:{}),classifier:match?"lexicon":"none",confidence:1,inputDigest:digest(input.text),authority:"none"};
    }},
    authority: { async decide(i,p) {
      const common = {proposalId:p.proposalId,decisionId:clock.id("decision"),decidedAt:now()};
      if(i.tenantId!==p.tenantId || i.tenantId!==identity.tenantId) return {...common,status:"denied",reason:"TENANT_MISMATCH"};
      if(i.actorId!==p.actorId || revoked.has(i.actorId)) return {...common,status:"denied",reason:"IDENTITY_REVOKED"};
      if(same(p.from,p.to)) return {...common,status:"denied",reason:"SAME_INTERLOCUTOR"};
      if(!(await ports.directory.list(i)).some(c=>same(c.ref,p.to))) return {...common,status:"denied",reason:"TARGET_NOT_AUTHORIZED"};
      return {...common,status:"allowed",policyRevision:i.policyRevision,profileDigest:p.to.kind==="persona"?digest(p.to.personaId):null};
    }},
    threads: {
      async read(i,t) {check(i); return states.get(key(i,t)) ?? {tenantId:i.tenantId,actorId:i.actorId,threadId:t,current:persona("laia"),revision:0,profileDigest:digest("laia"),lastReceiptId:null,updatedAt:now()};},
      async apply(i,p,d) {check(i); if(p.tenantId!==i.tenantId || p.actorId!==i.actorId || d.proposalId!==p.proposalId) throw Error("POLICY_DENIED"); const k=key(i,p.proposalId); const existing=receipts.get(k); if(existing)return {...existing,state:"duplicate"}; const s=await this.read(i,p.threadId); const stale=s.revision!==p.expectedRevision || !same(s.current,p.from); const r:TransferReceipt={receiptId:clock.id("receipt"),proposalId:p.proposalId,decisionId:d.decisionId,tenantId:i.tenantId,threadId:p.threadId,from:p.from,to:p.to,revisionBefore:s.revision,revisionAfter:s.revision+(stale?0:1),state:stale?"stale":"applied",appliedAt:now()}; if(!stale){receipts.set(k,r);states.set(key(i,p.threadId),{...s,current:p.to,revision:r.revisionAfter,profileDigest:d.profileDigest,lastReceiptId:r.receiptId,updatedAt:now()});} return r;},
      async history(i,t,limit){check(i); return [...receipts.entries()].filter(([k,r])=>k.startsWith(JSON.stringify([i.tenantId,i.actorId]).slice(0,-1)+",") && r.threadId===t).map(([,r])=>r).slice(-limit);}
    },
    bridge: {async build(i,{threadId,receipt,budgetBytes}){check(i); if(receipt.tenantId!==i.tenantId || !(await ports.threads.history(i,threadId,100)).some(r=>r.receiptId===receipt.receiptId)) throw Error("POLICY_DENIED"); const segments:ContextBridgeSegment[]=[]; const omitted: Array<{sourceRunId:string;reason:"budget"}>=[]; let bytes=0; for(const j of journal.filter(j=>j.tenantId===i.tenantId && j.actorId===i.actorId && j.threadId===threadId)){const n=Buffer.byteLength(j.segment.text);if(bytes+n>budgetBytes||segments.length>=12)omitted.push({sourceRunId:j.segment.sourceRunId,reason:"budget"});else{segments.push(j.segment);bytes+=n;}} return {schemaVersion:1,tenantId:i.tenantId,actorId:i.actorId,threadId,from:receipt.from,to:receipt.to,transferReceiptId:receipt.receiptId,segments,omitted:omitted.slice(0,100),budgetBytes,digest:digest(JSON.stringify(segments)),authority:"none"};},render(b){return JSON.stringify(b.segments);}},
    presenter:{present({threadId,proposal,phase,target,decision,receipt}){return {schemaVersion:1,threadId,proposalId:proposal?.proposalId??null,phase,to:target?.ref??proposal?.to??null,display:target?.display??null,line:phase==="connecting"?"Conectando con "+(target?.display.displayName??"")+"…":phase,options:decision?.status==="clarify"?decision.options:[],reason:decision?.status==="denied"?decision.reason:null,revision:phase==="connected"||phase==="returned"?receipt?.revisionAfter??null:null,authority:"none"};},toAgUi(p){return {type:"CUSTOM",name:INTERLOCUTOR_EVENT_NAME,value:p};}},
    errands:{async propose(i,p){check(i);const k=key(i,p.originRunId);const old=errands.get(k);if(old)return old;const e:Errand={schemaVersion:1,errandId:clock.id("errand"),idempotencyKey:k,tenantId:i.tenantId,requestedBy:i.actorId,threadId:p.threadId,originRunId:p.originRunId,from:p.from,assignee:p.assignee,instruction:p.instruction,contextBridgeDigest:p.bridge?.digest??null,deliverTo:{actorId:i.actorId,threadId:p.threadId},state:"accepted",operationProposalId:null,receiptId:null,createdAt:now(),updatedAt:now(),authority:"none"};errands.set(k,e);return e;},async read(i,id){check(i);return [...errands.values()].find(e=>e.errandId===id&&e.tenantId===i.tenantId&&e.requestedBy===i.actorId)??null;},async listForThread(i,t){check(i);return [...errands.values()].filter(e=>e.tenantId===i.tenantId&&e.requestedBy===i.actorId&&e.threadId===t);}},
    deliveries:{async record(i,d){check(i);if(d.tenantId!==i.tenantId||d.recipientActorId!==i.actorId)throw Error("POLICY_DENIED");const k=key(i,d.deliveryId);const old=deliveries.get(k);if(old)return old;deliveries.set(k,d);return d;},async unread(i,l){check(i);return [...deliveries.values()].filter(d=>d.tenantId===i.tenantId&&d.recipientActorId===i.actorId&&!d.readAt).slice(0,l);},async markRead(i,id){check(i);const k=key(i,id);const d=deliveries.get(k);if(!d)return false;deliveries.set(k,{...d,readAt:now()});return true;}},
    humans:{async availability(i,a){check(i);return {actorId:a,state:a==="juan"?"offline":"unknown",acceptsMessages:a==="juan"};},async send(i,p){check(i);if(p.toActorId!=="juan")throw Error("TARGET_NOT_AUTHORIZED");const k=key(i,p.idempotencyKey);const old=messages.get(k);if(old)return old;const m:HumanMessage={messageId:clock.id("message"),idempotencyKey:p.idempotencyKey,tenantId:i.tenantId,conversationId:"human-juan",fromActorId:i.actorId,toActorId:p.toActorId,text:p.text,draftedBy:p.draftedBy,createdAt:now(),deliveredAt:null,readAt:null};messages.set(k,m);return m;},async inbox(i,l){check(i);return [...messages.values()].filter(m=>m.tenantId===i.tenantId&&m.toActorId===i.actorId).slice(0,l);}},
    events:{async emit(i,n){check(i);events.push(n);}}
  };
  return {ports,disabled,revoked,events,journal};
}
