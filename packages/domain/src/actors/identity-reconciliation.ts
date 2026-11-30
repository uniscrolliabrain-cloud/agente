import { z } from "zod";
import { actorIdSchema } from "./manifest.ts";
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
