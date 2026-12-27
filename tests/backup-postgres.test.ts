// Comprueba el volcado y la recuperación de dos empresas en PostgreSQL desechable.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runBackup } from "../apps/server/src/backup.ts";
import { restoreBackup } from "../apps/server/src/backup-restore.ts";
import { createPool } from "../apps/server/src/db.ts";

const fixture = process.env.BACKUP_TEST_DATABASE_URL;

test("el backup de PostgreSQL recupera chats y archivos de dos empresas", { skip: !fixture }, async () => {
  const sourceUrl = new URL(fixture!);
  assert.equal(sourceUrl.hostname, "127.0.0.1");
  assert.equal(sourceUrl.pathname, "/agntia_backup_fixture");
  const targetUrl = new URL("/agntia_restore_fixture", sourceUrl);
  const root = await mkdtemp(join(tmpdir(), "agente-pg-backup-"));
  const source = createPool(sourceUrl.href);
  const target = createPool(targetUrl.href);
  try {
    await source.query("CREATE TABLE chats (tenant text, message text)");
    await source.query("INSERT INTO chats VALUES ('alfa', 'hola alfa'), ('beta', 'hola beta')");
    for (const tenant of ["alfa", "beta"]) {
      const files = join(root, "origin", "tenants", tenant, "files");
      await mkdir(files, { recursive: true });
      await writeFile(join(files, "nota.txt"), `nota ${tenant}`);
    }

    const backup = join(root, "backup");
    await runBackup({ sourceDir: join(root, "origin"), outDir: backup, databaseUrl: sourceUrl.href });
    const manifest = await readFile(join(backup, "manifest.json"), "utf8");
    assert.equal(JSON.parse(manifest).database.mode, "postgres");
    assert.ok(!manifest.includes(sourceUrl.password));
    assert.ok(!manifest.includes(sourceUrl.host));
    assert.ok((await readFile(join(backup, "database.dump"))).length > 0);

    const restored = join(root, "restored");
    await restoreBackup({ from: backup, to: restored, databaseUrl: targetUrl.href });
    assert.deepEqual((await target.query("SELECT * FROM chats ORDER BY tenant")).rows,
      (await source.query("SELECT * FROM chats ORDER BY tenant")).rows);
    for (const tenant of ["alfa", "beta"]) {
      assert.equal(await readFile(join(restored, "tenants", tenant, "files", "nota.txt"), "utf8"), `nota ${tenant}`);
    }
    await assert.rejects(
      restoreBackup({ from: backup, to: join(root, "repeated"), databaseUrl: targetUrl.href }),
      /tiene objetos o conexiones/,
    );
    await assert.rejects(
      restoreBackup({ from: backup, to: join(root, "source"), databaseUrl: sourceUrl.href }),
      /base explícita y distinta/,
    );
  } finally {
    await Promise.all([source.end(), target.end()]);
    await rm(root, { recursive: true, force: true });
  }
});
