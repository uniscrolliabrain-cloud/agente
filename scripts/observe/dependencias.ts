// OBSERVATORIO_V1 - Dependencias: paquetes desactualizados y vulnerabilidades conocidas, a partir
// de `pnpm outdated --format json -r` y `pnpm audit --json` que ejecuta el workflow.
import { arg, delta, previous, read, table, writeReport } from "./lib/common.ts";

const parse = (f?: string) => { try { return JSON.parse(read(f ?? "")); } catch { return null; } };
const outdatedSource = parse(arg("outdated"));
const outdatedRaw = outdatedSource ?? {};
const outdated = (Array.isArray(outdatedRaw) ? outdatedRaw : Object.entries(outdatedRaw).map(([name, v]) => ({ name, ...(v as object) })))
  .map((o: Record<string, unknown>) => ({ name: String(o.name ?? o.packageName ?? ""), current: String(o.current ?? ""), latest: String(o.latest ?? ""),
    wanted: String(o.wanted ?? ""), major: String(o.current ?? "").split(".")[0] !== String(o.latest ?? "").split(".")[0], dependents: ((o.dependentPackages as { name: string }[] | undefined) ?? []).map((d) => d.name) }))
  .filter((o) => o.name && o.current !== o.latest);
const audit = parse(arg("audit")) ?? {};
const auditComplete = !!audit.metadata?.vulnerabilities && ["critical","high","moderate","low"].every(k=>Number.isFinite(audit.metadata.vulnerabilities[k]));
const outdatedComplete = outdatedSource !== null && typeof outdatedSource === "object" && !outdatedSource.error;
const vulns = audit.metadata?.vulnerabilities ?? {};
const advisories = Object.values((audit.advisories ?? {}) as Record<string, { module_name: string; severity: string; title: string; url: string; findings?: { paths: string[] }[] }>)
  .map((a) => ({ module: a.module_name, severity: a.severity, title: a.title, url: a.url, paths: a.findings?.flatMap((x) => x.paths).slice(0, 2) ?? [] }));
const SEV = ["critical", "high", "moderate", "low", "info"];
advisories.sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity));
const prev = previous<{ data: { outdated: typeof outdated; advisories: typeof advisories } }>("dependencias")?.data;
const newAdv = prev ? advisories.filter((a) => !prev.advisories.some((p) => p.module === a.module && p.title === a.title)) : [];

writeReport("dependencias", "Dependencias y vulnerabilidades", [
  `- Vulnerabilidades: ${auditComplete ? SEV.map((s) => `${s} ${vulns[s] ?? "NO_DATA"}`).join(" · ") : "NO_DATA: auditoría no disponible"}`,
  `- Paquetes desactualizados: ${outdatedComplete ? delta(outdated.length, prev?.outdated.length) : "NO_DATA"} (saltos de versión mayor: ${outdated.filter((o) => o.major).length})`,
  "", `## Vulnerabilidades nuevas desde ayer · ${newAdv.length}`, ...(newAdv.length ? newAdv.map((a) => `- **${a.severity}** \`${a.module}\`: ${a.title} (${a.url})`) : [auditComplete ? "- ninguna detectada respecto a la base disponible" : "- NO_DATA"]),
  "", "## Vulnerabilidades", ...table(["Gravedad", "Paquete", "Aviso", "Ruta"], advisories.slice(0, 40).map((a) => [a.severity, `\`${a.module}\``, a.title, a.paths.map((p) => `\`${p}\``).join(" ")])),
  "", "## Desactualizados (mayores primero)", ...table(["Paquete", "Actual", "Última", "Usado en"],
    [...outdated].sort((a, b) => Number(b.major) - Number(a.major)).slice(0, 50).map((o) => [`\`${o.name}\``, o.current, `${o.latest}${o.major ? " ⚠️" : ""}`, o.dependents.join(", ")])),
], { auditComplete, outdatedComplete, vulnerabilities: auditComplete ? vulns : null, advisories, outdated });
