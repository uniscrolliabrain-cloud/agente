import type { Store } from "../../../db.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { TenantMembership, TenantService } from "../../tenant.ts";
import { assertCognitionRuntimeUnshared } from "./rls.ts";

/** Trusted identity boundary: no generic Store, credentials or membership list
 * is exposed to cognition. Implementations must read fresh membership,
 * tenant suspension and active user status, and deny on missing evidence.
 * Storage scope alone never establishes actor authority.
 */
export interface CognitionIdentityPort {
  readActiveMembership(tenantId: string, actorId: string): Promise<TenantMembership | null>;
}

/** Compatibility adapter for the existing isolated profile only. The physical
 * user-tenants and system/users keys are not authorized by shared records RLS.
 * Do not substitute a system-scoped query, broad grant or legacy fallback.
 */
export function createIsolatedCognitionIdentityPort(
  db: Store,
  memberships: Pick<TenantService, "findMembership" | "tenantState">,
): CognitionIdentityPort {
  assertCognitionRuntimeUnshared(db);
  return {
    async readActiveMembership(tenantId, actorId) {
      assertCognitionRuntimeUnshared(db);
      const scope = currentTenantScope();
      if (!tenantId || !actorId || (scope && scope.tenantId !== tenantId)) return null;
      const membership = await memberships.findMembership(actorId, tenantId);
      if (!membership || membership.tenantId !== tenantId || membership.userId !== actorId ||
          membership.id !== tenantId || !["owner", "admin", "member"].includes(membership.role)) return null;
      if ((await memberships.tenantState(tenantId)).suspended) return null;
      const user = await db.get<{ data: { active: boolean } }>("system", "users", actorId);
      return user?.data?.active === true ? membership : null;
    },
  };
}
