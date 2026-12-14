// OBSERVATORIO_V1 - Higiene de ramas: activas, paradas, ya integradas (borrables) y muy por detras
// de main. Opcional: --prs prs.json para cruzar con los PR abiertos.
import { arg, git, lines, read, table, writeReport } from "./lib/common.ts";

const prs: { number: number; head: string }[] = (() => { try { return JSON.parse(read(arg("prs", "")!)); } catch { return []; } })();
const now = Date.now();
const refs = lines(git("for-each-ref", "--format=%(refname:short)|%(committerdate:unix)|%(authorname)", "refs/remotes/origin"))
  .map((l) => { const [ref, at, author] = l.split("|"); return { ref: ref!.replace(/^origin\//, ""), days: Math.floor((now / 1000 - Number(at)) / 86400), author: author! }; })
  .filter((r) => r.ref !== "HEAD" && r.ref !== "origin" && r.ref !== "main");
const rows = refs.map((r) => ({ ...r, ahead: Number(git("rev-list", "--count", `origin/main..origin/${r.ref}`) || 0),
  behind: Number(git("rev-list", "--count", `origin/${r.ref}..origin/main`) || 0), pr: prs.find((p) => p.head === r.ref)?.number ?? null }));
const merged = rows.filter((r) => r.ahead === 0 && !r.pr);
const active = rows.filter((r) => r.ahead > 0 && r.days <= 7);
const stale = rows.filter((r) => r.ahead > 0 && r.days > 14);
const prefixes = new Map<string, number>();
for (const r of rows) { const p = r.ref.includes("/") ? r.ref.split("/")[0]! : r.ref.replace(/-.*/, ""); prefixes.set(p, (prefixes.get(p) ?? 0) + 1); }

writeReport("ramas", "Higiene de ramas", [
  `- Ramas remotas: ${rows.length} · activas (7 días) ${active.length} · paradas (>14 días con trabajo) ${stale.length} · ya integradas en main ${merged.length}`,
  `- Por prefijo: ${[...prefixes.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} ${n}`).join(" · ")}`,
  "", "## Activas esta semana", ...table(["Rama", "PR", "Por delante", "Por detrás", "Días", "Autor"],
    active.sort((a, b) => a.days - b.days).map((r) => [`\`${r.ref}\``, r.pr ? `#${r.pr}` : "", r.ahead, r.behind, r.days, r.author])),
  "", `## Ya integradas en main y sin PR · ${merged.length}`, "Su trabajo ya está en main: se pueden borrar sin perder nada.",
  merged.map((r) => `\`${r.ref}\``).join(" · ") || "- ninguna",
  "", `## Paradas con trabajo fuera de main · ${stale.length}`, ...table(["Rama", "PR", "Commits propios", "Por detrás", "Días parada"],
    stale.sort((a, b) => b.days - a.days).slice(0, 60).map((r) => [`\`${r.ref}\``, r.pr ? `#${r.pr}` : "", r.ahead, r.behind, r.days])),
], { rows });
