// Decide si este código exacto ya pasó todas las pruebas, para no repetirlas. Ante la duda, dice que no.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** El nombre del sello lleva la huella del contenido completo: si cambia un solo archivo, ya no vale. */
export const nombreDelSello = (arbol) => `probado/${arbol}`;

/** Solo vale el último sello con ese nombre, en verde y puesto por las propias pruebas de GitHub. */
export function tieneSello(arbol, estados) {
  if (!/^[0-9a-f]{40}$/.test(arbol) || !Array.isArray(estados)) return false;
  const ultimo = estados
    .filter((e) => e?.context === nombreDelSello(arbol) && e.creator?.login === "github-actions[bot]")
    .sort((a, b) => b.id - a.id)[0];
  return ultimo?.state === "success";
}

/** Commits donde puede estar el sello: el propio, y el que se acaba de unir. */
export function candidatos({ evento, cabeza, propio, padres }) {
  if (evento === "pull_request") return cabeza ? [cabeza] : [];
  if (evento === "push") return [propio, ...padres.slice(1)];
  return [];
}

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arbol = git("rev-parse", "HEAD^{tree}");
  let ya = false;
  try {
    const [propio, ...padres] = git("rev-list", "--parents", "-n", "1", "HEAD").split(" ");
    for (const sha of candidatos({ evento: process.env.EVENTO, cabeza: process.env.CABEZA, propio, padres })) {
      const estados = JSON.parse(execFileSync("gh", ["api", `repos/${process.env.GITHUB_REPOSITORY}/commits/${sha}/statuses?per_page=100`], { encoding: "utf8" }));
      if (tieneSello(arbol, estados)) { ya = true; console.log(`Este mismo código ya pasó las pruebas en ${sha}`); break; }
    }
  } catch (error) { console.log(`No se ha podido mirar el sello: se prueba todo (${error.message.split("\n")[0]})`); }
  if (!ya) console.log("Código sin sello: se prueba todo");
  appendFileSync(process.env.GITHUB_OUTPUT, `ya=${ya}\narbol=${arbol}\n`);
}
