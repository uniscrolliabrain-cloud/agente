import { z } from "zod";
import { actorIdSchema, sourceRefSchema } from "./manifest.ts";
import { canonical, sha256, verifyActorSource, type ReadActorSource } from "./compiler.ts";
import { compileIdentityReconciliation } from "./identity-reconciliation.ts";

const dossierSchema = z.object({
  identityId: actorIdSchema,
  documents: z.array(z.object({
    kind: z.enum(["identity", "professional", "knowledge", "narrative", "representation", "relationships", "cognition"]),
    source: sourceRefSchema,
  }).strict()).min(1).max(100),
}).strict();

/** Verify editorial source bytes without treating prose as executable instructions. */
export async function compileEditorialDossier(raw: unknown, catalog: unknown, catalogDigest: string, readSource: ReadActorSource) {
  const dossier = dossierSchema.parse(raw);
  const reconciled = compileIdentityReconciliation(catalog, catalogDigest);
  if (!reconciled.candidates.some(row => row.identityId === dossier.identityId))
    throw Error("FRACTAL_DOSSIER_IDENTITY_UNAVAILABLE");
  const prefix = "clientes/agntia/personas/" + dossier.identityId + "/";
  const seen = new Set<string>();
  for (const document of dossier.documents) {
    if (!document.source.path.startsWith(prefix)) throw Error("FRACTAL_DOSSIER_SCOPE");
    const key = canonical([document.source.commit, document.source.path]);
    if (seen.has(key)) throw Error("FRACTAL_DOSSIER_DUPLICATE");
    seen.add(key);
    await verifyActorSource(document.source, readSource);
  }
  return { kind: "editorial-dossier-plan", identityId: dossier.identityId,
    catalogDigest, digest: sha256(canonical(dossier)), documents: dossier.documents,
    authority: "none", installable: false, promptReady: false } as const;
}
