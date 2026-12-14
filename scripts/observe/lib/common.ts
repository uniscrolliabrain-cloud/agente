// OBSERVATORIO_V1 - utilidades comunes de los informes diarios. Solo leen el repo.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const arg = (name: string, fallback?: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
export const git = (...args: string[]) => {
  try { return execFileSync("git", args, { encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
};
export const lines = (s: string) => s.split("\n").filter(Boolean);
export const read = (f: string) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };

/** Ficheros fuente versionados (sin legacy, vendor ni builds). */
export function sourceFiles(prefixes = ["apps/", "packages/"]): string[] {
  return lines(git("ls-files", ...prefixes)).filter((f) => /\.(ts|tsx|mjs|js)$/.test(f) && !f.endsWith(".d.ts")
    && !/(^|\/)(node_modules|dist|build|vendor|legacy|__snapshots__)\//.test(f) && !f.includes("/ui-lab/"));
}
export const isTest = (f: string) => /\.test\.(ts|tsx|mjs)$/.test(f) || f.startsWith("tests/");

/** Carpeta de salida del dia: --dir (por defecto observatorio-out) y --previous con el dia anterior. */
export const outDir = () => arg("dir", "observatorio-out")!;
export const previousDir = () => arg("previous");
export function previous<T>(name: string): T | null {
  const dir = previousDir();
  if (!dir) return null;
  const f = join(dir, `${name}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) as T : null;
}
export function writeReport(name: string, title: string, md: string[], data: unknown) {
  const dir = outDir();
  mkdirSync(dir, { recursive: true });
  const body = [`# ${title}`, `Generado ${new Date().toISOString()} · main \`${git("rev-parse", "--short", "HEAD")}\``, "", ...md].join("\n") + "\n";
  writeFileSync(join(dir, `${name}.md`), body);
  writeFileSync(join(dir, `${name}.json`), JSON.stringify({ report: name, generatedAt: new Date().toISOString(), sha: git("rev-parse", "HEAD"), data }, null, 2) + "\n");
  process.stdout.write(`[observatorio] ${name}: ${join(dir, name)}.md\n`);
}
export function ensureDir(f: string) { mkdirSync(dirname(f), { recursive: true }); }
/** Diferencia con el dia anterior, para las tablas: "12 (+3)". */
export const delta = (now: number, before: number | undefined | null) =>
  before === undefined || before === null || before === now ? String(now) : `${now} (${now > before ? "+" : ""}${now - before})`;
export const table = (head: string[], rows: (string | number)[][]) =>
  rows.length ? [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)] : ["- sin datos"];
