import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { resolveCompanyDefinition, companyDefinitionSchema } from "../../../../../packages/domain/src/company-definition.ts";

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

type PublishedReference = {id:string;revision:number;digest:string};
// A native publication is not an editorial enterprise-domain baseline.
export type DefinitionBaseline = PublishedReference & {kind:"native_domain"|"editorial_enterprise_domain"};
type PreviewInputs = {
  source: ReturnType<typeof inspectDefinitionSource>;
  tenantId: string;
  definition: unknown;
  // This port is supplied by the server, never by HTTP input.
  verifiedCatalog: readonly unknown[];
  effectiveDomain: DefinitionBaseline | null;
};
export function previewNotebookDefinition(input: PreviewInputs) {
  const {source, tenantId, effectiveDomain} = input;
  if (source.state !== "saved_editorial" || !("source" in source))
    return {state:"source_unavailable",authority:"none",installable:false} as const;
  if (source.source.tenantId !== tenantId) throw Error("C9_NOTEBOOK_SCOPE_MISMATCH");
  const structural = inspectDefinitionInput(input.definition,tenantId);
  const binding = {documentId:source.source.documentId,revision:source.source.revision,sourceDigest:source.sourceDigest};
  const base = {tenantId,source:binding,effectiveDomain,authority:"none",installable:false} as const;
  if (structural.state === "incomplete") {
    const result = {...base,state:"incomplete",issues:structural.issues} as const;
    return {...result,digest:digest(result)};
  }
  let resolved;
  try {
    resolved = resolveCompanyDefinition(structural.definition,tenantId,input.verifiedCatalog);
  } catch (error) {
    const code = error instanceof Error && /^C9_[A-Z_]+$/.test(error.message) ? error.message : "C9_CATALOG_INVALID";
    const result = {...base,state:"unresolved",issues:[{code}],definitionDigest:digest(structural.definition)} as const;
    return {...result,digest:digest(result)};
  }
  const candidate = resolved.enterpriseDomain;
  const domainChange = effectiveDomain?.kind !== "editorial_enterprise_domain" ? "unknown" :
    candidate.id===effectiveDomain.id && candidate.revision===effectiveDomain.revision && candidate.digest===effectiveDomain.digest ? "unchanged" : "different";
  const result = {...base,state:"resolved_preview",definition:resolved,definitionDigest:digest(resolved),domainChange} as const;
  return {...result,digest:digest(result)};
}
