// OBSERVATORIO_V1 - Biopsia diaria: los 30 dominios de la Biopsia-30 medidos cada dia con
// los criterios B01-B20 que se pueden calcular sin LLM. No sustituye a una biopsia anatomica:
// la vigila entre campañas y avisa de lo que cambia. Solo lee el repo.
import { DOMAINS, domainsOf } from "./lib/domains.ts";
import { buildGraph } from "./lib/graph.ts";
import { delta, git, isTest, lines, previous, read, sourceFiles, table, writeReport } from "./lib/common.ts";

const MARKERS = {
  todo: /\b(TODO|FIXME|HACK|XXX)\b/g,                         // B06 patologia declarada
  legacy: /\b(legacy|deprecated|LEGACY|DEPRECATED)\b/g,      // B08
  stub: /\b(stub|STUB|not implemented|NotImplemented|lorem ipsum)\b/gi, // B01/B02
  any: /\bas any\b|:\s*any\b/g,                                // B11 contratos debiles
  suppress: /@ts-ignore|@ts-expect-error|eslint-disable|biome-ignore/g, // B16
  emptyCatch: /catch\s*(\([^)]*\))?\s*\{\s*\}|\.catch\(\s*\(\)\s*=>\s*(\{\s*\}|undefined|null)\s*\)/g, // B06/B13
  env: /process\.env\.[A-Z_]+/g,                               // B12 configuracion dispersa
  instrumentation: /globalMetrics\.|\.emit\(|sink\.write\(|recordFastTurnTiming|startSpan|captureException/g, // B17
  console: /console\.(log|warn|error|info)\(/g,                // B17 (log sin estructura)
};
type Counts = Record<keyof typeof MARKERS, number>;
const zero = (): Counts => Object.fromEntries(Object.keys(MARKERS).map((k) => [k, 0])) as Counts;
const ENTRY = /(index|entry|-entry|main|app|routes|registry)\.(ts|tsx)$|\/routes\//;

const all = sourceFiles(["apps/", "packages/", "scripts/", "tests/"]);
const graph = buildGraph(all);
const src = all.filter((f) => !isTest(f));
const since1 = new Date(Date.now() - 86_400_000).toISOString(), since7 = new Date(Date.now() - 7 * 86_400_000).toISOString();
const churn = (since: string) => {
  const m = new Map<string, number>();
  for (const f of lines(git("log", "origin/main", `--since=${since}`, "--name-only", "--format=", "--", "apps", "packages", "scripts")))
    for (const d of domainsOf(f)) m.set(d.id, (m.get(d.id) ?? 0) + 1);
  return m;
};
const churn1 = churn(since1), churn7 = churn(since7);

type Row = { id: string; title: string; agent: string; files: number; loc: number; tests: number; consumers: number;
  orphans: string[]; big: string[]; markers: Counts; churn1: number; churn7: number };
const rows: Row[] = DOMAINS.map((d) => {
  const files = src.filter((f) => d.paths.some((r) => r.test(f)));
  const set = new Set(files);
  const markers = zero();
  let loc = 0;
  const big: string[] = [];
  for (const f of files) {
    const text = read(f);
    const n = text.split("\n").length;
    loc += n;
    if (n > 800) big.push(`${f} (${n})`);
    for (const [k, re] of Object.entries(MARKERS)) markers[k as keyof Counts] += (text.match(re) ?? []).length;
  }
  const consumers = new Set<string>(), tests = new Set<string>();
  for (const f of files) for (const from of graph.in.get(f) ?? []) {
    if (isTest(from)) tests.add(from); else if (!set.has(from)) consumers.add(from);
  }
  const orphans = files.filter((f) => !(graph.in.get(f)?.size) && !ENTRY.test(f));
  return { id: d.id, title: d.title, agent: d.agent, files: files.length, loc, tests: tests.size, consumers: consumers.size,
    orphans, big, markers, churn1: churn1.get(d.id) ?? 0, churn7: churn7.get(d.id) ?? 0 };
});
const unassigned = src.filter((f) => (f.startsWith("apps/server/") || f.startsWith("packages/")) && !domainsOf(f).length);

const prev = previous<{ data: { rows: Row[] } }>("biopsia-diaria")?.data.rows ?? [];
const before = (id: string) => prev.find((r) => r.id === id);
const signals: string[] = [];
for (const r of rows) {
  const b = before(r.id);
  if (!b) continue;
  if (r.orphans.length > b.orphans.length) signals.push(`BIO-${r.id} ${r.title}: ${r.orphans.length - b.orphans.length} fichero(s) nuevo(s) sin importadores`);
  if (r.markers.todo > b.markers.todo + 2) signals.push(`BIO-${r.id}: TODO/FIXME sube de ${b.markers.todo} a ${r.markers.todo}`);
  if (r.markers.any > b.markers.any + 3) signals.push(`BIO-${r.id}: \`any\` sube de ${b.markers.any} a ${r.markers.any}`);
  if (r.markers.emptyCatch > b.markers.emptyCatch) signals.push(`BIO-${r.id}: ${r.markers.emptyCatch - b.markers.emptyCatch} catch vacío(s) nuevo(s)`);
  if (r.tests < b.tests) signals.push(`BIO-${r.id}: pierde ${b.tests - r.tests} fichero(s) de test que lo importaban`);
  if (r.big.length > b.big.length) signals.push(`BIO-${r.id}: nuevo fichero de más de 800 líneas`);
}
for (const r of rows) if (r.files && !r.tests) signals.push(`BIO-${r.id} ${r.title}: ningún test importa este dominio (B16)`);

const md = [
  "Los 30 dominios de la Biopsia-30 medidos sobre main. Cifras = hechos estáticos, no juicio de calidad; entre paréntesis, la diferencia con el día anterior.",
  "", "## Señales del día", ...(signals.length ? signals.map((s) => `- ${s}`) : ["- sin cambios relevantes"]),
  "", "## Anatomía, cableado y verificabilidad (B01, B03, B05, B07, B16)",
  ...table(["BIO", "Dominio", "Ficheros", "Líneas", "Consumidores", "Tests que lo importan", "Sin importadores", "Commits 1d/7d"],
    rows.map((r) => [r.id, r.title, delta(r.files, before(r.id)?.files), delta(r.loc, before(r.id)?.loc), r.consumers,
      delta(r.tests, before(r.id)?.tests), delta(r.orphans.length, before(r.id)?.orphans.length), `${r.churn1}/${r.churn7}`])),
  "", "## Patología, legacy, contratos y observabilidad (B06, B08, B11, B12, B13, B17)",
  ...table(["BIO", "TODO/FIXME", "Legacy", "Stubs", "`any`", "Supresiones", "catch vacíos", "process.env", "Instrumentación", "console.*"],
    rows.map((r) => [r.id, delta(r.markers.todo, before(r.id)?.markers.todo), r.markers.legacy, r.markers.stub,
      delta(r.markers.any, before(r.id)?.markers.any), r.markers.suppress, delta(r.markers.emptyCatch, before(r.id)?.markers.emptyCatch),
      r.markers.env, r.markers.instrumentation, r.markers.console])),
  "", "## Candidatos a código muerto (B07: sin importadores estáticos ni dinámicos; revisar registros por nombre antes de retirar)",
  ...rows.filter((r) => r.orphans.length).map((r) => `- **BIO-${r.id}** ${r.orphans.slice(0, 12).map((f) => `\`${f}\``).join(", ")}${r.orphans.length > 12 ? ` … y ${r.orphans.length - 12} más` : ""}`),
  "", "## Ficheros de más de 800 líneas (B14, B15)",
  ...rows.filter((r) => r.big.length).map((r) => `- **BIO-${r.id}** ${r.big.map((f) => `\`${f}\``).join(", ")}`),
  "", `## Código sin dominio asignado · ${unassigned.length}`,
  "Ficheros de servidor o paquetes que no caen en ninguno de los 30 dominios (ajustar `scripts/observe/lib/domains.ts`).",
  ...unassigned.slice(0, 40).map((f) => `- \`${f}\``), ...(unassigned.length > 40 ? [`- … y ${unassigned.length - 40} más`] : []),
];
writeReport("biopsia-diaria", "Biopsia diaria · 30 dominios", md, { rows, unassigned, signals });
