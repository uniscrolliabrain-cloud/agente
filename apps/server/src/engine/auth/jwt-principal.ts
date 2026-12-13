import type { HumanActor } from "../../../../../packages/domain/src/actor.ts";
import type { JwtPayload } from "../../../../../packages/domain/src/jwt.ts";
import { AppError } from "../../errors.ts";
import type { UserService } from "../../users.ts";
import type { TenantService } from "../tenant.ts";

/** Only issuer-controlled claims select a company. Selection never grants membership. */
export function trustedJwtTenant(payload: JwtPayload): string {
  const direct = payload.tenant_id;
  const metadata = payload.app_metadata?.tenant_id;
  if (direct !== undefined && metadata !== undefined && direct !== metadata)
    throw new AppError("Conflicting JWT tenant claims", 401);
  const tenant = direct ?? metadata;
  if (!tenant || tenant.trim() !== tenant || tenant.length > 100 || /[:\u0000-\u0020\u007f]/.test(tenant))
    throw new AppError("JWT without trusted tenant claim", 401);
  return tenant;
}

export interface JwtPrincipalDeps {
  users: Pick<UserService, "getByAuthProviderId" | "getById">;
  tenants: Pick<TenantService, "findMembership" | "tenantState">;
}

/** Authentication is deliberately read-only. Provisioning is an explicit,
 * trusted administrative operation, not a side effect of presenting a JWT. */
export class JwtMembershipActorResolver {
  constructor(private readonly deps: JwtPrincipalDeps) {}

  async resolve(payload: JwtPayload): Promise<HumanActor> {
    const tenantId = trustedJwtTenant(payload);
    const sub = payload.sub;
    if (!sub || sub.trim() !== sub) throw new AppError("Invalid JWT subject", 401);
    const user = await this.deps.users.getByAuthProviderId(sub);
    if (!user || user.authProviderId !== sub) throw new AppError("Actor not found for sub", 401);
    if (user.active !== true) throw new AppError("Actor is inactive", 403);
    if (!await this.deps.tenants.findMembership(user.id, tenantId))
      throw new AppError("Actor is not a member of the claimed tenant", 403);
    if ((await this.deps.tenants.tenantState(tenantId)).suspended)
      throw new AppError("Tenant is suspended", 403);
    // Re-read after the asynchronous state check; neither platform admin nor
    // mutable token metadata can elevate a tenant member.
    const current = await this.deps.users.getById(user.id);
    if (!current || current.id !== user.id || current.authProviderId !== sub || current.active !== true)
      throw new AppError("Actor is inactive or unbound", 403);
    const membership = await this.deps.tenants.findMembership(user.id, tenantId);
    if (!membership || membership.userId !== user.id || membership.tenantId !== tenantId ||
        membership.id !== tenantId || !["owner", "admin", "member"].includes(membership.role))
      throw new AppError("Actor membership is no longer valid", 403);
    return {
      kind: "human", id: current.id, userId: current.id, tenantId,
      roles: [membership.role === "owner" ? "owner" : membership.role === "admin" ? "manager" : "employee"],
      profile: { name: current.name, email: current.email, language: "es" },
      active: true,
    };
  }
}
