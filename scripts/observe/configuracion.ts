// OBSERVATORIO_V1 - Configuracion: variables de entorno que lee el codigo frente a las
// documentadas (manual 06-CONFIGURACION, .env.example, README de infra). Solo nombres, nunca valores.
import { delta, isTest, lines, previous, read, sourceFiles, table, writeReport, git } from "./lib/common.ts";

const files = sourceFiles(["apps/", "packages/", "scripts/"]).filter((f) => !isTest(f));
const used = new Map<string, Set<string>>();
for (const f of files) for (const m of read(f).matchAll(/process\.env(?:\.([A-Z][A-Z0-9_]+)|\[\s*["']([A-Z][A-Z0-9_]+)["']\s*\])|import\.meta\.env\.([A-Z][A-Z0-9_]+)/g)) {
  const name = (m[1] ?? m[2] ?? m[3])!;
  if (!used.has(name)) used.set(name, new Set());
  used.get(name)!.add(f);
}
const docFiles = ["docs/manual/06-CONFIGURACION.md", ".env.example", "infra/observability/README.md", "docs/manual/05-INSTALACION.md", "docs/manual/14-OPERACIONES.md",
  ...lines(git("ls-files", ".github/workflows"))];
const documented = new Set<string>();
for (const f of docFiles) for (const m of read(f).matchAll(/\b([A-Z][A-Z0-9]+(?:_[A-Z0-9]+)+)\b/g)) documented.add(m[1]!);
const IGNORE = /^(NODE_ENV|CI|HOME|PATH|PWD|TZ|GITHUB_[A-Z_]+|RUNNER_[A-Z_]+|VITE_[A-Z_]+|npm_[a-z_]+|DEV|PROD|MODE|BASE_URL|SSR)$/;
const undocumented = [...used.keys()].filter((v) => !documented.has(v) && !IGNORE.test(v)).sort();
const SECRET = /(KEY|TOKEN|SECRET|PASSWORD|DSN|CREDENTIAL)/;
const prev = previous<{ data: { undocumented: string[]; used: string[] } }>("configuracion")?.data;
const newVars = prev ? [...used.keys()].filter((v) => !prev.used.includes(v)) : [];

writeReport("configuracion", "Configuración y variables de entorno", [
  `- Variables que lee el código: ${delta(used.size, prev?.used.length)}`,
  `- Sin documentar: ${delta(undocumented.length, prev?.undocumented.length)} (de ellas parecen secretos: ${undocumented.filter((v) => SECRET.test(v)).length})`,
  "", `## Variables nuevas desde ayer · ${newVars.length}`, ...(newVars.length ? newVars.map((v) => `- \`${v}\`${documented.has(v) ? "" : " — sin documentar"}`) : ["- ninguna"]),
  "", "## Sin documentar (añadir a docs/manual/06-CONFIGURACION.md o .env.example)",
  ...table(["Variable", "Secreto", "Dónde se lee"], undocumented.map((v) => [`\`${v}\``, SECRET.test(v) ? "sí" : "", [...used.get(v)!].slice(0, 3).map((f) => `\`${f}\``).join(", ") + (used.get(v)!.size > 3 ? " …" : "")])),
], { used: [...used.keys()].sort(), undocumented, newVars });
