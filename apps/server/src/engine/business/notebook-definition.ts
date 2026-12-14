import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { companyDefinitionSchema } from "../../../../../packages/domain/src/company-definition.ts";

export const definitionExerciseId = z.string().regex(/^(informacion|identidad|objetivos|relaciones|equipo|procesos|recursos|resultados)-0[1-8]$/);
const block = z.strictObject({
  id: z.string().min(1).max(100).regex(/^[A-Za-z0-9_-]+$/),
  kind: z.enum(["text","heading","list","quote","link"]),
  text: z.string().max(20000),
});
const page = z.object({
  tenantId: z.string().min(1), id: definitionExerciseId,
  version: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  blocks: z.array(block).min(1).max(256),
  updatedBy: z.string().min(1), updatedAt: z.string().min(1),
}).refine(p => new Set(p.blocks.map(b=>b.id)).size === p.blocks.length &&
  p.blocks.reduce((n,b)=>n+b.text.length,0)<=200000);

export const definitionSourceRequest = z.strictObject({
  exerciseId: definitionExerciseId,
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

/** A saved page is editorial evidence, not an approved company definition.
 * No inferred mapping from prose to profile, organization or executable SOPs. */
export function inspectDefinitionSource(raw: unknown, tenantId: string, exerciseId: string, revision: number) {
  const request = definitionSourceRequest.parse({exerciseId,revision});
  if (raw == null) return {state:"absent", authority:"none", installable:false} as const;
  const record = page.parse(raw);
  if (record.tenantId !== tenantId || record.id !== request.exerciseId)
    throw Error("C9_NOTEBOOK_SCOPE_MISMATCH");
  if (record.version !== request.revision) throw Error("C9_NOTEBOOK_STALE_REVISION");
  const source = {tenantId, documentId:record.id, revision:record.version,
    authorActorId:record.updatedBy, updatedAt:record.updatedAt, blocks:record.blocks};
  const populatedBlocks = source.blocks.filter(b=>b.text.trim().length>0).map(b=>b.id);
  return {state:populatedBlocks.length?"saved_editorial":"empty", source,
    sourceDigest:digest(source), populatedBlocks, confirmed:false,
    authority:"none", installable:false} as const;
}

/** Report missing structural decisions, without inventing pins or treating an
 * explicit empty process list as absent. Full native resolution follows C9. */
export function inspectDefinitionInput(raw: unknown, tenantId: string) {
  const parsed = companyDefinitionSchema.safeParse(raw);
  if (!parsed.success) return {state:"incomplete", issues:parsed.error.issues.map(i=>({
    path:i.path.map(String).join("."), code:i.code,
  })), authority:"none", installable:false} as const;
  if (parsed.data.tenantId !== tenantId) throw Error("C9_TENANT_MISMATCH");
  return {state:"structurally_valid", definition:parsed.data,
    authority:"none", installable:false} as const;
}
