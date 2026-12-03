import { z } from "zod";
import { actorIdSchema, actorManifestSchema } from "./manifest.ts";
import { canonical, sha256 } from "./compiler.ts";

const rowSchema = z.object({
  identityId: actorIdSchema,
  name: z.string().min(1).max(200),
  source: z.string().min(1).max(500),
  sourceCommit: z.string().regex(/^[a-f0-9]{40}$/),
  nativeId: actorIdSchema.optional(),
  status: z.enum(["candidate", "historical-candidate", "continuity-candidate", "existing-draft", "conflicted"]),
  parentCandidate: actorIdSchema.nullable(),
  authority: z.literal("none"),
  activation: z.literal(false),
}).strict();
const catalogSchema = z.object({
  status: z.literal("candidate-not-registered"),
  rows: z.array(rowSchema).min(1).max(1000),
  unresolved: z.array(z.object({ names: z.array(z.string().min(1).max(200)).min(1).max(100), decision: z.string().min(1).max(500) }).strict()).max(1000),
}).strict();

/** Editorial reconciliation only. Digest binds the catalog, not approval or source bytes. */
export function compileIdentityReconciliation(raw: unknown, expectedDigest: string) {
  const catalog = catalogSchema.parse(raw);
  const digest = sha256(canonical(catalog));
  if (digest !== expectedDigest) throw Error("FRACTAL_IDENTITY_DIGEST");
  const ids = new Set<string>();
  for (const row of catalog.rows) {
    if (ids.has(row.identityId)) throw Error("FRACTAL_IDENTITY_DUPLICATE");
    ids.add(row.identityId);
  }
  const rows = [...catalog.rows].sort((a,b) => a.identityId < b.identityId ? -1 : a.identityId > b.identityId ? 1 : 0);
  return { digest, authority: "none", installable: false, candidates: rows.filter(r => r.status !== "conflicted"), quarantined: rows.filter(r => r.status === "conflicted"), unresolved: catalog.unresolved } as const;
}


/** Match a manifest to the exact reconciled identity and pinned source.
 * This is a prerequisite to the native compiler, not a replacement for it.
 */
export function bindReconciledManifest(catalog: unknown, catalogDigest: string, rawManifest: unknown) {
  const reconciliation = compileIdentityReconciliation(catalog, catalogDigest);
  const manifest = actorManifestSchema.parse(rawManifest);
  const row = reconciliation.candidates.find(candidate => candidate.identityId === manifest.identityId);
  if (!row) throw Error("FRACTAL_MANIFEST_IDENTITY_UNAVAILABLE");
  if (manifest.status === "conflicted" || manifest.status === "historical")
    throw Error("FRACTAL_MANIFEST_STATUS");
  const family = row.identityId.startsWith("generic-") ? "generic" :
    row.identityId.startsWith("historical-") ? "historical" : "agntia";
  if (manifest.family !== family) throw Error("FRACTAL_MANIFEST_FAMILY");
  if (!manifest.provenance.some(source => source.path === row.source && source.commit === row.sourceCommit && source.blob))
    throw Error("FRACTAL_MANIFEST_PROVENANCE");
  return { manifest, catalogDigest: reconciliation.digest, manifestDigest: sha256(canonical(manifest)), authority: "none", installable: false } as const;
}
