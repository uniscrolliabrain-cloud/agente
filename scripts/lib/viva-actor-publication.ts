import { z } from "zod";
import { projectActor } from "../../packages/domain/src/actors/projections.ts";
import type { Store } from "../../apps/server/src/db.ts";
import { compileActor, canonical, sha256, type ReadComponent, type ReadActorSource } from "../../packages/domain/src/actors/compiler.ts";
import { actorImportRequestSchema, actorManifestSchema } from "../../packages/domain/src/actors/manifest.ts";

export async function publishActorIdentity(db: Store, input: {
  manifest: unknown; request: unknown; read: ReadComponent; readSource: ReadActorSource; approvalId: string; operationKey: string;
  /** Explicit revision transition, only after governed deactivation. */
  replacesPublicationId?: string;
}, assertApproved: (scope: {tenantId:string; approvalId:string; digest:string}) => Promise<void>) {
  const request = actorImportRequestSchema.parse(input.request);
  const manifest = actorManifestSchema.parse(input.manifest);
  if (!input.approvalId.trim() || !input.operationKey.trim()) throw Error("ACTOR_PUBLICATION_SCOPE");
  const plan = await compileActor(manifest, request, input.read, input.readSource);
  const id = sha256(canonical([request.identityId,request.revision,request.digest,request.personaId]));
  const replaces=input.replacesPublicationId;
  if(replaces!==undefined && (!/^[a-f0-9]{64}$/.test(replaces)||replaces===id)) throw Error("ACTOR_REVISION_PREDECESSOR");
  // Bind the predecessor into the operation key, which is already covered by
  // the existing publication digest and verified by every context reader.
  if(replaces!==undefined && input.operationKey!==`actor-revision:${replaces}:${id}`) throw Error("ACTOR_REVISION_OPERATION_KEY");
  const approval = {tenantId:request.tenantId,approvalId:input.approvalId,
    digest:sha256(canonical({purpose:"actor-publication",operationKey:input.operationKey,plan}))};
  await assertApproved(approval);
  return db.transaction(async tx => {
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["actor-publication:"+request.tenantId]);
    const staged = await tx.get(request.tenantId,"actor-import-plans",id);
    if (!staged || canonical(staged)!==canonical({id,tenantId:request.tenantId,operationKey:input.operationKey,plan}))
      throw Error("ACTOR_PUBLICATION_PLAN_MISMATCH");
    const current = await compileActor(manifest,request,input.read,input.readSource);
    if(canonical(current)!==canonical(plan)) throw Error("ACTOR_PUBLICATION_CHANGED");
    await assertApproved(approval);
    const instanceId=request.tenantId+":"+request.personaId;
    const instance={id:instanceId,tenantId:request.tenantId,personaId:request.personaId,
      persona:plan.persona,activation:{enabled:false,owners:[],sopIds:[]}};
    const publication={id,tenantId:request.tenantId,instanceId,approvalId:input.approvalId,
      approvalDigest:approval.digest,manifestDigest:request.digest,authority:"none",state:"disabled"};
    const prior=await tx.get(request.tenantId,"actor-publications",id);
    const existing=await tx.get<typeof instance>("system","persona-instances",instanceId);
    const activationSchema=z.object({enabled:z.boolean(),owners:z.array(z.string().min(1)).max(100),sopIds:z.array(z.string().min(1)).max(100)}).strict();
    let enabled=false;
    if(prior){
      if(canonical(prior)!==canonical(publication)||!existing||canonical({...existing,activation:instance.activation})!==canonical(instance))
        throw Error("ACTOR_PUBLICATION_CONFLICT");
      const activation=activationSchema.parse(existing.activation);
      if(activation.enabled ? !activation.owners.length : activation.owners.length>0||activation.sopIds.length>0) throw Error("ACTOR_ACTIVATION_ASSIGNMENTS");
      enabled=activation.enabled;
    }else{
      if(existing && !replaces)throw Error("ACTOR_PERSONA_ALREADY_INSTALLED");
      const rows=await tx.list<{id:string;tenantId:string;persona?:{metadata?:{identityId?:string}}}>("system","persona-instances");
      if(rows.some(row=>row.id!==instanceId&&row.tenantId===request.tenantId&&row.persona?.metadata?.identityId===request.identityId))
        throw Error("ACTOR_IDENTITY_ALREADY_INSTALLED");
      if(replaces){
        if(!existing || existing.id!==instanceId || existing.tenantId!==request.tenantId ||
          existing.personaId!==request.personaId || existing.persona.metadata.identityId!==request.identityId ||
          !Number.isSafeInteger(existing.persona.metadata.revision) ||
          request.revision!==Number(existing.persona.metadata.revision)+1 ||
          replaces!==sha256(canonical([request.identityId,existing.persona.metadata.revision,existing.persona.metadata.digest,request.personaId])) ||
          canonical(activationSchema.parse(existing.activation))!==canonical(instance.activation))
          throw Error("ACTOR_REVISION_PREDECESSOR");
        const oldPub=await tx.get<{id:string;tenantId:string;instanceId:string;manifestDigest:string;approvalDigest:string;authority:string;state:string}>(request.tenantId,"actor-publications",replaces);
        const oldContext=await tx.get<{id:string;tenantId:string;personaId:string;identityId:string;revision:number;manifestDigest:string;publicationId:string;enabled:boolean}>(request.tenantId,"actor-professional-contexts",request.personaId);
        const oldPlan=await tx.get<{id:string;tenantId:string;operationKey:string;plan:{persona:unknown}}>(request.tenantId,"actor-import-plans",replaces);
        const head=await tx.get<{id:string;revision:number;stateDigest:string;receiptId:string}>(request.tenantId,"actor-activation-heads",replaces);
        const receipt=head&&await tx.get<{id:string;tenantId:string;publicationId:string;personaId:string;approvalId:string;approvalDigest:string;manifestDigest:string;previousDigest:string;revision:number;activation:unknown}>(request.tenantId,"actor-activation-receipts",head.receiptId);
        if(!oldPub||oldPub.id!==replaces||oldPub.tenantId!==request.tenantId||oldPub.instanceId!==instanceId||
          oldPub.manifestDigest!==existing.persona.metadata.digest||oldPub.authority!=="none"||oldPub.state!=="disabled"||
          !oldPlan||oldPlan.id!==replaces||oldPlan.tenantId!==request.tenantId||canonical(oldPlan.plan.persona)!==canonical(existing.persona)||
          oldPub.approvalDigest!==sha256(canonical({purpose:"actor-publication",operationKey:oldPlan.operationKey,plan:oldPlan.plan}))||
          !oldContext||oldContext.id!==request.personaId||oldContext.tenantId!==request.tenantId||oldContext.personaId!==request.personaId||
          oldContext.identityId!==request.identityId||oldContext.revision!==existing.persona.metadata.revision||
          oldContext.publicationId!==replaces||oldContext.manifestDigest!==oldPub.manifestDigest||oldContext.enabled!==false||
          !head||head.id!==replaces||!Number.isSafeInteger(head.revision)||head.revision<1||head.stateDigest!==sha256(canonical(instance.activation))||
          !receipt||receipt.id!==head.receiptId||receipt.tenantId!==request.tenantId||receipt.publicationId!==replaces||
          receipt.personaId!==request.personaId||receipt.manifestDigest!==oldPub.manifestDigest||receipt.revision!==head.revision||
          receipt.id!==sha256(canonical(["actor-activation",request.tenantId,receipt.approvalId]))||
          canonical(receipt.activation)!==canonical(instance.activation)||
          receipt.approvalDigest!==sha256(canonical({purpose:"actor-activation",publicationId:replaces,manifestDigest:oldPub.manifestDigest,previousDigest:receipt.previousDigest,revision:head.revision-1,activation:instance.activation})))
          throw Error("ACTOR_REVISION_PREDECESSOR_PROOF");
        if(!await tx.insertIfAbsent(request.tenantId,"actor-professional-context-history",{id:replaces,context:oldContext,successor:id}))
          throw Error("ACTOR_REVISION_HISTORY_CONFLICT");
        await tx.put("system","persona-instances",instance);
      }else if(!await tx.insertIfAbsent("system","persona-instances",instance))throw Error("ACTOR_INSTANCE_CONFLICT");
      if(!await tx.insertIfAbsent(request.tenantId,"actor-publications",publication))throw Error("ACTOR_PUBLICATION_CONFLICT");
    }
    const projection=projectActor(manifest,{cognition:current.cognition,relationships:current.relationships,representation:current.representation});
    const context={id:request.personaId,tenantId:request.tenantId,personaId:request.personaId,
      identityId:request.identityId,revision:request.revision,manifestDigest:request.digest,
      enabled,projection,publicationId:id};
    if(!prior && replaces) await tx.put(request.tenantId,"actor-professional-contexts",context);
    else if(!prior) await tx.insertIfAbsent(request.tenantId,"actor-professional-contexts",context);
    const saved=await tx.get(request.tenantId,"actor-professional-contexts",request.personaId);
    if(!saved||canonical(saved)!==canonical(context))throw Error("ACTOR_PROFESSIONAL_CONTEXT_CONFLICT");
    await assertApproved(approval);
    return publication;
  });
}