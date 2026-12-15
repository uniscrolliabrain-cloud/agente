// OBSERVATORIO_V1 - Resumen del dia: indice de todos los informes y las señales de desvio que
// cada uno ha levantado. Lee los JSON de --dir (hoy) y --previous (ayer). Se escribe como README.md.
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, outDir, previous, read } from "./lib/common.ts";

const dir = outDir();
const load = (name: string) => { try { return JSON.parse(read(join(dir, `${name}.json`))); } catch { return null; } };
const reports = readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md").map((f) => f.replace(/\.md$/, "")).sort();
const signals: string[] = [];
const expected = ["circuito-determinista", "instalaciones-runtime", "infra-observabilidad", "consumo-recibos", "empresa-evolucion", "repos-hijos", "auditorias", "tests-salud", "biopsia-diaria", "arquitectura", "rumbo", "api", "configuracion", "documentacion", "superficies", "capacidades", "dependencias", "ramas", "convergencias", "codigo", "campanas", "runtime"];
for (const name of expected) {
  if (!reports.includes(name)) signals.push(`**observatorio** · informe ausente: ${name}`);
}
for (const name of ["circuito-determinista", "instalaciones-runtime", "infra-observabilidad", "consumo-recibos", "empresa-evolucion", "repos-hijos", "auditorias", "tests-salud", "biopsia-diaria", "arquitectura", "rumbo", "api", "configuracion", "dependencias", "convergencias", "campanas", "runtime"]) {
  if (!load(name)) signals.push(`**observatorio** · datos ausentes o ilegibles: ${name}.json`);
}
const push = (from: string, xs: string[] | undefined) => { for (const x of xs ?? []) signals.push(`**${from}** · ${x}`); };

const gates = load("auditorias")?.data.gates as { name: string; ok: boolean }[] | undefined;
// Informativos (lint, build web): solo avisan cuando cambian de estado respecto a ayer.
const INFORMATIVE = /^(lint|build web)/;
const prevGates = (previous<{ data: { gates: { name: string; ok: boolean }[] } }>("auditorias")?.data.gates) ?? [];
const wasOk = (n: string) => prevGates.find((g) => g.name === n)?.ok;
push("gates", gates?.filter((g) => !g.ok && (!INFORMATIVE.test(g.name) || wasOk(g.name) === true)).map((g) => `❌ ${g.name}`));
push("gates", gates?.filter((g) => g.ok && wasOk(g.name) === false).map((g) => `✅ vuelve a verde: ${g.name}`));
const t = load("tests-salud")?.data;
if (t?.complete !== true) signals.push("**tests** · resultado de suite incompleto o sin resumen TAP");
push("tests", t?.newlyFailing?.map((n: string) => `empieza a fallar: ${n}`));
push("biopsia", load("biopsia-diaria")?.data.signals?.filter((s: string) => !s.includes("ningún test importa")));
push("arquitectura", load("arquitectura")?.data.signals);
const dep = load("dependencias")?.data;
if (dep?.auditComplete !== true) signals.push("**dependencias** · auditoría de vulnerabilidades sin evidencia completa");
if (dep?.outdatedComplete !== true) signals.push("**dependencias** · consulta de versiones incompleta");
if (dep) { const v = dep.vulnerabilities ?? {}; if ((v.critical ?? 0) + (v.high ?? 0)) signals.push(`**dependencias** · ${v.critical ?? 0} críticas y ${v.high ?? 0} altas`); }
const cfg = load("configuracion")?.data;
push("configuración", cfg?.newVars?.filter((v: string) => cfg.undocumented.includes(v)).map((v: string) => `variable nueva sin documentar: ${v}`));
const api = load("api")?.data;
if (api?.added?.length || api?.removed?.length) signals.push(`**api** · ${api.added.length} endpoint(s) nuevos, ${api.removed.length} retirados`);
const camp = load("campanas");
if (camp?.collisions?.length) signals.push(`**campañas** · ${camp.collisions.length} archivos de código tocados por varios PR activos`);
for (const c of camp?.convergences ?? []) if (c.pending.length) signals.push(`**campañas** · ${c.campaign} ${c.file}: ${c.pending.length} pendiente(s) de reconciliar`);
const rumbo = load("rumbo")?.data;
if (rumbo?.d30) for (const h of rumbo.d30.horizons) if (!h.commits) signals.push(`**rumbo** · el horizonte «${h.horizon}» no ha recibido trabajo en 30 días`);

const conv = load("convergencias")?.data;
for (const b of conv?.branches ?? []) if (b.conflictsWithMain?.length) signals.push(`**convergencia** · \`${b.ref}\` tiene ${b.conflictsWithMain.length} conflicto(s) con main`);
for (const p of conv?.pairs ?? []) if (p.files?.length && !/core12/.test(p.a + p.b)) signals.push(`**convergencia** · \`${p.a}\` ↔ \`${p.b}\`: ${p.files.join(", ")}`);
for (const r of conv?.pending ?? []) signals.push(`**convergencia** · \`${r}\` tiene código que ninguna entrega ha recogido`);
const children = load("repos-hijos")?.data;
if (!children?.complete) signals.push("**repos hijos** · cobertura incompleta");
push("repos hijos", children?.signals);
const evolution = load("empresa-evolucion")?.data;
if (!evolution?.complete) signals.push("**empresa** · evolución del cuaderno y métodos sin cobertura completa");
const business = load("consumo-recibos")?.data;
if (!business?.complete) signals.push("**consumo y recibos** · cobertura incompleta");
for (const co of business?.companies ?? []) {
  const totals = co.effects?.totals;
  if (totals) {
    const unresolved = (totals.uncertain ?? 0) + (totals.accepted_unconfirmed ?? 0) + (totals.pending ?? 0);
    if (unresolved) signals.push(`**efectos** · empresa ${co.tenantId}: ${unresolved} recibos pendientes de verificar o reconciliar`);
  }
  if (co.learning?.consumption && !co.learning.consumption.priced) signals.push(`**consumo** · empresa ${co.tenantId}: precios no configurados`);
}
const installations = load("instalaciones-runtime")?.data;
if (!installations?.complete) signals.push("**instalaciones** · evidencia del API incompleta");
const circuit = load("circuito-determinista")?.data;
if (!circuit?.complete) signals.push("**circuito determinista** · cobertura incompleta");
for (const co of circuit?.companies ?? []) for (const consumer of co.consumers ?? []) {
  if (consumer.deadLetters > 0) signals.push(`**bus** · ${co.tenantId}/${consumer.consumer}: ${consumer.deadLetters} cartas muertas`);
  if (consumer.retries > 0) signals.push(`**bus** · ${co.tenantId}/${consumer.consumer}: ${consumer.retries} reintentos registrados`);
}
const infra = load("infra-observabilidad")?.data;
if (!infra) signals.push("**infraestructura** · sin evidencia de métricas");
push("infraestructura", infra?.signals);
const rt = load("runtime")?.data;
if (rt && !rt.connected) signals.push("**runtime** · sin conexión acreditada al API desplegado; revisar credenciales y conectividad");
if (rt?.connected && !rt.complete) signals.push("**runtime** · cobertura parcial o sin empresas autorizadas");
for (const co of rt?.companies ?? []) for (const f of co.firing ?? []) signals.push(`**runtime · ${co.name}** · ${f}`);
const date = new Date().toISOString().slice(0, 10);
const TITLES: Record<string, string> = {
  "circuito-determinista": "Circuito determinista: bus, JEV, thoughts y grafo",
  "instalaciones-runtime": "Instalaciones efectivas observadas en API",
  "infra-observabilidad": "Infraestructura y exportadores de telemetría",
  "consumo-recibos": "Consumo, aprendizaje y recibos de negocio",
  "empresa-evolucion": "Evolución empresarial y métodos",
  "repos-hijos": "Repositorios hijos: CI, releases y artefactos",
  "runtime": "Runtime desplegado: taller, censo, SOPs y alertas", "convergencias": "Mapa de convergencia del código", "auditorias": "Gates y auditorías", "tests-salud": "Salud de las pruebas", "biopsia-diaria": "Biopsia diaria · 30 dominios",
  "arquitectura": "Arquitectura y fronteras", "rumbo": "Rumbo frente a la hoja de ruta", "campanas": "Campañas, PR y convergencias",
  "codigo": "Desarrollo del código", "ramas": "Higiene de ramas", "api": "Superficie HTTP", "configuracion": "Configuración",
  "documentacion": "Documentación viva", "superficies": "Superficies: real frente a demo", "capacidades": "Capacidades y repos hijos",
  "dependencias": "Dependencias y vulnerabilidades",
};
const order = Object.keys(TITLES);
reports.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
const md = [
  `# Observatorio · ${date}`, `main \`${git("rev-parse", "--short", "HEAD")}\` · ${reports.length} informes`, "",
  gates ? `Gates: ${gates.filter((g) => g.ok).length}/${gates.length} en verde${t ? ` · Tests: ${t.summary?.pass ?? "?"} pasan, ${t.summary?.fail ?? "?"} fallan` : ""}` : "",
  "", `## Señales de desvío · ${signals.length}`, ...(signals.length ? signals.map((s) => `- ${s}`) : ["- ninguna señal detectada por las fuentes disponibles; no equivale a certificación integral"]),
  "", "## Informes", ...reports.map((r) => `- [${TITLES[r] ?? r}](${r}.md)`),
].join("\n") + "\n";
writeFileSync(join(dir, "README.md"), md);
process.stdout.write(md);
