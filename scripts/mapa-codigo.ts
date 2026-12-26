// MAPA_CODIGO_V1 - escribe el mapa del código: cada carpeta y cada archivo con qué hace, su tamaño,
// quién lo usa y su enlace. El resumen sale del comentario inicial del archivo o, si no lo tiene o no
// se entiende, de docs/mapa/codigo/resumenes.json. Solo lee el código y escribe en docs.
//
//   pnpm exec tsx scripts/mapa-codigo.ts            rehace docs/mapa/CODIGO.md y docs/mapa/codigo/
//   pnpm exec tsx scripts/mapa-codigo.ts --repasar  no escribe: lista los resúmenes que conviene leer
//   pnpm exec tsx scripts/mapa-codigo.ts --revisar  no escribe: dice si está al día y qué no tiene resumen
import ts from "typescript";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, normalize, relative } from "node:path";

const OUT = "docs/mapa/codigo", INDEX = "docs/mapa/CODIGO.md";
const data = JSON.parse(readFileSync(`${OUT}/resumenes.json`, "utf8")) as { zonas: { id: string; titulo: string; resumen: string; rutas: string[] }[]; carpetas: Record<string, string>; archivos: Record<string, string>; otras: Record<string, string> };
const all = execFileSync("git", ["-c", "core.quotepath=off", "ls-files"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean);
const known = new Set(all);
const isTest = (f: string) => /^tests\/|\/tests?\/|\.test\.[mc]?[jt]sx?$/.test(f);
const CODE = /\.(tsx?|mjs|cjs|js|py|sh|css|html)$/;
const isCode = (f: string) => CODE.test(f) && !f.endsWith(".d.ts") && !/^(apps\/ui-lab|vendor|docs)\//.test(f);
const code = all.filter(isCode);
const text = new Map(code.map((f) => [f, readFileSync(f, "utf8")]));
const lines = (f: string) => text.get(f)!.split("\n").length;

// Quién importa a quién, resolviendo rutas relativas y paquetes propios.
const ends = ["", ".ts", ".tsx", ".js", ".mjs", "/index.ts", "/index.tsx"];
const PACKS: [string, string][] = [["@agente/domain/", "packages/domain/src/"], ["@agente/domain", "packages/domain/src/index"], ["@agente/integrations/", "packages/integrations/src/"], ["@agente/integrations", "packages/integrations/src/index"], ["@agente/backends", "packages/backends/src/index"], ["@agente/workspaces", "packages/workspaces/src/index"]];
function target(from: string, spec: string) {
  const pack = PACKS.find(([p]) => spec === p || (p.endsWith("/") && spec.startsWith(p)));
  if (!pack && !spec.startsWith(".")) return undefined;
  const base = pack ? pack[1] + spec.slice(pack[0].length) : normalize(join(dirname(from), spec.split("?")[0]!));
  return [base, base.replace(/\.(m?)js$/, ".$1ts"), base.replace(/\.js$/, ".tsx")].flatMap((b) => ends.map((e) => b + e)).find((p) => known.has(p));
}
const usedBy = new Map<string, Set<string>>(), uses = new Map<string, Set<string>>();
for (const f of code) {
  const specs = f.endsWith(".css") ? [...text.get(f)!.matchAll(/@import\s+(?:url\()?["']([^"']+)/g)].map((m) => m[1]!) : /\.[mc]?[jt]sx?$/.test(f) ? ts.preProcessFile(text.get(f)!, true, true).importedFiles.map((x) => x.fileName) : [];
  for (const spec of specs) {
    const t = target(f, spec); if (!t || t === f) continue;
    (usedBy.get(t) ?? usedBy.set(t, new Set()).get(t)!).add(f); (uses.get(f) ?? uses.set(f, new Set()).get(f)!).add(t);
  }
}

const mojibake = (s: string) => /[ÃâÂ]/.test(s) ? s.replace(/â€”|â€“/g, "—").replace(/Ã¡/g, "á").replace(/Ã©/g, "é").replace(/Ã­/g, "í").replace(/Ã³/g, "ó").replace(/Ãº/g, "ú").replace(/Ã±/g, "ñ") : s;
/** Primera explicación escrita en el archivo: el comentario de cabecera, sin su etiqueta. */
export function headline(source: string) {
  const head = source.replace(/^\uFEFF?(#!.*\n)?\s*(<!doctype[^>]*>\s*)?/i, "");
  const block = /^((?:[ \t]*(?:\/\/|#).*\n?)+)/.exec(head)?.[1] ?? /^(?:\/\*\*?|"""|<!--)([\s\S]*?)(?:\*\/|"""|-->)/.exec(head)?.[1];
  if (!block) return undefined;
  const paragraphs = block.split("\n").map((l) => l.replace(/^\s*(\/\/+|#+|\*+)\s?/, "").trim()).join("\n").split(/\n\s*\n/);
  for (const p of paragraphs) {
    const clean = mojibake(p).replace(/\s+/g, " ").replace(/^[-=─*\s]+/, "").replace(/^`?[\w./-]+\.(tsx?|js|mjs|css|py|sh)`?\s*[-—:·]+\s*/, "").replace(/^(?:[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\s+)+(?=[A-ZÁÉÍÓÚa-z])/, "").replace(/^[A-Z0-9][A-Z0-9_./-]{3,}(?:\s*\([^)]*\))?\s*[-—–:.]+\s*/, "").replace(/^(biome-ignore|eslint|@ts-).*$/, "").trim();
    if (clean.length < 20 || /^(Ver|Uso|Usage):/.test(clean)) continue;
    let out = ""; for (const s of clean.split(/(?<=[.!?:])\s+(?=[A-ZÁÉÍÓÚÑ¿"«`])/)) { if (out && out.length + s.length > 170) break; out += (out ? " " : "") + s; if (out.length > 80) break; }
    if (out.length > 230) out = out.slice(0, 225).replace(/\s+\S*$/, "") + "…";
    out = out.replace(/\s*\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){2,}\s*[-—–:]*\s*/g, " ").replace(/<(\/?[\w-]+)>/g, "`$1`").replace(/[|<>]/g, " ").replace(/\s+/g, " ").replace(/\s*(Ver|Uso|Usage)?:$/, "").trim();
    return out[0]!.toUpperCase() + out.slice(1) + (/[.…!?»)]$/.test(out) ? "" : ".");
  }
  return undefined;
}
const summary = (f: string) => data.archivos[f] ?? headline(text.get(f)!);
function names(f: string) {
  if (!/\.[mc]?[jt]sx?$/.test(f)) return [];
  const found: string[] = [];
  for (const m of text.get(f)!.matchAll(/^export\s+(?:default\s+)?(?:async\s+)?(function\*?|class|const|let|enum|interface|type)\s+([A-Za-z_$][\w$]*)/gm)) found.push((/^(interface|type)$/.test(m[1]!) ? "~" : "") + m[2]!);
  return [...found.filter((n) => n[0] !== "~"), ...found.filter((n) => n[0] === "~").map((n) => n.slice(1))];
}

const zoneOf = (f: string) => {
  let best: { id: string; len: number } | undefined;
  for (const z of data.zonas) for (const r of z.rutas) if ((f === r || f.startsWith(r.endsWith("/") ? r : r + "/")) && r.length > (best?.len ?? -1)) best = { id: z.id, len: r.length };
  return best?.id;
};
const SPACE = /^packages\/workspaces\/([^/]+)\/src\//;
const listed = code.filter((f) => !f.startsWith("tests/"));
const plain = listed.filter((f) => !SPACE.test(f) || f.startsWith("packages/workspaces/src/")).filter((f) => !isTest(f));
const missing = plain.filter((f) => !summary(f)), noZone = plain.filter((f) => !zoneOf(f)), stale = [...Object.keys(data.archivos).filter((f) => !known.has(f)), ...Object.keys(data.carpetas).filter((d) => !all.some((f) => f.startsWith(d + "/")))];


// Frases escritas aparte cuyo archivo ha cambiado al menos un tercio desde que se revisaron.
if (process.argv.includes("--repasar")) {
  const git = (...a: string[]) => execFileSync("git", ["-c", "core.quotepath=off", ...a], { encoding: "utf8", maxBuffer: 1 << 26 });
  const since = git("log", "-1", "--format=%H", "--", `${OUT}/resumenes.json`).trim();
  const changed = (since ? git("diff", "--numstat", "--no-renames", since, "HEAD") : "").split("\n").map((l) => l.split("\t"))
    .filter(([a, b, f]) => f && data.archivos[f] && text.has(f) && Math.max(Number(a), Number(b)) * 3 >= lines(f)).map(([, , f]) => f!);
  const list = (title: string, fs: string[]) => [`## ${title}`, "", ...(fs.length ? fs.map((f) => `- [${f}](${relative(OUT, f)})`) : ["Ninguno."]), ""];
  console.log(["# Resúmenes por repasar", "", ...list("Archivos sin resumen", missing), ...list("Archivos que han cambiado mucho desde que se escribió su resumen", changed), ...list("Resúmenes de algo que ya no existe", stale).map((l) => l.replace(/^- \[(.*?)\].*$/, "- `$1`"))].join("\n"));
  process.exit(0);
}

// ---------- Escritura ----------
const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("es-ES")} ${n === 1 ? one : many}`;
const link = (from: string, f: string, label = basename(f)) => `[${label}](${relative(dirname(from), f).split("/").map(encodeURIComponent).join("/").replaceAll("%40", "@")})`;
const REACHABLE = /^(apps\/(server|web|worker)\/src|packages\/[^/]+\/src)\/.*\.[jt]sx?$/;
// Lo que arranca un guion, un contenedor, una página o un proceso aparte no lo importa nadie, pero se usa.
const launchers = all.filter((f) => !isTest(f) && !/^(docs|tests|apps\/ui-lab)\//.test(f) && (/(^|\/)(package\.json|Dockerfile[^/]*|[^/]+\.(ya?ml|html|sh|toml))$/.test(f) || /vite\.[\w.]*config\.ts$/.test(f))).map((f) => readFileSync(f, "utf8")).concat([...text].filter(([f]) => !isTest(f)).flatMap(([, t]) => t.match(/new URL\([^)]*import\.meta\.url|spawn\w*\([^;]*/g) ?? [])).join("\n");
const launched = (f: string) => new RegExp(`(^|[/"'\\s])${basename(dirname(f))}/${basename(f).replace(/\.[^.]+$/, "")}\\.[jt]sx?`, "m").test(launchers) || new RegExp(`["']\\./${basename(f).replace(/\./g, "\\.")}["']`).test(launchers);
function usage(f: string) {
  const from = [...(usedBy.get(f) ?? [])], real = from.filter((x) => !isTest(x)), tests = from.length - real.length;
  const who = real.length === 1 ? `lo usa ${basename(real[0]!)}` : real.length ? `lo usan ${real.length}` : REACHABLE.test(f) ? (launched(f) ? "se arranca aparte" : tests ? "solo lo usan pruebas" : "ningún archivo lo importa") : "";
  return [who, tests ? count(tests, "prueba") : ""].filter(Boolean).join(" · ");
}
const byDir = (files: string[]) => { const m = new Map<string, string[]>(); for (const f of files) (m.get(dirname(f)) ?? m.set(dirname(f), []).get(dirname(f))!).push(f); return [...m].sort(([a], [b]) => (a < b ? -1 : 1)); };
const sum = (files: string[]) => files.reduce((n, f) => n + lines(f), 0);
const GENERATED = "<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->";
const files = new Map<string, string>();
const anchor = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");

for (const z of data.zonas) {
  const out = `${OUT}/${z.id}.md`, mine = plain.filter((f) => zoneOf(f) === z.id);
  const body = byDir(mine).map(([dir, fs]) => [`## ${dir}`, "", ...(data.carpetas[dir] ? [data.carpetas[dir]!, ""] : []), ...fs.map((f) => {
    const meta = [count(lines(f), "línea"), usage(f)].filter(Boolean).join(" · "), inside = f.endsWith(".css") ? [] : names(f).slice(0, 5);
    return `- ${link(out, f)} · ${meta} — ${summary(f) ?? "Sin resumen."}${inside.length ? ` Dentro: ${inside.map((n) => `\`${n}\``).join(", ")}.` : ""}`;
  }), ""].join("\n"));
  const spaces = z.id === "paquetes" ? (() => {
    const m = new Map<string, string[]>(); for (const f of code) { const s = SPACE.exec(f)?.[1]; if (s && !isTest(f)) (m.get(s) ?? m.set(s, []).get(s)!).push(f); }
    return ["## Espacios reservados", "", "Todos tienen la misma forma: `contract.ts` dice qué ofrece, `application/` tiene órdenes, consultas y vistas, `domain/` los datos y `events/` los avisos. Los tres `acme-` son de la empresa de ejemplo.", "",
      ...[...m].sort(([a], [b]) => (a < b ? -1 : 1)).map(([s, fs]) => { const c = `packages/workspaces/${s}/src/contract.ts`, t = text.get(c) ?? fs.map((f) => text.get(f)!).join("\n"), at = (k: string) => new RegExp(`\\b${k}:\\s*"([^"]+)"`).exec(t)?.[1]; return `- [${s}](${relative(dirname(out), `packages/workspaces/${s}`)}) · ${count(fs.length, "archivo")} — ${at("title") ?? s}${at("reference") ? `, al estilo de ${at("reference")}` : ""}.`; }), ""].join("\n");
  })() : "";
  files.set(out, [GENERATED, `# ${z.titulo}`, "", `${z.resumen} ${count(mine.length, "archivo")}, ${count(sum(mine), "línea")}. [Volver al mapa](../CODIGO.md).`, "", ...body, spaces].join("\n").trimEnd() + "\n");
}

const tests = code.filter((f) => isTest(f) && /\.(test|spec)\.[mc]?[jt]sx?$/.test(f));
files.set(`${OUT}/pruebas.md`, [GENERATED, "# Pruebas", "", `${count(tests.length, "archivo")} de pruebas. De cada uno se copia su primera comprobación y cuántas tiene. [Volver al mapa](../CODIGO.md).`, "", ...byDir(tests).map(([dir, fs]) => [`## ${dir}`, "", ...fs.map((f) => {
  const found = [...text.get(f)!.matchAll(/(?:^|[^\w.])(?:test|it)\(\s*(["'`])((?:(?!\1).)+)\1/gm)].map((m) => m[2]!.replace(/\$\{[^}]*\}/g, "…").replace(/[|<>`]/g, " ").replace(/[[\]]/g, "").trim());
  const first = found[0] && found[0].length > 90 ? `${found[0].slice(0, 87).replace(/\s+\S*$/, "")}…` : found[0];
  return `- ${link(`${OUT}/pruebas.md`, f)}${found.length ? ` · ${found.length} — ${first}` : ""}`;
}), ""].join("\n"))].join("\n").trimEnd() + "\n");

const inZone = (id: string) => plain.filter((f) => zoneOf(f) === id);
const spacesCount = new Set(code.map((f) => SPACE.exec(f)?.[1]).filter((s) => s && s !== "src")).size;
const top = plain.filter((f) => !f.endsWith(".css")).map((f) => [f, [...(usedBy.get(f) ?? [])].filter((x) => !isTest(x)).length] as const).sort((a, b) => b[1] - a[1]).slice(0, 15);
const others = Object.entries(data.otras).filter(([d]) => all.some((f) => f.startsWith(`${d}/`)));
files.set(INDEX, [GENERATED, "# Mapa del código", "",
  "Un punto medio entre leer el repositorio entero y ver un árbol de nombres. Se lee por niveles:", "",
  "1. Aquí está cada carpeta con lo que hace.", "2. El enlace de cada zona abre la lista de sus archivos: qué hace cada uno, tamaño, quién lo usa, pruebas y nombres principales.", "3. Desde ahí se abre el archivo.", "",
  "En las listas, «ningún archivo lo importa» o «solo lo usan pruebas» señala una pieza suelta: terminada o a medias, pero sin conectar a la aplicación. No significa que se pueda borrar.", "",
  "Si trabajas con el código, lee esta página y solo la zona que te toque. El resumen orienta; manda el código. Lo que no funciona de verdad está en el [mapa de capacidades](MAPA.md).", "",
  "## Zonas", "", "| Zona | Qué hay | Archivos | Líneas | Leerla |", "|---|---|---:|---:|---:|",
  ...data.zonas.map((z) => { const m = inZone(z.id); return `| [${z.titulo}](codigo/${z.id}.md) | ${z.resumen} | ${m.length} | ${sum(m).toLocaleString("es-ES")} | ${Math.ceil(Buffer.byteLength(files.get(`${OUT}/${z.id}.md`)!) / 1024)} KB |`; }),
  `| [Pruebas](codigo/pruebas.md) | Qué comprueba cada archivo de pruebas. | ${tests.length} | ${sum(tests).toLocaleString("es-ES")} | ${Math.ceil(Buffer.byteLength(files.get(`${OUT}/pruebas.md`)!) / 1024)} KB |`, "",
  "## Las piezas que más se usan", "", "Cambiar una de estas afecta a mucho código.", "", ...top.map(([f, n]) => `- ${link(INDEX, f, f)} · lo usan ${n} — ${summary(f)}`), "",
  "## Carpetas", "", ...data.zonas.flatMap((z) => [`### ${z.titulo}`, "", ...byDir(inZone(z.id)).map(([dir, fs]) => `- [${dir}](codigo/${z.id}.md#${anchor(dir)}) · ${count(fs.length, "archivo")} — ${data.carpetas[dir] ?? summary(fs[0]!)}`), ...(z.id === "paquetes" ? [`- [packages/workspaces](codigo/paquetes.md#espacios-reservados) · ${count(spacesCount, "espacio")} — Espacios reservados, uno por carpeta y todos con la misma forma.`] : []), ""]),
  "## Lo demás del repositorio", "", ...others.map(([d, t]) => `- [${d}](../../${d}) · ${count(all.filter((f) => f.startsWith(`${d}/`)).length, "archivo")} — ${t}`), "",
  "## Cómo se pone al día", "", "Cuando algo llega a `main`, GitHub lo rehace automáticamente y lo deja en la [rama `mapa`](https://github.com/uniscrolliabrain-cloud/agente/blob/mapa/docs/mapa/CODIGO.md), con la lista de [resúmenes por repasar](https://github.com/uniscrolliabrain-cloud/agente/blob/mapa/docs/mapa/codigo/repasar.md). A mano:", "", "```sh", "pnpm exec tsx scripts/mapa-codigo.ts            # lo rehace entero", "pnpm exec tsx scripts/mapa-codigo.ts --revisar  # dice si está al día y qué no tiene resumen", "```", "",
  "Tamaños, usos y enlaces se calculan automáticamente. El resumen sale del comentario inicial de cada archivo; si no lo tiene o no se entiende, de [resumenes.json](codigo/resumenes.json).", ""].join("\n"));

const checking = process.argv.includes("--revisar"), old = [...files].filter(([f, t]) => !existsSync(f) || readFileSync(f, "utf8") !== t).map(([f]) => f);
if (!checking) { mkdirSync(OUT, { recursive: true }); for (const [f, t] of files) writeFileSync(f, t); }
const report = (label: string, list: string[]) => { if (list.length) console.log(`${label}: ${list.length}\n${list.map((x) => `  ${x}`).join("\n")}`); };
report("Sin resumen", missing); report("Sin zona", noZone); report("Resúmenes de algo que ya no existe", stale);
report("Carpetas sin resumen", byDir(plain).map(([d]) => d).filter((d) => !data.carpetas[d]));
report(checking ? "Por rehacer" : "Rehechos", old);
if (checking && (old.length || missing.length || noZone.length || stale.length)) process.exitCode = 1;
