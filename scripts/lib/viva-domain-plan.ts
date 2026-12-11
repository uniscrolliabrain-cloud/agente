import { digest as canonicalDigest } from "../../apps/server/src/engine/cognition/v2/storage.ts";
import { z } from "zod";
import { ontologyBundleSchema, isCanonicalSlug } from "../../packages/domain/src/ontology.ts";
import { validateOntologyInstances } from "../../packages/domain/src/ontology-instance-validation.ts";
import { capabilityContractSchema, tenantCapabilityBundleSchema, resolveTenantCapabilityBundle } from "../../packages/domain/src/capability.ts";

import { semanticLexiconSchema } from "../../packages/domain/src/semantic-lexicon.ts";

const id = z.string().min(1).max(200);
const entity = z.strictObject({id,tenantId:id,kind:id});
const relation = z.strictObject({id,tenantId:id,kind:id,from:id,to:id});
const schema = z.strictObject({
  tenantId:id, ontology:ontologyBundleSchema.strict(),
  entities:z.array(entity).max(10000), relations:z.array(relation).max(20000),
  capabilityIds:z.array(id).max(1000),
});

/** Pure compilation. Neither publication nor execution authority. */
export function compileTenantDomain(input:unknown, registered:readonly unknown[]) {
  const data = schema.parse(input);
  if (!Number.isSafeInteger(data.ontology.version)) throw Error("VIVA_DOMAIN_VERSION_INVALID");
  for (const kinds of [data.ontology.entities,data.ontology.relations,data.ontology.capabilities]) {
    if (new Set(kinds).size !== kinds.length || kinds.some(k => !isCanonicalSlug(k)))
      throw Error("VIVA_ONTOLOGY_VOCABULARY_INVALID");
  }
  const validation = validateOntologyInstances({tenantId:data.tenantId,bundle:data.ontology,
    entities:data.entities,relations:data.relations});
  const contracts = registered.map(c => capabilityContractSchema.parse(c));
  if (new Set(contracts.map(c=>c.id)).size !== contracts.length) throw Error("VIVA_CAPABILITY_REGISTRY_DUPLICATE");
  const vocabulary = new Set(data.ontology.capabilities);
  if (data.capabilityIds.some(c=>!vocabulary.has(c))) throw Error("VIVA_CAPABILITY_OUTSIDE_ONTOLOGY");
  const capabilityBundle = tenantCapabilityBundleSchema.parse({id:"active",tenantId:data.tenantId,
    version:data.ontology.version,capabilityIds:[...data.capabilityIds].sort()});
  const resolved = resolveTenantCapabilityBundle(capabilityBundle,data.tenantId,contracts);
  const semanticLexicon = semanticLexiconSchema.parse({schemaVersion:"1.0",revision:data.ontology.version,
    bindings:capabilityBundle.capabilityIds.map(nativeId=>({source:"capability-registry",nativeId,semantic:{family:"capability",key:nativeId}}))});
  const plan = {tenantId:data.tenantId,ontology:{...data.ontology,entities:[...data.ontology.entities].sort(),
    relations:[...data.ontology.relations].sort(),capabilities:[...data.ontology.capabilities].sort()},
    entities:[...data.entities].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),
    relations:[...data.relations].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),
    semanticLexicon,capabilityBundle,capabilityRevisions:resolved.capabilities.map(c=>({id:c.id,version:c.version})),
    capabilityDigests:resolved.capabilities.map(c=>({id:c.id,digest:canonicalDigest(c)})),
    validation,authority:"none" as const};
  return {...plan,digest:canonicalDigest(plan)};
}

// AGNTES G13: descriptive extension, not a publication payload.
import { compileBusinessTaxonomies } from "../../packages/domain/src/business-taxonomies.ts";
import { compileProfessionalDomains } from "../../packages/domain/src/professional-domains.ts";
import { compileEntitySourceIndex } from "../../packages/domain/src/entity-source-index.ts";
import { compileMixedOrganization } from "../../packages/domain/src/actors/mixed-organization.ts";

export function compileEnterpriseDomain(
  input: unknown, registered: readonly unknown[],
  editorial: { organization: unknown; catalog: unknown; catalogDigest: string;
    profiles: readonly unknown[]; domains: unknown; taxonomies: unknown; sources: unknown },
  allowedSources: readonly string[],
) {
  const native = compileTenantDomain(input, registered);
  const organization = compileMixedOrganization(editorial.organization, editorial.catalog,
    editorial.catalogDigest, editorial.profiles);
  const domains = compileProfessionalDomains(editorial.domains, organization.positions.map(p => p.id));
  const taxonomies = compileBusinessTaxonomies(editorial.taxonomies, native.ontology);
  const sources = compileEntitySourceIndex(editorial.sources, allowedSources);
  if ([organization, domains, taxonomies, sources].some(p => p.tenantId !== native.tenantId))
    throw Error("AGNTES_ENTERPRISE_SCOPE");
  const entities = new Map(native.entities.map(e => [e.id, e.kind]));
  for (const b of sources.bindings)
    if (entities.get(b.reference.instanceId) !== b.reference.semantic.key)
      throw Error("AGNTES_ENTERPRISE_ENTITY_REFERENCE");
  const plan = { kind: "enterprise-domain-proposal", tenantId: native.tenantId,
    native, organization, domains, taxonomies, sources, authority: "none", installable: false } as const;
  return { ...plan, digest: canonicalDigest(plan) };
}

 
// C9 editorial preview; reuse native reference resolver and VIVA canonical digest.
// Catalog and prior must come from trusted server-side resolution, never HTTP input.
// This preview is not a publication payload and has no execution authority.
import { resolveCompanyDefinition } from "../../packages/domain/src/company-definition.ts";
type CompanyPreviewBase = { tenantId: string; revision: number; definitionDigest: string };
export function previewCompanyDefinition(
  raw: unknown, tenantId: string, catalog: readonly unknown[], prior?: CompanyPreviewBase,
) {
  const definition = resolveCompanyDefinition(raw, tenantId, catalog);
  const definitionDigest = canonicalDigest(definition);
  if (prior && (prior.tenantId !== tenantId || !Number.isSafeInteger(prior.revision) ||
    prior.revision < 1 || !/^[a-f0-9]{64}$/.test(prior.definitionDigest)))
    throw Error("C9_PREVIEW_BASE_INVALID");
  if (prior && definition.revision < prior.revision) throw Error("C9_PREVIEW_STALE_REVISION");
  if (prior && definition.revision === prior.revision && definitionDigest !== prior.definitionDigest)
    throw Error("C9_PREVIEW_REVISION_CONFLICT");
  const change = !prior ? "create" : definitionDigest === prior.definitionDigest ? "unchanged" : "update";
  const plan = {kind:"company-definition-preview", tenantId, revision:definition.revision,
    definition, definitionDigest, base:prior ? {revision:prior.revision,digest:prior.definitionDigest} : null,
    change, authority:"none", installable:false} as const;
  return {...plan,digest:canonicalDigest(plan)};
}
