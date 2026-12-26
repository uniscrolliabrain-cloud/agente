// CIRCUITO_COMPLETO_V1 - `pnpm circuito C04`: comprueba que una rama solo toca lo
// suyo y que compila. No sustituye a la suite completa: esa la ejecuta el CI del PR.
import { execFileSync, spawnSync } from "node:child_process";
import { matchesGlob } from "node:path";

const BASE = "origin/campaign/circuito-completo/base";
const web = "apps/web/src", srv = "apps/server/src", v2 = `${srv}/engine/cognition/v2`;
/** Archivos existentes que cada agente puede modificar. Los nuevos son libres
 * salvo dentro de lo de otro. Todo lo demas es de integracion. */
export const OWNED: Record<string, string[]> = {
  C01: [`${srv}/engine/authority/gate.ts`, `${srv}/engine/authority/routes.ts`, `${web}/api/operations.ts`, `${web}/components/command-center/GovernedReviewInbox.tsx`, "tests/kernel/gate.test.ts", "tests/kernel/circuit.test.ts"],
  C02: [`${srv}/slow-draft-routes.ts`, `${srv}/engine/authority/slow-proposals.ts`, `${v2}/slow.ts`, `${web}/components/command-center/SlowDraftsInbox.tsx`],
  C03: [`${v2}/operational-facts.ts`, "tests/laia-vertical-acceptance.test.ts"],
  C04: [`${srv}/team-routes.ts`, `${web}/workspaces/team-v1/**`, `${web}/components/team/**`],
  C05: [`${web}/workspaces/knowledge-v1/**`, `${web}/api/cognitive-knowledge.ts`, "apps/web/tests/knowledge-read-model.test.ts", "apps/web/tests/study-read-model.test.ts"],
  C06: [`${web}/workspaces/tasks-automations-v1/**`, `${web}/api/tasks.ts`, "apps/web/tests/live-task-board.test.ts"],
  C07: [`${srv}/projects-routes.ts`, `${srv}/portfolio-routes.ts`, `${web}/workspaces/cartera-v1/**`, `${web}/api/projects.ts`, "apps/web/tests/live-portfolio.test.ts"],
  C08: [`${srv}/files.ts`, `${srv}/document-read-routes.ts`, `${web}/workspaces/documents-explorer/**`, `${web}/api/files.ts`, "apps/web/tests/live-document-model.test.ts"],
  C09: [`${srv}/routes/view-match.ts`, `${srv}/engine/workspaces/default-views.ts`, `${srv}/engine/views/**`, `${web}/lib/chat-view-match.ts`],
  C10: [`${v2}/professional-knowledge.ts`, `${v2}/rag.ts`, `${srv}/engine/agents/personas/actor-knowledge.ts`],
  C11: [`${v2}/jev-*.ts`, "tests/trans02-openrouter-jev.test.ts"],
  C12: [`${srv}/tenant-capability-routes.ts`, "scripts/capability-pins.ts", `${web}/workspaces/company-v2/CompanyNotebook.tsx`],
};
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

/** Motivos por los que un cambio no corresponde a este agente. */
export function outOfScope(agent: string, changes: { status: string; path: string }[]): string[] {
  const own = OWNED[agent];
  if (!own) throw Error(`Agente desconocido: ${agent}. Usa C01 a C12.`);
  const hits = (patterns: string[], path: string) => patterns.some((pattern) => matchesGlob(path, pattern));
  return changes.flatMap(({ status, path }) => {
    if (hits(own, path)) return [];
    const other = Object.entries(OWNED).find(([key, patterns]) => key !== agent && hits(patterns, path));
    if (other) return [`${path}: es de ${other[0]}`];
    return status === "A" ? [] : [`${path}: es de integracion; pide el cambio en el PR`];
  });
}

if (process.argv[1]?.endsWith("circuito.ts")) {
  const agent = (process.argv[2] ?? "").toUpperCase();
  git("fetch", "-q", "origin", "+refs/heads/campaign/circuito-completo/base:refs/remotes/" + BASE);
  const start = git("merge-base", BASE, "HEAD");
  const changes = git("diff", "--name-status", "--no-renames", start).split("\n").filter(Boolean)
    .map((line) => { const [status = "", path = ""] = line.split("\t"); return { status: status[0] ?? "", path }; });
  const untracked = git("ls-files", "--others", "--exclude-standard").split("\n").filter(Boolean).map((path) => ({ status: "A", path }));
  const problems = outOfScope(agent, [...changes, ...untracked]);
  for (const problem of problems) console.error("FUERA DE TU REPARTO  " + problem);
  let failed = problems.length > 0;
  for (const command of ["npx tsc --noEmit", "pnpm --filter @agente/web exec tsc --noEmit"]) {
    const result = spawnSync(command, { shell: true, stdio: "inherit" });
    console.log(`${result.status === 0 ? "PASS" : "FAIL"}  ${command}`);
    failed ||= result.status !== 0;
  }
  console.log(failed ? "NO LISTO" : "LISTO para el PR. La suite completa la ejecuta el CI.");
  process.exit(failed ? 1 : 0);
}
