// CODE_WORK_BRANCH_V1 (tarea 2 de code-run) - el coder trabaja sobre la verdad del repo.
//
// Antes: un encargo gobernado lanzaba el engine en el checkout tal como lo dejo el
// encargo anterior (su rama, sus commits y sus ficheros sin commitear), y con un
// clon de fetch limitado origin/main podia estar viejo sin avisar.
// Ahora: antes de lanzar, el bridge trae origin/main explicitamente y crea la rama
// code-pmv/<tarea> desde ahi. Si la rama ya existe es el mismo encargo (reintento o
// segundo run de la misma tarea) y se continua. Un checkout sucio no se pisa: falla
// con CODE_CHECKOUT_DIRTY y la lista de ficheros. No es otro gestor de checkouts:
// el checkout sigue siendo el de CODE_REPOS_ROOT y la continuidad la de continuity.ts.
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { z } from "zod";

const run = promisify(execFile);
export const workBranchSchema = z.string().regex(/^code-pmv\/[a-z0-9][a-z0-9-]{3,40}$/);

/** Rama del encargo: code-pmv/ + 12 caracteres del id de la tarea (o de su hash). */
export function codeWorkBranch(taskId: string): string {
  const compact = taskId.toLowerCase().replace(/[^a-z0-9]/g, "");
  const short = compact.length >= 12 ? compact.slice(0, 12) : createHash("sha256").update(taskId).digest("hex").slice(0, 12);
  return "code-pmv/" + short;
}

export interface PreparedWorkBranch { branch: string; base: string; resumed: boolean }

function fail(code: string, extra: Record<string, unknown> = {}): never {
  throw Object.assign(new Error(code), extra);
}

export async function prepareWorkBranch(cwd: string, branch: string, timeoutMs = 60_000): Promise<PreparedWorkBranch> {
  if (!workBranchSchema.safeParse(branch).success) fail("CODE_WORK_BRANCH_INVALID");
  const raw = async (...args: string[]) => (await run("git", args, {
    cwd, timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C" },
  })).stdout;
  const git = async (...args: string[]) => (await raw(...args)).trim();
  const top = await git("rev-parse", "--show-toplevel").catch(() => fail("CODE_CHECKOUT_NOT_GIT"));
  if (!top) fail("CODE_CHECKOUT_NOT_GIT");
  // -z: rutas literales y sin recortar (la columna de estado empieza por espacio).
  const status = await raw("status", "--porcelain=v1", "-z", "--untracked-files=normal");
  if (status) {
    const files = status.split("\0").filter(entry => entry.length > 3).map(entry => entry.slice(3));
    fail(`CODE_CHECKOUT_DIRTY: ${files.length} fichero(s) sin commitear (${files.slice(0, 5).join(", ")})`, { files });
  }
  // Refspec explicito: un clon con remote.origin.fetch limitado no actualizaria main.
  await git("fetch", "--quiet", "--no-tags", "origin", "+refs/heads/main:refs/remotes/origin/main")
    .catch(error => fail("CODE_CHECKOUT_FETCH_FAILED", { cause: error }));
  const base = await git("rev-parse", "--verify", "refs/remotes/origin/main^{commit}");
  const exists = await git("rev-parse", "--verify", "--quiet", `refs/heads/${branch}`).then(Boolean, () => false);
  if (exists) await git("switch", "--quiet", branch);
  else await git("switch", "--quiet", "--no-track", "-c", branch, "refs/remotes/origin/main");
  return { branch, base, resumed: exists };
}
