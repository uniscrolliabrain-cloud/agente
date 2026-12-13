// OBSERVE_CODE_REPORT_V1 - informe de desarrollo del codigo para un periodo.
// Solo lee git y los resultados de gates que le pasa el workflow. Sin red.
// Uso: tsx scripts/observe/code-report.ts --days 1 [--gates gates.json] [--out report.md]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const days = Math.max(1, Math.min(90, Number(arg("days", "1"))));
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).trim();
const since = new Date(Date.now() - days * 86_400_000).toISOString();

type Gate = { name: string; ok: boolean; detail?: string };
const gates: Gate[] = existsSync(arg("gates", "") ?? "") ? JSON.parse(readFileSync(arg("gates")!, "utf8")) : [];

const refs = git("for-each-ref", "--sort=-committerdate", "--format=%(refname:short)|%(committerdate:iso-strict)", "refs/remotes/origin")
  .split("\n").filter(Boolean).map((l) => { const [ref, at] = l.split("|"); return { ref: ref!.replace(/^origin\//, ""), at: at! }; })
  .filter((r) => r.ref !== "origin" && r.ref !== "HEAD" && r.at >= since);
const active = refs.map((r) => {
  const ahead = Number(git("rev-list", "--count", `origin/main..origin/${r.ref}`) || 0);
  const behind = Number(git("rev-list", "--count", `origin/${r.ref}..origin/main`) || 0);
  const commits = Number(git("rev-list", "--count", `--since=${since}`, r.ref === "main" ? "origin/main" : `origin/main..origin/${r.ref}`) || 0);
  return { ...r, ahead, behind, commits };
}).filter((r) => r.ref === "main" || r.ahead > 0);

const mainLog = git("log", "--first-parent", `--since=${since}`, "--format=%h|%an|%s", "origin/main").split("\n").filter(Boolean);
const authors = new Map<string, number>();
for (const line of git("log", "--all", `--since=${since}`, "--format=%an").split("\n").filter(Boolean))
  authors.set(line, (authors.get(line) ?? 0) + 1);
const touched = new Map<string, number>();
for (const f of git("log", "--all", `--since=${since}`, "--name-only", "--format=").split("\n").filter(Boolean)) {
  const area = f.split("/").slice(0, f.startsWith("apps/server/src/engine/") ? 5 : 3).join("/");
  touched.set(area, (touched.get(area) ?? 0) + 1);
}
const top = [...touched.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
const testFiles = git("ls-files", "tests").split("\n").filter((f) => f.endsWith(".test.ts")).length;
const strayTests = git("ls-files", "apps").split("\n").filter((f) => f.endsWith(".test.ts") && f.includes("/src/"));

const md = [
  `# Informe de desarrollo del código · últimos ${days} día(s)`,
  `Generado ${new Date().toISOString()} · desde ${since}`,
  "", "## Gates", gates.length ? gates.map((g) => `- ${g.ok ? "✅" : "❌"} ${g.name}${g.detail ? ` — ${g.detail}` : ""}`).join("\n") : "- (sin gates en esta ejecución)",
  "", `## main · ${mainLog.length} commit(s)`, mainLog.slice(0, 30).map((l) => { const [h, a, s] = l.split("|"); return `- \`${h}\` ${s} (${a})`; }).join("\n") || "- sin cambios",
  "", `## Ramas activas con trabajo fuera de main · ${active.filter((r) => r.ref !== "main").length}`,
  "| Rama | Commits en el periodo | Por delante | Por detrás |", "| --- | --- | --- | --- |",
  ...active.filter((r) => r.ref !== "main").map((r) => `| \`${r.ref}\` | ${r.commits} | ${r.ahead} | ${r.behind}${r.behind > 100 ? " ⚠️" : ""} |`),
  "", "## Zonas más tocadas", ...top.map(([a, c]) => `- \`${a}\`: ${c}`),
  "", "## Autores", ...[...authors.entries()].sort((a, b) => b[1] - a[1]).map(([a, c]) => `- ${a}: ${c}`),
  "", "## Salud de pruebas", `- Ficheros de test ejecutados por la suite: ${testFiles}`,
  `- Tests fuera de \`tests/\` (no se ejecutan): ${strayTests.length}${strayTests.length ? "\n" + strayTests.map((f) => `  - \`${f}\``).join("\n") : ""}`,
].join("\n");
const out = arg("out");
if (out) writeFileSync(out, md + "\n");
process.stdout.write(md + "\n");
