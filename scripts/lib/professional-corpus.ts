import { createHash } from "node:crypto";
import { z } from "zod";
import { actorIdSchema, cognitionComponentSchema } from "../../packages/domain/src/actors/manifest.ts";

const sourceSchema=z.strictObject({
  identityId:actorIdSchema,ref:actorIdSchema,path:z.string().min(1),
  gitBlob:z.string().regex(/^[a-f0-9]{40}$/),
  classification:z.literal("professional"),status:z.literal("pending-review"),
});
const manifestSchema=z.strictObject({
  tenantId:actorIdSchema,authority:z.literal("none"),
  status:z.literal("pending-review-not-indexed"),
  sources:z.array(sourceSchema).min(1).max(100),notes:z.string(),
});

/** Pure preflight: exact source bytes and candidate native cognition component.
 * Neither a binding nor an approval. No writes, embeddings or publication. */
export async function prepareProfessionalCorpus(raw:unknown, identityId:string,
  cognition:unknown, read:(path:string)=>Promise<Uint8Array>) {
  const manifest=manifestSchema.parse(raw);
  actorIdSchema.parse(identityId);
  const component=cognitionComponentSchema.parse(cognition);
  const sources=manifest.sources.filter(s=>s.identityId===identityId);
  if(!sources.length)throw Error("PROFESSIONAL_CORPUS_EMPTY");
  if(new Set(manifest.sources.map(s=>s.ref)).size!==manifest.sources.length)
    throw Error("PROFESSIONAL_CORPUS_DUPLICATE");
  const documents=[];
  for(const s of sources){
    if(!/^docs\/(?:operaciones\/agentes\/|agentes\/expedientes\/|manual\/resources\/professional-corpus\/)/.test(s.path)||
       s.path.split("/").some(part=>part===".."||part==="."||!part)||s.path.includes("\\"))
      throw Error("PROFESSIONAL_CORPUS_PATH");
    const bytes=Buffer.from(await read(s.path));
    if(!bytes.length||bytes.length>2_000_000)throw Error("PROFESSIONAL_CORPUS_SIZE");
    const blob=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
    if(blob!==s.gitBlob)throw Error("PROFESSIONAL_CORPUS_DRIFT");
    const text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
    if(!text.trim())throw Error("PROFESSIONAL_CORPUS_EMPTY");
    documents.push({...s,text,contentDigest:createHash("sha256").update(bytes).digest("hex")});
  }
  const candidate=cognitionComponentSchema.parse({...component,
    knowledgeRefs:[...new Set([...component.knowledgeRefs,...sources.map(s=>s.ref)])]});
  return {tenantId:manifest.tenantId,identityId,authority:"none" as const,
    status:"pending-review" as const,cognition:candidate,documents};
}

/** Index one reviewed candidate using the existing RagService. Approval must
 * cover the exact content and destination BEFORE any external embedding call.
 * The returned binding is a draft: registration requires separate approval
 * over the actual indexed version. No production caller is installed here. */
export async function ingestReviewedProfessionalDocument(
  corpus:Awaited<ReturnType<typeof prepareProfessionalCorpus>>,
  ref:string,
  identity:Pick<import("../../packages/domain/src/cognition-v2.ts").CognitiveIdentity,"tenantId"|"actorId"|"owner">,
  rawScope:import("../../apps/server/src/engine/cognition/v2/professional-rag-scope.ts").ProfessionalRagScope,
  declaredRefs:readonly string[],
  rag:Pick<import("../../apps/server/src/engine/rag.ts").RagService,"ingestSource"|"source">,
  assertApproved:(payload:{tenantId:string;digest:string})=>Promise<void>,
  assertCurrent:()=>Promise<void>,
) {
  const {professionalRagScopeSchema}=await import("../../apps/server/src/engine/cognition/v2/professional-rag-scope.ts");
  const {preparedRagSourceVersion}=await import("../../apps/server/src/engine/cognition/v2/rag.ts");
  const {digest}=await import("../../apps/server/src/engine/cognition/v2/storage.ts");
  const {chunkText}=await import("../../apps/server/src/engine/rag.ts");
  const scope=professionalRagScopeSchema.parse(rawScope);
  if(scope.tenantId!==identity.tenantId||scope.actorId!==identity.actorId||
     scope.tenantId!==corpus.tenantId||scope.identityId!==corpus.identityId||
     !declaredRefs.includes(ref)||!corpus.cognition.knowledgeRefs.includes(ref))
    throw Error("PROFESSIONAL_CORPUS_SCOPE");
  const candidates=corpus.documents.filter(d=>d.ref===ref&&d.identityId===scope.identityId);
  if(candidates.length!==1)throw Error("PROFESSIONAL_CORPUS_REFERENCE");
  const doc=candidates[0]!;
  const bytes=Buffer.from(doc.text,"utf8");
  if(createHash("sha256").update(bytes).digest("hex")!==doc.contentDigest)
    throw Error("PROFESSIONAL_CORPUS_DRIFT");
  const sourceId="professional:"+digest(["professional-corpus-v1",scope.tenantId,scope.identityId,ref,doc.contentDigest]);
  const proof={tenantId:scope.tenantId,digest:digest(["professional-ingest-v1",scope,identity.owner,ref,sourceId,doc.contentDigest])};
  await assertCurrent();
  await assertApproved(proof);
  const expectedContentDigest=createHash("sha256").update(doc.text.trim()).digest("hex");
  let source=await rag.source(identity.owner,sourceId);
  const chunks=Math.max(1,chunkText(doc.text).length);
  if(chunks>1000)throw Error("PROFESSIONAL_CORPUS_CHUNK_BUDGET");
  if(source && (source.contentDigest!==expectedContentDigest||source.revision!==doc.contentDigest||
    source.sourceId!==sourceId||source.id!==sourceId||source.status!=="indexed"||source.chunks!==chunks))
    throw Error("PROFESSIONAL_CORPUS_SOURCE_CONFLICT");
  if(!source){
    await assertCurrent();
    await assertApproved(proof);
    source=await rag.ingestSource(identity.owner,{sourceId,sourceName:doc.path,kind:"upload",revision:doc.contentDigest},doc.text,chunks);
  }
  await assertCurrent();
  await assertApproved(proof);
  if(source.status!=="indexed"||source.id!==sourceId||source.sourceId!==sourceId||
     source.contentDigest!==expectedContentDigest||source.revision!==doc.contentDigest||source.chunks!==chunks)
    throw Error("PROFESSIONAL_CORPUS_INDEX_MISMATCH");
  return {ref,tenantId:scope.tenantId,identityId:scope.identityId,documentId:sourceId,
    revision:1,status:"indexed" as const,verified:true,classification:"professional" as const,
    sourceVersion:preparedRagSourceVersion(source),publicationId:scope.publicationId,publicationDigest:scope.publicationDigest};
}
