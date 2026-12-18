import { createHash } from "node:crypto";
import { z } from "zod";
import { actorIdSchema, cognitionComponentSchema } from "../../packages/domain/src/actors/manifest.ts";

const sourceSchema=z.strictObject({
  identityId:actorIdSchema,ref:actorIdSchema,path:z.string().min(1),
  gitBlob:z.string().regex(/^[a-f0-9]{40}$/),
  classification:z.literal("professional"),status:z.literal("pending-review"),
});
const manifestSchema=z.strictObject({
  tenantId:z.literal("agntia"),authority:z.literal("none"),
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
    if(!/^(docs\/operaciones\/agentes\/|docs\/agentes\/expedientes\/)/.test(s.path)||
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
