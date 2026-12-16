import type { Store } from "../../../db.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import { installCognitionSchema } from "./storage.ts";
import { installCognitionRls, requiredCognitionTables, type CognitionRlsModules } from "./rls.ts";

/** Explicit offline schema-owner operation. Use createProvisioningStore with a
 * dedicated migrator connection, never createApp or a request-scoped Store.
 * Does not grant privileges, change role, migrate identity records or activate V2.
 */
export async function migrateCognitionStorage(db: Store, modules: CognitionRlsModules = {}): Promise<void> {
  if (db.backend !== "postgres" || !db.recordsRls)
    throw Error("COGNITION_MIGRATOR_REQUIRES_SHARED_POSTGRES");
  if (currentTenantScope() || db.inTransaction)
    throw Error("COGNITION_MIGRATOR_REQUIRES_UNSCOPED_CONNECTION");
  const tables = requiredCognitionTables(modules);
  await db.transaction(async () => {
    const [profile] = await db.select<{ ready: boolean }>(`
      SELECT current_user = session_user
        AND has_schema_privilege(current_schema(), 'CREATE')
        AND NULLIF(current_setting('app.tenant_id', true), '') IS NULL AS ready
    `);
    if (profile?.ready !== true) throw Error("COGNITION_MIGRATOR_PROFILE_DENIED");
    const assertOwned = async (requireAll: boolean) => {
      const rows = await db.select<{ name: string; owned: boolean }>(`
        SELECT names.name, c.relkind = 'r'
          AND c.relnamespace = to_regnamespace(current_schema())
          AND c.relowner = (SELECT oid FROM pg_roles WHERE rolname=current_user) AS owned
        FROM unnest($1::text[]) AS names(name)
        JOIN pg_class c ON c.oid=to_regclass(names.name)
      `, [tables]);
      if (rows.some(row => row.owned !== true) || (requireAll && rows.length !== tables.length))
        throw Error("COGNITION_MIGRATOR_SCHEMA_OWNERSHIP_MISMATCH");
    };
    await assertOwned(false);
    await installCognitionSchema(db, modules);
    await assertOwned(true);
    await installCognitionRls(db, modules);
  });
}
