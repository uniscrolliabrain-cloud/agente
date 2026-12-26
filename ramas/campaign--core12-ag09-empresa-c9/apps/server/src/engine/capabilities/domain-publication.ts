import { z } from "zod";
import { digest } from "../cognition/v2/storage.ts";
import { ontologyBundleSchema, isCanonicalSlug } from "../../../../../packages/domain/src/ontology.ts";
import { validateOntologyInstances } from "../../../../../packages/domain/src/ontology-instance-validation.ts";
import { semanticLexiconSchema } from "../../../../../packages/domain/src/semantic-lexicon.ts";
import { tenantCapabilityBundleSchema, capabilityContractSchema, resolveTenantCapabilityBundle, type CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import type { Store } from "../../db.ts";
import { currentTenantScope } from "../../tenant-scope.ts";

const hash = z.string().regex(/^[a-f0-9]{64}$/);
const id = z.string().min(1).max(200);
const version = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const planSchema = z.strictObject({
  tenantId: id, ontology: ontologyBundleSchema.strict(),
  entities: z.array(z.strictObject({id,tenantId:id,kind:id})).max(10000),
  relations: z.array(z.strictObject({id,tenantId:id,kind:id,from:id,to:id})).max(20000),
  semanticLexicon: semanticLexiconSchema, capabilityBundle: tenantCapabilityBundleSchema,
  capabilityRevisions: z.array(z.strictObject({id,version:z.string().min(1).max(50)})).max(1000),
  // Old revisions are retained as history; never treated as freshly verified
  // contracts in the governed consumer.
  capabilityDigests: z.array(z.strictObject({id,digest:hash})).max(1000).optional(),
  validation: z.strictObject({tenantId:id,ontologyVersion:version,entityCount:z.number().int().nonnegative(),relationCount:z.number().int().nonnegative(),authority:z.literal("none")}),
  authority: z.literal("none"), digest: hash,
});
const publicationSchema = z.strictObject({id:z.literal("active"),tenantId:id,version,digest:hash,plan:planSchema});

function assertDomainTenant(tenantId:string) {
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || tenantId.trim() !== tenantId || /[\u0000-\u001f\u007f]/.test(tenantId))
    throw Error("VIVA_DOMAIN_TENANT_SCOPE_INVALID");
}

// The current publication records use a flat tenant owner key. Shared records
// RLS does not recognize this partition. Never reinterpret it as tenant:tenant
// or fall back to another owner until the migration is explicitly authorized.
export function assertDomainPublicationScope(db:Partial<Pick<Store,"recordsRls">>,tenantId:string) {
  assertDomainTenant(tenantId);
  const scope = currentTenantScope();
  if (scope && scope.tenantId !== tenantId) throw Error("VIVA_DOMAIN_TENANT_SCOPE_MISMATCH");
  if (db.recordsRls) throw Error("VIVA_DOMAIN_SHARED_STORAGE_NOT_CERTIFIED");
}

type PublicationReader = Pick<Store,"select"> & Partial<Pick<Store,"recordsRls">>;

export function validateDomainPublication(raw:unknown, active:unknown, history:unknown, tenantId:string) {
  assertDomainTenant(tenantId);
  const record = publicationSchema.parse(raw);
  const {digest: stored, ...plan} = record.plan;
  const bundle = tenantCapabilityBundleSchema.parse(active);
  if (record.tenantId !== tenantId || plan.tenantId !== tenantId || plan.ontology.tenantScope !== tenantId ||
      plan.ontology.version !== record.version || record.digest !== stored || digest(plan) !== stored)
    throw Error("VIVA_DOMAIN_PLAN_INTEGRITY");
  if (digest(history) !== digest({...record,id:String(record.version)}))
    throw Error("VIVA_DOMAIN_HISTORY_DRIFT");
  for (const vocabulary of [plan.ontology.entities,plan.ontology.relations,plan.ontology.capabilities])
    if (new Set(vocabulary).size !== vocabulary.length || vocabulary.some(k=>!isCanonicalSlug(k)))
      throw Error("VIVA_ONTOLOGY_VOCABULARY_INVALID");
  const validation = validateOntologyInstances({tenantId,bundle:plan.ontology,entities:plan.entities,relations:plan.relations});
  if (digest(validation)!==digest(plan.validation)) throw Error("VIVA_DOMAIN_VALIDATION_DRIFT");
  if (bundle.tenantId !== tenantId || bundle.version !== record.version ||
      digest(bundle)!==digest(plan.capabilityBundle) ||
      bundle.capabilityIds.some(c=>!plan.ontology.capabilities.includes(c)))
    throw Error("VIVA_DOMAIN_PUBLICATION_DRIFT");
  const ids = bundle.capabilityIds;
  const lexicon = plan.semanticLexicon;
  if (lexicon.revision!==record.version || digest(lexicon.bindings.map(b=>b.nativeId).sort())!==digest([...ids].sort()) ||
      lexicon.bindings.some(b=>b.source!=="capability-registry"||b.semantic.family!=="capability"||b.semantic.key!==b.nativeId))
    throw Error("VIVA_DOMAIN_LEXICON_DRIFT");
  if (digest(plan.capabilityRevisions.map(c=>c.id))!==digest(ids) ||
      (plan.capabilityDigests && digest(plan.capabilityDigests.map(c=>c.id))!==digest(ids)))
    throw Error("VIVA_DOMAIN_CAPABILITY_BINDING_DRIFT");
  return record;
}

/** Descriptive integrity only; use resolvePublishedDomainCapabilities for execution. */
export async function readPublishedDomain(db:PublicationReader,tenantId:string) {
  assertDomainPublicationScope(db,tenantId);
  // One SQL statement means one MVCC snapshot (also for read-committed).
  // The joins are tenant-bound; missing history/bundle is never repaired here.
  const [row] = await db.select<{publication:unknown;active:unknown;historical:unknown}>(
    `SELECT p.data AS publication, b.data AS active, h.data AS historical
       FROM records p
       LEFT JOIN records b ON b.owner=p.owner AND b.kind='capability-bundles' AND b.id='active'
       LEFT JOIN records h ON h.owner=p.owner AND h.kind='domain-revisions' AND h.id=p.data->>'version'
       WHERE p.owner=$1 AND p.kind='domain-publications' AND p.id='active'`, [tenantId]);
  if (!row) throw Error("VIVA_DOMAIN_PUBLICATION_REQUIRED");
  return validateDomainPublication(row.publication,row.active,row.historical,tenantId);
}

export async function resolvePublishedDomainCapabilities(db:PublicationReader,tenantId:string,registered:readonly CapabilityContract[]) {
  const record = await readPublishedDomain(db,tenantId);
  const resolved = resolveTenantCapabilityBundle(record.plan.capabilityBundle,tenantId,registered.map(c=>capabilityContractSchema.parse(c)));
  if (!record.plan.capabilityDigests) throw Error("VIVA_DOMAIN_CONTRACT_DIGEST_REQUIRED");
  if (digest(record.plan.capabilityRevisions)!==digest(resolved.capabilities.map(c=>({id:c.id,version:c.version}))) ||
      digest(record.plan.capabilityDigests)!==digest(resolved.capabilities.map(c=>({id:c.id,digest:digest(c)}))))
    throw Error("VIVA_DOMAIN_CONTRACT_DRIFT");
  // Re-read after validation: concurrent publication must not silently return
  // a mixed or obsolete snapshot. Authorization at dispatch remains separate.
  const current = await readPublishedDomain(db,tenantId);
  if (current.digest!==record.digest) throw Error("VIVA_DOMAIN_CHANGED");
  return {...resolved,publicationDigest:record.digest};
}
