import type { Store } from "../../apps/server/src/db.ts";
import type { User } from "../../apps/server/src/users.ts";
import { DEFAULT_TENANT_ID, type TenantMembership } from "../../apps/server/src/engine/tenant.ts";
import { ACME_TENANT_ID } from "../../apps/server/src/acme-owner.ts";

/** No writes, fallback tenant, account creation or implicit role elevation. */
export async function preflightExistingOwner(db: Pick<Store,"rawQuery"|"get">, input: {
  email: string; expectedUserId: string; tenantId: string;
}) {
  const email = input.email.trim().toLowerCase();
  if (!email || !input.expectedUserId.trim() || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(input.tenantId) ||
      [DEFAULT_TENANT_ID, "system", ACME_TENANT_ID].includes(input.tenantId)) throw Error("VIVA_OWNER_SCOPE_INVALID");
  // OWNER_PREFLIGHT_EXACT_V1 (core-12 PS-04, I21): detect ambiguity outside the default list window.
  const rows = await db.rawQuery<{data:{id:string;data:User}}>(
    "SELECT data FROM records WHERE owner=$1 AND kind=$2 AND lower(btrim(data->'data'->>'email'))=$3 LIMIT 2",
    ["system","users",email]);
  const matches = rows.map(row=>row.data);
  if (matches.length !== 1) throw Error("VIVA_OWNER_IDENTITY_AMBIGUOUS_OR_MISSING");
  const row = matches[0]!;
  if (row.id !== input.expectedUserId || row.data.id !== row.id || row.data.active !== true)
    throw Error("VIVA_OWNER_IDENTITY_MISMATCH");
  const membership = await db.get<TenantMembership>(row.id,"user-tenants",input.tenantId);
  if (membership && (membership.id !== input.tenantId || membership.tenantId !== input.tenantId ||
      membership.userId !== row.id || membership.role !== "owner")) throw Error("VIVA_OWNER_MEMBERSHIP_CONFLICT");
  const primary = await db.get<{tenantId:string}>(row.id,"tenant-membership","default");
  const registry = await db.get<{id:string;operationKey?:string}>("system","tenant-membership",input.tenantId);
  const state = await db.get<{suspended?:boolean}>("system","tenant-state",input.tenantId);
  if (state?.suspended) throw Error("VIVA_TENANT_SUSPENDED");
  return { userId:row.id,tenantId:input.tenantId, membership:membership ? "reuse" as const : "missing" as const,
    primaryTenant:primary?.tenantId ?? null, registry:registry ? "requires_provenance_check" as const : "missing" as const,
    authority:"none" as const };
}
