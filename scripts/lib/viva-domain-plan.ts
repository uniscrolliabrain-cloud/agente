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