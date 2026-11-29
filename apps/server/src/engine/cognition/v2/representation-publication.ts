import type { Store } from "../../../db.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { EventBus } from "../../events/bus.ts";
import { representationOntologySchema, type RepresentationOntology } from "../../../../../../packages/domain/src/representation-ontology.ts";
import { digest } from "./storage.ts";

type Scope = {tenantId:string; actorId:string};
type Publication = {id:string; tenantId:string; revision:number; digest:string; ontology:RepresentationOntology; eventId:string; approvalId:string};
export class RepresentationPublication {
  constructor(private readonly db:Store, private readonly bus:EventBus,
    private readonly assertApproved:(scope:Scope,approvalId:string,manifestDigest:string)=>Promise<void>) {}
  async publish(scope:Scope,raw:unknown,approvalId:string,approvedDigest:string){
    const checkScope=()=>{
      const current=currentTenantScope();
      if(!current||current.tenantId!==scope.tenantId||current.actorId!==scope.actorId)
        throw Error("REPRESENTATION_SCOPE_DENIED");
    };
    checkScope();
    const ontology=representationOntologySchema.parse(raw);
    const hash=digest(ontology);
    if(hash!==approvedDigest||!approvalId||approvalId.length>200) throw Error("REPRESENTATION_APPROVAL_BINDING_INVALID");
    await this.assertApproved(scope,approvalId,hash);
    if(this.db.inTransaction) throw Error("REPRESENTATION_OUTER_TRANSACTION_UNSUPPORTED");
    const result=await this.db.transaction(async tx=>{
      await tx.nextSequence(scope.tenantId,"representation-publication-lock");
      checkScope();
      await this.assertApproved(scope,approvalId,hash);
      const active=await tx.get<Publication>(scope.tenantId,"representation-ontologies","active");
      if(active){
        if(active.tenantId!==scope.tenantId||digest(representationOntologySchema.parse(active.ontology))!==active.digest)
          throw Error("REPRESENTATION_ACTIVE_INVALID");
        if(active.revision===ontology.revision&&active.digest===hash) return {eventId:active.eventId,digest:hash,revision:active.revision};
        if(active.revision>=ontology.revision) throw Error("REPRESENTATION_REVISION_CONFLICT");
      }
      const event=await this.bus.emit(scope.actorId,"ui.representation.published",
        {kind:"context",id:"representation-ontology"},
        {revision:ontology.revision,lexiconRevision:ontology.lexicon.revision,manifestDigest:hash,approvalId},
        {tenantId:scope.tenantId,actorId:scope.actorId,actorKind:"human",correlationId:"representation:"+hash,causal:{kind:"root"}});
      if(!event.id||!event.pendingCommit||event.error||event.tenantId!==scope.tenantId)
        throw Error("REPRESENTATION_EVENT_NOT_STAGED");
      const record:Publication={id:String(ontology.revision),tenantId:scope.tenantId,revision:ontology.revision,digest:hash,ontology,eventId:event.id,approvalId};
      if(!await tx.insertIfAbsent(scope.tenantId,"representation-revisions",record)) throw Error("REPRESENTATION_REVISION_EXISTS");
      await tx.put(scope.tenantId,"representation-ontologies",{...record,id:"active"});
      checkScope();
      await this.assertApproved(scope,approvalId,hash);
      return {eventId:event.id,digest:hash,revision:ontology.revision};
    });
    return {...result,authority:"none" as const};
  }
}
