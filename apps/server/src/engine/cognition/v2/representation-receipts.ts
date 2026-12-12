import { z } from "zod";
import type { Store } from "../../../db.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { semanticIdentitySchema, semanticKey } from "../../../../../../packages/domain/src/semantic-lexicon.ts";
import { discoverRepresentations } from "../../../../../../packages/domain/src/representation-ontology.ts";
import { representationRequestSchema, type RepresentationSelection } from "./representation-selection.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import { readActiveRepresentation,readHistoricalRepresentation } from "./representation-publication.ts";
import { digest } from "./storage.ts";

const id=z.string().min(1).max(200).refine(s=>s.trim().length>0);
const hash=z.string().regex(/^[a-f0-9]{64}$/);
const revision=z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const originSchema=z.strictObject({threadId:id,runId:id,inputEventId:id});
type Origin=z.infer<typeof originSchema>;
type Journal=Pick<HumanTurnJournal,"resolve">;
const provenanceSchema=z.strictObject({
  tenantId:id,actorId:id,publicationEventId:id,manifestDigest:hash,
  lexiconRevision:revision,ontologyRevision:revision,target:semanticIdentitySchema,surface:semanticIdentitySchema,
  surfaceRevision:id,mode:z.enum(["static","adaptive","served"]),selectionRule:z.literal("ordered-mode-semantic-key-v1"),
  capability:z.strictObject({id,version:id,digest:hash,bundle:z.strictObject({revision,publicationDigest:hash.nullable()}).nullable()}).nullable(),
  actor:z.strictObject({personaId:id,profileDigest:hash,publicationDigest:hash,activationRevision:revision,
    activationReceiptId:id,professionalContextDigest:hash}).nullable(),
  requestDigest:hash,truncated:z.literal(false),
});
const receiptSchema=z.strictObject({
  schemaVersion:z.literal("2.0"),id:hash,tenantId:id,actorId:id,origin:originSchema,originDigest:hash,
  policyRevision:id,request:representationRequestSchema,provenance:provenanceSchema,decisionDigest:hash,
  kind:z.literal("selection"),authority:z.literal("none"),
});
type Receipt=z.infer<typeof receiptSchema>;
type ReceiptSummary={id:string;decisionDigest:string;kind:"selection";publicationState?:"current-revision"|"historical-revision";authorization?:"not-revalidated"};
async function resolveOrigin(journal:Journal,identity:CognitiveIdentity,origin:Origin){
  const event=await journal.resolve(identity,origin.threadId,origin.inputEventId);
  if(!event||event.id!==origin.inputEventId||event.tenantId!==identity.tenantId||
    event.actorId!==identity.actorId||event.owner!==identity.owner||event.payload.threadId!==origin.threadId||
    event.payload.runId!==origin.runId)throw Error("REPRESENTATION_ORIGIN_DENIED");
  return event;
}
async function revoked(db:Store,tenantId:string,ids:string[]){
  const rows=await db.rawQuery("SELECT source FROM cognition_v2_revocations WHERE tenant=$1 AND source=ANY($2::text[]) LIMIT 1",[tenantId,ids]);
  return rows.length>0;
}
function verifyReceipt(raw:unknown,physicalId:string,identity:CognitiveIdentity,origin:Origin,originDigest:string){
  const parsed=receiptSchema.safeParse(raw);
  if(!parsed.success)throw Error("REPRESENTATION_RECEIPT_INVALID");
  const record=parsed.data;
  const {id:receiptId,...evidence}=record,p=record.provenance;
  if(physicalId!==receiptId||digest(evidence)!==receiptId||digest(p)!==record.decisionDigest||
    record.tenantId!==identity.tenantId||record.actorId!==identity.actorId||
    p.tenantId!==identity.tenantId||p.actorId!==identity.actorId||
    digest(record.origin)!==digest(origin)||record.originDigest!==originDigest||
    digest(record.request)!==p.requestDigest||semanticKey(record.request.target)!==semanticKey(p.target)||
    !record.request.modes.includes(p.mode)||
    (record.request.preferred&&semanticKey(record.request.preferred)!==semanticKey(p.surface))||
    (p.target.family==="capability"?p.capability?.id!==p.target.key:p.capability!==null)||
    (p.target.family==="actor"?!p.actor:p.actor!==null))
    throw Error("REPRESENTATION_RECEIPT_INVALID");
  return record;
}
async function publicationFor(db:Store,record:Receipt){
  const p=record.provenance;
  const publication=await readHistoricalRepresentation(db,record.tenantId,p.ontologyRevision);
  if(!publication)return null;
  if(publication.eventId!==p.publicationEventId||publication.digest!==p.manifestDigest||
    publication.ontology.lexicon.revision!==p.lexiconRevision)
    throw Error("REPRESENTATION_RECEIPT_PUBLICATION_MISMATCH");
  const discovered=discoverRepresentations(publication.ontology,p.target);
  const matches=discovered.surfaces.filter(s=>semanticKey(s.identity)===semanticKey(p.surface)&&s.revision===p.surfaceRevision&&s.mode===p.mode);
  if(matches.length!==1||discovered.surfaces.length>50)throw Error("REPRESENTATION_RECEIPT_SURFACE_MISMATCH");
  return {publication,surface:matches[0]!};
}
async function receiptRevoked(db:Store,record:Receipt){
  return revoked(db,record.tenantId,[record.id,record.origin.inputEventId,record.provenance.publicationEventId,
    ...(record.provenance.actor?[record.provenance.actor.activationReceiptId]:[])]);
}

/** Historical metadata only. A matching active revision is not current policy,
 * target availability, delivery, rendering or execution evidence. */
export async function readRepresentationReceipts(db:Store,rawIdentity:CognitiveIdentity,rawOrigin:Origin,journal?:Journal){
  const identity=cognitiveIdentitySchema.parse(rawIdentity),origin=originSchema.parse(rawOrigin);
  if(!journal)throw Error("REPRESENTATION_ORIGIN_READER_REQUIRED");
  const human=await resolveOrigin(journal,identity,origin),originDigest=digest(human);
  const rows=await db.rawQuery<{id:string;data:Record<string,unknown>}>(
    "SELECT id,data FROM records WHERE owner=$1 AND kind='representation-receipts' AND data->>'actorId'=$2 AND data->'origin'->>'threadId'=$3 AND data->'origin'->>'runId'=$4 AND data->'origin'->>'inputEventId'=$5 ORDER BY id LIMIT 21",
    [identity.tenantId,identity.actorId,origin.threadId,origin.runId,origin.inputEventId]);
  const active=rows.length?await readActiveRepresentation(db,identity.tenantId):null;
  const receipts:ReceiptSummary[]=[];
  const accepted:Receipt[]=[];
  let incomplete=rows.length>20;
  for(const {id:physicalId,data} of rows.slice(0,20)){
    if(data.schemaVersion===undefined){
      // Old records do not retain the request or exact origin digest. Never
      // upgrade them by reconstructing a request or asserting current proof.
      const {id:legacyId,...body}=data;
      if(legacyId!==physicalId||digest(body)!==physicalId||data.tenantId!==identity.tenantId||
        data.actorId!==identity.actorId||digest(data.origin)!==digest(origin)||data.kind!=="selection"||data.authority!=="none"||
        !data.provenance||digest(data.provenance)!==data.decisionDigest)throw Error("REPRESENTATION_RECEIPT_INVALID");
      incomplete=true;continue;
    }
    const record=verifyReceipt(data,physicalId,identity,origin,originDigest);
    if(await receiptRevoked(db,record)){incomplete=true;continue;}
    const proof=await publicationFor(db,record);
    if(!proof){incomplete=true;continue;}
    const current=await db.get(identity.tenantId,"representation-receipts",record.id);
    if(!current||digest(current)!==digest(data))throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
    if(await receiptRevoked(db,record)||!await publicationFor(db,record)){incomplete=true;continue;}
    accepted.push(record);
    receipts.push({id:record.id,decisionDigest:record.decisionDigest,kind:"selection",
      publicationState:active?.eventId===proof.publication.eventId?"current-revision":"historical-revision",
      authorization:"not-revalidated"});
  }
  if(rows.length&&digest(await readActiveRepresentation(db,identity.tenantId))!==digest(active))
    throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
  if(digest(await resolveOrigin(journal,identity,origin))!==originDigest)throw Error("REPRESENTATION_ORIGIN_CHANGED_RETRY");
  for(const record of accepted){
    const stored=await db.get(identity.tenantId,"representation-receipts",record.id);
    if(!stored||digest(stored)!==digest(record)||await receiptRevoked(db,record)||!await publicationFor(db,record))
      throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
  }
  return {receipts,truncated:incomplete};
}
export class RepresentationReceipts {
  constructor(private readonly db:Store,private readonly selection:RepresentationSelection,
    private readonly journal:HumanTurnJournal) {}
  async selectAndRecord(rawIdentity:CognitiveIdentity,rawOrigin:Origin,rawRequest:unknown){
    const identity=cognitiveIdentitySchema.parse(rawIdentity),origin=originSchema.parse(rawOrigin);
    const request=representationRequestSchema.parse(rawRequest);
    const scope=()=>{
      const current=currentTenantScope();
      if(!current||current.tenantId!==identity.tenantId||current.actorId!==identity.actorId)
        throw Error("REPRESENTATION_SCOPE_DENIED");
    };
    scope();
    if(this.db.inTransaction)throw Error("REPRESENTATION_RECEIPT_OUTER_TRANSACTION_UNSUPPORTED");
    const human=await resolveOrigin(this.journal,identity,origin),originDigest=digest(human);
    const verify=async()=>{
      scope();
      if(digest(await resolveOrigin(this.journal,identity,origin))!==originDigest)
        throw Error("REPRESENTATION_ORIGIN_CHANGED_RETRY");
    };
    return this.db.transaction(async tx=>{
      // Same existing tenant publication lock. No new event stream or lock namespace.
      await tx.nextSequence(identity.tenantId,"representation-publication-lock");
      await verify();
      const decision=await this.selection.select(identity,request);
      if(!decision)return null;
      const evidence={schemaVersion:"2.0" as const,tenantId:identity.tenantId,actorId:identity.actorId,origin,originDigest,
        policyRevision:identity.policyRevision,request,provenance:decision.provenance,decisionDigest:decision.decisionDigest,
        kind:"selection" as const,authority:"none" as const};
      const id=digest(evidence),record=verifyReceipt({id,...evidence},id,identity,origin,originDigest);
      const proof=await publicationFor(tx,record);
      const active=await readActiveRepresentation(tx,identity.tenantId);
      if(!proof||!active||active.eventId!==proof.publication.eventId||digest(proof.surface)!==digest(decision.surface)||
        decision.authority!=="none"||await receiptRevoked(tx,record))throw Error("REPRESENTATION_RECEIPT_PUBLICATION_MISMATCH");
      if(!await tx.insertIfAbsent(identity.tenantId,"representation-receipts",record)){
        const stored=await tx.get(identity.tenantId,"representation-receipts",id);
        if(!stored||digest(stored)!==digest(record))throw Error("REPRESENTATION_RECEIPT_CONFLICT");
      }
      await verify();
      const current=await this.selection.select(identity,request);
      if(!current||digest(current)!==digest(decision))throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
      if(await receiptRevoked(tx,record)||!await publicationFor(tx,record)||
        digest(await readActiveRepresentation(tx,identity.tenantId))!==digest(active))
        throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
      await verify();
      return {...decision,receiptId:id};
    });
  }
}
