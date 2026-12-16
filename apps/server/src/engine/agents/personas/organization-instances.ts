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
  const instances = [];
  const observed = new Map<string, NonNullable<ReturnType<PersonaRegistry["describeIdentityInstance"]>>>();
  const publications = new Map<string, { publicationId: string; activationRevision: number; activationReceiptId: string }>();
  for (const identityId of ids) {
    const pin = pins.get(identityId);
    if (!pin) { instances.push({ identityId, status: "unresolved" as const }); continue; }
    const instance = registry.describeIdentityInstance(scope.tenantId, identityId, pin);
    if (!instance) { instances.push({ identityId, status: "not-registered" as const }); continue; }
    observed.set(identityId, instance);
    if (!instance.cachedEnabled) { instances.push({ identityId, status: "cache-disabled" as const }); continue; }
    const evidence = await readPublishedActorProfessionalContext(db, registry, scope, instance.personaId);
    if (!evidence) throw Error("AGNTES_ORG_PUBLICATION_REQUIRED");
    publications.set(identityId, { publicationId: evidence.publicationId, activationRevision: evidence.activationRevision, activationReceiptId: evidence.activationReceiptId });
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
  // Cache identity and enabled state alone do not prove the durable activation is unchanged.
  for (const [identityId, prior] of publications) {
    const instance = observed.get(identityId)!;
    const latest = await readPublishedActorProfessionalContext(db, registry, scope, instance.personaId);
    if (!latest || latest.publicationId !== prior.publicationId ||
        latest.activationRevision !== prior.activationRevision || latest.activationReceiptId !== prior.activationReceiptId)
      throw Error("AGNTES_ORG_PUBLICATION_CHANGED");
  }
  if (publications.size > 0) await assertPrincipal();
  return { tenantId: scope.tenantId, compositionDigest: snapshot.digest, instances, authority: "none" as const };
}
