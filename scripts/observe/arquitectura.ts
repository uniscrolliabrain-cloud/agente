// OBSERVATORIO_V1 - Arquitectura: ciclos de imports, kernel sin dominio, fronteras entre capas,
// modulos con mas acoplamiento y dependencias externas. Solo lee el repo.
import { buildGraph, cycles } from "./lib/graph.ts";
import { delta, isTest, previous, sourceFiles, table, writeReport } from "./lib/common.ts";

const files = sourceFiles(["apps/", "packages/"]).filter((f) => !isTest(f));
const g = buildGraph(files);
const cyc = cycles(g);

// Fronteras: quien no debe importar a quien. "Slow propone → Kernel autoriza → Runtime ejecuta → Fast comunica".
const KERNEL = /^apps\/server\/src\/(kernel\/|engine\/authority\/|engine\/authz\/)/;
const DOMAIN = /^apps\/server\/src\/(engine\/(business|capabilities\/(?!registry|package-|bootstrap)|voice-v2|whatsapp|workspaces|views|actors|agents\/personas)|[a-z-]+-routes\.ts|maitreya|acme-owner|demo\/)|^packages\/(workspaces|integrations)\//;
const RULES: { id: string; text: string; bad: (from: string, to: string) => boolean }[] = [
  { id: "kernel-sin-dominio", text: "El kernel (kernel/, authority/, authz/) no importa dominio de empresa, verticales, canales ni rutas", bad: (f, t) => KERNEL.test(f) && DOMAIN.test(t) },
  { id: "web-no-servidor", text: "La web no importa código del servidor", bad: (f, t) => f.startsWith("apps/web/") && t.startsWith("apps/server/") },
  { id: "paquetes-no-apps", text: "Los paquetes no importan de apps/", bad: (f, t) => f.startsWith("packages/") && t.startsWith("apps/") },
  { id: "engine-no-rutas", text: "El engine no importa ficheros de rutas HTTP", bad: (f, t) => f.startsWith("apps/server/src/engine/") && /-routes\.ts$|\/routes\.ts$/.test(t) && !f.endsWith("routes.ts") },
  { id: "cognicion-no-canales", text: "Cognición V2 no importa canales (WhatsApp, voz)", bad: (f, t) => f.includes("/cognition/v2/") && /whatsapp|voice-v2/.test(t) },
];
const violations = RULES.map((r) => ({ ...r, edges: [...g.out.entries()].flatMap(([f, outs]) => [...outs].filter((t) => r.bad(f, t)).map((t) => `${f} → ${t}`)) }));

const fanIn = [...g.in.entries()].map(([f, s]) => [f, s.size] as const).sort((a, b) => b[1] - a[1]).slice(0, 15);
const fanOut = [...g.out.entries()].map(([f, s]) => [f, s.size] as const).sort((a, b) => b[1] - a[1]).slice(0, 15);
const external = [...g.external.entries()].sort((a, b) => b[1] - a[1]);

const prev = previous<{ data: { cycles: string[][]; violations: { id: string; edges: string[] }[] } }>("arquitectura")?.data;
const prevEdges = new Set(prev?.violations.flatMap((v) => v.edges) ?? []);
const newEdges = violations.flatMap((v) => v.edges.filter((e) => prev && !prevEdges.has(e)).map((e) => `${v.id}: ${e}`));
const signals = [
  ...(prev && cyc.length > prev.cycles.length ? [`${cyc.length - prev.cycles.length} ciclo(s) de imports nuevo(s)`] : []),
  ...newEdges.map((e) => `frontera cruzada nueva: ${e}`),
];

const md = [
  "## Señales del día", ...(signals.length ? signals.map((s) => `- ${s}`) : ["- sin cambios relevantes"]),
  "", "## Fronteras entre capas",
  ...table(["Regla", "Qué exige", "Cruces"], violations.map((v) => [v.id, v.text, delta(v.edges.length, prev?.violations.find((x) => x.id === v.id)?.edges.length)])),
  ...violations.filter((v) => v.edges.length).flatMap((v) => ["", `### ${v.id}`, ...v.edges.slice(0, 25).map((e) => `- \`${e}\``), ...(v.edges.length > 25 ? [`- … y ${v.edges.length - 25} más`] : [])]),
  "", `## Ciclos de imports · ${delta(cyc.length, prev?.cycles.length)}`,
  ...cyc.slice(0, 15).map((c, i) => `${i + 1}. (${c.length}) ${c.slice(0, 8).map((f) => `\`${f.replace("apps/server/src/", "")}\``).join(" · ")}${c.length > 8 ? " …" : ""}`),
  "", "## Módulos más importados (fan-in: cambiarlos afecta a muchos)",
  ...table(["Fichero", "Importadores"], fanIn.map(([f, n]) => [`\`${f}\``, n])),
  "", "## Módulos que más importan (fan-out: candidatos a dividir)",
  ...table(["Fichero", "Imports internos"], fanOut.map(([f, n]) => [`\`${f}\``, n])),
  "", `## Dependencias externas más usadas · ${external.length} paquetes`,
  external.slice(0, 25).map(([p, n]) => `\`${p}\` ${n}`).join(" · "),
];
writeReport("arquitectura", "Arquitectura y fronteras", md, { cycles: cyc, violations: violations.map(({ bad: _b, ...v }) => v), fanIn, fanOut, external, signals });
