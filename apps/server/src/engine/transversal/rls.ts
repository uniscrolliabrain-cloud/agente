// TRANSVERSAL_RLS_V1 - una sola politica de empresa para todas las tablas de la
// comunicacion transversal, la misma que usa cognition_v2_* (cognition_tenant_isolation).
// El actor se filtra siempre en la consulta; la empresa, ademas, en la base de datos.
import type { Store } from "../../db.ts";
import { installTenantTableRls, assertTenantTableRls } from "../cognition/v2/rls.ts";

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
  if (!TRANSVERSAL_TABLES.includes(table)) throw Error("TRANSVERSAL_UNKNOWN_TABLE");
  await installTenantTableRls(db, [table]);
}

export async function assertTransversalRls(db: Store): Promise<void> {
  await assertTenantTableRls(db, TRANSVERSAL_TABLES);
}
