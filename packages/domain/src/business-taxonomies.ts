import { z } from "zod";
import { ontologyBundleSchema, isCanonicalSlug } from "./ontology.ts";
import { canonical, sha256 } from "./actors/compiler.ts";

export const BUSINESS_TAXONOMIES = [
  "identidad-corporativa", "modelo-de-negocio", "estructura-organizativa",
  "actores-y-entidades", "relaciones-y-conocimiento", "comercial-y-marketing",
  "clientes-y-servicio", "proyectos-y-produccion", "finanzas-y-administracion",
  "personas-y-recursos", "procesos-y-procedimientos", "agentes-ia",
  "conversaciones-y-canales", "memoria-y-conocimiento-agentico", "runtime-y-ejecucion",
  "eventos-y-trazabilidad", "gobernanza-y-observabilidad", "inteligencia-y-escenarios",
] as const;
const kind = z.string().max(200).refine(isCanonicalSlug);
const binding = z.object({
  ordinal: z.number().int().min(1).max(18),
  entities: z.array(kind).max(1000),
  relations: z.array(kind).max(1000),
}).strict();
const schema = z.object({
  tenantId: z.string().min(1).max(100).refine(v => v !== "system" && !v.includes(":")),
  bindings: z.array(binding).min(1).max(18),
}).strict();

/** Classify existing native vocabulary; never introduce kinds or capabilities. */
export function compileBusinessTaxonomies(raw: unknown, rawOntology: unknown) {
  const input = schema.parse(raw);
  const ontology = ontologyBundleSchema.strict().parse(rawOntology);
  if (ontology.tenantScope !== input.tenantId || !Number.isSafeInteger(ontology.version))
    throw Error("AGNTES_TAXONOMY_SCOPE");
  for (const kinds of [ontology.entities, ontology.relations, ontology.capabilities])
    if (new Set(kinds).size !== kinds.length || kinds.some(k => !isCanonicalSlug(k)))
      throw Error("AGNTES_TAXONOMY_VOCABULARY");
  const entities = new Set(ontology.entities), relations = new Set(ontology.relations);
  const seen = new Set<number>();
  for (const b of input.bindings) {
    if (seen.has(b.ordinal)) throw Error("AGNTES_TAXONOMY_DUPLICATE");
    seen.add(b.ordinal);
    if (!b.entities.length && !b.relations.length) throw Error("AGNTES_TAXONOMY_EMPTY");
    if (new Set(b.entities).size !== b.entities.length || new Set(b.relations).size !== b.relations.length ||
        b.entities.some(k => !entities.has(k)) || b.relations.some(k => !relations.has(k)))
      throw Error("AGNTES_TAXONOMY_REFERENCE");
  }
  const normalizedOntology = { ...ontology, entities: [...entities].sort(), relations: [...relations].sort(), capabilities: [...ontology.capabilities].sort() };
  const bindings = input.bindings.map(b => ({ ...b, taxonomy: BUSINESS_TAXONOMIES[b.ordinal - 1],
    entities: [...b.entities].sort(), relations: [...b.relations].sort() })).sort((a,b) => a.ordinal-b.ordinal);
  const plan = { tenantId: input.tenantId, ontologyVersion: ontology.version,
    ontologyDigest: sha256(canonical(normalizedOntology)), bindings, authority: "none", installable: false } as const;
  return { ...plan, digest: sha256(canonical(plan)) };
}
