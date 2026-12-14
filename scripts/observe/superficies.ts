// OBSERVATORIO_V1 - Superficies (mega-apps y workspaces de la web): cuanto es real y cuanto
// demo. Cuenta llamadas a la API, texto de relleno, avisos "en construccion" y datos simulados.
import { delta, previous, read, sourceFiles, table, writeReport } from "./lib/common.ts";

const files = sourceFiles(["apps/web/src/"]).filter((f) => !f.includes(".test."));
const groupOf = (f: string) => {
  const m = f.match(/^apps\/web\/src\/(workspaces|components)\/([^/]+)/);
  return m ? `${m[1]}/${m[2]}` : f.split("/").slice(0, 4).join("/");
};
type G = { files: number; api: number; lorem: number; building: number; demo: number; mock: number };
const groups = new Map<string, G>();
for (const f of files) {
  const t = read(f), g = groups.get(groupOf(f)) ?? { files: 0, api: 0, lorem: 0, building: 0, demo: 0, mock: 0 };
  g.files++;
  g.api += (t.match(/apiFetch\b|\/api\//g) ?? []).length;
  g.lorem += (t.match(/lorem ipsum|Lorem ipsum|consectetur adipiscing|dolor sit amet/g) ?? []).length;
  g.building += (t.match(/[Ee]n construcción|[Pp]róximamente|coming soon/g) ?? []).length;
  g.demo += (t.match(/isDemoSession|demo\b|DEMO_/g) ?? []).length;
  g.mock += (t.match(/\b(SEED_|MOCK_|FAKE_|sample[A-Z]|mock[A-Z])/g) ?? []).length;
  groups.set(groupOf(f), g);
}
const rows = [...groups.entries()].filter(([k]) => k.startsWith("workspaces/") || k.startsWith("components/")).sort((a, b) => b[1].files - a[1].files);
const verdict = (g: G) => g.api === 0 && (g.lorem || g.mock) ? "solo demo" : g.api === 0 ? "sin API" : g.lorem || g.building ? "mixta" : "real";
const prev = previous<{ data: { rows: [string, G][] } }>("superficies")?.data.rows ?? [];
const pv = (k: string) => prev.find(([x]) => x === k)?.[1];
const counts = rows.reduce<Record<string, number>>((a, [, g]) => ({ ...a, [verdict(g)]: (a[verdict(g)] ?? 0) + 1 }), {});

writeReport("superficies", "Superficies: real frente a demo", [
  `- Superficies: ${rows.length} · ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(" · ")}`,
  `- Texto de relleno total: ${rows.reduce((s, [, g]) => s + g.lorem, 0)} · avisos «en construcción»: ${rows.reduce((s, [, g]) => s + g.building, 0)}`,
  "", ...table(["Superficie", "Estado", "Ficheros", "Llamadas API", "Relleno", "En construcción", "Datos simulados"],
    rows.map(([k, g]) => [`\`${k}\``, verdict(g), g.files, delta(g.api, pv(k)?.api), delta(g.lorem, pv(k)?.lorem), g.building, g.mock])),
], { rows });
