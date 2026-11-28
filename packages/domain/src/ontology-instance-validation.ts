import { z } from "zod";
import { ontologyBundleSchema, isCanonicalSlug } from "./ontology.ts";

const id = z.string().min(1).max(200);
const kind = id.refine(isCanonicalSlug);
const instanceSchema = z.strictObject({ id, tenantId: id, kind });
const relationSchema = z.strictObject({ id, tenantId: id, kind, from: id, to: id });
const inputSchema = z.strictObject({
  tenantId: id, bundle: ontologyBundleSchema,
  entities: z.array(instanceSchema).max(10000),
  relations: z.array(relationSchema).max(20000),
});

/** Validates a closed compilation batch; does not grant access or persist data. */
export function validateOntologyInstances(input: unknown) {
  const batch = inputSchema.parse(input);
  if (batch.bundle.tenantScope !== batch.tenantId) throw Error("ONTOLOGY_TENANT_MISMATCH");
  const entityKinds = new Set(batch.bundle.entities);
  const relationKinds = new Set(batch.bundle.relations);
  const entities = new Set<string>();
  const relations = new Set<string>();
  for (const entity of batch.entities) {
    if (entity.tenantId !== batch.tenantId || !entityKinds.has(entity.kind) || entities.has(entity.id))
      throw Error("ONTOLOGY_ENTITY_INVALID");
    entities.add(entity.id);
  }
  for (const relation of batch.relations) {
    if (relation.tenantId !== batch.tenantId || !relationKinds.has(relation.kind) ||
        relations.has(relation.id) || !entities.has(relation.from) || !entities.has(relation.to))
      throw Error("ONTOLOGY_RELATION_INVALID");
    relations.add(relation.id);
  }
  return { tenantId: batch.tenantId, ontologyVersion: batch.bundle.version,
    entityCount: entities.size, relationCount: relations.size, authority: "none" as const };
}
