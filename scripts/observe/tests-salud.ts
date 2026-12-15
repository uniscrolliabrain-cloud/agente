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
const failing = tests.filter((t) => !t.ok);
const prev = previous<{ data: { tests: T[]; summary: Record<string, number> } }>("tests-salud")?.data;
const before = new Map(prev?.tests.map((t) => [t.name, t]) ?? []);
const newlyFailing = prev ? failing.filter((t) => before.get(t.name)?.ok !== false) : [];
const fixed = prev ? prev.tests.filter((t) => !t.ok && tests.find((x) => x.name === t.name)?.ok) : [];
const names = new Set(tests.map((t) => t.name));
const vanished = prev ? prev.tests.filter((t) => !names.has(t.name)) : [];
const slow = [...tests].sort((a, b) => b.ms - a.ms).slice(0, 20);
const testFiles = lines(git("ls-files", "tests")).filter((f) => f.endsWith(".test.ts"));
const zones = new Map<string, number>();
for (const f of testFiles) { const z = f.split("/").length > 2 ? f.split("/")[1]! : "(raíz)"; zones.set(z, (zones.get(z) ?? 0) + 1); }
const stray = lines(git("ls-files", "apps", "packages")).filter((f) => /\.test\.(ts|tsx)$/.test(f) && f.includes("/src/"));
// Fallos conocidos de entorno (pasan en GitHub CI; fallan en contenedores sin el fixture viva).
const KNOWN = /^(C10 reconciliation|wrong denominator|FRACTAL catalog|catalog rejects duplicate|canonical inventory|inventory denies|inventory rejects)/;

writeReport("tests-salud", "Salud de las pruebas", [
  `- Estado de evidencia: ${complete ? "RESUMEN TAP COMPLETO" : "INCOMPLETO / NO_DATA"}`,
  `- Tests: ${delta(summary.tests ?? tests.length, prev?.summary.tests)} · pasan ${(summary.pass === undefined ? "NO_DATA" : delta(summary.pass, prev?.summary.pass))} · fallan ${delta(summary.fail ?? failing.length, prev?.summary.fail)} · omitidos ${summary.skipped ?? 0} · todo ${summary.todo ?? 0}`,
  `- Duración de la suite: ${Math.round((summary.duration_ms ?? 0) / 1000)} s${prev?.summary.duration_ms ? ` (ayer ${Math.round(prev.summary.duration_ms / 1000)} s)` : ""}`,
  `- Ficheros de test: ${testFiles.length} · tests dentro de \`src/\` que la suite no ejecuta: ${stray.length}`,
  "", `## Empiezan a fallar hoy · ${newlyFailing.length}`, ...(newlyFailing.length ? newlyFailing.map((t) => `- ❌ ${t.name}${t.file ? ` (\`${t.file}\`)` : ""}`) : ["- ninguno"]),
  "", `## Vuelven a pasar · ${fixed.length}`, ...(fixed.length ? fixed.map((t) => `- ✅ ${t.name}`) : ["- ninguno"]),
  "", `## Desaparecen respecto a ayer · ${vanished.length}`, ...(vanished.length ? vanished.slice(0, 30).map((t) => `- ${t.name}`) : ["- ninguno"]),
  "", `## Fallos de hoy · ${failing.length}`, ...failing.map((t) => `- ${KNOWN.test(t.name) ? "⚪ (entorno conocido)" : "❌"} ${t.name}${t.file ? ` (\`${t.file}\`)` : ""}`),
  "", "## Los 20 más lentos", ...table(["Test", "ms"], slow.map((t) => [t.name.slice(0, 110), Math.round(t.ms)])),
  "", "## Ficheros de test por zona", [...zones.entries()].sort((a, b) => b[1] - a[1]).map(([z, n]) => `\`${z}\` ${n}`).join(" · "),
  ...(stray.length ? ["", "## Tests fuera de `tests/` (no se ejecutan)", ...stray.map((f) => `- \`${f}\``)] : []),
], { complete, summary, tests, newlyFailing: newlyFailing.map((t) => t.name), fixed: fixed.map((t) => t.name) });
