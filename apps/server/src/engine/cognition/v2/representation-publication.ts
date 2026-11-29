import { z } from "zod";
import type { Store } from "../../../db.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { EventBus } from "../../events/bus.ts";
import { eventEnvelopeSchema, payloadSchemas } from "../../events/schemas.ts";
import { representationOntologySchema, type RepresentationOntology } from "../../../../../../packages/domain/src/representation-ontology.ts";
import { semanticKey } from "../../../../../../packages/domain/src/semantic-lexicon.ts";
import { digest } from "./storage.ts";

const id=z.string().min(1).max(200).refine(s=>s.trim()===s);
const hash=z.string().regex(/^[a-f0-9]{64}$/);
const revision=z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const scopeSchema=z.strictObject({tenantId:id,actorId:id});
type Scope=z.infer<typeof scopeSchema>;
const publicationSchema=z.strictObject({id,tenantId:id,revision,digest:hash,
  ontology:representationOntologySchema,eventId:id,approvalId:id});
type Publication=z.infer<typeof publicationSchema>;
type ProofRow={active:unknown;historical:unknown;event:unknown;primary:unknown;primary_count:string;revoked:boolean;head_id:string|null};

/** One MVCC statement binds active pointer, immutable history and both event
 * stores. No fallback to a mutable active row or reconstruction of evidence. */
export async function readActiveRepresentation(db:Pick<Store,"rawQuery">,tenantId:string){
  id.parse(tenantId);
  const [row]=await db.rawQuery<ProofRow>(`
    SELECT a.data AS active,h.data AS historical,e.event,
      p.data AS primary,COALESCE(p.n,0)::text AS primary_count,
      EXISTS(SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=$1 AND r.source IN (a.data->>'eventId',a.data->>'approvalId')) AS revoked,
      head.id AS head_id
    FROM (SELECT 1) base
    LEFT JOIN records a ON a.owner=$1 AND a.kind='representation-ontologies' AND a.id='active'
    LEFT JOIN records h ON h.owner=$1 AND h.kind='representation-revisions' AND h.id=a.data->>'revision'
    LEFT JOIN cognition_v2_events e ON e.tenant=$1 AND e.event_id=a.data->>'eventId'
    LEFT JOIN LATERAL (
      SELECT data,count(*) OVER() AS n FROM records
      WHERE kind='system-events' AND id=a.data->>'eventId' AND data->>'tenantId'=$1 LIMIT 1
    ) p ON true
    LEFT JOIN LATERAL (
      SELECT id FROM records WHERE owner=$1 AND kind='representation-revisions'
      ORDER BY id::bigint DESC LIMIT 1
    ) head ON true`,[tenantId]);
  if(!row)throw Error("REPRESENTATION_PUBLICATION_READ_FAILED");
  if(!row.active){
    if(row.head_id!==null)throw Error("REPRESENTATION_ACTIVE_MISSING");
    return null;
  }
  const active=publicationSchema.parse(row.active);
  if(active.id!=="active"||active.tenantId!==tenantId||active.revision!==active.ontology.revision||
    digest(active.ontology)!==active.digest||row.head_id!==String(active.revision))
    throw Error("REPRESENTATION_ACTIVE_INVALID");
  if(!row.historical||digest(row.historical)!==digest({...active,id:String(active.revision)}))
    throw Error("REPRESENTATION_HISTORY_DRIFT");
  return verifyPublicationProof(active,row,tenantId);
}

type EventProof=Pick<ProofRow,"event"|"primary"|"primary_count"|"revoked">;
function verifyPublicationProof(record:Publication,row:EventProof,tenantId:string){
  if(!row.event||!row.primary||String(row.primary_count)!=="1"||digest(row.primary)!==digest(row.event)||row.revoked)
    throw Error("REPRESENTATION_PUBLICATION_UNVERIFIED");
  const event=eventEnvelopeSchema.parse(row.event);
  if(event.id!==record.eventId||event.tenantId!==tenantId||event.type!=="ui.representation.published"||
    event.actorKind!=="human"||event.causalKind!=="root"||event.actorId!==event.owner||
    event.correlationId!=="representation:"+record.digest||event.causationId!==undefined||
    event.source.kind!=="context"||event.source.id!=="representation-ontology")
    throw Error("REPRESENTATION_PUBLICATION_UNVERIFIED");
  const expected={revision:record.revision,lexiconRevision:record.ontology.lexicon.revision,manifestDigest:record.digest,approvalId:record.approvalId};
  if(digest(payloadSchemas["ui.representation.published"].parse(event.payload))!==digest(expected))
    throw Error("REPRESENTATION_PUBLICATION_UNVERIFIED");
  return {...record,publisherActorId:event.actorId!};
}

/** Historical evidence is not a current authorization. No fallback to active. */
export async function readHistoricalRepresentation(db:Pick<Store,"rawQuery">,tenantId:string,requestedRevision:number){
  id.parse(tenantId);revision.parse(requestedRevision);
  const [row]=await db.rawQuery<EventProof & {historical:unknown}>(`
    SELECT h.data AS historical,e.event,p.data AS primary,COALESCE(p.n,0)::text AS primary_count,
      EXISTS(SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=$1 AND r.source IN (h.data->>'eventId',h.data->>'approvalId')) AS revoked
    FROM records h
    LEFT JOIN cognition_v2_events e ON e.tenant=h.owner AND e.event_id=h.data->>'eventId'
    LEFT JOIN LATERAL (
      SELECT data,count(*) OVER() AS n FROM records
      WHERE kind='system-events' AND id=h.data->>'eventId' AND data->>'tenantId'=h.owner LIMIT 1
    ) p ON true
    WHERE h.owner=$1 AND h.kind='representation-revisions' AND h.id=$2`,[tenantId,String(requestedRevision)]);
  if(!row||row.revoked)return null;
  const record=publicationSchema.parse(row.historical);
  if(record.id!==String(requestedRevision)||record.tenantId!==tenantId||record.revision!==requestedRevision||
    record.ontology.revision!==requestedRevision||digest(record.ontology)!==record.digest)
    throw Error("REPRESENTATION_HISTORY_DRIFT");
  return verifyPublicationProof(record,row,tenantId);
}

function validateSuccessor(previous:RepresentationOntology,next:RepresentationOntology){
  if(next.revision<=previous.revision)throw Error("REPRESENTATION_REVISION_CONFLICT");
  if(next.lexicon.revision<previous.lexicon.revision||
    (next.lexicon.revision===previous.lexicon.revision&&digest(next.lexicon)!==digest(previous.lexicon)))
    throw Error("REPRESENTATION_LEXICON_REVISION_CONFLICT");
  const prior=new Map(previous.surfaces.map(s=>[semanticKey(s.identity),s]));
  for(const surface of next.surfaces){
    const old=prior.get(semanticKey(surface.identity));
    if(old&&old.revision===surface.revision&&digest(old)!==digest(surface))
      throw Error("REPRESENTATION_SURFACE_REVISION_CONFLICT");
  }
}

export class RepresentationPublication {
  constructor(private readonly db:Store, private readonly bus:EventBus,
    private readonly assertApproved:(scope:Scope,approvalId:string,manifestDigest:string)=>Promise<void>) {}
  async publish(rawScope:Scope,raw:unknown,rawApprovalId:string,approvedDigest:string){
    const scope=scopeSchema.parse(rawScope),approvalId=id.parse(rawApprovalId);
    const checkScope=()=>{
      const current=currentTenantScope();
      if(!current||current.tenantId!==scope.tenantId||current.actorId!==scope.actorId)
        throw Error("REPRESENTATION_SCOPE_DENIED");
    };
    const approve=async()=>{
      checkScope();
      await this.assertApproved({...scope},approvalId,manifestDigest);
      checkScope();
    };
    checkScope();
    const ontology=representationOntologySchema.parse(raw);
    const manifestDigest=digest(ontology);
    if(manifestDigest!==hash.parse(approvedDigest))throw Error("REPRESENTATION_APPROVAL_BINDING_INVALID");
    if(this.db.inTransaction)throw Error("REPRESENTATION_OUTER_TRANSACTION_UNSUPPORTED");
    if(!this.bus.usesTransactionStore(this.db))throw Error("REPRESENTATION_TRANSACTION_STORE_MISMATCH");
    await approve();
    const result=await this.db.transaction(async tx=>{
      await tx.nextSequence(scope.tenantId,"representation-publication-lock");
      await approve();
      const active=await readActiveRepresentation(tx,scope.tenantId);
      if(active){
        if(active.revision===ontology.revision&&active.digest===manifestDigest){
          if(active.approvalId!==approvalId||active.publisherActorId!==scope.actorId)
            throw Error("REPRESENTATION_REPLAY_BINDING_INVALID");
          await approve();
          return {eventId:active.eventId,digest:manifestDigest,revision:active.revision};
        }
        validateSuccessor(active.ontology,ontology);
      }
      const event=await this.bus.emit(scope.actorId,"ui.representation.published",
        {kind:"context",id:"representation-ontology"},
        {revision:ontology.revision,lexiconRevision:ontology.lexicon.revision,manifestDigest,approvalId},
        {tenantId:scope.tenantId,actorId:scope.actorId,actorKind:"human",correlationId:"representation:"+manifestDigest,causal:{kind:"root"}});
      if(!event.id||!event.pendingCommit||event.error||event.tenantId!==scope.tenantId)
        throw Error("REPRESENTATION_EVENT_NOT_STAGED");
      const record:Publication={id:String(ontology.revision),tenantId:scope.tenantId,revision:ontology.revision,
        digest:manifestDigest,ontology,eventId:event.id,approvalId};
      if(!await tx.insertIfAbsent(scope.tenantId,"representation-revisions",record))throw Error("REPRESENTATION_REVISION_EXISTS");
      await tx.put(scope.tenantId,"representation-ontologies",{...record,id:"active"});
      const stored=await readActiveRepresentation(tx,scope.tenantId);
      if(!stored||stored.digest!==manifestDigest||stored.eventId!==event.id||stored.publisherActorId!==scope.actorId)
        throw Error("REPRESENTATION_PUBLICATION_READBACK_INVALID");
      await approve();
      return {eventId:event.id,digest:manifestDigest,revision:ontology.revision};
    });
    return {...result,authority:"none" as const};
  }
}
