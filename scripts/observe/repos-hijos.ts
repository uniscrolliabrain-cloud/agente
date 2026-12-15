// MT04: read-only repository observation. No child code is executed.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { git, lines, read, table, writeReport } from "./lib/common.ts";

const org = "uniscrolliabrain-cloud";
const children = ["agntia-ciberseguridad", "agntia-iamotion", "agntia-webstudio", "agntia-clientes", "agntia-branding", "agntia-video", "agntia-marketing", "agntia-redes", "agntia-ventas", "agntia-coder"];
const token = process.env.AGNTIA_CHILDREN_TOKEN;
type Row = { repo: string; branch: string | null; sha: string | null; ci: string; prs: number | null; release: string | null; errors: string[]; artifacts: {path:string; sha256:string|null}[] };
async function api(path: string) {
  const res = await fetch("https://api.github.com/" + path, { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw Error("HTTP_" + res.status);
  return { data: await res.json(), next: /rel="next"/.test(res.headers.get("link") ?? "") };
}
const vendor = lines(git("ls-files", "vendor")).filter(f => f.endsWith(".tgz"));
const installerSource = read("apps/server/src/capability-installations.ts");
const installers = [...installerSource.matchAll(/\[\s*["']([^"']+)["']\s*,/g)].map(m => m[1]);
const rows: Row[] = [];
for (const repo of children) {
  const row: Row = {repo, branch:null, sha:null, ci:"NO_DATA", prs:null, release:null, errors:[], artifacts:vendor.filter(f => f.split("/").pop()?.startsWith(repo+"-")).map(path => {try{return {path,sha256:createHash("sha256").update(readFileSync(path)).digest("hex")}}catch{return {path,sha256:null}}})};
  rows.push(row);
  if (!token) { row.errors.push("TOKEN_MISSING"); continue; }
  const base = "repos/" + org + "/" + repo;
  const get = async (label:string, path:string) => {try{return await api(path)}catch(e){row.errors.push(label+":"+(e instanceof Error && /^HTTP_\d+$/.test(e.message) ? e.message : "REQUEST_FAILED"));return null}};
  const meta = await get("repo",base);
  if (!meta) continue;
  row.branch = meta.data.default_branch;
  if (!row.branch) {row.errors.push("DEFAULT_BRANCH_MISSING");continue}
  const head = await get("head",base+"/commits/"+encodeURIComponent(row.branch));
  row.sha = head?.data.sha ?? null;
  if (row.sha) {
    const runs = await get("ci",base+"/actions/runs?head_sha="+encodeURIComponent(row.sha)+"&per_page=100");
    if (runs) {
      const jobs = runs.data.workflow_runs ?? [];
      row.ci = runs.next ? "PARTIAL" : !jobs.length ? "NO_RUNS" : jobs.some((j:any)=>["failure","timed_out","action_required","startup_failure"].includes(j.conclusion)) ? "FAILED" : jobs.some((j:any)=>j.status!=="completed") ? "PENDING" : jobs.every((j:any)=>j.conclusion==="success") ? "SUCCESS_REPORTED" : "OTHER";
    }
  }
  let count=0, complete=true;
  for(let page=1;page<=20;page++){const pr=await get("prs",base+"/pulls?state=open&per_page=100&page="+page);if(!pr){complete=false;break}count+=pr.data.length;if(!pr.next)break;if(page===20)complete=false}
  row.prs=complete?count:null;
  const rel=await get("releases",base+"/releases?per_page=1");
  if(rel)row.release=rel.data[0]?.tag_name ?? null;
}
const signals = rows.flatMap(r => [...r.errors.map(e=>r.repo+": "+e), ...(r.ci==="FAILED"?[r.repo+": CI fallido"]:[]), ...(r.ci==="NO_RUNS"?[r.repo+": sin ejecución CI para HEAD"]:[])]);
writeReport("repos-hijos","Observación transversal de repositorios hijos",[
  "- Fuente: API de GitHub, solo lectura. CI observado en el SHA de HEAD; no equivale a certificación integral.",
  "- Inventario: nueve verticales y Agntia Code. Composio se observa en el padre; no se presupone un repositorio independiente.",
  ...table(["Repositorio","HEAD","CI","PR abiertos","Release visible"],rows.map(r=>["["+r.repo+"](https://github.com/"+org+"/"+r.repo+")",r.sha?.slice(0,12)??"NO_DATA",r.ci,r.prs??"NO_DATA",r.release??"NO_DATA"])),
  "", "## Evidencia local del padre", "- Instaladores registrados: "+(installers.join(", ")||"ninguno detectado"),
  ...rows.flatMap(r=>r.artifacts.map(a=>"- "+r.repo+" · "+a.path+" · SHA256: "+(a.sha256??"NO_DATA"))),
  "- Un artefacto local no acredita instalación efectiva. Comparación de pins de producción y digests de release: NO_VERIFICADO.",
  "", "## Señales", ...signals.map(s=>"- "+s)
],{rows,installers,signals,complete:rows.every(r=>!r.errors.length&&r.prs!==null&&r.sha!==null&&r.ci!=="PARTIAL")});
