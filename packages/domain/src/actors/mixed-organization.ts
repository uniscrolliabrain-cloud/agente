import { z } from "zod";
import { actorIdSchema } from "./manifest.ts";
import { canonical, sha256 } from "./compiler.ts";
import { compileIdentityReconciliation } from "./identity-reconciliation.ts";
import { humanProfessionalProfileSchema } from "../actor.ts";

const ref = z.string().min(1).max(200);
const position = z.object({
  id: actorIdSchema, title: ref, parent: actorIdSchema.nullable(),
  occupants: z.array(z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("human"), userId: ref }).strict(),
    z.object({ kind: z.literal("agent"), identityId: actorIdSchema }).strict(),
  ])).max(100),
}).strict();
const compositionSchema = z.object({
  tenantId: z.string().min(1).max(100).refine(v => v !== "system" && !v.includes(":")),
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  positions: z.array(position).min(1).max(1000),
}).strict();

/** Compile a descriptive tenant proposal; human inputs are reviewed profile snapshots,
 * not proof of current membership. Agent references are archetypes, not instances.
 */
export function compileMixedOrganization(raw: unknown, catalog: unknown, catalogDigest: string, profiles: readonly unknown[]) {
  const input = compositionSchema.parse(raw);
  const identities = compileIdentityReconciliation(catalog, catalogDigest);
  const eligible = new Set(identities.candidates.map(row => row.identityId));
  const people = new Map<string, z.infer<typeof humanProfessionalProfileSchema>>();
  for (const rawProfile of profiles) {
    const profile = humanProfessionalProfileSchema.parse(rawProfile);
    if (profile.tenantId !== input.tenantId || profile.id !== profile.userId || people.has(profile.userId))
      throw Error("AGNTES_ORG_HUMAN_SCOPE");
    people.set(profile.userId, profile);
  }
  const positions = new Map(input.positions.map(p => [p.id, p]));
  if (positions.size !== input.positions.length) throw Error("AGNTES_ORG_DUPLICATE_POSITION");
  if (input.positions.filter(p => p.parent === null).length !== 1) throw Error("AGNTES_ORG_ROOT");
  const usedProfiles = new Map<string, number>();
  for (const p of input.positions) {
    const visited = new Set<string>();
    let cursor: typeof p | undefined = p;
    while (cursor) {
      if (visited.has(cursor.id)) throw Error("AGNTES_ORG_CYCLE");
      visited.add(cursor.id);
      if (cursor.parent === null) break;
      cursor = positions.get(cursor.parent);
      if (!cursor) throw Error("AGNTES_ORG_PARENT");
    }
    const occupants = new Set<string>();
    for (const o of p.occupants) {
      const key = canonical(o);
      if (occupants.has(key)) throw Error("AGNTES_ORG_DUPLICATE_OCCUPANT");
      occupants.add(key);
      if (o.kind === "human") {
        const profile = people.get(o.userId);
        if (!profile || !profile.positionRefs.includes(p.id)) throw Error("AGNTES_ORG_HUMAN_POSITION");
        usedProfiles.set(o.userId, profile.revision);
      } else if (!eligible.has(o.identityId)) throw Error("AGNTES_ORG_AGENT_UNAVAILABLE");
    }
  }
  const profileRevisions = [...usedProfiles].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  return { kind: "mixed-organization-proposal", ...input, catalogDigest, profileRevisions,
    digest: sha256(canonical([input, catalogDigest, profileRevisions])),
    authority: "none", installable: false } as const;
}
