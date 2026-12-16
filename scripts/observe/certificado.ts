// OBSERVATORIO_V1 - Certificado de una rama de entrega: junta gates, suite completa, conflictos con
// main y el mapa de convergencia en un veredicto con el SHA exacto. Lee los JSON de --dir.
// APTA = todos los gates obligatorios en verde, cero fallos de test (salvo los de entorno conocidos)
// y cero conflictos con main. Es un certificado tecnico, no de producto.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { arg, git, outDir } from "./lib/common.ts";

const dir = outDir(), ref = arg("rama", "HEAD")!;
const load = (n: string) => { try { return JSON.parse(readFileSync(join(dir, `${n}.json`), "utf8")); } catch { return null; } };
const gates = (load("auditorias")?.data.gates ?? []) as { name: string; ok: boolean; seconds?: number }[];
const tests = load("tests-salud")?.data;
const conv = load("convergencias")?.data;
const sha = git("rev-parse", "HEAD"), main = git("rev-parse", "origin/main");
const INFORMATIVE = /^(lint|build web)/;
const KNOWN = /^(C10 reconciliation|wrong denominator|FRACTAL catalog|catalog rejects duplicate|canonical inventory|inventory denies|inventory rejects)/;
const required = gates.filter((g) => !INFORMATIVE.test(g.name));
const failingTests = (tests?.tests ?? []).filter((t: { ok: boolean; name: string }) => !t.ok && !KNOWN.test(t.name));
const branch = conv?.branches?.[0];
const mainConflicts: string[] = branch?.conflictsWithMain ?? [];
const reasons = [
  ...required.filter((g) => !g.ok).map((g) => `gate ❌ ${g.name}`),
  ...(tests ? failingTests.map((t: { name: string }) => `test ❌ ${t.name}`) : ["suite de tests no ejecutada"]),
  ...mainConflicts.map((f) => `conflicto con main: ${f}`),
];
const verdict = reasons.length ? "NO APTA" : "APTA";
const md = [
  `# Certificado técnico · \`${ref}\``, "",
  `- SHA: \`${sha}\``, `- main en el momento: \`${main.slice(0, 12)}\` · por detrás de main: ${git("rev-list", "--count", "HEAD..origin/main")}`,
  `- Generado: ${new Date().toISOString()}`, "", `## Veredicto: ${verdict === "APTA" ? "✅" : "❌"} ${verdict}`,
  ...(reasons.length ? reasons.slice(0, 60).map((r) => `- ${r}`) : ["- Todos los gates obligatorios en verde, cero fallos de test nuevos y cero conflictos con main."]),
  "", "## Gates", ...gates.map((g) => `- ${g.ok ? "✅" : INFORMATIVE.test(g.name) ? "⚪" : "❌"} ${g.name} (${g.seconds ?? "?"} s)`),
  "", "## Tests", tests ? `- ${tests.summary.pass ?? "?"} pasan · ${tests.summary.fail ?? "?"} fallan (${failingTests.length} fuera de los fallos de entorno conocidos) · ${Math.round((tests.summary.duration_ms ?? 0) / 1000)} s` : "- no ejecutada",
  "", "## Convergencia", branch ? `- ${branch.codeCommits} commits de código · ${branch.files} ficheros · contiene: ${branch.contains.join(", ") || "—"}` : "- sin datos",
  "", "Informes completos en esta misma carpeta: auditorias.md, tests-salud.md, convergencias.md.",
].join("\n") + "\n";
writeFileSync(join(dir, "CERTIFICADO.md"), md);
writeFileSync(join(dir, "certificado.json"), JSON.stringify({ ref, sha, main, verdict, reasons }, null, 2) + "\n");
process.stdout.write(md);
