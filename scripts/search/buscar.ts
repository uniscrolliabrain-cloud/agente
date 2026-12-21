// BUSCADOR_V1 - consulta del índice desde la terminal.
//   pnpm buscar "misiones locales la laguna"
//   pnpm buscar "peluqueria" --proyecto agntia-s-c-de-tenerife --limite 20
//   pnpm buscar "presupuesto" --chats <dueño>     incluye los chats de ese dueño
import { readSnapshot } from "../../apps/server/src/engine/search/store.ts";
import { SearchIndex } from "../../apps/server/src/engine/search/engine.ts";

const args = process.argv.slice(2);
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const project = flag("--proyecto");
const limit = Number(flag("--limite") ?? 10);
const owner = flag("--chats");
const query = args.join(" ").trim();
if (!query) { console.log('Uso: pnpm buscar "lo que buscas" [--proyecto X] [--limite N] [--chats dueño]'); process.exit(1); }
const snap = readSnapshot();
if (!snap) { console.log("Aún no hay índice. Ejecuta primero: pnpm buscador:rastrear"); process.exit(1); }
const t0 = performance.now();
const index = new SearchIndex(snap.docs);
const t1 = performance.now();
const results = index.search(query, { limit, project, owner });
const t2 = performance.now();
const bold = (s: string) => (process.stdout.isTTY ? s.replace(/\*\*(.+?)\*\*/g, "\x1b[1m$1\x1b[0m") : s);
console.log(`${results.length} resultados · ${snap.docs.length} documentos indexados el ${snap.builtAt.slice(0, 16).replace("T", " ")} · carga ${(t1 - t0).toFixed(0)} ms, búsqueda ${(t2 - t1).toFixed(0)} ms\n`);
results.forEach((r, i) => {
  console.log(`${i + 1}. ${r.title}${r.heading && r.heading !== r.title ? ` — ${r.heading}` : ""}`);
  console.log(`   ${r.project} · ${r.path}`);
  console.log(`   ${bold(r.snippet)}\n`);
});
