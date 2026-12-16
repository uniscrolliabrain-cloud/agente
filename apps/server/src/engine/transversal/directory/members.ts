import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { UserService } from "../../../users.ts";
import type { TenantService } from "../../tenant.ts";
import type { LocalHumanMember } from "./index.ts";

/** Prepare outside the lexical budget, for one authenticated chat turn only.
 * Never cache across turns. Final transfer authorization remains with the kernel.
 * The caller must enforce human-directory visibility policy before invoking this.
 */
export async function prepareMemberSnapshot(
  identity: CognitiveIdentity,
  users: Pick<UserService, "list" | "getById">,
  tenants: Pick<TenantService, "findMembership" | "tenantState">,
  visible: (identity: CognitiveIdentity, actorId: string) => boolean,
): Promise<(scope: CognitiveIdentity) => readonly LocalHumanMember[]> {
  const empty = () => [];
  const {tenantId,actorId,owner,policyRevision,purpose}=identity;
  if (!tenantId || tenantId==="system" || tenantId.includes(":") || !actorId || actorId!==owner || purpose!=="chat") return empty;
  if ((await tenants.tenantState(tenantId)).suspended) return empty;
  const caller=await users.getById(actorId);
  if (!caller?.active || caller.id!==actorId || !await tenants.findMembership(actorId,tenantId)) return empty;
  const rows: LocalHumanMember[]=[];
  for (const user of await users.list()) {
    if (!user.active || !user.id || (user.id!==actorId && !visible(identity,user.id))) continue;
    const membership=await tenants.findMembership(user.id,tenantId);
    if (!membership) continue;
    rows.push({tenantId,actorId:user.id,displayName:user.name,role:membership.role,active:true});
  }
  if ((await tenants.tenantState(tenantId)).suspended || !await tenants.findMembership(actorId,tenantId)) return empty;
  return scope => scope.tenantId===tenantId && scope.actorId===actorId && scope.owner===owner &&
    scope.policyRevision===policyRevision && scope.purpose===purpose ? rows.map(row=>({...row})) : [];
}
