import { z } from "zod";
import { EventBus } from "../../events/bus.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import { approvalRequestSchema } from "../../../../../../packages/domain/src/messaging.ts";
import { TenantScopedStore } from "../../../db-tenant.ts";
import { sopSchema } from "../../../../../../packages/domain/src/sop.ts";
import { tenantCapabilityBundleSchema } from "../../../../../../packages/domain/src/capability.ts";
import type { Store } from "../../../db.ts";
import { canonical, sha256 } from "../../../../../../packages/domain/src/actors/compiler.ts";
import { agentPersonaSchema } from "../../../../../../packages/domain/src/agent-persona.ts";

const inputSchema=z.object({tenantId:z.string().min(1),publicationId:z.string().regex(/^[a-f0-9]{64}$/),approvalId:z.string().min(1),enabled:z.boolean(),owners:z.array(z.string().min(1)).max(100),sopIds:z.array(z.string().min(1)).max(100)}).strict();
export type ActorActivationApprovalScope={tenantId:string;approvalId:string;digest:string};
type Scope=ActorActivationApprovalScope;

/** Read-only adapter for a formal approval issued by the trusted governance path. */
export function createActorActivationApprovalVerifier(db:Store,owner:string,now:()=>number=Date.now){
  return async(scope:Scope,transaction:Store=db):Promise<void>=>{
    const scoped=new TenantScopedStore(transaction,async()=>scope.tenantId);
    const approval=approvalRequestSchema.parse(await scoped.get(owner,"approval-requests",scope.approvalId));
    const time=now();
    if(approval.id!==scope.approvalId||approval.owner!==owner||approval.tenantId!==scope.tenantId||approval.capabilityId!=="actor:activation"||approval.status!=="approved"||approval.payload.digest!==scope.digest||sha256(canonical(Object.fromEntries(Object.entries(approval.payload).filter(([key])=>key!=="digest"))))!==scope.digest||!approval.decidedBy||!approval.decidedAt||!Number.isFinite(time)||Date.parse(approval.requestedAt)>Date.parse(approval.decidedAt)||Date.parse(approval.decidedAt)>time||Date.parse(approval.decidedAt)>=Date.parse(approval.expiresAt)||Date.parse(approval.expiresAt)<=time) throw Error("ACTOR_ACTIVATION_APPROVAL_DENIED");
    const membership=await transaction.get<{id:string;tenantId:string;userId:string;role:string}>(approval.decidedBy,"user-tenants",scope.tenantId);
    const user=await transaction.get<{id:string;data:{id:string;active:boolean}}>("system","users",approval.decidedBy);
    if(!membership||membership.id!==scope.tenantId||membership.tenantId!==scope.tenantId||membership.userId!==approval.decidedBy||!["owner","admin"].includes(membership.role)||!user||user.id!==approval.decidedBy||user.data?.id!==approval.decidedBy||user.data.active!==true) throw Error("ACTOR_ACTIVATION_APPROVER_REVOKED");
  };
}
const activationStateSchema=z.object({enabled:z.boolean(),owners:z.array(z.string().min(1)).max(100),sopIds:z.array(z.string().min(1)).max(100)}).strict();

/** Durable membership checks never use routing caches or legacy tenant fallback. */
async function assertActiveOwners(tx:Store,tenantId:string,owners:string[]) {
  const state=await tx.get<{suspended?:boolean}>("system","tenant-state",tenantId);
  if(state?.suspended) throw Error("ACTOR_TENANT_SUSPENDED");
  for(const owner of owners){
    const user=await tx.get<{id:string;data:{id:string;active:boolean}}>("system","users",owner);
    const membership=await tx.get<{id:string;tenantId:string;userId:string;role:string}>(owner,"user-tenants",tenantId);
    if(!user||user.id!==owner||user.data?.id!==owner||user.data.active!==true||!membership||membership.id!==tenantId||membership.tenantId!==tenantId||membership.userId!==owner||!["owner","admin","member"].includes(membership.role)) throw Error("ACTOR_OWNER_NOT_AUTHORIZED");
  }
}
/** Assignment eligibility is not execution authority; runtime still reauthorizes. */
async function assertAssignableSops(tx:Store,tenantId:string,owners:string[],sopIds:string[]) {
  if(!sopIds.length) return;
  const bundle=tenantCapabilityBundleSchema.parse(await tx.get(tenantId,"capability-bundles","active"));
  if(bundle.tenantId!==tenantId) throw Error("ACTOR_CAPABILITY_SCOPE");
  const allowed=new Set(bundle.capabilityIds);
  const scoped=new TenantScopedStore(tx,async()=>tenantId);
  for(const id of sopIds){
    for(const owner of owners){
      const raw=await scoped.get(owner,"sops",id);
      if(!raw||typeof raw!=="object"||!("active" in raw)||raw.active!==true) throw Error("ACTOR_SOP_INACTIVE_OR_MISSING");
      const sop=sopSchema.parse(raw);
      if(sop.id!==id||sop.steps.some(step=>!sop.allowedTools.includes(step.tool)||!allowed.has(step.tool))) throw Error("ACTOR_SOP_CAPABILITY_DENIED");
      // A delegated SOP cannot be reassigned through actor activation.
      if(sop.assignedTo!==undefined&&sop.assignedTo!==owner) throw Error("ACTOR_SOP_CAPABILITY_DENIED");
      const user=await tx.get<{data?:{role?:string;setup?:{sopIds?:string[]}}}>("system","users",owner);
      if(!user?.data) throw Error("ACTOR_OWNER_NOT_AUTHORIZED");
      const assigned=user.data.setup?.sopIds;
      if(assigned!==undefined&&(!Array.isArray(assigned)||assigned.some(value=>typeof value!=="string"))) throw Error("ACTOR_SOP_CAPABILITY_DENIED");
      // Preserve the executor's explicit restrictions; never mutate user setup here.
      if(user.data.role!=="admin"&&assigned?.length&&!assigned.includes(id)) throw Error("ACTOR_SOP_CAPABILITY_DENIED");
    }
  }
}

async function readActivationTransition(tx:Store,input:z.infer<typeof inputSchema>,owners:string[],sopIds:string[]){
    const pub=await tx.get<{id:string;tenantId:string;instanceId:string;manifestDigest:string;authority:string;state:string;approvalId:string;approvalDigest:string}>(input.tenantId,"actor-publications",input.publicationId);
    if(!pub||pub.id!==input.publicationId||pub.tenantId!==input.tenantId||!pub.instanceId.startsWith(input.tenantId+":")||pub.authority!=="none"||pub.state!=="disabled"||typeof pub.approvalId!=="string"||!pub.approvalId.trim()||!/^[a-f0-9]{64}$/.test(pub.approvalDigest)||!/^[a-f0-9]{64}$/.test(pub.manifestDigest))throw Error("ACTOR_PUBLICATION_SCOPE");
    const instance=await tx.get<{id:string;tenantId:string;personaId:string;persona:unknown;activation:unknown}>("system","persona-instances",pub.instanceId);
    if(!instance||instance.tenantId!==input.tenantId||instance.id!==pub.instanceId||instance.id!==input.tenantId+":"+instance.personaId)throw Error("ACTOR_INSTANCE_SCOPE");
    const persona=agentPersonaSchema.parse(instance.persona);
    if(persona.id!==instance.personaId||persona.metadata.digest!==pub.manifestDigest||sha256(canonical([persona.metadata.identityId,persona.metadata.revision,pub.manifestDigest,persona.id]))!==pub.id)throw Error("ACTOR_INSTANCE_DRIFT");
    const context=await tx.get<{id:string;tenantId:string;personaId:string;identityId:string;revision:number;manifestDigest:string;publicationId:string;enabled:boolean}>(input.tenantId,"actor-professional-contexts",persona.id);
    if(!context||context.id!==persona.id||context.tenantId!==input.tenantId||context.personaId!==persona.id||context.publicationId!==pub.id||context.manifestDigest!==pub.manifestDigest||context.identityId!==persona.metadata.identityId||context.revision!==persona.metadata.revision)throw Error("ACTOR_CONTEXT_DRIFT");
    const previous=activationStateSchema.parse(instance.activation);
    if((previous.enabled?!previous.owners.length:previous.owners.length>0||previous.sopIds.length>0)||new Set(previous.owners).size!==previous.owners.length||new Set(previous.sopIds).size!==previous.sopIds.length) throw Error("ACTOR_ACTIVATION_ASSIGNMENTS");
    if(context.enabled!==previous.enabled) throw Error("ACTOR_ACTIVATION_CONTEXT_DRIFT");
    const activation={enabled:input.enabled,owners,sopIds};
    const head=await tx.get<{id:string;revision:number;stateDigest:string;receiptId:string}>(input.tenantId,"actor-activation-heads",pub.id);
    const previousDigest=sha256(canonical(previous));
    if(head && (head.id!==pub.id||!Number.isSafeInteger(head.revision)||head.revision<1||head.stateDigest!==previousDigest)) throw Error("ACTOR_ACTIVATION_HEAD_DRIFT");
    if(!head&&previous.enabled) throw Error("ACTOR_ACTIVATION_HEAD_DRIFT");
    if(head){
      if(!/^[a-f0-9]{64}$/.test(head.receiptId)) throw Error("ACTOR_ACTIVATION_HEAD_DRIFT");
      const receipt=await tx.get<{id:string;tenantId:string;publicationId:string;personaId:string;approvalId:string;approvalDigest:string;manifestDigest:string;previousDigest:string;revision:number;activation:unknown}>(input.tenantId,"actor-activation-receipts",head.receiptId);
      if(!receipt||receipt.id!==head.receiptId||receipt.tenantId!==input.tenantId||receipt.publicationId!==pub.id||receipt.personaId!==persona.id||receipt.manifestDigest!==pub.manifestDigest||receipt.revision!==head.revision||typeof receipt.approvalId!=="string"||!receipt.approvalId.trim()||receipt.id!==sha256(canonical(["actor-activation",input.tenantId,receipt.approvalId]))||!/^[a-f0-9]{64}$/.test(receipt.previousDigest)||canonical(activationStateSchema.parse(receipt.activation))!==canonical(previous)||receipt.approvalDigest!==sha256(canonical({purpose:"actor-activation",publicationId:pub.id,manifestDigest:pub.manifestDigest,previousDigest:receipt.previousDigest,revision:head.revision-1,activation:previous}))) throw Error("ACTOR_ACTIVATION_RECEIPT_DRIFT");
    }
    const revision=head?.revision??0;
    if(revision>=Number.MAX_SAFE_INTEGER) throw Error("ACTOR_ACTIVATION_REVISION_LIMIT");
    return {pub,instance,persona,context,previous,activation,previousDigest,revision,head};
}

/** Prepare an immutable review payload; this never grants authority or activates an actor. */
export async function prepareActorActivationApproval(db:Store,raw:unknown,owner:string,reason:string,now=Date.now()){
  const input=inputSchema.parse(raw);
  const owners=[...new Set(input.owners)].sort(),sopIds=[...new Set(input.sopIds)].sort();
  if(input.enabled?!owners.length:owners.length>0||sopIds.length>0)throw Error("ACTOR_ACTIVATION_ASSIGNMENTS");
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["actor-publication:"+input.tenantId]);
    await assertActiveOwners(tx,input.tenantId,[owner]);
    const {pub,activation,previousDigest,revision}=await readActivationTransition(tx,input,owners,sopIds);
    if(input.enabled){await assertActiveOwners(tx,input.tenantId,owners);await assertAssignableSops(tx,input.tenantId,owners,sopIds);}
    const payload={purpose:"actor-activation",publicationId:pub.id,manifestDigest:pub.manifestDigest,previousDigest,revision,activation};
    const request=approvalRequestSchema.parse({id:input.approvalId,tenantId:input.tenantId,owner,capabilityId:"actor:activation",reason,risk:"high",status:"pending",payload:{...payload,digest:sha256(canonical(payload))},requestedAt:new Date(now).toISOString(),expiresAt:new Date(now+15*60*1000).toISOString()});
    const scoped=new TenantScopedStore(tx,async()=>input.tenantId);
    const existing=await scoped.get(owner,"approval-requests",request.id);
    if(existing){
      const prior=approvalRequestSchema.parse(existing);
      if(prior.id!==request.id||prior.owner!==owner||prior.tenantId!==input.tenantId||prior.capabilityId!==request.capabilityId||canonical(prior.payload)!==canonical(request.payload)||prior.reason!==request.reason)throw Error("ACTOR_APPROVAL_REQUEST_CONFLICT");
      return prior;
    }
    // Only pending requests are created here; decisions belong to governance.
    const inserted=await scoped.insertIfAbsent(owner,"approval-requests",request);
    if(!inserted)throw Error("ACTOR_APPROVAL_REQUEST_RACE");
    return request;
  });
}

type ActivationChange = {
  publicationId: string;
  personaId: string;
  receiptId: string;
  revision: number;
  enabled: boolean;
};

export async function activatePublishedActor(db:Store,raw:unknown,ports:{
  assertApproved(scope:Scope,transaction:Store):Promise<void>;
  recordChange?(change: ActivationChange, transaction: Store): Promise<string>;
  assertAssignments(tenantId:string,owners:string[],sopIds:string[],transaction:Store):Promise<void>;
}){
  const input=inputSchema.parse(raw);
  const owners=[...new Set(input.owners)].sort(),sopIds=[...new Set(input.sopIds)].sort();
  if(input.enabled?!owners.length:owners.length>0||sopIds.length>0)throw Error("ACTOR_ACTIVATION_ASSIGNMENTS");
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["actor-publication:"+input.tenantId]);
    const {pub,instance,persona,context,previous,activation,previousDigest,revision,head}=await readActivationTransition(tx,input,owners,sopIds);
    const receiptId=sha256(canonical(["actor-activation",input.tenantId,input.approvalId]));
    const receipt=await tx.get<{id:string;tenantId:string;publicationId:string;personaId:string;approvalId:string;approvalDigest:string;revision:number;activation:z.infer<typeof activationStateSchema>;manifestDigest:string;previousDigest:string;eventId?:string}>(input.tenantId,"actor-activation-receipts",receiptId);
    if(receipt){
      if(head?.receiptId!==receiptId||receipt.id!==receiptId||receipt.tenantId!==input.tenantId||receipt.publicationId!==pub.id||receipt.personaId!==persona.id||receipt.approvalId!==input.approvalId||receipt.manifestDigest!==pub.manifestDigest||receipt.revision!==revision||canonical(receipt.activation)!==canonical(activation)||canonical(previous)!==canonical(activation)||receipt.approvalDigest!==sha256(canonical({purpose:"actor-activation",publicationId:pub.id,manifestDigest:pub.manifestDigest,previousDigest:receipt.previousDigest,revision:revision-1,activation}))) throw Error("ACTOR_ACTIVATION_REPLAY_CONFLICT");
      if(ports.recordChange && (typeof receipt.eventId!=="string" || !receipt.eventId.trim())) throw Error("ACTOR_ACTIVATION_EVENT_NOT_STAGED");
      await ports.assertApproved({tenantId:input.tenantId,approvalId:input.approvalId,digest:receipt.approvalDigest},tx);
      if(input.enabled){
        await assertActiveOwners(tx,input.tenantId,owners);
        await assertAssignableSops(tx,input.tenantId,owners,sopIds);
      }
      await ports.assertAssignments(input.tenantId,owners,sopIds,tx);
      return {publicationId:pub.id,personaId:persona.id,activation,approvalDigest:receipt.approvalDigest,revision,receiptId,...(receipt.eventId ? {eventId:receipt.eventId} : {})};
    }
    const scope={tenantId:input.tenantId,approvalId:input.approvalId,digest:sha256(canonical({purpose:"actor-activation",publicationId:pub.id,manifestDigest:pub.manifestDigest,previousDigest,revision,activation}))};
    await ports.assertApproved(scope,tx);
    if(input.enabled) {
      await assertActiveOwners(tx,input.tenantId,owners);
      await assertAssignableSops(tx,input.tenantId,owners,sopIds);
    }
    await ports.assertAssignments(input.tenantId,owners,sopIds,tx);
    await tx.put("system","persona-instances",{...instance,activation});
    await tx.put(input.tenantId,"actor-professional-contexts",{...context,enabled:input.enabled});
    if(input.enabled) {
      await assertActiveOwners(tx,input.tenantId,owners);
      await assertAssignableSops(tx,input.tenantId,owners,sopIds);
    }
    await ports.assertAssignments(input.tenantId,owners,sopIds,tx);
    await ports.assertApproved(scope,tx);
    await tx.put(input.tenantId,"actor-activation-heads",{id:pub.id,revision:revision+1,stateDigest:sha256(canonical(activation)),receiptId});
    const eventId = await ports.recordChange?.({
      publicationId: pub.id, personaId: persona.id, receiptId, revision: revision + 1, enabled: activation.enabled,
    }, tx);
    if (ports.recordChange && (typeof eventId !== "string" || !eventId.trim()))
      throw Error("ACTOR_ACTIVATION_EVENT_NOT_STAGED");
    // Recheck authority after the event adapter returns, before committing evidence.
    await ports.assertApproved(scope,tx);
    if(input.enabled){
      await assertActiveOwners(tx,input.tenantId,owners);
      await assertAssignableSops(tx,input.tenantId,owners,sopIds);
    }
    await ports.assertAssignments(input.tenantId,owners,sopIds,tx);
    const evidence = { receiptId, ...(eventId ? { eventId } : {}) };
    const inserted = await tx.insertIfAbsent(input.tenantId, "actor-activation-receipts", {
      id: receiptId, tenantId: input.tenantId, publicationId: pub.id, personaId: persona.id,
      approvalId: input.approvalId, approvalDigest: scope.digest, manifestDigest: pub.manifestDigest,
      previousDigest, activation, revision: revision + 1, ...(eventId ? { eventId } : {}),
    });
    if (!inserted) throw Error("ACTOR_ACTIVATION_RECEIPT_CONFLICT");
    return { publicationId: pub.id, personaId: persona.id, activation, approvalDigest: scope.digest, revision: revision + 1, ...evidence };
  });
}

/** Governed entrypoint: callers cannot substitute an approval callback. */
export function activateActorWithApproval(db:Store,raw:unknown,approvalOwner:string,assertAssignments:(tenantId:string,owners:string[],sopIds:string[],transaction:Store)=>Promise<void>,recordChange?:(change:ActivationChange,transaction:Store)=>Promise<string>){
  return activatePublishedActor(db,raw,{assertApproved:createActorActivationApprovalVerifier(db,approvalOwner),assertAssignments,recordChange});
}

/** Internal governance service. The authenticated principal must come from the server, never request JSON. */
export async function decideActorActivationApproval(db:Store,principal:{userId:string;tenantId:string},raw:unknown,now=Date.now()){
  const input=z.object({owner:z.string().min(1),approvalId:z.string().min(1).max(100),digest:z.string().regex(/^[a-f0-9]{64}$/),decision:z.enum(["approve","reject"])}).strict().parse(raw);
  const {tenantId,userId}=principal;
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["actor-publication:"+tenantId]);
    const membership=await tx.get<{id:string;tenantId:string;userId:string;role:string}>(userId,"user-tenants",tenantId);
    const user=await tx.get<{id:string;data:{id:string;active:boolean}}>("system","users",userId);
    if(!membership||membership.id!==tenantId||membership.tenantId!==tenantId||membership.userId!==userId||!["owner","admin"].includes(membership.role)||!user||user.id!==userId||user.data?.id!==userId||user.data.active!==true)throw Error("ACTOR_APPROVAL_DECISION_FORBIDDEN");
    const scoped=new TenantScopedStore(tx,async()=>tenantId);
    const request=approvalRequestSchema.parse(await scoped.get(input.owner,"approval-requests",input.approvalId));
    const {digest,...payload}=request.payload;
    if(request.id!==input.approvalId||request.tenantId!==tenantId||request.owner!==input.owner||request.capabilityId!=="actor:activation"||digest!==input.digest||sha256(canonical(payload))!==input.digest||request.status!=="pending"||request.decidedBy||request.decidedAt||!Number.isFinite(now)||Date.parse(request.requestedAt)>now||Date.parse(request.expiresAt)<=now)throw Error("ACTOR_APPROVAL_DECISION_CONFLICT");
    // Approval must still describe the current transition, not merely a valid historical digest.
    if(input.decision==="approve"){
      await assertActiveOwners(tx,tenantId,[input.owner,userId]);
      const proposed=z.object({purpose:z.literal("actor-activation"),publicationId:z.string().regex(/^[a-f0-9]{64}$/),manifestDigest:z.string().regex(/^[a-f0-9]{64}$/),previousDigest:z.string().regex(/^[a-f0-9]{64}$/),revision:z.number().int().nonnegative(),activation:activationStateSchema}).strict().parse(payload);
      const transitionInput=inputSchema.parse({tenantId,publicationId:proposed.publicationId,approvalId:request.id,...proposed.activation});
      const owners=[...new Set(transitionInput.owners)].sort(),sopIds=[...new Set(transitionInput.sopIds)].sort();
      if(transitionInput.enabled?!owners.length:owners.length>0||sopIds.length>0) throw Error("ACTOR_ACTIVATION_ASSIGNMENTS");
      const current=await readActivationTransition(tx,transitionInput,owners,sopIds);
      if(current.pub.manifestDigest!==proposed.manifestDigest||current.previousDigest!==proposed.previousDigest||current.revision!==proposed.revision||canonical(current.activation)!==canonical(proposed.activation)) throw Error("ACTOR_APPROVAL_DECISION_CONFLICT");
      if(transitionInput.enabled){
        await assertActiveOwners(tx,tenantId,owners);
        await assertAssignableSops(tx,tenantId,owners,sopIds);
      }
    }
    const status=input.decision==="approve"?"approved":"rejected";
    const decidedAt=new Date(now).toISOString();
    const decided=await scoped.compareAndSwap<z.infer<typeof approvalRequestSchema>>(input.owner,"approval-requests",request.id,{status:"pending",payload:request.payload},{status,decidedBy:userId,decidedAt});
    if(!decided)throw Error("ACTOR_APPROVAL_DECISION_RACE");
    return approvalRequestSchema.parse(decided);
  });
}

/** Server-facing facade: identity and tenant are derived from authenticated request scope. */
export function createScopedActorActivationService(db:Store,assertAssignments?:(tenantId:string,owners:string[],sopIds:string[],transaction:Store)=>Promise<void>,eventBus?:EventBus){
  function requireScope(){
    const scope=currentTenantScope();
    if(!scope?.tenantId||!scope.actorId)throw Error("ACTOR_AUTHENTICATED_SCOPE_REQUIRED");
    return scope;
  }
  const requestSchema=inputSchema.omit({tenantId:true});
  return {
    async request(raw:unknown,reason:string){
      const scope=requireScope();
      return prepareActorActivationApproval(db,{...requestSchema.parse(raw),tenantId:scope.tenantId},scope.actorId,reason);
    },
    async decide(raw:unknown){
      const scope=requireScope();
      return decideActorActivationApproval(db,{tenantId:scope.tenantId,userId:scope.actorId},raw);
    },
    async activate(raw:unknown){
      const scope=requireScope();
      const input=requestSchema.parse(raw);
      await assertActiveOwners(db,scope.tenantId,[scope.actorId]);
      return activateActorWithApproval(db,{...input,tenantId:scope.tenantId},scope.actorId,async(tenantId,owners,sopIds,transaction)=>{
        await assertActiveOwners(transaction,tenantId,[scope.actorId]);
        await assertAssignments?.(tenantId,owners,sopIds,transaction);
      }, async (change, transaction) => {
        const scoped = new TenantScopedStore(transaction, async () => scope.tenantId);
        const bus=eventBus??new EventBus(scoped);
        if(eventBus&&!eventBus.usesTransactionStore(transaction))throw Error("ACTOR_ACTIVATION_TRANSACTION_STORE_MISMATCH");
        const event = await bus.emit(
          scope.actorId, "actor.activation.changed", { kind: "persona", id: change.personaId },
          change, { tenantId: scope.tenantId, correlationId: change.receiptId, causal: { kind: "root" } },
        );
        if (!event.pendingCommit || !event.id) throw new Error("ACTOR_ACTIVATION_EVENT_NOT_STAGED");
        return event.id;
      });
    }
  };
}
