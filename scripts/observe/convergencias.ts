// OBSERVATORIO_V1 - Mapa de convergencia del codigo: para cada rama de entrega/cierre/convergencia
// (o las que se pasen con --ramas a,b,c): que trae frente a main, que ramas contiene ya, conflictos
// REALES con main y entre ellas (git merge-tree, sin tocar nada), entregas por agente segun los
// commits (feat(ag7): ...), tests nuevos y zonas tocadas. Solo lee git.
import { execFileSync, spawnSync } from "node:child_process";
import { arg, git, lines, table, writeReport } from "./lib/common.ts";

const since = new Date(Date.now() - Number(arg("days", "4")) * 86_400_000).toISOString();
const explicit = arg("ramas")?.split(",").map((s) => s.trim()).filter(Boolean);
const PATTERN = /(entrega|cierre|convergencia|converge|integracion|transversal)/i;
const CODE = ["apps", "packages", "scripts", "tests", "vendor", "infra", "package.json", "pnpm-lock.yaml"];
const refs = lines(git("for-each-ref", "--format=%(refname:short)|%(committerdate:iso-strict)", "refs/remotes/origin"))
  .map((l) => { const [r, at] = l.split("|"); return { ref: r!.replace(/^origin\//, ""), at: at! }; })
  .filter((r) => r.ref !== "HEAD" && r.ref !== "main" && r.ref !== "origin");
const ahead = (ref: string) => Number(git("rev-list", "--count", "--no-merges", `origin/main..origin/${ref}`, "--", ...CODE) || 0);
const behindMain = (ref: string) => Number(git("rev-list", "--count", `origin/${ref}..origin/main`) || 0);
const MAX_BEHIND = Number(arg("max-behind", "50"));
const candidates = explicit ?? refs.filter((r) => r.at >= since && PATTERN.test(r.ref) && behindMain(r.ref) <= MAX_BEHIND && ahead(r.ref) > 0).map((r) => r.ref);
// Ramas de agente recientes con codigo: para saber si su trabajo ya esta dentro de alguna entrega.
const agentRefs = refs.filter((r) => r.at >= since && /(^|[/-])ag0?\d{1,2}$/i.test(r.ref) && behindMain(r.ref) <= MAX_BEHIND && ahead(r.ref) > 0).map((r) => r.ref);

const conflicts = (a: string, b: string) => {
  // merge-tree sale con codigo 1 cuando hay conflictos: hay que leer la salida igualmente.
  const r = spawnSync("git", ["merge-tree", "--write-tree", "--name-only", "--no-messages", a, b], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0 && r.status !== 1) return ["(merge-tree no pudo calcularse)"];
  const rows = lines(r.stdout ?? "");
  // Primera linea: arbol resultante. Si hay conflictos, siguen los ficheros en conflicto.
  return rows.length > 1 ? [...new Set(rows.slice(1))] : [];
};
const scopeOf = (subject: string) => subject.match(/^\w+\(([^)]+)\)/)?.[1]?.toLowerCase() ?? "(sin scope)";

const branches = candidates.map((ref) => {
  const r = `origin/${ref}`;
  const log = lines(git("log", "--no-merges", "--format=%h|%s", `origin/main..${r}`, "--", ...CODE));
  const byScope = new Map<string, number>();
  for (const l of log) { const s = scopeOf(l.split("|").slice(1).join("|")); byScope.set(s, (byScope.get(s) ?? 0) + 1); }
  const files = lines(git("diff", "--name-only", `origin/main...${r}`, "--", ...CODE));
  const areas = new Map<string, number>();
  for (const f of files) { const a = f.split("/").slice(0, f.startsWith("apps/server/src/engine/") ? 5 : 3).join("/"); areas.set(a, (areas.get(a) ?? 0) + 1); }
  const newTests = lines(git("diff", "--name-only", "--diff-filter=A", `origin/main...${r}`, "--", "tests", "apps/web/tests"));
  return { ref, sha: git("rev-parse", "--short", r), behind: Number(git("rev-list", "--count", `${r}..origin/main`) || 0), codeCommits: log.length,
    byScope: Object.fromEntries([...byScope.entries()].sort((a, b) => b[1] - a[1])), files: files.length,
    areas: [...areas.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12), newTests,
    conflictsWithMain: conflicts("origin/main", r),
    contains: [...candidates, ...agentRefs].filter((o) => o !== ref && isAncestor(`origin/${o}`, r)) };
});
function isAncestor(a: string, b: string) {
  try { execFileSync("git", ["merge-base", "--is-ancestor", a, b], { stdio: "ignore" }); return true; } catch { return false; }
}
const pairs: { a: string; b: string; files: string[] }[] = [];
for (let i = 0; i < branches.length; i++) for (let j = i + 1; j < branches.length; j++) {
  const a = branches[i]!, b = branches[j]!;
  if (a.contains.includes(b.ref) || b.contains.includes(a.ref)) continue;
  pairs.push({ a: a.ref, b: b.ref, files: conflicts(`origin/${a.ref}`, `origin/${b.ref}`) });
}
const pending = agentRefs.filter((ag) => !branches.some((b) => b.contains.includes(ag)));

const md = [
  `Ramas de convergencia analizadas: ${branches.length} · ramas de agente recientes: ${agentRefs.length} (sin recoger en ninguna entrega: ${pending.length})`,
  "", "## Estado frente a main",
  ...table(["Rama", "SHA", "Commits de código", "Ficheros", "Por detrás de main", "Conflictos con main", "Tests nuevos"],
    branches.map((b) => [`\`${b.ref}\``, b.sha, b.codeCommits, b.files, b.behind, b.conflictsWithMain.length ? `❌ ${b.conflictsWithMain.length}` : "✅ 0", b.newTests.length])),
  ...branches.filter((b) => b.conflictsWithMain.length).flatMap((b) => ["", `### Conflictos de \`${b.ref}\` con main`, ...b.conflictsWithMain.map((f) => `- \`${f}\``)]),
  "", "## Conflictos reales entre ramas de convergencia (merge-tree)",
  ...(pairs.length ? table(["Rama A", "Rama B", "Ficheros en conflicto"], pairs.map((p) => [`\`${p.a}\``, `\`${p.b}\``, p.files.length ? p.files.map((f) => `\`${f}\``).join(", ") : "✅ ninguno"])) : ["- solo hay una rama o se contienen entre sí"]),
  "", "## Qué contiene cada entrega", ...branches.map((b) => `- \`${b.ref}\` contiene: ${b.contains.map((c) => `\`${c}\``).join(", ") || "ninguna otra rama analizada"}`),
  "", `## Ramas de agente con código que ninguna entrega ha recogido · ${pending.length}`, ...(pending.length ? pending.map((p) => `- \`${p}\` (${ahead(p)} commits de código)`) : ["- ninguna"]),
  "", "## Trabajo por agente o ámbito (scope de los commits)",
  ...branches.flatMap((b) => [`### \`${b.ref}\``, Object.entries(b.byScope).map(([s, n]) => `${s} ${n}`).join(" · ") || "—",
    `Zonas: ${b.areas.map(([a, n]) => `\`${a}\` ${n}`).join(" · ")}`,
    ...(b.newTests.length ? [`Tests nuevos: ${b.newTests.map((t) => `\`${t}\``).join(", ")}`] : []), ""]),
];
writeReport("convergencias", "Mapa de convergencia del código", md, { branches, pairs, pending, agentRefs });
