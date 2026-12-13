import { AppError } from "../../errors.ts";
import { normalizeCompanySchema } from "./company-schema-normalization.ts";
import type { Store } from "../../db.ts";
import { TenantScopedStore } from "../../db-tenant.ts";
import { withTenantRls } from "../../db-rls.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
type SchemaStore = Store | TenantScopedStore;
function key(tenantId: string) {
  const scope = currentTenantScope();
  if (!tenantId || tenantId === "system" || tenantId.includes(":") || (scope && scope.tenantId !== tenantId))
    throw Error("COMPANY_SCHEMA_SCOPE_MISMATCH");
  return tenantId + ":" + tenantId;
}
/** Internal storage adapter: caller must already authorize tenant and operation. */
export async function readCompanySchema<T>(db: SchemaStore, tenantId: string): Promise<T | null> {
  const physical = key(tenantId);
  const row = db instanceof TenantScopedStore
    ? await db.getCompanySchema<T>(tenantId)
    : await withTenantRls(db, tenantId, () => db.get<T>(physical, "business-schemas", "default"));
  if (row && ((row as {tenantId?: string; id?: string}).tenantId !== tenantId || (row as {id?:string}).id !== "default"))
    throw Error("COMPANY_SCHEMA_ROW_SCOPE");
  return row;
}
export async function writeCompanySchema<T extends { id: string; tenantId: string }>(db: SchemaStore, tenantId: string, value: T): Promise<T> {
  const physical = key(tenantId);
  if (value.tenantId !== tenantId || value.id !== "default") throw Error("COMPANY_SCHEMA_ROW_SCOPE");
  // AG3_SCHEMA_WRITE_V1 (MT01 PS02) — validate before replacing the row, preserving the original format.
  try {
    normalizeCompanySchema(value, tenantId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    const code = error instanceof Error && /^COMPANY_SCHEMA_[A-Z_]+$/.test(error.message)
      ? error.message : "COMPANY_SCHEMA_INVALID";
    throw new AppError(code, 422);
  }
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

/** Canonical read projection for schema consumers; legacy owner fixtures retain
 * their old read path, but must have explicit identity before normalization. */
export async function readNormalizedCompanySchema(db: SchemaStore, tenantId: string) {
  const row = await readCompanySchema<unknown>(db, tenantId);
  return row === null ? null : normalizeCompanySchema(row,tenantId);
}
export async function readNormalizedSchemaForActor(db: SchemaStore, owner: string) {
  const scope = currentTenantScope();
  if (scope) return readNormalizedCompanySchema(db,scope.tenantId);
  // Preserve existing explicit non-RLS fixture compatibility. No production fallback.
  const row = await readSchemaForActor<unknown>(db,owner);
  if (row === null) return null;
  const legacy = row as {tenantId?:string;id?:string};
  return normalizeCompanySchema({...legacy,id:legacy.id??"default",tenantId:legacy.tenantId??owner},legacy.tenantId??owner);
}
