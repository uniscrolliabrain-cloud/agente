import { z } from "zod";
import { actorIdSchema, sourceRefSchema } from "./manifest.ts";
import { compileEditorialDossier } from "./editorial-dossier.ts";
import { canonical, sha256, verifyActorSource, type ReadActorSource } from "./compiler.ts";

const corpusSchema = z.object({
  tenantId: z.string().min(1).max(100).refine(v => v !== "system" && !v.includes(":")),
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  documents: z.array(z.object({
    id: actorIdSchema, source: sourceRefSchema,
    classification: z.enum(["professional", "company-policy", "narrative", "identity"]),
    domainRefs: z.array(actorIdSchema).max(100),
    identityRefs: z.array(actorIdSchema).max(100),
  }).strict()).max(1000),
}).strict();

/** Editorial corpus proposal. Source integrity is not factual accuracy or access authorization. */
export async function compileProfessionalCorpus(raw: unknown, dossiers: readonly unknown[],
  catalog: unknown, catalogDigest: string, domainIds: readonly string[], readSource: ReadActorSource) {
  const input = corpusSchema.parse(raw);
  if (dossiers.length > 1000) throw Error("AGNTES_CORPUS_LIMIT");
  const identities = new Map<string, Awaited<ReturnType<typeof compileEditorialDossier>>>();
  for (const rawDossier of dossiers) {
    const dossier = await compileEditorialDossier(rawDossier, catalog, catalogDigest, readSource);
    if (identities.has(dossier.identityId)) throw Error("AGNTES_CORPUS_IDENTITY_DUPLICATE");
    identities.set(dossier.identityId, dossier);
  }
  const domains = new Set(domainIds.map(d => actorIdSchema.parse(d)));
  const ids = new Set<string>(), sources = new Set<string>();
  for (const d of input.documents) {
    const sourceKey = canonical([d.source.commit, d.source.path]);
    if (ids.has(d.id) || sources.has(sourceKey)) throw Error("AGNTES_CORPUS_DUPLICATE");
    ids.add(d.id); sources.add(sourceKey);
    if (new Set(d.domainRefs).size !== d.domainRefs.length || d.domainRefs.some(id => !domains.has(id)) ||
        new Set(d.identityRefs).size !== d.identityRefs.length || d.identityRefs.some(id => !identities.has(id)))
      throw Error("AGNTES_CORPUS_REFERENCE");
    if (d.classification === "narrative" || d.classification === "identity") {
      if (d.domainRefs.length || d.identityRefs.length !== 1) throw Error("AGNTES_CORPUS_PERSONAL_SCOPE");
    }
    for (const identityId of d.identityRefs) {
      const own = identities.get(identityId)!.documents.find(doc => canonical(doc.source) === canonical(d.source));
      if (d.classification === "narrative" || d.classification === "identity") {
        if (own?.kind !== d.classification) throw Error("AGNTES_CORPUS_CLASSIFICATION");
      } else if (own && own.kind !== "professional" && own.kind !== "knowledge")
        throw Error("AGNTES_CORPUS_CLASSIFICATION");
    }
    // A personal dossier source cannot be relabelled as shared company knowledge.
    for (const dossier of identities.values()) {
      const own = dossier.documents.find(doc => canonical([doc.source.commit,doc.source.path]) === sourceKey);
      if (own && own.kind !== "professional" && own.kind !== "knowledge" &&
          (d.classification !== own.kind || !d.identityRefs.includes(dossier.identityId)))
        throw Error("AGNTES_CORPUS_CLASSIFICATION");
    }
    await verifyActorSource(d.source, readSource);
  }
  const documents = input.documents.map(d => ({...d, domainRefs:[...d.domainRefs].sort(), identityRefs:[...d.identityRefs].sort()}))
    .sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const plan = {tenantId:input.tenantId, revision:input.revision, catalogDigest, documents,
    dossiers:[...identities.values()].map(d=>({identityId:d.identityId,digest:d.digest})).sort((a,b)=>a.identityId<b.identityId?-1:1),
    authority:"none", installable:false, promptReady:false} as const;
  return {...plan,digest:sha256(canonical(plan))};
}
