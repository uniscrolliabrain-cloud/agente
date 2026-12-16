#!/usr/bin/env node
// TRANSVERSAL_V3_OWNERSHIP - impide que un carril toque archivos de otro o del
// código existente. Uso:
//   node scripts/transversal/check-ownership.mjs            (carril por nombre de rama)
//   node scripts/transversal/check-ownership.mjs AG04       (carril explícito)
//   node scripts/transversal/check-ownership.mjs AG04 <base> (base explícita)
// Sale con código 1 y lista los archivos fuera de su carril si los hay.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(here, "lanes.json"), "utf8"));
const gitRaw = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const git = (...args) => gitRaw(...args).trim();

export function globToRegExp(glob) {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === "*" && glob[i + 1] === "*") { out += ".*"; i++; if (glob[i + 1] === "/") i++; }
    else if (ch === "*") out += "[^/]*";
    else out += ch.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${out}$`);
}

export function laneAllows(lane, file) {
  const def = config.lanes[lane];
  if (!def) throw Error(`Carril desconocido: ${lane}`);
  if (config.frozen.includes(file)) return false;
  const globs = [...def.paths, ...config.sharedPerLane.map((g) => g.replace("{lane}", lane))];
  return globs.some((g) => globToRegExp(g).test(file));
}

function laneFromBranch() {
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  const m = /transversal-v3\/(ag\d\d)$/i.exec(branch);
  return m ? m[1].toUpperCase() : null;
}

function main() {
  const lane = (process.argv[2] ?? laneFromBranch() ?? "").toUpperCase();
  if (!config.lanes[lane]) {
    console.error(`No sé qué carril comprobar (rama actual: ${git("rev-parse", "--abbrev-ref", "HEAD")}). Pasa AG01..AG12.`);
    process.exit(2);
  }
  const baseRef = process.argv[3] ?? (() => {
    for (const ref of [`origin/${config.baseBranch}`, config.baseBranch]) {
      try { git("rev-parse", "--verify", ref); return ref; } catch { /* siguiente */ }
    }
    throw Error(`No encuentro la rama base ${config.baseBranch}`);
  })();
  const base = git("merge-base", baseRef, "HEAD");
  const changed = git("diff", "--name-only", `${base}...HEAD`).split("\n").filter(Boolean);
  // Sin trim global: la primera columna de --porcelain puede ser un espacio.
  const dirty = gitRaw("status", "--porcelain", "--untracked-files=all").split("\n").filter(Boolean)
    .map((l) => l.slice(3)).flatMap((p) => p.split(" -> ")).map((p) => p.replace(/^"|"$/g, ""));
  const files = [...new Set([...changed, ...dirty])];
  const outside = files.filter((f) => !laneAllows(lane, f));
  if (outside.length) {
    console.error(`${lane} (${config.lanes[lane].name}) ha tocado ${outside.length} archivo(s) fuera de su carril:`);
    for (const f of outside) console.error(`  - ${f}`);
    console.error("Deshazlo. Si de verdad hace falta tocar código compartido, descríbelo en CONTRACT-REQUEST.md o en WIRING.md de tu carpeta.");
    process.exit(1);
  }
  console.log(`${lane}: ${files.length} archivo(s), todos dentro de su carril.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
