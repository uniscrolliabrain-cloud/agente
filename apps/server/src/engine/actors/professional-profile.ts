import type { Store } from "../../db.ts";
import { humanProfessionalProfileSchema, type HumanProfessionalProfile } from "../../../../../packages/domain/src/actor.ts";
import type { TenantService } from "../tenant.ts";
import { UserService } from "../../users.ts";

/** Internal self-context reader; callers must bind IDs to the authenticated principal.
 * No route, grant, write or legacy membership fallback is provided here.
 */
export async function readOwnProfessionalProfile(
  db: Store, tenants: TenantService, principal: { tenantId: string; userId: string },
): Promise<HumanProfessionalProfile | null> {
  const { tenantId, userId } = principal;
  if (!tenantId || !userId || tenantId.includes(":") || tenantId === "system") return null;
  const user = await new UserService(db).getById(userId);
  if (!user?.active || !await tenants.findMembership(userId, tenantId) ||
      (await tenants.tenantState(tenantId)).suspended) return null;
  const row = await db.get(tenantId, "human-professional-profiles", userId);
  if (!row) return null;
  const parsed = humanProfessionalProfileSchema.parse(row);
  if (parsed.id !== userId || parsed.tenantId !== tenantId || parsed.userId !== userId) throw Error("AGNTES_PROFESSIONAL_PROFILE_SCOPE");
  if (!await tenants.findMembership(userId, tenantId) ||
      (await tenants.tenantState(tenantId)).suspended ||
      !(await new UserService(db).getById(userId))?.active) return null;
  return parsed;
}
