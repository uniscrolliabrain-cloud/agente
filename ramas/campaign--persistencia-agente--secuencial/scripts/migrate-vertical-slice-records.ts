// MIGRATE_VERTICAL_SLICE_RECORDS_V1 - campaña 04.
// Ver: docs/vertical-slice-actual/04-datos/CAMPAIGN.md
//
// Uso:
//   pnpm exec tsx scripts/migrate-vertical-slice-records.ts            # inventario (no escribe)
//   pnpm exec tsx scripts/migrate-vertical-slice-records.ts --apply    # escribe tenantId + diario
//   --limit=N   limita cuántas filas se actualizan en esta pasada
//   --kinds=a,b limita el inventario a esos kinds
//
// Nunca mueve una fila entre tenants ni inventa un actor: lo que no se puede
// atribuir se queda en `review.json` y el script sale con 0 avisándolo.

import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { registerLocalWriter } from "../apps/server/src/backup-maintenance.ts";
import { createStore } from "../apps/server/src/db.ts";
import {
  RECORD_KINDS,
  applyRecordMigration,
  planRecordMigration,
  type MigrationRow,
} from "../apps/server/src/engine/tenant-records.ts";

const args = new Set(process.argv.slice(2));
const apply = args.has("--apply");
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : undefined;
const kindsArg = process.argv.find((a) => a.startsWith("--kinds="));
const kinds = kindsArg ? kindsArg.split("=")[1].split(",").filter(Boolean) : Object.keys(RECORD_KINDS);

const OUT_DIR = join("artifacts", "migrations");

async function main() {
  if (process.env.MULTI_TENANT_SHARED === "true") throw Error("RECORD_MIGRATION_SHARED_REQUIRES_EXPLICIT_MAINTENANCE");
  if (!process.env.DATABASE_URL) throw Error("PGLITE_INVENTORY_REQUIRES_OFFLINE_COPY: refusing to open or bootstrap live data");
  if (apply) await registerLocalWriter(process.env.DATA_DIR ?? ".agente", process.env.DATABASE_URL);
  const db = await createStore({
    dataDir: process.env.DATA_DIR ?? ".agente",
    databaseUrl: process.env.DATABASE_URL,
    schemaMode: "runtime",
  });
  try {
    const rows: MigrationRow[] = [];
    for (const kind of kinds) {
      const found = await db.select<MigrationRow>("SELECT owner,kind,id,data AS value,xmin::text || ':' || ctid::text || ':' || updated_at::text AS revision,md5(data::text) AS digest FROM records WHERE kind=$1 ORDER BY owner,id LIMIT 5001", [kind]);
      if (found.length > 5000) throw Error("RECORD_MIGRATION_INVENTORY_LIMIT:" + kind);
      rows.push(...found);
    }

    const plan = planRecordMigration(rows);
    await mkdir(OUT_DIR, { recursive: true });
    await writeFile(
      join(OUT_DIR, "inventory.json"),
      JSON.stringify({ at: new Date().toISOString(), kinds, plan }, null, 2),
    );
    if (plan.review.length > 0) {
      await writeFile(
        join(OUT_DIR, "review.json"),
        JSON.stringify({ at: new Date().toISOString(), review: plan.review }, null, 2),
      );
    }

    console.log(`[migrate-records] filas=${plan.total} kinds=${kinds.length}`);
    console.log(
      `[migrate-records] por scope: ${Object.entries(plan.byScope)
        .filter(([, n]) => n > 0)
        .map(([scope, n]) => `${scope}=${n}`)
        .join(" ")}`,
    );
    console.log(`[migrate-records] a actualizar=${plan.toUpdate.length} revisión=${plan.review.length}`);
    console.log(`[migrate-records] informe: ${join(OUT_DIR, "inventory.json")}`);

    if (plan.review.length > 0) {
      console.warn("[migrate-records] hay filas sin atribuir: no se tocan (review.json)");
    }
    if (!apply) {
      console.log("[migrate-records] dry-run: no se ha escrito nada (--apply para migrar)");
      return;
    }

    const journalPath = join(OUT_DIR, "journal.jsonl");
    await mkdir(dirname(journalPath), { recursive: true });
    const result = await applyRecordMigration(db, plan, {
      ...(limit !== undefined ? { limit } : {}),

    });
    const receipts = await db.select<{ data: unknown }>("SELECT data FROM records WHERE kind='record-migration-journal' ORDER BY owner,id LIMIT 50001");
    if (receipts.length > 50000) throw Error("RECORD_MIGRATION_EXPORT_LIMIT");
    const temporary = journalPath + "." + process.pid + ".tmp";
    await writeFile(temporary, receipts.map(row => JSON.stringify(row.data)).join("\n") + "\n", { mode: 0o600, flag: "wx" });
    await rename(temporary, journalPath);
    console.log(
      `[migrate-records] aplicado: actualizadas=${result.updated} omitidas=${result.skipped} conflictos=${result.conflicts} diferidas=${result.deferred} sin-cambio=${result.unchanged} export=${journalPath}`,
    );
  } finally {
    await db.close();
  }
}

void main().catch((error) => {
  console.error("[migrate-records] fallo:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
