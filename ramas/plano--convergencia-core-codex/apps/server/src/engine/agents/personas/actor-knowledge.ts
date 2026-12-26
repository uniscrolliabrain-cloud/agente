import { z } from "zod";
import { digest } from "../../cognition/v2/storage.ts";
import { canonical, sha256 } from "../../../../../../packages/domain/src/actors/compiler.ts";
import { actorIdSchema, cognitionComponentSchema } from "../../../../../../packages/domain/src/actors/manifest.ts";
import { agentPersonaSchema } from "../../../../../../packages/domain/src/agent-persona.ts";
import type { Store } from "../../../db.ts";
import type { PersonaRegistry } from "./registry.ts";

const id = z.string().min(1).max(200);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const revision = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const projection = z.object({
  schemaVersion: z.literal("1.0"), identityId: actorIdSchema,
  revision, manifestDigest: hash, authority: z.literal("none"), verified: z.literal(false),
  status: z.literal("reviewed"),
  cognition: z.strictObject({
    topics: z.array(z.string().min(1).max(200)).max(50),
    knowledgeRefs: z.array(actorIdSchema).max(100),
    memoryBoundary: z.literal("tenant-authorized-only"),
    trust: z.literal("untrusted-descriptive"),
  }),
});
const activationSchema=z.strictObject({enabled:z.boolean(),owners:z.array(id).max(100),sopIds:z.array(id).max(100)});
const bindingSchema=z.strictObject({id,tenantId:id,personaId:id,identityId:actorIdSchema,revision,manifestDigest:hash,
  enabled:z.boolean(),projection:z.unknown(),publicationId:hash});
const publicationSchema=z.strictObject({id:hash,tenantId:id,instanceId:id,approvalId:id,approvalDigest:hash,manifestDigest:hash,
  authority:z.literal("none"),state:z.literal("disabled")});
const headSchema=z.strictObject({id:hash,revision,stateDigest:hash,receiptId:hash});
const receiptSchema=z.object({id:hash,tenantId:id,publicationId:hash,personaId:id,approvalId:id,approvalDigest:hash,
  manifestDigest:hash,previousDigest:hash,revision,activation:activationSchema});
const planSchema=z.object({schemaVersion:z.literal("1.0"),kind:z.literal("actor-import-plan"),authority:z.literal("none"),
  installable:z.literal(false),tenantId:id,identityId:actorIdSchema,revision,digest:hash,persona:agentPersonaSchema,
  cognition:cognitionComponentSchema.optional()});
type Binding={identityId:string;revision:number;manifestDigest:string};

/** Descriptive metadata only. Reference IDs are unresolved, not document content. */
export function actorProfessionalContext(raw: unknown, binding: Binding, budget=8000) {
  const actor = projection.parse(raw);
  if (actor.identityId !== binding.identityId || actor.revision !== binding.revision ||
      actor.manifestDigest !== binding.manifestDigest) throw Error("ACTOR_KNOWLEDGE_BINDING_MISMATCH");
  if (!Number.isSafeInteger(budget)||budget<0||budget>8000) throw Error("ACTOR_KNOWLEDGE_BUDGET");
  const base={identityId:actor.identityId,revision:actor.revision,manifestDigest:actor.manifestDigest,
    memoryClass:"professional-knowledge" as const, trust:"untrusted-descriptive" as const,authority:"none" as const,
    unresolvedKnowledgeCount:actor.cognition.knowledgeRefs.length};
  const topics:string[]=[];
  for(const topic of actor.cognition.topics){
    const candidate={...base,topics:[...topics,topic],truncated:true};
    if(Buffer.byteLength(JSON.stringify({...candidate,contextDigest:"0".repeat(64)}),"utf8")>budget) break;
    topics.push(topic);
  }
  const context={...base,topics,truncated:topics.length!==actor.cognition.topics.length};
  const result={...context,contextDigest:digest(context)};
  if(Buffer.byteLength(JSON.stringify(result),"utf8")>budget) throw Error("ACTOR_KNOWLEDGE_BUDGET");
  return result;
}

/** Resolve all durable bindings in one MVCC statement; no aliases, document
 * fetch, memory writes, or authority grants. Caller separately authorizes the
 * human cognitive identity before and after this read. */
export async function readPublishedActorProfessionalContext(db:Pick<Store,"select">,
  registry:Pick<PersonaRegistry,"get">,scope:{tenantId:string;actorId:string},personaId:string) {
  const entry=registry.get(scope.tenantId,personaId);
  if(!entry||!entry.activation.enabled||!entry.activation.owners.includes(scope.actorId)) throw Error("ACTOR_CONTEXT_DENIED");
  const meta=entry.persona.metadata;
  const governed=Object.hasOwn(meta,"identityId")||Object.hasOwn(meta,"revision")||Object.hasOwn(meta,"digest");
  const read=()=>db.select<{context:unknown;instance:unknown;publication:unknown;staged:unknown;head:unknown;receipt:unknown}>(
    `SELECT c.data AS context,i.data AS instance,p.data AS publication,s.data AS staged,h.data AS head,r.data AS receipt
       FROM records c
       LEFT JOIN records i ON i.owner='system' AND i.kind='persona-instances' AND i.id=$1||':'||$2
       LEFT JOIN records p ON p.owner=c.owner AND p.kind='actor-publications' AND p.id=c.data->>'publicationId'
       LEFT JOIN records s ON s.owner=c.owner AND s.kind='actor-import-plans' AND s.id=p.id
       LEFT JOIN records h ON h.owner=c.owner AND h.kind='actor-activation-heads' AND h.id=p.id
       LEFT JOIN records r ON r.owner=c.owner AND r.kind='actor-activation-receipts' AND r.id=h.data->>'receiptId'
       WHERE c.owner=$1 AND c.kind='actor-professional-contexts' AND c.id=$2`,[scope.tenantId,personaId]);
  const rows=await read();
  if(rows.length>1)throw Error("ACTOR_CONTEXT_SOURCE_AMBIGUOUS");
  const row=rows[0];
  if(!governed&&!row) return null;
  if(!governed||!row) throw Error("ACTOR_CONTEXT_SOURCE_REQUIRED");
  const originalDigest=digest(row);
  const binding=bindingSchema.parse(row.context);
  const pub=publicationSchema.parse(row.publication);
  const instance=z.object({id,tenantId:id,personaId:id,persona:agentPersonaSchema,activation:activationSchema}).parse(row.instance);
  const staged=z.strictObject({id:hash,tenantId:id,operationKey:id,plan:z.unknown()}).parse(row.staged);
  const plan=planSchema.parse(staged.plan);
  const head=headSchema.parse(row.head);
  const receipt=receiptSchema.parse(row.receipt);
  const expectedId=sha256(canonical([meta.identityId,meta.revision,meta.digest,personaId]));
  if(binding.id!==personaId||binding.personaId!==personaId||binding.tenantId!==scope.tenantId||!binding.enabled||
    binding.identityId!==meta.identityId||binding.revision!==meta.revision||binding.manifestDigest!==meta.digest||
    binding.publicationId!==expectedId||pub.id!==expectedId||pub.tenantId!==scope.tenantId||
    pub.manifestDigest!==binding.manifestDigest||pub.instanceId!==scope.tenantId+":"+personaId||
    instance.id!==pub.instanceId||instance.tenantId!==scope.tenantId||instance.personaId!==personaId||
    canonical(instance.persona)!==canonical(entry.persona)||canonical(instance.activation)!==canonical(entry.activation)||
    !instance.activation.enabled||!instance.activation.owners.includes(scope.actorId)||
    staged.id!==pub.id||staged.tenantId!==scope.tenantId||plan.tenantId!==scope.tenantId||
    plan.identityId!==binding.identityId||plan.revision!==binding.revision||plan.digest!==binding.manifestDigest||
    canonical(plan.persona)!==canonical(instance.persona)||
    pub.approvalDigest!==sha256(canonical({purpose:"actor-publication",operationKey:staged.operationKey,plan:staged.plan})))
      throw Error("ACTOR_CONTEXT_PUBLICATION_DRIFT");
  if(head.id!==pub.id||head.stateDigest!==sha256(canonical(instance.activation))||
    receipt.id!==head.receiptId||receipt.tenantId!==scope.tenantId||receipt.publicationId!==pub.id||
    receipt.personaId!==personaId||receipt.manifestDigest!==pub.manifestDigest||receipt.revision!==head.revision||
    receipt.id!==sha256(canonical(["actor-activation",scope.tenantId,receipt.approvalId]))||
    canonical(receipt.activation)!==canonical(instance.activation)||
    receipt.approvalDigest!==sha256(canonical({purpose:"actor-activation",publicationId:pub.id,manifestDigest:pub.manifestDigest,
      previousDigest:receipt.previousDigest,revision:head.revision-1,activation:instance.activation})))
      throw Error("ACTOR_CONTEXT_ACTIVATION_DRIFT");
  const projected=projection.parse(binding.projection);
  if(canonical(projected.cognition.topics)!==canonical(plan.cognition?.topics??[])||
    canonical(projected.cognition.knowledgeRefs)!==canonical(plan.cognition?.knowledgeRefs??[]))
      throw Error("ACTOR_CONTEXT_KNOWLEDGE_DRIFT");
  // Explicit zero disables the descriptive supplement, without treating the
  // missing content as permission or resolving any declared reference.
  const requested=plan.cognition?.requestedContextBudget;
  const context=requested===0?null:actorProfessionalContext(projected,binding,Math.min(requested??8000,8000));
  const fresh=await read();
  if(fresh.length!==1||digest(fresh[0])!==originalDigest)throw Error("ACTOR_CONTEXT_PUBLICATION_DRIFT");
  const currentEntry=registry.get(scope.tenantId,personaId);
  if(!currentEntry || !currentEntry.activation.enabled || !currentEntry.activation.owners.includes(scope.actorId) ||
    canonical(currentEntry.persona)!==canonical(instance.persona) || canonical(currentEntry.activation)!==canonical(instance.activation))
    throw Error("ACTOR_CONTEXT_PUBLICATION_DRIFT");
  return {context, publicationId:pub.id, publicationDigest:pub.approvalDigest,
    activationRevision:head.revision, activationReceiptId:receipt.id, authority:"none" as const};
}


const documentBindingSchema = z.strictObject({
  ref: actorIdSchema, tenantId: id, identityId: actorIdSchema,
  documentId: id, revision, status: z.enum(["indexed","retired","pending"]),
  verified: z.boolean(), classification: z.enum(["professional","company-policy","identity","narrative"]),
});

/** Resolve only declared references against caller-authorized document metadata.
 * No document text, retrieval, permission expansion or durable publication. */
export function resolvePublishedKnowledgeReferences(
  tenantId: string, identityId: string, refs: readonly string[], rawBindings: readonly unknown[],
) {
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || refs.length > 100 || rawBindings.length > 10000)
    throw Error("AGNTES_KNOWLEDGE_SCOPE");
  actorIdSchema.parse(identityId);
  const declared = new Set(refs.map(ref => actorIdSchema.parse(ref)));
  if (declared.size !== refs.length) throw Error("AGNTES_KNOWLEDGE_DUPLICATE");
  const candidates = new Map<string, z.infer<typeof documentBindingSchema>[]>();
  for (const raw of rawBindings) {
    const b = documentBindingSchema.parse(raw);
    if (b.tenantId !== tenantId || b.identityId !== identityId) throw Error("AGNTES_KNOWLEDGE_SCOPE");
    if (!declared.has(b.ref)) continue;
    const group = candidates.get(b.ref) ?? [];
    group.push(b); candidates.set(b.ref, group);
  }
  const resolved: {ref:string;documentId:string;revision:number}[] = [];
  const unresolved: string[] = [];
  for (const ref of [...declared].sort()) {
    const group = candidates.get(ref) ?? [];
    const b = group[0];
    if (group.length !== 1 || !b.verified || b.status !== "indexed" ||
        (b.classification !== "professional" && b.classification !== "company-policy")) {
      unresolved.push(ref); continue;
    }
    resolved.push({ref,documentId:b.documentId,revision:b.revision});
  }
  return {resolved,unresolved,authority:"none" as const};
}
