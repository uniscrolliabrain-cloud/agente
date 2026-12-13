import type { HumanActor, ActorRole } from "../../../../../packages/domain/src/actor.ts";
import type { UserService } from "../../users.ts";
import type { TenantService } from "../tenant.ts";

/** Fresh role projection, not a second PDP. Legacy fallback is explicit and
 * restricted to tenants without durable membership history. */
export function createHumanRoleResolver(deps: {
  users: Pick<UserService,"getById">;
  tenants: Pick<TenantService,"findMembership"|"tenantState"|"hasDurableMemberships">;
  legacyFallbackAllowed: boolean;
}) {
  return async (tenantId: string, actor: HumanActor): Promise<readonly ActorRole[] | null> => {
    if (actor.id !== actor.userId || actor.tenantId !== tenantId || actor.active !== true) return null;
    const user = await deps.users.getById(actor.userId);
    if ((!user && !(deps.legacyFallbackAllowed && actor.userId === "local-user")) ||
        (user && (user.id !== actor.userId || user.active !== true))) return null;
    if ((await deps.tenants.tenantState(tenantId)).suspended) return null;
    const membership = await deps.tenants.findMembership(actor.userId,tenantId);
    if (membership) {
      if (!user || membership.id !== tenantId || membership.tenantId !== tenantId || membership.userId !== actor.userId) return null;
      if (membership.role === "owner") return ["owner"];
      if (membership.role === "admin") return ["manager"];
      return membership.role === "member" ? ["employee"] : null;
    }
    if (!deps.legacyFallbackAllowed || await deps.tenants.hasDurableMemberships(tenantId)) return null;
    return ["employee"];
  };
}
