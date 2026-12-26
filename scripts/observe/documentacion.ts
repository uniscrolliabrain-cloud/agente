// OBSERVATORIO_V1 - Deriva de la documentacion viva: rutas de codigo citadas que ya no existen,
// enlaces relativos rotos y frescura de cada documento frente al codigo que describe.
import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { delta, git, lines, previous, read, table, writeReport } from "./lib/common.ts";

const LIVE = lines(git("ls-files", "docs/manual", "docs/operaciones", "docs/manual/resources", "infra", "README.md", "AGENTS.md", "CONTRIBUTING.md", "SECURITY.md"))
  .filter((f) => f.endsWith(".md"));
type Issue = { doc: string; ref: string; kind: "ruta" | "enlace" };
const issues: Issue[] = [];
const PATH = /`((?:apps|packages|scripts|tests|infra|docs|\.github)\/[A-Za-z0-9_.\/-]+)`/g;
const LINK = /\]\((?!https?:|mailto:|#)([^)#\s]+)(?:#[^)]*)?\)/g;
for (const doc of LIVE) {
  const text = read(doc);
  for (const m of text.matchAll(PATH)) {
    const ref = m[1]!.replace(/[.,:;]$/, "");
    if (ref.includes("*") || ref.includes("<")) continue;
    if (!existsSync(ref) && !existsSync(ref.replace(/\/$/, ""))) issues.push({ doc, ref, kind: "ruta" });
  }
  for (const m of text.matchAll(LINK)) {
    const target = normalize(join(dirname(doc), decodeURIComponent(m[1]!)));
    if (!existsSync(target)) issues.push({ doc, ref: m[1]!, kind: "enlace" });
  }
}
const ts = (f: string) => Number(git("log", "-1", "--format=%ct", "--", f) || 0);
const fresh = LIVE.filter((f) => f.startsWith("docs/manual/")).map((doc) => {
  const refs = [...read(doc).matchAll(PATH)].map((m) => m[1]!).filter((r) => existsSync(r));
  const docAt = ts(doc), codeAt = Math.max(0, ...refs.map(ts));
  return { doc, refs: refs.length, staleDays: codeAt > docAt ? Math.round((codeAt - docAt) / 86400) : 0 };
}).sort((a, b) => b.staleDays - a.staleDays);
const legacy = lines(git("ls-files", "docs/legacy")).length;
const prev = previous<{ data: { issues: Issue[]; legacy: number } }>("documentacion")?.data;

writeReport("documentacion", "Documentación viva: deriva y frescura", [
  `- Documentos vivos revisados: ${LIVE.length}`,
  `- Rutas de código citadas que no existen: ${delta(issues.filter((i) => i.kind === "ruta").length, prev?.issues.filter((i) => i.kind === "ruta").length)}`,
  `- Enlaces relativos rotos: ${delta(issues.filter((i) => i.kind === "enlace").length, prev?.issues.filter((i) => i.kind === "enlace").length)}`,
  `- Archivo legacy: ${delta(legacy, prev?.legacy)} ficheros`,
  "", "## Manual frente al código que cita", "Días que el código citado lleva cambiado después de la última edición del documento.",
  ...table(["Documento", "Rutas citadas", "Días de retraso"], fresh.map((f) => [`\`${f.doc}\``, f.refs, f.staleDays || "al día"])),
  "", "## Referencias rotas", ...table(["Documento", "Tipo", "Referencia"], issues.slice(0, 80).map((i) => [`\`${i.doc}\``, i.kind, `\`${i.ref}\``])),
], { issues, fresh, legacy });
