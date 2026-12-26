import type { Store } from "../../../db.ts";
import type { PersonaRegistry } from "./registry.ts";
import { readPublishedActorProfessionalContext } from "./actor-knowledge.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { compileMixedOrganization } from "../../../../../../packages/domain/src/actors/mixed-organization.ts";

import { canonical, sha256 } from "../../../../../../packages/domain/src/actors/compiler.ts";

type Composition = ReturnType<typeof compileMixedOrganization>;
type ExpectedIdentity = { revision: number; digest: string };

/** Internal read projection. Caller must authorize the human principal before
 * and after the read, as required by the native professional-context reader.
 * Missing evidence never becomes a positive operational status.
 */
export async function readOrganizationInstances(
  db: Pick<Store, "select">, registry: PersonaRegistry,
  scope: { tenantId: string; actorId: string }, composition: Composition,
  expected: ReadonlyMap<string, ExpectedIdentity>,
  assertPrincipal: () => Promise<void>,
) {
  const current = currentTenantScope();
  if (!current || current.tenantId !== scope.tenantId || current.actorId !== scope.actorId ||
      composition.tenantId !== scope.tenantId) throw Error("AGNTES_ORG_SCOPE");
  const snapshot = structuredClone(composition);
  const input = { tenantId: snapshot.tenantId, revision: snapshot.revision, positions: snapshot.positions };
  if (snapshot.authority !== "none" || snapshot.installable !== false ||
      sha256(canonical([input, snapshot.catalogDigest, snapshot.profileRevisions])) !== snapshot.digest)
    throw Error("AGNTES_ORG_COMPOSITION_DIGEST");
  const pins = new Map([...expected].map(([id,pin]) => [id, {...pin}]));
  await assertPrincipal();
  const ids = [...new Set(snapshot.positions.flatMap(p => p.occupants.flatMap(o => o.kind === "agent" ? [o.identityId] : [])))].sort();
  const instances: Array<
    | { identityId: string; status: "unresolved" | "not-registered" | "cache-disabled" }
    | { identityId: string; personaId: string; status: "publication-evidence"; publicationId: string; activationRevision: number; activationReceiptId: string }
  > = [];
  const observed = new Map<string, NonNullable<ReturnType<PersonaRegistry["describeIdentityInstance"]>>>();
  for (const identityId of ids) {
    const pin = pins.get(identityId);
    if (!pin) { instances.push({ identityId, status: "unresolved" as const }); continue; }
    const instance = registry.describeIdentityInstance(scope.tenantId, identityId, pin);
    if (!instance) { instances.push({ identityId, status: "not-registered" as const }); continue; }
    observed.set(identityId, instance);
    if (!instance.cachedEnabled) { instances.push({ identityId, status: "cache-disabled" as const }); continue; }
    const evidence = await readPublishedActorProfessionalContext(db, registry, scope, instance.personaId);
    if (!evidence) throw Error("AGNTES_ORG_PUBLICATION_REQUIRED");
    instances.push({ identityId, personaId: instance.personaId, status: "publication-evidence" as const,
      publicationId: evidence.publicationId, activationRevision: evidence.activationRevision,
      activationReceiptId: evidence.activationReceiptId });
  }
  await assertPrincipal();
  for (const [identityId, prior] of observed) {
    const latest = registry.describeIdentityInstance(scope.tenantId, identityId, { revision: prior.revision, digest: prior.manifestDigest });
    if (!latest || latest.personaId !== prior.personaId || latest.cachedEnabled !== prior.cachedEnabled)
      throw Error("AGNTES_ORG_INSTANCE_CHANGED");
  }
  // Recheck durable publication after principal validation, not just cached
  // activation: reassignment/revocation can leave a stale registry entry.
  for (const item of instances) {
    if (item.status !== "publication-evidence") continue;
    const evidence = await readPublishedActorProfessionalContext(db, registry, scope, item.personaId);
    if (!evidence || evidence.publicationId !== item.publicationId ||
        evidence.activationRevision !== item.activationRevision ||
        evidence.activationReceiptId !== item.activationReceiptId)
      throw Error("AGNTES_ORG_PUBLICATION_CHANGED");
  }
  // Position membership is descriptive, not an executor role or a grant.
  const positions = snapshot.positions.map(position => ({
    id: position.id, title: position.title, parent: position.parent,
    occupants: position.occupants.map(occupant => occupant.kind === "human"
      ? { kind: "human" as const, userId: occupant.userId, status: "declared-not-verified" as const }
      : { kind: "agent" as const, identityId: occupant.identityId,
          instance: instances.find(item => item.identityId === occupant.identityId) ?? null }),
  }));
  return { tenantId: scope.tenantId, compositionDigest: snapshot.digest, revision: snapshot.revision,
    positions, instances, authority: "none" as const };
}
