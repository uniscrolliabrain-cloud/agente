import { z } from "zod";
import { resolvePublishedKnowledgeReferences } from "../../agents/personas/actor-knowledge.ts";
import { digest } from "./storage.ts";
import { preparedRagSourceVersion, type PreparedRagPort, type ProfessionalRagPin } from "./rag.ts";
import { professionalRagScopeSchema, type ProfessionalRagScope } from "./professional-rag-scope.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";

const hash=z.string().regex(/^[a-f0-9]{64}$/);
const bindingSchema=z.strictObject({
  ref:z.string().min(1).max(200),tenantId:z.string().min(1).max(200),identityId:z.string().min(1).max(200),
  documentId:z.string().min(1).max(200),revision:z.number().int().positive(),
  status:z.enum(["indexed","retired","pending"]),verified:z.boolean(),
  classification:z.enum(["professional","company-policy","identity","narrative"]),
  sourceVersion:hash,publicationId:hash,publicationDigest:hash,
});

/** Trusted host supplies authorized bindings, not browser data. This adapter does
 * not issue approvals, register documents, or expand the underlying RAG ACL. */
export async function resolveProfessionalRagPins(
  identity:Pick<CognitiveIdentity,"tenantId"|"actorId"|"owner">, rawScope:ProfessionalRagScope, declaredRefs:readonly string[],
  rawBindings:readonly unknown[], rag:Pick<PreparedRagPort,"source">,
  assertCurrent:()=>Promise<void>,
):Promise<ProfessionalRagPin[]> {
  const scope=professionalRagScopeSchema.parse(rawScope);
  if(scope.tenantId!==identity.tenantId||scope.actorId!==identity.actorId||rawBindings.length>10000)
    throw Error("RAG_PROFESSIONAL_SCOPE");
  await assertCurrent();
  const bindings=rawBindings.map(raw=>bindingSchema.parse(raw));
  for(const b of bindings){
    if(b.tenantId!==scope.tenantId||b.identityId!==scope.identityId||
       b.publicationId!==scope.publicationId||b.publicationDigest!==scope.publicationDigest)
      throw Error("RAG_PROFESSIONAL_BINDING_SCOPE");
  }
  const metadata=bindings.map(({sourceVersion,publicationId,publicationDigest,...rest})=>rest);
  const {resolved}=resolvePublishedKnowledgeReferences(scope.tenantId,scope.identityId,declaredRefs,metadata);
  const pins=new Map<string,ProfessionalRagPin>();
  for(const entry of resolved){
    const binding=bindings.find(b=>b.ref===entry.ref)!;
    const source=await rag.source(identity.owner,entry.documentId);
    if(!source||source.id!==entry.documentId||source.sourceId!==entry.documentId||source.status!=="indexed"||
       preparedRagSourceVersion(source)!==binding.sourceVersion)continue;
    pins.set(source.id,{sourceId:source.id,sourceVersion:binding.sourceVersion});
  }
  await assertCurrent();
  return [...pins.values()].sort((a,b)=>a.sourceId.localeCompare(b.sourceId));
}

/** Read-only adapter for the existing records store. Only the trusted publication
 * workflow may write this kind; no generic CRUD or browser write endpoint.
 * Rows are owner-specific, not tenant-wide grants. No rows means no pins.
 * The writer/approval workflow must be certified before enabling this port. */
export function createProfessionalRagBindingReader(db: Pick<import("../../../db.ts").Store,"select">) {
  return async (identity:Pick<CognitiveIdentity,"tenantId"|"actorId"|"owner">, rawScope:ProfessionalRagScope, refs:readonly string[]):Promise<readonly unknown[]> => {
    const scope=professionalRagScopeSchema.parse(rawScope);
    if(scope.tenantId!==identity.tenantId||scope.actorId!==identity.actorId||refs.length>100)
      throw Error("RAG_PROFESSIONAL_SCOPE");
    if(!refs.length)return [];
    const rows=await db.select<{binding:unknown}>(`
      SELECT data->'binding' AS binding FROM records
      WHERE owner=$1 AND kind='actor-professional-rag-bindings'
        AND data->>'actorId'=$2 AND data->>'owner'=$3
        AND data->'binding'->>'publicationId'=$4
        AND data->'binding'->>'identityId'=$5
        AND data->'binding'->>'ref'=ANY($6::text[])
      ORDER BY id LIMIT 101`,[scope.tenantId,identity.actorId,identity.owner,scope.publicationId,scope.identityId,[...refs]]);
    if(rows.length>100)throw Error("RAG_PROFESSIONAL_BINDING_BUDGET");
    return rows.map(row=>bindingSchema.parse(row.binding));
  };
}

export function professionalRagBindingDigest(scope: ProfessionalRagScope, owner: string, rawBinding: unknown): string {
  return digest(["professional-rag-binding-approval-v1", professionalRagScopeSchema.parse(scope), owner, bindingSchema.parse(rawBinding)]);
}

/** Internal publication adapter. The caller must supply a trusted governance
 * verifier binding the exact document, owner, source version and activation.
 * Not an HTTP handler and not enabled by default. */
export async function registerProfessionalRagBinding(
  db: import("../../../db.ts").Store,
  identity:Pick<CognitiveIdentity,"tenantId"|"actorId"|"owner">, rawScope:ProfessionalRagScope,
  declaredRefs:readonly string[], rawBinding:unknown,
  rag:Pick<PreparedRagPort,"source">,
  approvalId:string,
  assertApproved:(proof:{tenantId:string;approvalId:string;digest:string},tx:import("../../../db.ts").Store)=>Promise<void>,
  assertCurrent:()=>Promise<void>,
) {
  const scope=professionalRagScopeSchema.parse(rawScope);
  const binding=bindingSchema.parse(rawBinding);
  if(!approvalId.trim()||!binding.documentId.startsWith("professional:")||
    binding.classification!=="professional"||!declaredRefs.includes(binding.ref))
    throw Error("RAG_BINDING_PUBLICATION_DENIED");
  const id=digest(["professional-rag-binding-v1",scope.tenantId,identity.actorId,identity.owner,scope.publicationId,binding.ref]);
  const proof={tenantId:scope.tenantId,approvalId,digest:professionalRagBindingDigest(scope,identity.owner,binding)};
  return db.transaction(async tx=>{
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["actor-publication:"+scope.tenantId]);
    await assertApproved(proof,tx);
    const pins=await resolveProfessionalRagPins(identity,scope,declaredRefs,[binding],rag,assertCurrent);
    if(pins.length!==1||pins[0]?.sourceId!==binding.documentId)throw Error("RAG_BINDING_SOURCE_UNAVAILABLE");
    const row={id,actorId:identity.actorId,owner:identity.owner,binding,approvalId,approvalDigest:proof.digest};
    const prior=await tx.get(scope.tenantId,"actor-professional-rag-bindings",id);
    if(prior){
      if(digest(prior)!==digest(row))throw Error("RAG_BINDING_CONFLICT");
    }else if(!await tx.insertIfAbsent(scope.tenantId,"actor-professional-rag-bindings",row))
      throw Error("RAG_BINDING_CONFLICT");
    await assertCurrent();
    await assertApproved(proof,tx);
    return {id,sourceId:binding.documentId,sourceVersion:binding.sourceVersion};
  });
}
