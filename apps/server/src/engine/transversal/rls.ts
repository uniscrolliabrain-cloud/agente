// TRANSVERSAL_RLS_V1 - una sola politica de empresa para todas las tablas de la
// comunicacion transversal, la misma que usa cognition_v2_* (cognition_tenant_isolation).
// El actor se filtra siempre en la consulta; la empresa, ademas, en la base de datos.
import type { Store } from "../../db.ts";

export const TRANSVERSAL_TABLES = [
  "transversal_ag03_decisions", "transversal_ag04_thread_state", "transversal_ag04_receipts",
  "transversal_ag08_errands", "transversal_ag09_deliveries",
  "transversal_ag10_conversations", "transversal_ag10_messages",
] as const;

/** Solo con Postgres compartido: en una base por empresa el aislamiento es la propia base. */
export async function tenantPolicy(db: Store, table: typeof TRANSVERSAL_TABLES[number]): Promise<void> {
  if (db.backend === "postgres" && db.recordsRls) await applyTenantPolicy(db, table);
}
export async function applyTenantPolicy(db: Store, table: typeof TRANSVERSAL_TABLES[number]): Promise<void> {
  const unexpected = await db.rawQuery("SELECT polname FROM pg_policy WHERE polrelid=$1::regclass AND polname<>'cognition_tenant_isolation'", [table]);
  if (unexpected.length) throw Error("TRANSVERSAL_UNREVIEWED_POLICY:" + table);
  await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
  await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
  await db.rawQuery(`DROP POLICY IF EXISTS cognition_tenant_isolation ON ${table}`);
  await db.rawQuery(`CREATE POLICY cognition_tenant_isolation ON ${table}
    USING (tenant = nullif(current_setting('app.tenant_id', true), ''))
    WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), ''))`);
}
