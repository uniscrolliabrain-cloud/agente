import { z } from "zod";
import { digest } from "./storage.ts";

const hash = z.string().regex(/^[a-f0-9]{64}$/);
export const professionalRagScopeSchema = z.strictObject({
  tenantId: z.string().min(1).max(200).refine(v => v !== "system" && !v.includes(":")),
  actorId: z.string().min(1).max(200),
  identityId: z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/).max(80),
  publicationId: hash,
  publicationDigest: hash,
  activationRevision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  activationReceiptId: hash,
});
export type ProfessionalRagScope = z.infer<typeof professionalRagScopeSchema>;

/** A scope is an additional restriction, never an authorization credential.
 * Only construct it from the server-verified publication and principal. */
export function professionalRagScopeDigest(raw: unknown): string {
  return digest(professionalRagScopeSchema.parse(raw));
}

/** Unscoped documents are common only after the existing PDP authorizes them.
 * Missing, malformed or different professional scopes deny serving. */
export function allowsProfessionalRagReference(storedScope: unknown, requestedScope: unknown): boolean {
  if (storedScope === null) return true;
  const stored = professionalRagScopeSchema.safeParse(storedScope);
  const requested = professionalRagScopeSchema.safeParse(requestedScope);
  return stored.success && requested.success &&
    professionalRagScopeDigest(stored.data) === professionalRagScopeDigest(requested.data);
}

/** Do not reuse the human's general RAG reference for a department-specific one. */
export function scopedProfessionalRagReferenceId(raw: unknown, sourceId: string, sourceVersion: string): string {
  const scope = professionalRagScopeSchema.parse(raw);
  if (!sourceId.trim() || sourceId.length > 200 || !hash.safeParse(sourceVersion).success)
    throw Error("RAG_PROFESSIONAL_REFERENCE_INVALID");
  return digest(["professional-rag-v1", professionalRagScopeDigest(scope), sourceId, sourceVersion]);
}
