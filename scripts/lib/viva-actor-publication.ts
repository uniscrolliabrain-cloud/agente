import { projectActor } from "../../packages/domain/src/actors/projections.ts";
import type { Store } from "../../apps/server/src/db.ts";
import { compileActor, canonical, sha256, type ReadComponent } from "../../packages/domain/src/actors/compiler.ts";
import { actorImportRequestSchema } from "../../packages/domain/src/actors/manifest.ts";

export async function publishActorIdentity(db: Store, input: {
  manifest: unknown; request: unknown; read: ReadComponent; approvalId: string; operationKey: string;
}, assertApproved: (scope: {tenantId:string; approvalId:string; digest:string}) => Promise<void>) {
  const request = actorImportRequestSchema.parse(input.request);
  if (!input.approvalId.trim() || !input.operationKey.trim()) throw Error("ACTOR_PUBLICATION_SCOPE");
  const plan = await compileActor(input.manifest, request, input.read);
  const id = sha256(canonical([request.identityId,request.revision,request.digest,request.personaId]));
  const approval = {tenantId:request.tenantId,approvalId:input.approvalId,
    digest:sha256(canonical({purpose:"actor-publication",operationKey:input.operationKey,plan}))};
  await assertApproved(approval);
  return db.transaction(async tx => {
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["actor-publication:"+request.tenantId]);
    const staged = await tx.get(request.tenantId,"actor-import-plans",id);
    if (!staged || canonical(staged)!==canonical({id,tenantId:request.tenantId,operationKey:input.operationKey,plan}))
      throw Error("ACTOR_PUBLICATION_PLAN_MISMATCH");
    const current = await compileActor(input.manifest,request,input.read);
    if(canonical(current)!==canonical(plan)) throw Error("ACTOR_PUBLICATION_CHANGED");
    await assertApproved(approval);
    const instanceId=request.tenantId+":"+request.personaId;
    const instance={id:instanceId,tenantId:request.tenantId,personaId:request.personaId,
      persona:plan.persona,activation:{enabled:false,owners:[],sopIds:[]}};
    const publication={id,tenantId:request.tenantId,instanceId,approvalId:input.approvalId,
      approvalDigest:approval.digest,manifestDigest:request.digest,authority:"none",state:"disabled"};
    const prior=await tx.get(request.tenantId,"actor-publications",id);
    const existing=await tx.get("system","persona-instances",instanceId);
    if(prior){
      if(canonical(prior)!==canonical(publication)||!existing||canonical(existing)!==canonical(instance))
        throw Error("ACTOR_PUBLICATION_CONFLICT");
    }else{
      if(existing)throw Error("ACTOR_PERSONA_ALREADY_INSTALLED");
      const rows=await tx.list<{tenantId:string;persona?:{metadata?:{identityId?:string}}}>("system","persona-instances");
      if(rows.some(row=>row.tenantId===request.tenantId&&row.persona?.metadata?.identityId===request.identityId))
        throw Error("ACTOR_IDENTITY_ALREADY_INSTALLED");
      if(!await tx.insertIfAbsent("system","persona-instances",instance))throw Error("ACTOR_INSTANCE_CONFLICT");
      if(!await tx.insertIfAbsent(request.tenantId,"actor-publications",publication))throw Error("ACTOR_PUBLICATION_CONFLICT");
    }
    const projection=projectActor(input.manifest,{cognition:current.cognition,relationships:current.relationships,representation:current.representation});
    const context={id:request.personaId,tenantId:request.tenantId,personaId:request.personaId,
      identityId:request.identityId,revision:request.revision,manifestDigest:request.digest,
      enabled:false,projection,publicationId:id};
    await tx.insertIfAbsent(request.tenantId,"actor-professional-contexts",context);
    const saved=await tx.get(request.tenantId,"actor-professional-contexts",request.personaId);
    if(!saved||canonical(saved)!==canonical(context))throw Error("ACTOR_PROFESSIONAL_CONTEXT_CONFLICT");
    await assertApproved(approval);
    return publication;
  });
}