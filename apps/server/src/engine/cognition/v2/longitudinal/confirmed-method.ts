import { z } from "zod";
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../../packages/domain/src/cognition-v2.ts";
import { digest } from "../storage.ts";

const id = z.string().min(1).max(200);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const revision = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const sourceSchema = z.strictObject({
  tenantId: id, documentId: id, revision, blockId: id,
  text: z.string().trim().min(1).max(20000),
});
export type MethodSource = z.infer<typeof sourceSchema>;
export const methodConfirmationSchema = z.strictObject({
  action: z.literal("confirm_method"),
  methodId: id, purpose: id, documentId: id, sourceRevision: revision, blockId: id,
  sourceDigest: hash, expectedRevision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER - 1),
});
export type MethodConfirmation = z.infer<typeof methodConfirmationSchema>;

export const confirmedMethodSchema = z.strictObject({
  kind: z.literal("confirmed_method"), tenantId: id, methodId: id, purpose: id,
  revision, authorActorId: id, confirmationPolicyRevision: id,
  source: sourceSchema.omit({ text: true }), sourceDigest: hash,
  text: z.string().trim().min(1).max(20000),
  confirmedAt: z.iso.datetime({ offset: true }),
}).refine(value => value.source.tenantId === value.tenantId, "cross-tenant method source");
export type ConfirmedMethod = z.infer<typeof confirmedMethodSchema>;

/** Informational strata only; none is a system instruction or execution grant. */
export type MethodTrainingKind = "session_instruction" | "example" | "model_suggestion" | "confirmed_method";
export const methodSourceDigest = (source: MethodSource): string => digest(sourceSchema.parse(source));

/** Trusted application ports, never constructed from chat text or model output.
 * resolveSource must resolve the exact currently authorized source from the native
 * notebook/document store, not from client-supplied content. */
export interface MethodConfirmationPorts {
  authorizeFounder(identity: CognitiveIdentity, purpose: string): Promise<boolean>;
  resolveSource(identity: CognitiveIdentity, request: MethodConfirmation): Promise<MethodSource | null>;
}

export async function prepareConfirmedMethod(
  identity: CognitiveIdentity, raw: unknown, ports: MethodConfirmationPorts,
  clock = () => new Date(),
): Promise<ConfirmedMethod> {
  const actor = cognitiveIdentitySchema.parse(identity);
  const input = methodConfirmationSchema.parse(raw);
  if (actor.actorId !== actor.owner || actor.purpose !== "chat" ||
      !await ports.authorizeFounder(actor, input.purpose)) throw Error("METHOD_CONFIRMATION_DENIED");
  const source = sourceSchema.parse(await ports.resolveSource(actor, input));
  if (source.tenantId !== actor.tenantId || source.documentId !== input.documentId ||
      source.revision !== input.sourceRevision || source.blockId !== input.blockId ||
      methodSourceDigest(source) !== input.sourceDigest) throw Error("METHOD_SOURCE_CHANGED");
  if (!await ports.authorizeFounder(actor, input.purpose)) throw Error("METHOD_CONFIRMATION_DENIED");
  const { text, ...sourceRef } = source;
  return confirmedMethodSchema.parse({
    kind: "confirmed_method", tenantId: actor.tenantId, methodId: input.methodId,
    purpose: input.purpose, revision: input.expectedRevision + 1,
    authorActorId: actor.actorId, confirmationPolicyRevision: actor.policyRevision,
    source: sourceRef, sourceDigest: input.sourceDigest, text, confirmedAt: clock().toISOString(),
  });
}
