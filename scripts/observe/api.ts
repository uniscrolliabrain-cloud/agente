// OBSERVATORIO_V1 - Superficie HTTP: rutas montadas en app.ts y endpoints por fichero de rutas,
// con altas y bajas respecto al dia anterior. Solo lee el codigo.
import { delta, previous, read, sourceFiles, table, writeReport } from "./lib/common.ts";

const files = sourceFiles(["apps/server/src/"]).filter((f) => !f.includes(".test."));
const mounts = [...read("apps/server/src/app.ts").matchAll(/app\.route\(\s*["'`]([^"'`]+)["'`]\s*,\s*([A-Za-z0-9_]+)/g)].map((m) => ({ prefix: m[1]!, factory: m[2]! }));
const VERB = /\b(?:app|router|r|routes|api)\.(get|post|put|patch|delete|all)\(\s*["'`]([^"'`]*)["'`]/g;
const endpoints: { file: string; method: string; path: string }[] = [];
for (const f of files) for (const m of read(f).matchAll(VERB)) endpoints.push({ file: f, method: m[1]!.toUpperCase(), path: m[2]! });
const key = (e: { file: string; method: string; path: string }) => `${e.method} ${e.path} @ ${e.file}`;
const byFile = new Map<string, number>();
for (const e of endpoints) byFile.set(e.file, (byFile.get(e.file) ?? 0) + 1);

const prev = previous<{ data: { endpoints: typeof endpoints; mounts: typeof mounts } }>("api")?.data;
const before = new Set(prev?.endpoints.map(key) ?? []), now = new Set(endpoints.map(key));
const added = prev ? endpoints.filter((e) => !before.has(key(e))) : [];
const removed = prev ? prev.endpoints.filter((e) => !now.has(key(e))) : [];
const mutating = endpoints.filter((e) => e.method !== "GET");

writeReport("api", "Superficie HTTP", [
  `- Prefijos montados en \`app.ts\`: ${delta(mounts.length, prev?.mounts.length)}`,
  `- Endpoints declarados: ${delta(endpoints.length, prev?.endpoints.length)} (${mutating.length} mutan estado)`,
  "", `## Altas desde ayer · ${added.length}`, ...(added.length ? added.map((e) => `- \`${e.method} ${e.path}\` en \`${e.file}\``) : ["- ninguna"]),
  "", `## Bajas desde ayer · ${removed.length}`, ...(removed.length ? removed.map((e) => `- \`${e.method} ${e.path}\` en \`${e.file}\``) : ["- ninguna"]),
  "", "## Prefijos montados", ...table(["Prefijo", "Fábrica"], mounts.map((m) => [`\`${m.prefix}\``, `\`${m.factory}\``])),
  "", "## Ficheros con más endpoints", ...table(["Fichero", "Endpoints"], [...byFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([f, n]) => [`\`${f}\``, n])),
], { mounts, endpoints, added, removed });
