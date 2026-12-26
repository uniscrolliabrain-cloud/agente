import type { Store } from "../../db.ts";
import { TenantScopedStore } from "../../db-tenant.ts";
import { withTenantRls } from "../../db-rls.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
type SchemaStore = Store | TenantScopedStore;
function key(tenantId: string) {
  const scope = currentTenantScope();
  if (!tenantId || tenantId.includes(":") || (scope && scope.tenantId !== tenantId))
    throw Error("COMPANY_SCHEMA_SCOPE_MISMATCH");
  return tenantId + ":" + tenantId;
}
/** Internal storage adapter: caller must already authorize tenant and operation. */
export async function readCompanySchema<T>(db: SchemaStore, tenantId: string): Promise<T | null> {
  const physical = key(tenantId);
  const row = db instanceof TenantScopedStore
    ? await db.getCompanySchema<T>(tenantId)
    : await withTenantRls(db, tenantId, () => db.get<T>(physical, "business-schemas", "default"));
  if (row && ((row as {tenantId?: string; id?: string}).tenantId !== tenantId ||
    (row as {id?: string}).id !== "default"))
    throw Error("COMPANY_SCHEMA_ROW_SCOPE");
  return row;
}
export async function writeCompanySchema<T extends { id: string; tenantId: string }>(db: SchemaStore, tenantId: string, value: T): Promise<T> {
  const physical = key(tenantId);
  if (value.tenantId !== tenantId || value.id !== "default") throw Error("COMPANY_SCHEMA_ROW_SCOPE");
  return db instanceof TenantScopedStore
    ? db.putCompanySchema(tenantId, value)
    : withTenantRls(db, tenantId, () => db.put(physical, "business-schemas", value));
}
/** Only the explicit unscoped non-RLS compatibility path retains old owner fixtures. */
export async function readSchemaForActor<T>(db: SchemaStore, owner: string): Promise<T | null> {
  const scope = currentTenantScope();
  if (scope) return readCompanySchema<T>(db, scope.tenantId);
  if (db.recordsRls || db instanceof TenantScopedStore) throw Error("COMPANY_SCHEMA_ACTIVE_SCOPE_REQUIRED");
  return db.get<T>(owner, "business-schemas", "default");
}
