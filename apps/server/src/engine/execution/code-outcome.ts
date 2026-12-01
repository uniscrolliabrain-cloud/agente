import { z } from "zod";
import { accepted, confirmed, type DeclaredOutcome } from "./outcome.ts";
const evidence = z.strictObject({
  operationId: z.string().min(1).max(200),
  revision: z.string().regex(/^[0-9a-f]{40}$/),
  receiptDigest: z.string().regex(/^[0-9a-f]{64}$/),
});
const response = z.discriminatedUnion("outcome", [
  z.strictObject({outcome:z.literal("confirmed"), evidence}),
  z.strictObject({outcome:z.literal("accepted"), operationId:z.string().min(1).max(200)}),
  z.strictObject({outcome:z.literal("unknown")}),
]);
export type CodeEffectEvidence = z.infer<typeof evidence>;
// Only call with a trusted provider response; shape validation is not custody verification.
export function normalizeCodeOutcome(raw: unknown, expectedOperationId: string, expectedRevision: string): DeclaredOutcome<CodeEffectEvidence | {operationId:string}> {
  const parsed = response.safeParse(raw);
  if (!parsed.success) return {outcome:"unknown"};
  const result = parsed.data;
  if (result.outcome === "confirmed" && result.evidence.operationId === expectedOperationId && result.evidence.revision === expectedRevision)
    return confirmed(result.evidence);
  if (result.outcome === "accepted" && result.operationId === expectedOperationId)
    return accepted({operationId:result.operationId});
  return {outcome:"unknown"};
}
