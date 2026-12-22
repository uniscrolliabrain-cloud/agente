// OBSERVATORIO_V1 - Salud de las pruebas: resultado de la suite completa del dia (salida TAP de
// `pnpm test`), tests que cambian de estado respecto a ayer, los mas lentos y la cobertura de
// ficheros de test por zona. Uso: tsx scripts/observe/tests-salud.ts --log test.log
import { arg, delta, git, lines, previous, read, table, writeReport } from "./lib/common.ts";

const log = read(arg("log", "test.log")!);
type T = { name: string; ok: boolean; skip: boolean; ms: number; file: string | null };
const tests: T[] = [];
const L = log.split("\n");
for (let i = 0; i < L.length; i++) {
  const m = L[i]!.match(/^(not ok|ok) \d+ - (.*?)(\s+#\s*(SKIP|TODO).*)?$/);
  if (!m) continue;
  let ms = 0, file: string | null = null;
  for (let j = i + 1; j < Math.min(i + 12, L.length) && !/^(not ok|ok) \d+/.test(L[j]!); j++) {
    const d = L[j]!.match(/duration_ms: ([\d.]+)/); if (d) ms = Number(d[1]);
    const l = L[j]!.match(/location: '.*?\/(tests\/[^:']+)/); if (l) file = l[1]!;
  }
  tests.push({ name: m[2]!, ok: m[1] === "ok", skip: !!m[4], ms, file });
}
const summary = Object.fromEntries([...log.matchAll(/^# (tests|pass|fail|skipped|todo|cancelled|duration_ms) ([\d.]+)/gm)].map((m) => [m[1]!, Number(m[2])]));
const complete = ["tests","pass","fail","cancelled","skipped","todo"].every(k=>Number.isFinite(summary[k])) && summary.tests === summary.pass + summary.fail + summary.cancelled + summary.skipped + summary.todo;
// Node TAP includes suites as top-level records and leaf tests under them. The
// summary counts leaf tests; the records below are NOT an exhaustive test census.
const inventoryVersion = "tap-top-level-v1";
const failing = tests.filter((t) => !t.ok && !t.skip);
const prev = previous<{ data: { tests: T[]; summary: Record<string, number>; complete?: boolean; inventoryVersion?: string } }>("tests-salud")?.data;
const comparable = complete && prev?.complete === true && prev.inventoryVersion === inventoryVersion && Array.isArray(prev.tests);
function uniqueNames(records: T[]) {
  const map = new Map<string, T>(), ambiguous = new Set<string>();
  for (const t of records) {
    if (map.has(t.name)) ambiguous.add(t.name);
    map.set(t.name, t);
  }
  return { map, ambiguous };
}
const before = uniqueNames(comparable ? prev.tests : []);
const after = uniqueNames(tests);
const unambiguous = (name: string) => !before.ambiguous.has(name) && !after.ambiguous.has(name);
const newlyFailing = comparable ? failing.filter((t) => unambiguous(t.name) && before.map.get(t.name)?.ok !== false) : [];
const fixed = comparable ? prev.tests.filter((t) => unambiguous(t.name) && !t.ok && !t.skip && after.map.get(t.name)?.ok === true && !after.map.get(t.name)?.skip) : [];
const vanished = comparable ? prev.tests.filter((t) => unambiguous(t.name) && !after.map.has(t.name)) : [];
const slow = [...tests].sort((a, b) => b.ms - a.ms).slice(0, 20);
// Match both selection globs of the root package's `pnpm test`. This is a
// source inventory, not proof that any specific file ran successfully.
const testFiles = lines(git("ls-files", "tests", "apps/web/tests")).filter((f) => /^tests\/.*\.test\.ts$/.test(f) || /^apps\/web\/tests\/[^/]+\.test\.ts$/.test(f));
const zones = new Map<string, number>();
for (const f of testFiles) { const z = f.startsWith("apps/web/") ? "apps/web/tests" : f.split("/").length > 2 ? f.split("/")[1]! : "(raíz)"; zones.set(z, (zones.get(z) ?? 0) + 1); }
const stray = lines(git("ls-files", "apps", "packages")).filter((f) => /\.test\.(ts|tsx)$/.test(f) && f.includes("/src/"));
// Fallos conocidos de entorno (pasan en GitHub CI; fallan en contenedores sin el fixture viva).
const KNOWN = /^(C10 reconciliation|wrong denominator|FRACTAL catalog|catalog rejects duplicate|canonical inventory|inventory denies|inventory rejects)/;

const baseline = complete && prev?.complete === true ? prev.summary : undefined;
const metric = (key: string) => Number.isFinite(summary[key]) ? delta(summary[key]!, baseline?.[key]) : "NO_DATA";
const comparisonCount = (n: number) => comparable ? String(n) : "NO_COMPARABLE";
const comparisonLines = (rows: string[]) => !comparable ? ["- Sin comparación: faltan dos informes completos del mismo formato de inventario."] : rows.length ? rows : ["- ninguno entre los registros no ambiguos"];

writeReport("tests-salud", "Salud de las pruebas", [
  `- Estado de evidencia: ${complete ? "RESUMEN TAP COMPLETO" : "INCOMPLETO / NO_DATA"}`,
  `- Tests: ${metric("tests")} · pasan ${metric("pass")} · fallan ${metric("fail")} · cancelados ${metric("cancelled")} · omitidos ${metric("skipped")} · todo ${metric("todo")}`,
  `- Duración de la suite: ${Number.isFinite(summary.duration_ms) ? `${Math.round(summary.duration_ms! / 1000)} s` : "NO_DATA"}${Number.isFinite(baseline?.duration_ms) ? ` (ayer ${Math.round(baseline!.duration_ms! / 1000)} s)` : ""}`,
  `- Ficheros seleccionables por la suite raíz: ${testFiles.length} · tests en \`src/\` fuera de su selección: ${stray.length} (pueden pertenecer a otras suites).`,
  "- Inventario de nombres: solo registros TAP de primer nivel, pueden ser suites; no equivale al censo de tests hoja.",
  ...(comparable ? [`- Nombres ambiguos excluidos de la comparación: ${new Set([...before.ambiguous, ...after.ambiguous]).size}`] : []),
  "", `## Registros que empiezan a fallar · ${comparisonCount(newlyFailing.length)}`, ...comparisonLines(newlyFailing.map((t) => `- ❌ ${t.name}${t.file ? ` (\`${t.file}\`)` : ""}`)),
  "", `## Registros que vuelven a pasar · ${comparisonCount(fixed.length)}`, ...comparisonLines(fixed.map((t) => `- ✅ ${t.name}`)),
  "", `## Registros ausentes respecto a la base · ${comparisonCount(vanished.length)}`, ...comparisonLines(vanished.slice(0, 30).map((t) => `- ${t.name}`)),
  "", `## Registros fallidos observados · ${complete ? failing.length : "PARCIAL / NO_DATA"}`, ...failing.map((t) => `- ${KNOWN.test(t.name) ? "⚪ (entorno conocido)" : "❌"} ${t.name}${t.file ? ` (\`${t.file}\`)` : ""}`),
  "", "## Los 20 registros TAP más lentos observados", ...table(["Registro", "ms"], slow.map((t) => [t.name.slice(0, 110), Math.round(t.ms)])),
  "", "## Ficheros de test por zona", [...zones.entries()].sort((a, b) => b[1] - a[1]).map(([z, n]) => `\`${z}\` ${n}`).join(" · "),
  ...(stray.length ? ["", "## Tests en `src/` fuera de la selección de la suite raíz", ...stray.map((f) => `- \`${f}\``)] : []),
], { complete, summary, tests, inventoryVersion, comparable, newlyFailing: newlyFailing.map((t) => t.name), fixed: fixed.map((t) => t.name), vanished: comparable ? vanished.map((t) => t.name) : null });

