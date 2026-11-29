import { z } from "zod";
import { digest } from "../../cognition/v2/storage.ts";

const id = z.string().min(1).max(200);
const projection = z.object({
  schemaVersion: z.literal("1.0"), identityId: id,
  revision: z.number().int().positive(),
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  authority: z.literal("none"), verified: z.literal(false),
  cognition: z.object({
    topics: z.array(z.string().max(500)).max(100),
    knowledgeRefs: z.array(z.unknown()).max(100),
    memoryBoundary: z.literal("tenant-authorized-only"),
    trust: z.literal("untrusted-descriptive"),
  }),
});
/** Descriptive bridge only. The trusted caller must resolve the installed
 * persona-to-identity binding and authorize its exact manifest revision.
 * Knowledge references are never dereferenced by this adapter. */
export function actorProfessionalContext(raw: unknown, binding: {
  identityId: string; revision: number; manifestDigest: string;
}) {
  const actor = projection.parse(raw);
  if (actor.identityId !== binding.identityId || actor.revision !== binding.revision ||
      actor.manifestDigest !== binding.manifestDigest) throw Error("ACTOR_KNOWLEDGE_BINDING_MISMATCH");
  const context = { identityId: actor.identityId, revision: actor.revision,
    manifestDigest: actor.manifestDigest, topics: actor.cognition.topics,
    trust: "untrusted-descriptive" as const, authority: "none" as const };
  if (Buffer.byteLength(JSON.stringify(context), "utf8") > 8000) throw Error("ACTOR_KNOWLEDGE_BUDGET");
  return { ...context, contextDigest: digest(context) };
}
