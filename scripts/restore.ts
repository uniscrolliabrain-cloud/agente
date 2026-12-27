// Restaura una copia global en una carpeta nueva y, si procede, PostgreSQL.
import { parseArgs } from "node:util";
import { restoreBackup } from "../apps/server/src/backup-restore.ts";

async function main() {
  const { values } = parseArgs({ options: { from: { type: "string" }, to: { type: "string" } } });
  if (!values.from || !values.to) throw new Error("Uso: pnpm backup:restore --from DIR --to DIR_NUEVO");
  try {
    await restoreBackup({
      from: values.from,
      to: values.to,
      databaseUrl: process.env.RESTORE_DATABASE_URL,
    });
  } catch (error) {
    if (error instanceof Error && ("code" in error || !error.message.includes(" "))) {
      throw new Error("No se pudo restaurar la copia. Revisa las rutas, la conexión y pg_restore.");
    }
    throw error;
  }
  console.log("Restauración completa en el destino de ensayo.");
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Falló la restauración.");
  process.exitCode = 1;
});
