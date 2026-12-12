import type { Store } from "../../db.ts";
import { withTenantRls } from "../../db-rls.ts";
import { humanProfessionalProfileSchema, type HumanProfessionalProfile } from "../../../../../packages/domain/src/actor.ts";
import { TenantService } from "../tenant.ts";
import { UserService } from "../../users.ts";
import type { Config } from "../../config.ts";
import { currentTenantScope } from "../../tenant-scope.ts";

/** Internal self-context reader; callers must bind IDs to the authenticated principal.
 * No route, grant, write or legacy membership fallback is provided here.
 */
export async function readOwnProfessionalProfile(
  db: Store, tenants: TenantService, principal: { tenantId: string; userId: string },
): Promise<HumanProfessionalProfile | null> {
  const { tenantId, userId } = principal;
  const scope = currentTenantScope();
  if (!scope || scope.tenantId !== tenantId || scope.actorId !== userId) return null;
  if (!tenantId || !userId || tenantId.includes(":") || tenantId === "system") return null;
  const user = await new UserService(db).getById(userId);
  if (!user?.active || !await tenants.findMembership(userId, tenantId) ||
      (await tenants.tenantState(tenantId)).suspended) return null;
  const owner = db.recordsRls ? `${tenantId}:${tenantId}` : tenantId;
  const row = await withTenantRls(db, tenantId, () => db.get(owner, "human-professional-profiles", userId));
  if (!row) return null;
  const parsed = humanProfessionalProfileSchema.parse(row);
  if (parsed.id !== userId || parsed.tenantId !== tenantId || parsed.userId !== userId) throw Error("AGNTES_PROFESSIONAL_PROFILE_SCOPE");
  if (!await tenants.findMembership(userId, tenantId) ||
      (await tenants.tenantState(tenantId)).suspended ||
      !(await new UserService(db).getById(userId))?.active) return null;
  // A concurrent edit can invalidate a profile between membership checks.
  const latest = await withTenantRls(db, tenantId, () => db.get(owner, "human-professional-profiles", userId));
  if (!latest || JSON.stringify(humanProfessionalProfileSchema.parse(latest)) !== JSON.stringify(parsed)) return null;
  return parsed;
}


/** Internal persistence port. The caller must enforce the existing PDP and bind
 * the approved payload before invoking this function. No public route.
 * CAS prevents concurrent edits from silently replacing a revision.
 */
export async function persistReviewedProfessionalProfile(
  db: Store, config: Config, input: unknown, expectedRevision: number,
  assertApproved: (profile: HumanProfessionalProfile, expectedRevision: number) => Promise<void>,
): Promise<HumanProfessionalProfile> {
  const profile = humanProfessionalProfileSchema.parse(input);
  const { tenantId, userId } = profile;
  const scope = currentTenantScope();
  if (!scope || scope.tenantId !== tenantId || tenantId.includes(":") || tenantId === "system" ||
      profile.id !== userId || !Number.isSafeInteger(expectedRevision) || expectedRevision < 0 ||
      profile.revision !== expectedRevision + 1) throw Error("AGNTES_PROFILE_INVALID_REVISION_OR_SCOPE");
  return db.transaction(async tx => {
    const tenants = new TenantService(tx, config);
    const assertReviewer = async () => {
      const reviewer = await new UserService(tx).getById(scope.actorId);
      const membership = await tenants.findMembership(scope.actorId, tenantId);
      if (!reviewer?.active || !membership || (await tenants.tenantState(tenantId)).suspended)
        throw Error("AGNTES_PROFILE_REVIEWER_MEMBERSHIP_REQUIRED");
    };
    await assertReviewer();
    await assertApproved(humanProfessionalProfileSchema.parse(profile), expectedRevision);
    await assertReviewer();
    if (!(await new UserService(tx).getById(userId))?.active ||
        !await tenants.findMembership(userId, tenantId) ||
        (await tenants.tenantState(tenantId)).suspended) throw Error("AGNTES_PROFILE_MEMBERSHIP_REQUIRED");
    const kind = "human-professional-profiles";
    const owner = tx.recordsRls ? `${tenantId}:${tenantId}` : tenantId;
    const current = await tx.get(owner, kind, userId);
    if (current) {
      const previous = humanProfessionalProfileSchema.parse(current);
      if (previous.id !== userId || previous.userId !== userId || previous.tenantId !== tenantId ||
          previous.revision !== expectedRevision) throw Error("AGNTES_PROFILE_REVISION_CONFLICT");
    } else if (expectedRevision !== 0) throw Error("AGNTES_PROFILE_REVISION_CONFLICT");
    const saved = current
      ? await tx.compareAndSwap<HumanProfessionalProfile>(owner, kind, userId, { revision: expectedRevision }, profile)
      : await tx.insertIfAbsent(owner, kind, profile);
    if (!saved) throw Error("AGNTES_PROFILE_REVISION_CONFLICT");
    // Revalidate after the write; a failed check rolls back the CAS/insert.
    await assertApproved(humanProfessionalProfileSchema.parse(profile), expectedRevision);
    await assertReviewer();
    if (!(await new UserService(tx).getById(userId))?.active ||
        !await tenants.findMembership(userId, tenantId) ||
        (await tenants.tenantState(tenantId)).suspended) throw Error("AGNTES_PROFILE_MEMBERSHIP_REQUIRED");
    return humanProfessionalProfileSchema.parse(saved);
  });
}
