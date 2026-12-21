import type { Store } from "./db.ts";

// The physical key is the provenance for scoped records. Plain keys only
// carry provenance where the existing writer defines their meaning.
const partitionFunction = `
  CREATE OR REPLACE FUNCTION agntia_records_partition(record_owner text, record_kind text, record_id text, record_data jsonb)
  RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = pg_catalog AS $partition$
    SELECT CASE
      WHEN jsonb_typeof(record_data) <> 'object' THEN NULL
      WHEN record_owner = 'system' AND record_kind = 'tenant-membership'
        AND record_id NOT IN ('', 'system', 'default') AND position(':' in record_id) = 0
        AND record_id !~ '[[:space:][:cntrl:]]'
        AND record_data->>'tenantId' = record_id THEN 'system'
      WHEN record_owner = 'system' AND record_kind = 'maintain-cursor' AND record_id = 'sops-eval'
        AND NOT (record_data ? 'tenantId') THEN 'system'
      WHEN record_owner = 'system'
        AND ((record_kind = 'worker-status' AND record_id = 'tasks')
          OR (record_kind = 'maintenance' AND record_id IN ('maintain-tenant-cursor', 'meta-loop-cursor'))
          OR (record_kind = 'tenant-state' AND record_id NOT IN ('', 'system', 'default')
            AND position(':' in record_id) = 0 AND record_id !~ '[[:space:][:cntrl:]]'))
        AND NOT (record_data ? 'tenantId') THEN 'system'
      WHEN record_kind = 'sequences' AND record_id <> ''
        AND record_owner NOT IN ('', 'system', 'default') AND position(':' in record_owner) = 0
        AND record_owner !~ '[[:space:][:cntrl:]]'
        AND (NOT (record_data ? 'tenantId') OR record_data->>'tenantId' = record_owner)
        THEN record_owner
      WHEN strpos(record_owner, ':') > 1 AND split_part(record_owner, ':', 1) NOT IN ('system', 'default')
        AND split_part(record_owner, ':', 1) !~ '[[:space:][:cntrl:]]'
        AND length(record_owner) > strpos(record_owner, ':')
        AND (NOT (record_data ? 'tenantId') OR record_data->>'tenantId' = split_part(record_owner, ':', 1))
        THEN split_part(record_owner, ':', 1)
      ELSE NULL
    END
  $partition$`;

/** Explicit schema maintenance. Protect journal rows even through raw SQL. */
export async function installRecordMigrationJournalGuard(query: (sql: string) => Promise<unknown>): Promise<void> {
  await query(`CREATE OR REPLACE FUNCTION agntia_guard_record_migration_journal()
    RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $guard$
    BEGIN
      IF TG_OP = 'TRUNCATE' THEN
        IF EXISTS (SELECT 1 FROM records WHERE kind='record-migration-journal') THEN
          RAISE EXCEPTION 'RECORD_MIGRATION_JOURNAL_IMMUTABLE';
        END IF;
        RETURN NULL;
      END IF;
      RAISE EXCEPTION 'RECORD_MIGRATION_JOURNAL_IMMUTABLE';
    END;
    $guardimport type { Store } from "./db.ts";

// The physical key is the provenance for scoped records. Plain keys only
// carry provenance where the existing writer defines their meaning.
const partitionFunction = `
  CREATE OR REPLACE FUNCTION agntia_records_partition(record_owner text, record_kind text, record_id text, record_data jsonb)
  RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = pg_catalog AS $partition$
    SELECT CASE
      WHEN jsonb_typeof(record_data) <> 'object' THEN NULL
      WHEN record_owner = 'system' AND record_kind = 'tenant-membership'
        AND record_id NOT IN ('', 'system', 'default') AND position(':' in record_id) = 0
        AND record_id !~ '[[:space:][:cntrl:]]'
        AND record_data->>'tenantId' = record_id THEN 'system'
      WHEN record_owner = 'system' AND record_kind = 'maintain-cursor' AND record_id = 'sops-eval'
        AND NOT (record_data ? 'tenantId') THEN 'system'
      WHEN record_owner = 'system'
        AND ((record_kind = 'worker-status' AND record_id = 'tasks')
          OR (record_kind = 'maintenance' AND record_id IN ('maintain-tenant-cursor', 'meta-loop-cursor'))
          OR (record_kind = 'tenant-state' AND record_id NOT IN ('', 'system', 'default')
            AND position(':' in record_id) = 0 AND record_id !~ '[[:space:][:cntrl:]]'))
        AND NOT (record_data ? 'tenantId') THEN 'system'
      WHEN record_kind = 'sequences' AND record_id <> ''
        AND record_owner NOT IN ('', 'system', 'default') AND position(':' in record_owner) = 0
        AND record_owner !~ '[[:space:][:cntrl:]]'
        AND (NOT (record_data ? 'tenantId') OR record_data->>'tenantId' = record_owner)
        THEN record_owner
      WHEN strpos(record_owner, ':') > 1 AND split_part(record_owner, ':', 1) NOT IN ('system', 'default')
        AND split_part(record_owner, ':', 1) !~ '[[:space:][:cntrl:]]'
        AND length(record_owner) > strpos(record_owner, ':')
        AND (NOT (record_data ? 'tenantId') OR record_data->>'tenantId' = split_part(record_owner, ':', 1))
        THEN split_part(record_owner, ':', 1)
      ELSE NULL
    END
  $partition$`;

);
  await query("DROP TRIGGER IF EXISTS agntia_guard_record_migration_update ON records");
  await query("CREATE TRIGGER agntia_guard_record_migration_update BEFORE UPDATE ON records FOR EACH ROW WHEN (OLD.kind='record-migration-journal' OR NEW.kind='record-migration-journal') EXECUTE FUNCTION agntia_guard_record_migration_journal()");
  await query("DROP TRIGGER IF EXISTS agntia_guard_record_migration_delete ON records");
  await query("CREATE TRIGGER agntia_guard_record_migration_delete BEFORE DELETE ON records FOR EACH ROW WHEN (OLD.kind='record-migration-journal') EXECUTE FUNCTION agntia_guard_record_migration_journal()");
  await query("DROP TRIGGER IF EXISTS agntia_guard_record_migration_truncate ON records");
  await query("CREATE TRIGGER agntia_guard_record_migration_truncate BEFORE TRUNCATE ON records FOR EACH STATEMENT EXECUTE FUNCTION agntia_guard_record_migration_journal()");
}

/** Explicit schema maintenance, using a migration connection. Never called by the runtime. */
export async function enableRls(store: Store): Promise<boolean> {
  if (!store.recordsRls) return false;
  await store.transaction(async () => {
    await store.rawQuery("LOCK TABLE records IN ACCESS EXCLUSIVE MODE");
    const unexpected = await store.rawQuery(`
      SELECT polname FROM pg_policy WHERE polrelid = 'records'::regclass
      AND polname NOT IN ('tenant_isolation', 'agntia_records_tenant_isolation', 'agntia_records_control_read')
    `);
    if (unexpected.length) throw Error("RECORDS_RLS_UNREVIEWED_POLICY");
    await store.rawQuery("ALTER TABLE records NO FORCE ROW LEVEL SECURITY");
    await store.rawQuery("ALTER TABLE records ADD COLUMN IF NOT EXISTS tenant_id text");
    const [legacy] = await store.rawQuery<{ used_default: boolean }>(`
      SELECT pg_get_expr(d.adbin, d.adrelid) = $1 AS used_default
      FROM pg_attrdef d JOIN pg_attribute a ON a.attrelid=d.adrelid AND a.attnum=d.adnum
      WHERE d.adrelid='records'::regclass AND a.attname='tenant_id'
    `, ["'default'::text"]);
    await store.rawQuery("ALTER TABLE records ALTER COLUMN tenant_id DROP DEFAULT, ALTER COLUMN tenant_id DROP NOT NULL");
    await store.rawQuery(partitionFunction);
    await store.rawQuery("DROP TRIGGER IF EXISTS agntia_records_fill_tenant ON records");
    await store.rawQuery(`
      UPDATE records SET tenant_id = agntia_records_partition(owner, kind, id, data)
      WHERE (tenant_id IS NULL OR ($1::boolean AND tenant_id = 'default'))
        AND tenant_id IS DISTINCT FROM agntia_records_partition(owner, kind, id, data)
    `, [legacy?.used_default === true]);
    await store.rawQuery(`
      CREATE OR REPLACE FUNCTION agntia_records_fill_tenant()
      RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $fill$
      BEGIN
        IF NEW.tenant_id IS NULL THEN
          NEW.tenant_id := agntia_records_partition(NEW.owner, NEW.kind, NEW.id, NEW.data);
        END IF;
        RETURN NEW;
      END
      $fill$
    `);
    await store.rawQuery(`
      CREATE TRIGGER agntia_records_fill_tenant BEFORE INSERT ON records
      FOR EACH ROW EXECUTE FUNCTION agntia_records_fill_tenant()
    `);
    await store.rawQuery("CREATE INDEX IF NOT EXISTS records_tenant_owner_kind_idx ON records(tenant_id, owner, kind, id)");
    await store.rawQuery("DROP POLICY IF EXISTS tenant_isolation ON records");
    await store.rawQuery("DROP POLICY IF EXISTS agntia_records_tenant_isolation ON records");
    await store.rawQuery("DROP POLICY IF EXISTS agntia_records_control_read ON records");
    const predicate = `tenant_id = NULLIF(current_setting('app.tenant_id', true), '')
       AND tenant_id = agntia_records_partition(owner, kind, id, data)`;
    await store.rawQuery(`
      CREATE POLICY agntia_records_tenant_isolation ON records
      USING (${predicate}) WITH CHECK (${predicate})
    `);
    // A worker must see the kill switch for the company it is about to run.
    // Tenants can read the heartbeat and their own switch, with no platform writes.
    await store.rawQuery(`
      CREATE POLICY agntia_records_control_read ON records FOR SELECT
      USING (tenant_id = 'system' AND owner = 'system'
        AND agntia_records_partition(owner, kind, id, data) = 'system'
        AND NULLIF(current_setting('app.tenant_id', true), '') IS NOT NULL
        AND ((kind = 'worker-status' AND id = 'tasks')
          OR (kind = 'tenant-state' AND id = current_setting('app.tenant_id', true))))
    `);
    await installRecordMigrationJournalGuard(sql => store.rawQuery(sql));
    await store.rawQuery("ALTER TABLE records ENABLE ROW LEVEL SECURITY");
    await store.rawQuery("ALTER TABLE records FORCE ROW LEVEL SECURITY");
  });
  return true;
}

// Canonical pg_get_expr output (PG17/18). Exact comparison, not policy-name trust.
const recordsPredicate = "((tenant_id = NULLIF(current_setting('app.tenant_id'::text, true), ''::text)) AND (tenant_id = agntia_records_partition(owner, kind, id, data)))";
const controlPredicate = "((tenant_id = 'system'::text) AND (owner = 'system'::text) AND (agntia_records_partition(owner, kind, id, data) = 'system'::text) AND (NULLIF(current_setting('app.tenant_id'::text, true), ''::text) IS NOT NULL) AND (((kind = 'worker-status'::text) AND (id = 'tasks'::text)) OR ((kind = 'tenant-state'::text) AND (id = current_setting('app.tenant_id'::text, true)))))";

/** Runtime startup checks metadata only. Inherited administrative authority is unsafe too. */
export async function assertRecordsRls(store: Store): Promise<void> {
  const [row] = await store.select<{ ready: boolean }>(`
    SELECT c.relrowsecurity AND c.relforcerowsecurity
      AND NOT pg_has_role(c.relowner, 'MEMBER')
      AND NOT EXISTS (
        SELECT 1 FROM pg_roles r
        WHERE (r.rolsuper OR r.rolbypassrls) AND pg_has_role(r.oid, 'MEMBER')
      )
      AND NOT has_schema_privilege(c.relnamespace, 'CREATE')
      AND NOT has_table_privilege(c.oid, 'TRUNCATE')
      AND NOT has_table_privilege(c.oid, 'TRIGGER')
      AND NOT has_table_privilege(c.oid, 'REFERENCES')
      AND has_table_privilege(c.oid, 'SELECT')
      AND has_table_privilege(c.oid, 'INSERT')
      AND has_table_privilege(c.oid, 'UPDATE')
      AND has_table_privilege(c.oid, 'DELETE')
      AND NULLIF(current_setting('app.tenant_id', true), '') IS NULL
      AND EXISTS (
        SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid
        AND a.attname = 'tenant_id' AND a.atttypid = 'text'::regtype
        AND NOT a.attisdropped AND NOT a.atthasdef
      )
      AND EXISTS (
        SELECT 1 FROM pg_trigger t WHERE t.tgrelid = c.oid
        AND t.tgname = 'agntia_records_fill_tenant' AND t.tgenabled IN ('O', 'A')
        AND NOT t.tgisinternal AND t.tgtype = 7
        AND t.tgfoid = to_regprocedure('agntia_records_fill_tenant()')
        AND t.tgqual IS NULL AND t.tgnargs = 0
      )
      AND (
        SELECT count(*) = 2 AND bool_and(
          polpermissive AND polroles = ARRAY[0::oid] AND (
          (polname = 'agntia_records_tenant_isolation' AND polcmd = '*' AND polqual IS NOT NULL AND polwithcheck IS NOT NULL AND pg_get_expr(polqual, polrelid) = $1 AND pg_get_expr(polwithcheck, polrelid) = $1)
          OR (polname = 'agntia_records_control_read' AND polcmd = 'r' AND pg_get_expr(polqual, polrelid) = $2 AND polwithcheck IS NULL)))
        FROM pg_policy WHERE polrelid = c.oid
      ) AS ready
      AND EXISTS (
        SELECT 1 FROM pg_proc p
        WHERE p.oid = to_regprocedure('agntia_records_partition(text,text,text,jsonb)')
        AND p.prosrc = $3 AND p.provolatile = 'i' AND NOT p.prosecdef
        AND p.proconfig = ARRAY['search_path=pg_catalog']
        AND NOT pg_has_role(p.proowner, 'MEMBER')
      )
    FROM pg_class c WHERE c.oid = to_regclass('records')
  `, [recordsPredicate, controlPredicate, partitionFunction.split("$partition$")[1]]);
  if (row?.ready !== true) throw Error("RECORDS_RLS_RUNTIME_NOT_READY");
}

/** Reuses the Store's transaction connection, including nested Store calls. */
export function withTenantRls<T>(store: Store, tenantId: string, fn: () => Promise<T>): Promise<T> {
  return store.recordsRls ? store.withRecordsTenant(tenantId, fn) : fn();
}
