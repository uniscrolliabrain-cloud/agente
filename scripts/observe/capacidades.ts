// OBSERVATORIO_V1 - Capacidades y repos hijos: instaladores registrados, paquetes C8 del engine,
// artefactos vendorizados, workspaces de integracion y capacidades declaradas.
import { delta, git, lines, previous, read, table, writeReport } from "./lib/common.ts";

const installers = [...read("apps/server/src/capability-installations.ts").matchAll(/\[\s*["']([^"']+)["']\s*,/g)].map((m) => m[1]!);
const packageFiles = lines(git("ls-files", "apps/server/src/engine/capabilities")).filter((f) => /-package\.ts$/.test(f));
// Fuentes de capacidades que usa cada paquete (los ids se resuelven en runtime, no se leen aqui).
const sources = new Map<string, string[]>();
for (const f of packageFiles) sources.set(f, [...read(f).matchAll(/import\s+\{([^}]*)\}\s+from\s+["'][^"']*(?:capabilities|sdk-adapter|contracts)[^"']*["']/g)]
  .flatMap((m) => m[1]!.split(",").map((x) => x.trim().replace(/^type\s+/, ""))).filter((x) => /CAPABILIT|Bridge|Sdk/i.test(x)));
const vendor = lines(git("ls-files", "vendor")).map((f) => ({ file: f, version: f.match(/-(\d+\.\d+\.\d+[^/]*?)\.tgz$/)?.[1] ?? "" }));
const workspaces = lines(git("ls-files", "packages/workspaces")).map((f) => f.split("/")[2]!).filter((d) => /^\d\d-/.test(d));
const wsSet = [...new Set(workspaces)];
const total = packageFiles.length;
const prev = previous<{ data: { installers: string[]; packageFiles: string[]; vendor: { file: string }[]; total: number } }>("capacidades")?.data;

writeReport("capacidades", "Capacidades y repos hijos", [
  `- Instaladores registrados en \`capability-installations.ts\`: ${delta(installers.length, prev?.installers.length)}`,
  `- Paquetes C8 en el engine: ${delta(packageFiles.length, prev?.packageFiles.length)}`,
  `- Artefactos de repos hijos en \`vendor/\`: ${delta(vendor.length, prev?.vendor.length)}`,
  `- Workspaces de integración en \`packages/workspaces\`: ${wsSet.length}`,
  "", "## Instaladores", installers.length ? installers.map((i) => `- \`${i}\``).join("\n") : "- ninguno registrado en main (los verticales están en ramas de instalación)",
  "", "## Paquetes C8", ...table(["Paquete", "Instalador en main", "Fuentes de capacidades"], packageFiles.map((f) => [`\`${f.split("/").pop()}\``,
    installers.some((i) => f.includes(i.replace(/^@?agntia[-/]?/, "").split("-")[0]!)) ? "sí" : "no", (sources.get(f) ?? []).join(", ") || "—"])),
  "", "## Artefactos vendorizados", ...table(["Fichero", "Versión"], vendor.map((v) => [`\`${v.file}\``, v.version])),
  "", "## Workspaces de integración", wsSet.join(" · "),
], { installers, packageFiles, sources: Object.fromEntries(sources), vendor, workspaces: wsSet, total });
