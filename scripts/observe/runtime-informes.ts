// OBSERVATORIO_V1 - Informes del runtime desplegado: para cada empresa que administra el usuario
// de observacion trae el informe del Taller del director, el censo, los SOPs con su ensayo y las
// alertas. Solo lectura (salvo guardar el propio informe del taller en la empresa).
// Uso: AGNTIA_API_URL=... AGNTIA_OBS_EMAIL=... AGNTIA_OBS_PASSWORD=... tsx scripts/observe/runtime-informes.ts --dir out
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RuntimeClient } from "./lib/runtime-client.ts";
import { compareRevisions, type Revision } from "./lib/notebook-delta.ts";
import { arg, outDir, previous, writeReport } from "./lib/common.ts";

type Snapshot = {tenantId:string; pages:Revision[]; methods:Revision[]};
const snapshots: Snapshot[] = [];
const prior = previous<{data:{snapshots:Snapshot[]}}>("empresa-evolucion")?.data?.snapshots ?? [];
const evolution: string[] = [];
const client = RuntimeClient.fromEnv();
const days = Number(arg("days", "1"));
if (!client) {
  writeReport("runtime", "Runtime desplegado", ["- Sin conexión: faltan los secretos AGNTIA_API_URL, AGNTIA_OBS_EMAIL y AGNTIA_OBS_PASSWORD.",
    "- Crea un usuario de observación administrador de las empresas de dogfooding y guárdalos como secretos del repo."], { connected: false });
  writeReport("empresa-evolucion", "Evolución empresarial y métodos", ["- NO_DATA: producción no conectada."], {snapshots:[], complete:false});
  process.exit(0);
}
const lines: string[] = [];
const summary: Record<string, unknown>[] = [];
let connected = false;
try {
  await client.login();
  const companies = (await client.companies()).filter((c) => c.role === "owner" || c.role === "admin");
  connected = true;
  if (!companies.length) lines.push("- Sin empresas administradas: cobertura de producción no acreditada.");
  const until = new Date().toISOString(), from = new Date(Date.now() - days * 86_400_000).toISOString();
  const q = `from=${encodeURIComponent(from)}&until=${encodeURIComponent(until)}`;
  lines.push(`- API: \`${new URL(client.base).host}\` · empresas observadas: ${companies.length}`, "");
  for (const co of companies) {
    const dir = join(outDir(), "runtime", co.tenantId);
    mkdirSync(dir, { recursive: true });
    const row: Record<string, unknown> = { tenantId: co.tenantId, name: co.displayName };
    const save = async (file: string, fn: () => Promise<string>) => {
      try { writeFileSync(join(dir, file), await fn()); return true; }
      catch (e) { writeFileSync(join(dir, file), `# Error\n\n${e instanceof Error ? e.message : e}\n`); row[`error:${file}`] = String(e); return false; }
    };
    await save("taller.md", async () => (await client.json<{ markdown: string }>(`/api/observation/reports/taller/runs?${q}`, co.tenantId, { method: "POST" })).markdown);
    await save("censo.md", () => client.text(`/api/observation/census?format=md&${q}`, co.tenantId));
    await save("sops.md", () => client.text("/api/observation/sops?format=md", co.tenantId));
    await save("alertas.md", async () => {
      const r = await client.json<{ alerts: { title: string; state: string; value: number | null; threshold: number }[] }>("/api/observation/alerts", co.tenantId);
      row.firing = r.alerts.filter((a) => a.state === "firing").map((a) => a.title);
      return ["# Alertas", "", ...r.alerts.map((a) => `- ${a.state === "firing" ? "🔴" : a.state === "ok" ? "🟢" : "⚪"} ${a.title}: ${a.value ?? "sin datos"} (umbral ${a.threshold})`)].join("\n") + "\n";
    });
    const census = await client.json<{ circuit: { fast: { total: number } }; sessions: unknown[]; sops: unknown[]; notebook?: {pages?:Revision[]; methods?:{list?:Revision[]}} }>(`/api/observation/census?${q}`, co.tenantId).catch(() => null);
    row.turns = census?.circuit.fast.total ?? null; row.sessions = census?.sessions.length ?? null; row.sops = census?.sops.length ?? null;
    const pages = census?.notebook?.pages, methods = census?.notebook?.methods?.list;
    if (Array.isArray(pages) && Array.isArray(methods)) {
      // Only revision metadata, never text or arbitrary fields.
      const current: Snapshot = {tenantId:co.tenantId, pages:pages.map(p=>({id:p.id,version:p.version})), methods:methods.map(m=>({id:m.id,revision:m.revision,state:m.state}))};
      snapshots.push(current);
      const old = prior.find(p=>p.tenantId===co.tenantId);
      const pageDelta = compareRevisions(old?.pages ?? null,current.pages);
      const methodDelta = compareRevisions(old?.methods ?? null,current.methods);
      evolution.push("## Empresa "+co.tenantId, "- Base histórica: "+pageDelta.baseline,
        "- Ejercicios: "+pageDelta.added.length+" nuevos, "+pageDelta.changed.length+" modificados, "+pageDelta.removed.length+" ausentes respecto a la base.",
        "- Métodos: "+methodDelta.added.length+" nuevos, "+methodDelta.changed.length+" revisados, "+methodDelta.removed.length+" ausentes respecto a la base.",
        ...pageDelta.changed.map(x=>"- Ejercicio "+x.id+": versión "+x.from?.version+" → "+x.to.version),
        ...methodDelta.changed.map(x=>"- Método "+x.id+": revisión "+x.from?.revision+" → "+x.to.revision+"; estado "+x.from?.state+" → "+x.to.state), "");
    } else {row["error:empresa-evolucion"]="NOTEBOOK_METADATA_UNAVAILABLE"; evolution.push("## Empresa "+co.tenantId,"- NO_DATA: metadatos completos no disponibles.");}
    summary.push(row);
    lines.push(`### ${co.displayName} (\`${co.tenantId}\`)`,
      `- Turnos en el periodo: ${row.sessions ?? "?"} · SOPs escritos: ${row.sops ?? "?"} · alertas disparadas: ${(row.firing as string[] | undefined)?.join(", ") || "ninguna"}`,
      `- [Taller](runtime/${co.tenantId}/taller.md) · [Censo](runtime/${co.tenantId}/censo.md) · [SOPs](runtime/${co.tenantId}/sops.md) · [Alertas](runtime/${co.tenantId}/alertas.md)`,
      ...Object.keys(row).filter((k) => k.startsWith("error:")).map((k) => `- ⚠️ ${k.slice(6)}: ${String(row[k]).slice(0, 160)}`), "");
  }
} catch (e) {
  lines.push(`- ❌ No se pudo leer el runtime: ${e instanceof Error ? e.message : e}`);
}
writeReport("runtime", "Runtime desplegado: taller, censo, SOPs y alertas por empresa", lines, { connected, companies: summary, complete: connected && summary.length > 0 && summary.every((row) => !Object.keys(row).some((k) => k.startsWith("error:")) && row.turns !== null && row.sessions !== null && row.sops !== null) });

writeReport("empresa-evolucion","Evolución empresarial y métodos",["- Comparación de observaciones diarias; no es una simulación C9 ni acredita causalidad.", "- Uso de métodos y cambios en respuestas: NO_VERIFICADO.", ...evolution],{snapshots,complete:connected&&summary.length>0&&snapshots.length===summary.length});
