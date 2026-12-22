// BUSCADOR_V1 - rastreador del patrimonio de información.
// Recorre los repositorios configurados (solo lectura) y los chats guardados en
// PostgreSQL, y escribe el índice del buscador. Con --cada N repite cada N minutos.
//
//   pnpm buscador:rastrear                 una pasada
//   pnpm buscador:rastrear --cada 30       una pasada cada 30 minutos
//
// Fuentes: ~/.agntia/buscador/fuentes.json
//   { "repos": [ { "proyecto": "Santa Cruz", "ruta": "/ruta/al/repo" } ], "chats": true }
// Sin ese archivo se usan los repositorios Git hermanos de este (carpeta padre).
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readSnapshot, searchDir, writeSnapshot } from "../../apps/server/src/engine/search/store.ts";
import type { SearchDoc } from "../../apps/server/src/engine/search/engine.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const TEXT_EXT = new Set([".md", ".mdx", ".txt", ".json", ".yaml", ".yml", ".html", ".htm"]);
const ROW_EXT = new Set([".csv", ".tsv", ".jsonl"]);
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage", "__pycache__", ".venv", "venv", "vendor", ".cache", ".turbo"]);
const SKIP_FILES = /^(package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|tsconfig.*\.json|\.?eslintrc.*|composer\.lock)$/i;
const MAX_TEXT_BYTES = 1_500_000;
const MAX_ROW_BYTES = 40_000_000;
const MAX_ROWS = 100_000;

interface Source { proyecto: string; ruta: string }
interface Config { repos: Source[]; chats: boolean }

function loadConfig(): Config {
  const file = join(searchDir(), "fuentes.json");
  if (existsSync(file)) {
    const c = JSON.parse(readFileSync(file, "utf8")) as Partial<Config>;
    return { repos: (c.repos ?? []).filter(r => r?.ruta), chats: c.chats !== false };
  }
  const parent = dirname(ROOT);
  const repos: Source[] = [];
  const visit = (dir: string, depth: number) => {
    for (const name of safeReaddir(dir)) {
      const p = join(dir, name);
      if (name.startsWith(".") || !isDir(p)) continue;
      if (existsSync(join(p, ".git"))) repos.push({ proyecto: name, ruta: p });
      else if (depth > 0) visit(p, depth - 1);
    }
  };
  visit(parent, 1);
  return { repos, chats: true };
}

const safeReaddir = (d: string) => { try { return readdirSync(d); } catch { return []; } };
const isDir = (p: string) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const sha = (s: string) => createHash("sha1").update(s).digest("hex");

function titleOf(text: string, file: string): string {
  const h1 = /^#\s+(.+)$/m.exec(text);
  if (h1) return h1[1].replace(/[*_`]/g, "").trim().slice(0, 200);
  const name = basename(file, extname(file));
  // Nombres genéricos (README, index, cognition…) se acompañan de su carpeta.
  const generic = /^(readme|index|indice|cognition|config|data|manifest|agency|team|sops?)$/i.test(name);
  const parent = basename(dirname(file));
  return (generic && parent && parent !== "." ? `${parent} · ${name}` : name).replace(/[-_]+/g, " ");
}

/** JSON legible: solo los textos, con cada apartado principal como encabezado.
 *  Las claves técnicas ("pricing 2 · name:") no aparecen en los fragmentos. */
function flattenJson(value: unknown, depth = 0, out: string[] = []): string[] {
  if (out.length > 20_000) return out;
  if (Array.isArray(value)) value.forEach(v => flattenJson(v, depth + 1, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (depth === 0) out.push(`\n## ${k.replace(/[-_]+/g, " ")}\n`);
      flattenJson(v, depth + 1, out);
    }
  } else if (value !== null && value !== undefined && String(value).trim()) out.push(String(value));
  return out;
}

function jsonKeys(value: unknown, out = new Set<string>()): Set<string> {
  if (out.size > 300) return out;
  if (Array.isArray(value)) value.forEach(v => jsonKeys(v, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) { if (!/^\d+$/.test(k)) out.add(k.replace(/[-_]+/g, " ")); jsonKeys(v, out); }
  return out;
}

function htmlToText(html: string): string {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|div|h\d|li|tr|br)>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/[ \t]+/g, " ");
}

/** Filas de una tabla: cada fila es un documento (p. ej. cada lead), con su cabecera. */
function parseDelimited(text: string, sep: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some(c => c.trim())) rows.push(row);
      row = [];
      if (rows.length > MAX_ROWS) break;
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); if (row.some(c => c.trim())) rows.push(row); }
  const [head, ...body] = rows;
  if (!head) return [];
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim() || `columna ${i + 1}`, (r[i] ?? "").trim()])));
}

const NAME_KEYS = /^(nombre|name|empresa|razon social|razón social|negocio|title|titulo|título|company)$/i;

function rowDocs(project: string, rel: string, text: string, ext: string, updatedAt: string): SearchDoc[] {
  let rows: Record<string, unknown>[];
  if (ext === ".jsonl") rows = text.split("\n").filter(l => l.trim()).slice(0, MAX_ROWS).flatMap(l => { try { const v = JSON.parse(l); return v && typeof v === "object" ? [v] : []; } catch { return []; } });
  else {
    const firstLine = text.slice(0, text.indexOf("\n") >>> 0);
    const sep = ext === ".tsv" ? "\t" : (firstLine.split(";").length > firstLine.split(",").length ? ";" : ",");
    rows = parseDelimited(text, sep);
  }
  return rows.map((r, i) => {
    const lines = Object.entries(r).filter(([, v]) => v !== null && v !== undefined && String(v).trim()).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
    const nameKey = Object.keys(r).find(k => NAME_KEYS.test(k.trim()) && String(r[k] ?? "").trim());
    const title = nameKey ? String(r[nameKey]).slice(0, 200) : `${basename(rel)} · fila ${i + 1}`;
    const body = lines.join("\n");
    return { id: `archivo:${project}:${rel}#${i + 1}`, kind: "archivo", project, path: `${rel} · fila ${i + 1}`, title, text: body, updatedAt, hash: sha(body) };
  });
}

function crawlRepo(src: Source, docs: SearchDoc[], stats: Record<string, number>): void {
  const walk = (dir: string) => {
    for (const name of safeReaddir(dir)) {
      const p = join(dir, name);
      let st;
      try { st = statSync(p); } catch { continue; }
      if (st.isDirectory()) { if (!SKIP_DIRS.has(name) && !name.startsWith(".")) walk(p); continue; }
      if (SKIP_FILES.test(name)) continue;
      const ext = extname(name).toLowerCase();
      const rel = relative(src.ruta, p);
      const updatedAt = st.mtime.toISOString();
      if (ROW_EXT.has(ext)) {
        if (st.size > MAX_ROW_BYTES) { stats.omitidos++; continue; }
        const rows = rowDocs(src.proyecto, rel, readFileSync(p, "utf8"), ext, updatedAt);
        docs.push(...rows);
        stats.filas += rows.length;
        continue;
      }
      if (!TEXT_EXT.has(ext)) continue;
      if (st.size > MAX_TEXT_BYTES || st.size === 0) { stats.omitidos++; continue; }
      let text = readFileSync(p, "utf8");
      if (text.includes("\u0000")) { stats.omitidos++; continue; }
      let keywords: string | undefined;
      if (ext === ".json") {
        try { const parsed = JSON.parse(text); text = flattenJson(parsed).join("\n"); keywords = [...jsonKeys(parsed)].join(" "); }
        catch { /* se indexa tal cual */ }
      }
      if (ext === ".html" || ext === ".htm") text = htmlToText(text);
      if (!text.trim()) continue;
      docs.push({ id: `archivo:${src.proyecto}:${rel}`, kind: "archivo", project: src.proyecto, path: rel, title: titleOf(text, rel), text, keywords, updatedAt, hash: sha(text + (keywords ?? "")) });
      stats.archivos++;
    }
  };
  if (!isDir(src.ruta)) { console.warn(`  · No existe: ${src.ruta}`); return; }
  walk(src.ruta);
}

function databaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const env = join(ROOT, ".env");
  if (!existsSync(env)) return undefined;
  const line = readFileSync(env, "utf8").split("\n").find(l => /^\s*DATABASE_URL\s*=/.test(l));
  return line?.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "") || undefined;
}

/** Chats: lectura de solo consulta de threads + conversations. Cada chat conserva su dueño. */
async function crawlChats(docs: SearchDoc[], stats: Record<string, number>): Promise<void> {
  const url = databaseUrl();
  if (!url) { console.warn("  · Chats: sin DATABASE_URL, se omiten."); return; }
  const { default: pg } = await import("pg");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("BEGIN READ ONLY");
    const { rows } = await client.query<{ owner: string; id: string; thread: Record<string, unknown>; conv: { messages?: unknown[] } | null }>(
      `SELECT t.owner, t.id, t.data AS thread, c.data AS conv FROM records t
         LEFT JOIN records c ON c.owner = t.owner AND c.kind = 'conversations' AND c.id = t.id
        WHERE t.kind = 'threads'`);
    const media = await client.query<{ owner: string; id: string; data: { title?: string; description?: string; tags?: string[]; collection?: string; createdAt?: string } }>(
      "SELECT owner, id, data FROM records WHERE kind = 'media-items'");
    await client.query("COMMIT");
    // MEDIATECA_V1 - cada vídeo, foto o pieza de marca se encuentra por su ficha.
    const COLLECTION: Record<string, string> = { videos: "Vídeos", reels: "Reels", fotos: "Fotos", marca: "Marca", audio: "Audio", documentos: "Documentos", otros: "Otros" };
    for (const m of media.rows) {
      const d = m.data ?? {};
      const collection = COLLECTION[d.collection ?? ""] ?? "Mediateca";
      const text = [`Colección: ${collection}`, d.description ?? "", (d.tags ?? []).length ? `Etiquetas: ${(d.tags ?? []).join(", ")}` : ""].filter(Boolean).join("\n");
      docs.push({ id: `medio:${m.owner}:${m.id}`, kind: "medio", project: "Mediateca", path: `${collection} · ${m.id}`, title: d.title || "Sin título", text, owner: m.owner, updatedAt: d.createdAt, hash: sha(text + (d.title ?? "")) });
      stats.medios = (stats.medios ?? 0) + 1;
    }
    for (const r of rows) {
      const msgs = Array.isArray(r.conv?.messages) ? r.conv!.messages : [];
      const lines = msgs.flatMap(m => {
        const o = m as { role?: string; content?: unknown; text?: unknown };
        const content = typeof o.content === "string" ? o.content : typeof o.text === "string" ? o.text : Array.isArray(o.content) ? o.content.map(x => (x as { text?: string })?.text ?? "").join(" ") : "";
        return content.trim() ? [`${o.role === "user" ? "Yo" : "LAIA"}: ${content}`] : [];
      });
      if (!lines.length) continue;
      const text = lines.join("\n\n");
      const title = String(r.thread?.title ?? "Chat");
      docs.push({ id: `chat:${r.owner}:${r.id}`, kind: "chat", project: "Chats", path: r.id, title, text, owner: r.owner, updatedAt: String(r.thread?.updatedAt ?? ""), hash: sha(text) });
      stats.chats++;
    }
  } finally {
    await client.end();
  }
}

async function once(): Promise<void> {
  const t0 = Date.now();
  const config = loadConfig();
  const previous = new Map((readSnapshot()?.docs ?? []).map(d => [d.id, d.hash]));
  const docs: SearchDoc[] = [];
  const stats: Record<string, number> = { archivos: 0, filas: 0, chats: 0, omitidos: 0 };
  console.log(`Rastreando ${config.repos.length} repositorios${config.chats ? " y los chats" : ""}…`);
  for (const src of config.repos) {
    const before = docs.length;
    crawlRepo(src, docs, stats);
    console.log(`  · ${src.proyecto}: ${docs.length - before} documentos`);
  }
  if (config.chats) {
    try { await crawlChats(docs, stats); console.log(`  · Chats: ${stats.chats} · Mediateca: ${stats.medios ?? 0}`); }
    catch (e) { console.warn(`  · Chats no disponibles: ${(e as Error).message}`); }
  }
  const ids = new Set(docs.map(d => d.id));
  stats.nuevos = docs.filter(d => !previous.has(d.id)).length;
  stats.cambiados = docs.filter(d => previous.has(d.id) && previous.get(d.id) !== d.hash).length;
  stats.retirados = [...previous.keys()].filter(id => !ids.has(id)).length;
  writeSnapshot({ version: 1, builtAt: new Date().toISOString(), docs, stats });
  console.log(`Índice listo: ${docs.length} documentos (${stats.nuevos} nuevos, ${stats.cambiados} cambiados, ${stats.retirados} retirados) en ${((Date.now() - t0) / 1000).toFixed(1)} s.`);
}

const every = (() => { const i = process.argv.indexOf("--cada"); return i > 0 ? Number(process.argv[i + 1]) : 0; })();
await once();
if (every > 0) {
  console.log(`Siguiente rastreo cada ${every} min. Ctrl+C para parar.`);
  setInterval(() => { once().catch(e => console.error("Rastreo fallido:", (e as Error).message)); }, every * 60_000);
}
