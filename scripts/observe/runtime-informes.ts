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
type ProviderUsage = {source:string;billingVerified:boolean;groups:{lane:string;persona:string|null;provider:string|null;model:string|null;calls:number;reported:number;inputTokens:number|null;outputTokens:number|null}[]};
type Learning = {providerUsage?:ProviderUsage|null;methodUse: {method:string;revision:number;uses:number;stale:boolean|null}[];consumption: {estimated:boolean;priced:boolean;lanes:{lane:string;prompts:number;inTokens:number;outTokens:number;costEur:number|null}[];byPersona:{persona:string;turns:number;inTokens:number;outTokens:number;costEur:number|null}[]}};
type Effects = {total:number;totals:Record<string,number>;byCapability:{capability:string;states:Record<string,number>}[];toReconcile:{id:string;capability:string;state:string}[]};
const business: {tenantId:string;learning:Learning|null;effects:Effects|null}[] = [];
const businessLines: string[] = [];
type Installation = {packageName:string;nativeId:string;version:string;state:string;contractDigest:string;manifestDigest:string|null;artifactDigest:string|null;origin:string|null};
const circuitRows: {tenantId:string; available:boolean; busEvents:number|null; consumers:{consumer:string;lag:number|null;deadLetters:number;retries:number}[]; classified:number|null; thoughts:number|null; graphLayers:number|null}[] = [];
const installations: {tenantId:string;available:boolean;installed:Installation[]}[] = [];
const privateOutput = process.env.AGNTIA_OBS_PRIVATE_OUTPUT === "1";
const allowedTenants = new Set((process.env.AGNTIA_OBS_TENANTS ?? "").split(",").map(x=>x.trim()).filter(Boolean));
const client = privateOutput && allowedTenants.size > 0 ? RuntimeClient.fromEnv() : null;
const days = Number(arg("days", "1"));
if (!client) {
  writeReport("runtime", "Runtime desplegado", ["- Sin conexión autorizada: requiere destino privado, tenants explícitos y credenciales de observación.",
    "- Crea un usuario de observación administrador de las empresas de dogfooding y guárdalos como secretos del repo."], { connected: false });
  writeReport("empresa-evolucion", "Evolución empresarial y métodos", ["- NO_DATA: producción no conectada."], {snapshots:[], complete:false});
  writeReport("consumo-recibos", "Consumo y recibos de negocio", ["- NO_DATA: producción no conectada."], {companies:[],complete:false});
  writeReport("instalaciones-runtime","Instalaciones observadas en API",["- NO_DATA: producción no conectada."],{companies:[],complete:false});
  writeReport("circuito-determinista","Circuito determinista",["- NO_DATA: producción no conectada."],{companies:[],complete:false});
  process.exit(0);
}
const lines: string[] = [];
const summary: Record<string, unknown>[] = [];
let connected = false;
let collectionFailed = false;
try {
  await client.login();
  const companies = (await client.companies()).filter((c) => allowedTenants.has(c.tenantId) && (c.role === "owner" || c.role === "admin"));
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
    const census = await client.json<{ circuit: { fast: { total: number } }; sessions: unknown[]; sops: unknown[]; notebook?: {pages?:Revision[]; methods?:{list?:Revision[]}}; learning?: Learning; effects?: Effects; capabilities?: {installationEvidenceAvailable?:boolean;installed?:Installation[]}; bus?:{events:number;consumers:{consumer:string;lag:number|null;inbox:Record<string,number>}[]}; jev?:{classified:number}; thoughts?:{total:number}; graph?:{layers:unknown[]} }>(`/api/observation/census?${q}`, co.tenantId).catch(() => null);
    row.turns = census?.circuit?.fast?.total ?? null; row.sessions = census?.sessions?.length ?? null; row.sops = census?.sops?.length ?? null;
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
    // Consume the canonical lenses already implemented on main. Do not duplicate classification or pricing.
    const l = census?.learning, e = census?.effects;
    const learning: Learning|null = l?.consumption && Array.isArray(l.methodUse) ? {
      providerUsage:l.providerUsage?.source==="provider_reported" && Array.isArray(l.providerUsage.groups) ? {source:"provider_reported",billingVerified:false,groups:l.providerUsage.groups.map(x=>({lane:x.lane,persona:x.persona,provider:x.provider,model:x.model,calls:x.calls,reported:x.reported,inputTokens:x.inputTokens,outputTokens:x.outputTokens}))} : null,
      methodUse:l.methodUse.map(m=>({method:m.method,revision:m.revision,uses:m.uses,stale:m.stale})),
      consumption:{estimated:l.consumption.estimated,priced:l.consumption.priced,
        lanes:l.consumption.lanes.map(x=>({lane:x.lane,prompts:x.prompts,inTokens:x.inTokens,outTokens:x.outTokens,costEur:x.costEur})),
        byPersona:l.consumption.byPersona.map(x=>({persona:x.persona,turns:x.turns,inTokens:x.inTokens,outTokens:x.outTokens,costEur:x.costEur}))}
    } : null;
    const effects: Effects|null = e && Array.isArray(e.byCapability) && Array.isArray(e.toReconcile) ? {
      total:e.total, totals:e.totals, byCapability:e.byCapability.map(x=>({capability:x.capability,states:x.states})),
      toReconcile:e.toReconcile.map(x=>({id:x.id,capability:x.capability,state:x.state}))
    } : null;
    business.push({tenantId:co.tenantId,learning,effects});
    businessLines.push("## Empresa "+co.tenantId,
      learning ? "- Consumo: "+(learning.consumption?.estimated ? "ESTIMADO, no facturado" : "origen exacto pendiente de acreditar") : "- Consumo: NO_DATA",
      "- Uso declarado por proveedor: "+(learning?.providerUsage?.groups.length ? "datos parciales o completos según cobertura" : "NO_DATA")+"; facturación no verificada",
      ...((learning?.providerUsage?.groups??[]).map(x=>"- "+x.lane+" / "+(x.persona??"sin atribución")+" / "+(x.provider??"NO_DATA")+" / "+(x.model??"NO_DATA")+": "+(x.inputTokens??"NO_DATA")+"/"+(x.outputTokens??"NO_DATA")+" tokens declarados; cobertura "+x.reported+"/"+x.calls+" llamadas registradas")),
      ...((learning?.consumption?.lanes ?? []).map(x=>"- "+x.lane+": "+x.inTokens+"/"+x.outTokens+" tokens entrada/salida; coste "+(x.costEur===null?"NO_DATA":x.costEur+" EUR"))),
      ...((learning?.consumption?.byPersona ?? []).map(x=>"- Persona "+x.persona+": "+x.inTokens+"/"+x.outTokens+" tokens; coste "+(x.costEur===null?"NO_DATA":x.costEur+" EUR"))),
      ...((learning?.methodUse ?? []).map(x=>"- Método "+x.method+" r"+x.revision+": "+x.uses+" usos; obsoleto="+(x.stale??"NO_DATA"))),
      effects ? "- Recibos observados: "+effects.total+"; "+Object.entries(effects.totals).map(([k,v])=>k+"="+v).join(", ") : "- Efectos: NO_DATA",
      ...((effects?.byCapability ?? []).map(x=>"- Capacidad "+x.capability+": "+Object.entries(x.states).map(([k,v])=>k+"="+v).join(", "))),
      ...((effects?.toReconcile ?? []).map(x=>"- Reconciliar "+x.id+" · "+x.capability+" · "+x.state)), "");
    const bus=census?.bus, jev=census?.jev, thoughts=census?.thoughts, graph=census?.graph;
    const availableCircuit=!!bus && Array.isArray(bus.consumers) && typeof jev?.classified==="number" && typeof thoughts?.total==="number" && Array.isArray(graph?.layers);
    circuitRows.push({tenantId:co.tenantId,available:availableCircuit,busEvents:bus?.events??null,consumers:(bus?.consumers??[]).map(x=>({consumer:x.consumer,lag:x.lag,deadLetters:x.inbox.dead_letter??0,retries:x.inbox.retry??0})),classified:jev?.classified??null,thoughts:thoughts?.total??null,graphLayers:graph?.layers?.length??null});
    const caps = census?.capabilities;
    const available = caps?.installationEvidenceAvailable === true && Array.isArray(caps.installed);
    installations.push({tenantId:co.tenantId,available,installed:available ? caps!.installed!.map(x=>({packageName:x.packageName,nativeId:x.nativeId,version:x.version,state:x.state,contractDigest:x.contractDigest,manifestDigest:x.manifestDigest,artifactDigest:x.artifactDigest,origin:x.origin})) : []});
    summary.push(row);
    lines.push(`### ${co.displayName} (\`${co.tenantId}\`)`,
      `- Turnos en el periodo: ${row.sessions ?? "?"} · SOPs escritos: ${row.sops ?? "?"} · alertas disparadas: ${(row.firing as string[] | undefined)?.join(", ") || "ninguna"}`,
      `- [Taller](runtime/${co.tenantId}/taller.md) · [Censo](runtime/${co.tenantId}/censo.md) · [SOPs](runtime/${co.tenantId}/sops.md) · [Alertas](runtime/${co.tenantId}/alertas.md)`,
      ...Object.keys(row).filter((k) => k.startsWith("error:")).map((k) => `- ⚠️ ${k.slice(6)}: ${String(row[k]).slice(0, 160)}`), "");
  }
} catch (e) {
  collectionFailed = true;
  lines.push(`- ❌ No se pudo leer el runtime: ${e instanceof Error ? e.message : e}`);
}
writeReport("runtime", "Runtime desplegado: taller, censo, SOPs y alertas por empresa", lines, { connected, companies: summary, complete: connected && !collectionFailed && summary.length === allowedTenants.size && summary.length > 0 && summary.every((row) => !Object.keys(row).some((k) => k.startsWith("error:")) && row.turns !== null && row.sessions !== null && row.sops !== null) });

writeReport("empresa-evolucion","Evolución empresarial y métodos",["- Comparación de observaciones diarias; no es una simulación C9 ni acredita causalidad.", "- Uso de métodos y cambios en respuestas: NO_VERIFICADO.", ...evolution],{snapshots,complete:connected&&!collectionFailed&&summary.length===allowedTenants.size&&summary.length>0&&snapshots.length===summary.length});

writeReport("consumo-recibos","Consumo y recibos de negocio",["- Fuente: lentes canónicas del censo; no se ejecutan efectos ni se reconcilian automáticamente.", "- Consumo estimado no equivale a facturación. Los recibos y métodos pueden estar limitados por la consulta del servidor.", ...businessLines],{companies:business,complete:connected&&!collectionFailed&&business.length===allowedTenants.size&&business.length>0&&business.length===summary.length&&business.every(x=>x.learning!==null&&x.effects!==null)});

writeReport("instalaciones-runtime","Instalaciones observadas en API",["- Evidencia del proceso API, no del worker ni de autorización empresarial.", ...installations.flatMap(x=>["## Empresa "+x.tenantId, x.available ? "- Fuente disponible; registros observados: "+x.installed.length : "- NO_DATA: fuente no disponible", ...x.installed.map(i=>"- "+i.packageName+"@"+i.version+" · "+i.nativeId+" · "+i.state+" · artefacto "+(i.artifactDigest??"NO_DATA"))])],{companies:installations,complete:connected&&!collectionFailed&&installations.length===allowedTenants.size&&installations.length>0&&installations.every(x=>x.available)});

writeReport("circuito-determinista","Circuito determinista: bus, JEV, thoughts y grafo",["- Fuente: censo canónico; totales observados, no incrementos diarios ni certificación causal.", ...circuitRows.flatMap(x=>["## Empresa "+x.tenantId,x.available?"- Lentes disponibles; no implica actividad efectiva.":"- NO_DATA o cobertura parcial","- Eventos: "+(x.busEvents??"NO_DATA")+" · clasificaciones: "+(x.classified??"NO_DATA")+" · thoughts: "+(x.thoughts??"NO_DATA")+" · capas: "+(x.graphLayers??"NO_DATA"),...x.consumers.map(y=>"- "+y.consumer+" · lag "+(y.lag??"NO_DATA")+" · cartas muertas "+y.deadLetters+" · reintentos "+y.retries)])],{companies:circuitRows,complete:connected&&!collectionFailed&&circuitRows.length===allowedTenants.size&&circuitRows.length>0&&circuitRows.every(x=>x.available)});
