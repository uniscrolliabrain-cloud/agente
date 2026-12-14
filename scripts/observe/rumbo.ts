// OBSERVATORIO_V1 - Rumbo: hacia donde va el trabajo frente a la hoja de ruta
// (docs/manual/15-ROADMAP.md). Reparte los commits de main de 1 y 7 dias entre los horizontes
// via los 30 dominios, y mide proporcion codigo/tests/docs y commits de codigo sin pruebas.
import { domainsOf } from "./lib/domains.ts";
import { git, lines, previous, table, writeReport } from "./lib/common.ts";

const HORIZONS: Record<string, string[]> = {
  "Fundamentos": ["01", "02", "03", "04", "05", "29"],
  "Capacidad operativa": ["14", "21", "22", "23", "24"],
  "Empresa": ["16", "17", "18", "19", "20"],
  "Experiencia": ["06", "25", "26", "27", "28"],
  "Uso interno y observación": ["30"],
  "Evolución cognitiva": ["07", "08", "09", "10", "11", "12", "13", "15"],
};
const horizonOf = (file: string) => {
  const ids = domainsOf(file).map((d) => d.id);
  return Object.entries(HORIZONS).filter(([, d]) => d.some((x) => ids.includes(x))).map(([h]) => h);
};
function window(days: number) {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const raw = git("log", "origin/main", "--no-merges", "--no-renames", `--since=${since}`, "--numstat", "--format=@@%h|%s", "--", ".", ":(exclude)docs/legacy", ":(exclude)pnpm-lock.yaml");
  const commits: { sha: string; subject: string; files: { file: string; changed: number }[] }[] = [];
  for (const l of lines(raw)) {
    if (l.startsWith("@@")) { const [sha, subject] = l.slice(2).split("|"); commits.push({ sha: sha!, subject: subject ?? "", files: [] }); continue; }
    const [a, d, file] = l.split("\t");
    commits.at(-1)?.files.push({ file: file!, changed: (Number(a) || 0) + (Number(d) || 0) });
  }
  const byHorizon = new Map<string, { commits: Set<string>; lines: number }>();
  let code = 0, tests = 0, docs = 0;
  const untested: string[] = [];
  for (const c of commits) {
    let touchesSrc = false, touchesTests = false;
    for (const f of c.files) {
      if (f.file.startsWith("tests/") || /\.test\.tsx?$/.test(f.file)) { tests += f.changed; touchesTests = true; continue; }
      if (f.file.startsWith("docs/") || f.file.endsWith(".md")) { docs += f.changed; continue; }
      if (/^(apps|packages)\//.test(f.file)) { code += f.changed; touchesSrc = true; }
      for (const h of horizonOf(f.file)) {
        const e = byHorizon.get(h) ?? { commits: new Set(), lines: 0 };
        e.commits.add(c.sha); e.lines += f.changed; byHorizon.set(h, e);
      }
    }
    if (touchesSrc && !touchesTests) untested.push(`\`${c.sha}\` ${c.subject}`);
  }
  return { commits: commits.length, code, tests, docs, untested,
    horizons: Object.keys(HORIZONS).map((h) => ({ horizon: h, commits: byHorizon.get(h)?.commits.size ?? 0, lines: byHorizon.get(h)?.lines ?? 0 })) };
}
const d1 = window(1), d7 = window(7), d30 = window(30);
const prev = previous("rumbo");
void prev;
const pct = (x: number, t: number) => t ? `${Math.round((x / t) * 100)} %` : "—";
const total7 = d7.horizons.reduce((s, h) => s + h.lines, 0);
const cold = d30.horizons.filter((h) => h.commits === 0).map((h) => h.horizon);

writeReport("rumbo", "Rumbo frente a la hoja de ruta", [
  "Reparto del trabajo en main por horizonte de `docs/manual/15-ROADMAP.md` (un fichero cuenta en todos sus dominios).",
  "", ...table(["Horizonte", "Commits 1 d", "Commits 7 d", "Líneas 7 d", "% del trabajo 7 d", "Commits 30 d"],
    Object.keys(HORIZONS).map((h, i) => [h, d1.horizons[i]!.commits, d7.horizons[i]!.commits, d7.horizons[i]!.lines, pct(d7.horizons[i]!.lines, total7), d30.horizons[i]!.commits])),
  "", "## Equilibrio código, pruebas y documentación (líneas cambiadas)",
  ...table(["Ventana", "Commits", "Código", "Tests", "Docs", "Tests por cada 100 de código"],
    [["1 día", d1.commits, d1.code, d1.tests, d1.docs, d1.code ? Math.round((d1.tests / d1.code) * 100) : "—"],
     ["7 días", d7.commits, d7.code, d7.tests, d7.docs, d7.code ? Math.round((d7.tests / d7.code) * 100) : "—"],
     ["30 días", d30.commits, d30.code, d30.tests, d30.docs, d30.code ? Math.round((d30.tests / d30.code) * 100) : "—"]]),
  "", `## Horizontes sin ningún commit en 30 días · ${cold.length}`, ...(cold.length ? cold.map((h) => `- ${h}`) : ["- ninguno"]),
  "", `## Commits de código sin pruebas (7 días) · ${d7.untested.length}`, ...d7.untested.slice(0, 40).map((c) => `- ${c}`),
], { d1, d7, d30 });
