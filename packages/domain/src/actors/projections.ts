// PENDING(2027-03-31) clasificación declarativa pendiente de un consumidor en las memorias de actores: ActorMemoryClass.
import { actorManifestSchema, cognitionComponentSchema, relationshipsComponentSchema, representationComponentSchema } from "./manifest.ts";
import { sha256, canonical } from "./compiler.ts";

export function projectActor(raw: unknown, components: { cognition?: unknown; relationships?: unknown; representation?: unknown }) {
  const m = actorManifestSchema.parse(raw);
  const cognition = components.cognition === undefined ? undefined : cognitionComponentSchema.parse(components.cognition);
  const relationships = components.relationships === undefined ? undefined : relationshipsComponentSchema.parse(components.relationships);
  const representation = components.representation === undefined ? undefined : representationComponentSchema.parse(components.representation);
  // Descriptive projection only: never a graph mutation or a trusted context.
  return {
    schemaVersion: "1.0",
    identityId: m.identityId,
    revision: m.revision,
    manifestDigest: sha256(canonical(m)),
    authority: "none",
    verified: false,
    status: m.status,
    cognition: { topics: cognition?.topics ?? [], knowledgeRefs: cognition?.knowledgeRefs ?? [], memoryBoundary: "tenant-authorized-only", trust: "untrusted-descriptive" },
    graphProposal: {
      node: { kind: "synthetic-identity", identityId: m.identityId },
      edges: (relationships?.relationships ?? []).map(r => ({ sourceIdentityId: m.identityId, ...r, authority: "none", verified: false })),
    },
    representation: { displayName: m.displayName, portrait: representation?.portrait, avatarRef: representation?.avatarRef, voiceRef: representation?.voiceRef, motionRef: representation?.motionRef, presence: "unknown", providerConnected: false },
  } as const;
}
export const actorMemoryClasses = ["static-canon","fictional-narrative","professional-knowledge","authorized-business","verified-evidence","ephemeral-context"] as const;
export type ActorMemoryClass = typeof actorMemoryClasses[number];
