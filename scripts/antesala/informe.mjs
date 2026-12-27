// ANTESALA_V1 - control e informe del PR antesala -> main. Determinista: solo lee Git.
// Sale con 1 si el PR no viene de antesala o si main quedaría distinto de lo auditado.
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";

const {
  HEAD_REF = "",
  HEAD_REPO = "",
  HEAD_SHA = "",
  GITHUB_REPOSITORY = "",
  INFORME,
  GITHUB_STEP_SUMMARY,
} = process.env;
const BASE = "refs/remotes/origin/main",
  ANTESALA = "refs/remotes/origin/antesala",
  MAX = 40;
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
const lines = (text) => text.split("\n").filter(Boolean);
const paths = (...args) =>
  git(...args, "-z")
    .split("\0")
    .filter(Boolean);

if (spawnSync("git", ["rev-parse", "-q", "--verify", ANTESALA]).status !== 0) {
  console.log("La rama antesala todavía no existe: el circuito no está activo.");
  process.exit(0);
}
// Con la antesala apagada en Ajustes, una rama propia puede ir directa: las pruebas se exigen igual.
const directa = process.env.ANTESALA === "apagada" && HEAD_REPO === GITHUB_REPOSITORY;
if ((HEAD_REF !== "antesala" && !directa) || HEAD_REPO !== GITHUB_REPOSITORY) {
  console.error("A main solo se llega desde antesala. Cambia la rama de destino de este PR a `antesala`.");
  process.exit(1);
}
if (!/^[0-9a-f]{40}$/.test(HEAD_SHA)) throw Error("HEAD_SHA inválido");

// Títulos y rutas los escribe cualquiera: van como código, sin poder cerrar el bloque ni mencionar a nadie.
const code = (text) => `\`${text.replace(/[`\r\n]/g, " ").slice(0, 160)}\``;
const list = (items, show = code) => [
  ...items.slice(0, MAX).map((item) => `- ${show(item)}`),
  ...(items.length > MAX ? [`- … y ${items.length - MAX} más`] : []),
];

const merge = spawnSync("git", ["merge-tree", "--write-tree", BASE, HEAD_SHA], { encoding: "utf8" });
if (merge.status !== 0 && merge.status !== 1) throw Error(merge.stderr);
const conflict = merge.status === 1;
const same = !conflict && merge.stdout.split("\n")[0].trim() === git("rev-parse", `${HEAD_SHA}^{tree}`).trim();

const range = `${BASE}...${HEAD_SHA}`;
const changed = paths("diff", "--name-only", "--no-renames", range);
const isTest = (path) => /(^|\/)tests?\/|\.(test|spec)\.[cm]?[jt]sx?$/.test(path);
const isCode = (path) => /\.([cm]?[jt]sx?|sql)$/.test(path) && !isTest(path);

const added = new Map();
let file = "";
for (const line of git(
  "-c",
  "core.quotePath=false",
  "diff",
  "--no-renames",
  "--no-ext-diff",
  "--no-color",
  "--unified=0",
  range,
).split("\n")) {
  if (line.startsWith("diff --git ")) file = "";
  else if (!file && line.startsWith("+++ b/")) {
    file = line.slice(6).replace(/\t$/, "");
    added.set(file, []);
  } else if (file && line.startsWith("+")) added.get(file).push(line.slice(1));
}
const adding = (accept, pattern) =>
  [...added].filter(([path, text]) => accept(path) && text.some((line) => pattern.test(line))).map(([path]) => path);
const touching = (pattern) => changed.filter((path) => pattern.test(path));

const ENV = /process\.env(?:\.([A-Z][A-Z0-9_]+)|\[["']([A-Z][A-Z0-9_]+)["']\])/g;
const names = [...added]
  .filter(([path]) => isCode(path))
  .flatMap(([, text]) => [...text.join("\n").matchAll(ENV)].map((m) => m[1] ?? m[2]));
const newEnv = [...new Set(names)]
  .sort()
  .filter(
    (name) =>
      spawnSync("git", ["grep", "-qwF", name, BASE, "--", "apps", "packages", "scripts", "infra", ".env.example"])
        .status !== 0,
  );

const alerts = [
  [
    "Permisos, identidad o seguridad",
    touching(/(^|\/)(auth|authority|authz|security)[^/]*(\/|\.)|policy|permission|oauth|tenant|rls/i).filter(
      (p) => !isTest(p),
    ),
  ],
  [
    "Base de datos (cambia tablas o borra o modifica filas)",
    adding(
      isCode,
      /\b(CREATE|ALTER|DROP)\s+(TABLE|POLICY|TRIGGER|INDEX|SCHEMA|ROLE|EXTENSION)\b|\bTRUNCATE\s|\bDELETE\s+FROM\b|\bUPDATE\s+\w+\s+(\w+\s+)?SET\b/i,
    ),
  ],
  ["Automatizaciones de GitHub", touching(/^\.github\//)],
  [
    "Servidor y despliegue",
    touching(/^infra\/|(^|\/)(Dockerfile|fly[^/]*\.toml|doppler\.yaml|\.doppler\.yaml|vercel[^/]*\.json)/),
  ],
  ["Dependencias", touching(/(^|\/)(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|\.npmrc)$/)],
  ["Pruebas borradas", paths("diff", "--name-only", "--no-renames", "--diff-filter=D", range).filter(isTest)],
  ["Pruebas desactivadas", adding(isTest, /\b(test|it|describe)\.(skip|todo|only)\b|\bskip:\s*(true|["'`])/)],
  ["Variables de entorno nuevas (¿están en el servidor?)", newEnv],
].filter(([, items]) => items.length);

const commits = lines(git("log", "--first-parent", "--format=%h %s", `${BASE}..${HEAD_SHA}`));
const stat = git("diff", "--shortstat", range).trim() || "sin cambios";
const body = [
  "<!-- antesala-informe -->",
  "## Informe de la antesala",
  "",
  `Versión: \`${HEAD_SHA}\` · ${stat}`,
  "",
  conflict
    ? "❌ **Hay conflictos con main.** Lleva `main` a `antesala`, vuelve a probar y audita de nuevo."
    : same
      ? "✅ **Lo que has visto en antesala es exactamente lo que quedaría en main.**"
      : "❌ **`main` tiene cambios que no están en antesala.** Llévalos a `antesala`, vuelve a probar y audita de nuevo.",
  "",
  "### Qué entra",
  ...(commits.length ? list(commits) : ["- Nada nuevo"]),
  "",
  "### Mira con atención",
  ...(alerts.length
    ? alerts.flatMap(([title, items]) => ["", `**${title}** (${items.length})`, "", ...list(items)])
    : ["Nada en las zonas delicadas que vigila este informe."]),
  "",
  "_Son avisos automáticos por ruta y texto: que no aparezca nada no demuestra que no haya fallos._",
  "",
].join("\n");
if (INFORME) writeFileSync(INFORME, body.slice(0, 60_000));
if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, body);
console.log(body);
process.exit(same ? 0 : 1);
