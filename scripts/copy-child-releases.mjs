// Prepara los paquetes y la revisión que acompaña al servidor compilado.
import { spawnSync } from "node:child_process";
import { cp, mkdir, writeFile } from "node:fs/promises";

const source = new URL("../vendor/", import.meta.url);
const target = new URL("../dist/vendor/", import.meta.url);
await mkdir(target, { recursive: true });
for (const name of ["dogfooding-02", "agntia-webstudio-capabilities-0.3.0.tgz"]) {
  await cp(new URL(name, source), new URL(name, target), { recursive: true });
}

// El servidor de antesala construye desde un worktree Git. Una imagen sin
// metadatos Git mantiene el indicador vacío, incluso al reutilizar dist.
const git = spawnSync("git", ["rev-parse", "--verify", "HEAD"], {
  cwd: new URL("../", import.meta.url),
  encoding: "utf8",
});
const revision = git.status === 0 ? git.stdout.trim() : "";
await writeFile(new URL("../dist/apps/server/src/.release-sha", import.meta.url),
  /^[0-9a-f]{40}$/.test(revision) ? revision + "\n" : "");
