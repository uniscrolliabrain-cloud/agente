import type { Store } from "../../../db.ts";

/** Explicit migration run by the schema owner; application roles must not own tables. */
export const cognitionTables = [
  "egress_quotas", "egress_receipts", "rag_refs", "import_plans", "import_receipts", "attention", "chat_runs", "lane_locks", "lane_slots", "lane_usage",
  "slow_jobs", "sequences", "events", "cursors", "inbox", "objects", "edges",
  "revocations", "deliveries", "delivery_recoveries", "snapshots", "prompts",
].map((name) => `cognition_v2_${name}`);

export const longitudinalTables = ["cognition_v2_longitudinal_segments"];
export const voiceTables = ["consents", "locks", "sessions", "turns", "receipts"].map((name) => `cognition_v2_voice_${name}`);
export const cyberTables = ["cursors", "inbox"].map((name) => `cognition_v2_cyber_${name}`);

/** Optional modules must be installed explicitly before including them in this migration. */
export async function installCognitionRls(db: Store, modules: { voice?: boolean; cyber?: boolean; longitudinal?: boolean } = {}): Promise<void> {
  if (db.backend !== "postgres") throw Error("COGNITION_RLS_REQUIRES_POSTGRES");
  const tables = requiredCognitionTables(modules);
  await db.transaction(async () => {
    for (const table of tables) {
      // Identifiers come exclusively from the static schema inventory above.
      await db.rawQuery(`LOCK TABLE ${table} IN ACCESS EXCLUSIVE MODE`);
      const unexpected = await db.rawQuery(`
        SELECT polname FROM pg_policy WHERE polrelid = $1::regclass
          AND polname <> 'cognition_tenant_isolation'
      `, [table]);
      if (unexpected.length) throw Error("COGNITION_RLS_UNREVIEWED_POLICY:" + table);
      await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await db.rawQuery(`DROP POLICY IF EXISTS cognition_tenant_isolation ON ${table}`);
      await db.rawQuery(`CREATE POLICY cognition_tenant_isolation ON ${table}
        USING (tenant = nullif(current_setting('app.tenant_id', true), ''))
        WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), ''))`);
    }
  });
}


export type CognitionRlsModules = { voice?: boolean; cyber?: boolean; longitudinal?: boolean };
export function requiredCognitionTables(modules: CognitionRlsModules): string[] {
  return [...cognitionTables, ...(modules.voice ? voiceTables : []),
    ...(modules.cyber ? cyberTables : []), ...(modules.longitudinal ? longitudinalTables : [])];
}

/** Read-only restricted-role startup gate. No DDL or policy repair at runtime.
 * The expected predicate is PostgreSQL's canonical deparse of the migration
 * predicate; reject drift instead of trusting a matching policy name.
 */
export async function assertCognitionRls(db: Store, modules: CognitionRlsModules = {}): Promise<void> {
  if (db.backend !== "postgres" || !db.recordsRls) throw Error("COGNITION_RLS_REQUIRES_SHARED_POSTGRES");
  const tables = requiredCognitionTables(modules);
  const predicate = "(tenant = NULLIF(current_setting('app.tenant_id'::text, true), ''::text))";
  const rows = await db.select<{ name: string; ready: boolean }>(`
    SELECT c.relname AS name,
      c.relkind = 'r' AND c.relrowsecurity AND c.relforcerowsecurity
      AND c.relnamespace = to_regnamespace(current_schema())
      AND current_user = session_user
      AND EXISTS (SELECT 1 FROM pg_roles r WHERE r.rolname=current_user AND r.rolcanlogin)
      AND NOT pg_has_role(c.relowner, 'MEMBER')
      AND NOT EXISTS (SELECT 1 FROM pg_roles r
        WHERE (r.rolsuper OR r.rolbypassrls OR r.rolcreaterole OR r.rolcreatedb)
          AND pg_has_role(r.oid, 'MEMBER'))
      AND NOT has_schema_privilege(c.relnamespace, 'CREATE')
      AND NOT has_table_privilege(c.oid, 'TRUNCATE')
      AND NOT has_table_privilege(c.oid, 'TRIGGER')
      AND NOT has_table_privilege(c.oid, 'REFERENCES')
      AND has_table_privilege(c.oid, 'SELECT') AND has_table_privilege(c.oid, 'INSERT')
      AND has_table_privilege(c.oid, 'UPDATE') AND has_table_privilege(c.oid, 'DELETE')
      AND NULLIF(current_setting('app.tenant_id', true), '') IS NULL
      AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=c.oid
        AND a.attname='tenant' AND a.atttypid='text'::regtype
        AND a.attnotnull AND NOT a.attisdropped)
      AND (SELECT count(*)=1 AND bool_and(polname='cognition_tenant_isolation'
        AND polcmd='*' AND polpermissive AND polroles=ARRAY[0::oid]
        AND pg_get_expr(polqual,polrelid)=$2
        AND pg_get_expr(polwithcheck,polrelid)=$2)
        FROM pg_policy WHERE polrelid=c.oid) AS ready
    FROM pg_class c WHERE c.oid IN
      (SELECT to_regclass(name) FROM unnest($1::text[]) AS names(name))
  `, [tables, predicate]);
  const ready = new Set(rows.filter(row => row.ready === true).map(row => row.name));
  const missing = tables.filter(table => !ready.has(table));
  if (missing.length) throw Error("COGNITION_RLS_RUNTIME_NOT_READY:" + missing.join(","));
}

/** Activation is deliberately independent of successful schema verification.
 * Also check the profile captured by Store, not only a mutable environment.
 * Do not remove this fence until the shared identity and runtime gates are certified.
 */
export function assertCognitionRuntimeUnshared(db: Store): void {
  if (db.recordsRls || process.env.MULTI_TENANT_SHARED === "true")
    throw Error("COGNITION_V2_SHARED_RLS_NOT_CERTIFIED");
}

/** Scope SQL work to one tenant, including calls from background workers.
 * On shared Postgres, Store binds its transaction-local tenant setting.
 * Never use this to authorize a tenant supplied by a client.
 */
const RESERVED_TENANTS = new Set(["system", "default"]); // FALLBACK_TENANT_V1
export function withCognitionTenant<T>(db: Store, tenantId: string, fn: () => Promise<T>): Promise<T> {
  // FALLBACK_TENANT_V1 - "system" y "default" son reservados: nunca son empresas reales.
  if (!tenantId || RESERVED_TENANTS.has(tenantId) || /[:\u0000-\u0020\u007f]/.test(tenantId))
    throw Error("COGNITION_RLS_INVALID_TENANT");
  return db.withRecordsTenant(tenantId, fn);
}
