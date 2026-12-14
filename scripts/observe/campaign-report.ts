// OBSERVE_CAMPAIGN_REPORT_V1 - observatorio de campañas multiagente y de la documentación.
// Solo lee git (y, si se pasa, la lista de PR abiertos que el workflow saca de la API).
// Responde: qué entrega cada agente (informes y handoffs por macroturno), qué archivos
// tocan a la vez varios PR (las "cirugías" de la convergencia, calculadas, no a mano),
// qué queda pendiente en los CONV de convergencia y cómo avanza el archivo legacy.
// Uso: tsx scripts/observe/campaign-report.ts [--days 1] [--prs prs.json] [--out f.md] [--json f.json]
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const days = Math.max(1, Math.min(90, Number(arg("days", "1"))));
const since = new Date(Date.now() - days * 86_400_000).toISOString();
const git = (...args: string[]) => {
  try { return execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return ""; }
};
const lines = (s: string) => s.split("\n").filter(Boolean);

type Pr = { number: number; title: string; head: string; draft?: boolean; updatedAt?: string };
const prsFile = arg("prs");
const prs: Pr[] = prsFile && existsSync(prsFile) ? JSON.parse(readFileSync(prsFile, "utf8")) : [];
// PR sin movimiento en --active-days (7 por defecto) o sin base comun con main se listan aparte:
// no cuentan para las colisiones de la convergencia en curso.
const activeSince = new Date(Date.now() - Math.max(1, Number(arg("active-days", "7"))) * 86_400_000).toISOString();
const hasBase = (ref: string) => !!git("merge-base", "origin/main", `origin/${ref}`);
const stale = prs.filter((p) => !git("rev-parse", "--verify", "-q", `origin/${p.head}`) || !hasBase(p.head) || (p.updatedAt ?? "") < activeSince);
// Sin lista de PR (ejecucion local): las ramas campaign/* con trabajo fuera de main.
const heads: { ref: string; label: string }[] = prs.length
  ? prs.filter((p) => !stale.includes(p)).map((p) => ({ ref: p.head, label: `#${p.number}` }))
  : lines(git("for-each-ref", "--format=%(refname:short)", "refs/remotes/origin/campaign"))
      .map((r) => r.replace(/^origin\//, "")).filter((r) => Number(git("rev-list", "--count", `origin/main..origin/${r}`)) > 0)
      .map((ref) => ({ ref, label: ref }));

// 1. Colisiones: archivos de codigo que cambian en mas de un PR/rama respecto a main.
const CODE = /^(apps|packages|scripts|tests|infra)\/|^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|Dockerfile)$/;
const touchedBy = new Map<string, string[]>();
const changed = new Map<string, number>();
for (const h of heads) {
  const files = lines(git("diff", "--name-only", `origin/main...origin/${h.ref}`));
  changed.set(h.label, files.length);
  for (const f of files) if (CODE.test(f)) touchedBy.set(f, [...(touchedBy.get(f) ?? []), h.label]);
}
// Lo que main ha cambiado desde que cada rama salio y la rama tambien toca ("main concurrente").
const mainDrift: { label: string; ref: string; behind: number; files: string[] }[] = [];
for (const h of heads) {
  const base = git("merge-base", "origin/main", `origin/${h.ref}`);
  if (!base) continue;
  const mine = new Set(lines(git("diff", "--name-only", `${base}...origin/${h.ref}`)).filter((f) => CODE.test(f)));
  const files = lines(git("diff", "--name-only", `${base}`, "origin/main")).filter((f) => mine.has(f));
  if (files.length) mainDrift.push({ label: h.label, ref: h.ref, behind: Number(git("rev-list", "--count", `${base}..origin/main`)), files });
}
const collisions = [...touchedBy.entries()].filter(([, by]) => by.length > 1)
  .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

// 2. Entregas por agente: informes, handoffs y convergencias en docs/campaigns/<campaña>/.
type Delivery = { campaign: string; agent: string; kind: string; mt: string; ref: string; at: string };
const deliveries: Delivery[] = [];
const convergences: { campaign: string; file: string; ref: string; pending: string[] }[] = [];
const campaignRefs = lines(git("for-each-ref", "--format=%(refname:short)", "refs/remotes/origin/campaign")).map((r) => r.replace(/^origin\//, ""));
for (const ref of ["main", ...new Set([...heads.map((h) => h.ref), ...campaignRefs])]) {
  for (const path of lines(git("ls-tree", "-r", "--name-only", `origin/${ref}`, "docs/campaigns"))) {
    const m = path.match(/^docs\/campaigns\/([^/]+)\/(reports|handoff)\/(AG\d+)\/(MT\d+)\.md$/);
    if (m) {
      if (deliveries.some((d) => d.campaign === m[1] && d.kind === m[2] && d.agent === m[3] && d.mt === m[4])) continue;
      deliveries.push({ campaign: m[1]!, kind: m[2]!, agent: m[3]!, mt: m[4]!, ref, at: git("log", "-1", "--format=%cs", `origin/${ref}`, "--", path) });
      continue;
    }
    const c = path.match(/^docs\/campaigns\/([^/]+)\/convergence\/(CONV\d+)\.md$/);
    if (c && !convergences.some((x) => x.campaign === c[1] && x.file === c[2])) {
      const text = git("show", `origin/${ref}:${path}`);
      const section = text.split(/^## /m).find((s) => /^Pendientes/i.test(s)) ?? "";
      convergences.push({ campaign: c[1]!, file: c[2]!, ref, pending: lines(section).slice(1).filter((l) => l.startsWith("- ")).map((l) => l.slice(2).split(":")[0]!.trim()) });
    }
  }
}
const byAgent = new Map<string, { reports: string[]; handoffs: string[] }>();
for (const d of deliveries) {
  const key = `${d.campaign} · ${d.agent}`;
  const e = byAgent.get(key) ?? { reports: [], handoffs: [] };
  (d.kind === "reports" ? e.reports : e.handoffs).push(d.mt);
  byAgent.set(key, e);
}

// 3. Documentacion: manual vivo, operaciones, recursos y archivo legacy (lo que el escribano cataloga).
const docAreas = new Map<string, number>();
for (const f of lines(git("ls-tree", "-r", "--name-only", "origin/main", "docs"))) {
  const area = f.split("/")[1] ?? "(raiz)";
  docAreas.set(area, (docAreas.get(area) ?? 0) + 1);
}
// Areas canonicas tras la reorganizacion; lo demas es estructura antigua (movida a legacy).
const CANON = new Set(["manual", "operaciones", "resources", "legacy", "campaigns", "design", "repo-hijo"]);
const docActivity = new Map<string, { added: number; modified: number; deleted: number; renamed: number }>();
for (const l of lines(git("log", "origin/main", `--since=${since}`, "--name-status", "--format=", "--", "docs"))) {
  const [status, file, to] = l.split("\t");
  const top = ((to ?? file) ?? "").split("/")[1] ?? "?";
  const area = CANON.has(top) ? top : "(estructura antigua)";
  const e = docActivity.get(area) ?? { added: 0, modified: 0, deleted: 0, renamed: 0 };
  if (status?.startsWith("A")) e.added++; else if (status?.startsWith("D")) e.deleted++; else if (status?.startsWith("R")) e.renamed++; else e.modified++;
  docActivity.set(area, e);
}
// Catalogo del escribano: cualquier catalogo/taxonomia fuera del propio archivo legacy.
const catalogs = lines(git("ls-tree", "-r", "--name-only", "origin/main", "docs")).filter((f) => !f.startsWith("docs/legacy/") && /catalog|taxonom|indice-legacy/i.test(f));

const result = {
  kind: "campaign-report", generatedAt: new Date().toISOString(), since, days,
  heads: heads.map((h) => ({ ...h, filesChanged: changed.get(h.label) ?? 0 })),
  collisions: collisions.map(([file, by]) => ({ file, by })), mainDrift,
  stale: stale.map((p) => ({ number: p.number, head: p.head, updatedAt: p.updatedAt ?? null, title: p.title })),
  agents: [...byAgent.entries()].map(([agent, e]) => ({ agent, reports: e.reports.sort(), handoffs: e.handoffs.sort() })).sort((a, b) => a.agent.localeCompare(b.agent)),
  convergences, docs: { areas: Object.fromEntries(docAreas), activity: Object.fromEntries(docActivity), catalogs },
};

const md = [
  `# Observatorio de campañas y documentación · últimos ${days} día(s)`,
  `Generado ${result.generatedAt} · ${heads.length} ${prs.length ? "PR abiertos y activos" : "ramas campaign/*"} con trabajo fuera de main`,
  "", `## Archivos de código tocados por varios PR a la vez · ${collisions.length}`,
  "Son los puntos de cirugía de la próxima convergencia, calculados contra main.",
  collisions.length ? ["| Archivo | PR / ramas |", "| --- | --- |", ...collisions.slice(0, 60).map(([f, by]) => `| \`${f}\` | ${by.join(", ")} |`)].join("\n") : "- ninguno",
  "", `## Archivos que main ha cambiado desde que salió cada rama · ${mainDrift.length} rama(s)`,
  "La rama y main tocan el mismo archivo: hay que reconciliar contra el main vigente, no contra la base original.",
  ...(mainDrift.length ? mainDrift.map((d) => `- ${d.label} (\`${d.ref}\`, ${d.behind} commits por detrás): ${d.files.map((f) => `\`${f}\``).join(", ")}`) : ["- ninguna"]),
  "", "## Convergencias", ...(convergences.length ? convergences.map((c) => `- **${c.campaign} ${c.file}** (\`${c.ref}\`): ${c.pending.length} pendiente(s) de reconciliar${c.pending.length ? `: ${c.pending.map((p) => `\`${p}\``).join(", ")}` : ""}`) : ["- sin informes de convergencia"]),
  "", "## Entregas por agente", "| Campaña · agente | Informes | Handoffs |", "| --- | --- | --- |",
  ...result.agents.map((a) => `| ${a.agent} | ${a.reports.join(" ") || "—"} | ${a.handoffs.join(" ") || "—"} |`),
  "", "## PR / ramas en curso", "| PR / rama | Rama | Archivos cambiados |", "| --- | --- | --- |",
  ...result.heads.map((h) => `| ${h.label} | \`${h.ref}\` | ${h.filesChanged} |`),
  ...(stale.length ? ["", `## PR fuera de la convergencia en curso · ${stale.length}`, "Sin movimiento reciente o sin base común con main.",
    ...stale.map((p) => `- #${p.number} \`${p.head}\` — ${p.title}${p.updatedAt ? ` (último cambio ${p.updatedAt.slice(0, 10)})` : ""}`)] : []),
  "", "## Documentación en main", ...[...docAreas.entries()].sort((a, b) => b[1] - a[1]).map(([a, n]) => `- \`docs/${a}\`: ${n} archivo(s)`),
  "", `## Actividad en docs de main (${days} día(s))`,
  ...([...docActivity.entries()].map(([a, e]) => `- \`docs/${a}\`: +${e.added} · ~${e.modified} · →${e.renamed} · −${e.deleted}`).concat(docActivity.size ? [] : ["- sin cambios"])),
  "", "## Catálogo del archivo legacy",
  catalogs.length ? catalogs.map((c) => `- \`${c}\``).join("\n") : "- Aún no hay catálogo publicado en main (el escribano lo está construyendo).",
].join("\n");
const out = arg("out");
if (out) writeFileSync(out, md + "\n");
const json = arg("json");
if (json) writeFileSync(json, JSON.stringify(result, null, 2) + "\n");
process.stdout.write(md + "\n");
