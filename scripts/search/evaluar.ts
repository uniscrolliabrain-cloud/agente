// BUSCADOR_V1 - prueba de calidad con preguntas reales sobre el patrimonio.
// Cada pregunta tiene el documento que debe aparecer. Mide si sale el 1º, entre
// los 3 primeros y entre los 5 primeros, y compara con la puntuación anterior del RAG.
import { readSnapshot } from "../../apps/server/src/engine/search/store.ts";
import { SearchIndex, type SearchDoc } from "../../apps/server/src/engine/search/engine.ts";

const GOLD: [string, string, string | RegExp][] = [
  ["misiones locales La Laguna", "agntia-la-laguna", "docs/campanas/MT01-misiones-locales.md"],
  ["eventos de IA en la ULL y ponentes", "agntia-la-laguna", "docs/campanas/MT01-misiones-locales.md"],
  ["Ashotel turismo y comercio", "agntia-tenerife-sur", "docs/campanas/MT01-misiones-locales.md"],
  ["instrucción literal para el trabajador LLM", "agntia-s-c-de-tenerife", "docs/campanas/MT01-prompt-trabajador.md"],
  ["manual de lanzamiento de la campaña", "agntia-s-c-de-tenerife", "docs/campanas/MT12-MANUAL-LANZAMIENTO.md"],
  ["catálogo de microservicios", "agntiapro-tenant", "AUTONOMO/02-microservicios/README.md"],
  ["catalogo microservisios", "agntiapro-tenant", "AUTONOMO/02-microservicios/README.md"],
  ["primeras dos semanas", "agntiapro-tenant", "AUTONOMO/00-PRIMERAS-DOS-SEMANAS.md"],
  ["fábrica de auditorías", "agntiapro-tenant", "AUTONOMO/FABRICA-DE-AUDITORIAS/README.md"],
  ["biografía profesional", "agntiapro-tenant", "AUTONOMO/ACTIVOS-COMERCIALES/03-BIO-PROFESIONAL.md"],
  ["ficha de la oferta", "agntiapro-tenant", "AUTONOMO/ACTIVOS-COMERCIALES/02-FICHA-OFERTA.md"],
  ["cuánto cobro por una intervención puntual", "agente", "clientes/agntia/agency.json"],
  ["cuánto cobro por una intervención", "agente", "clientes/agntia/agency.json"],
  ["qué precio tiene la auditoría inicial", "agente", "clientes/agntia/agency.json"],
  ["peluquerias clinicas talleres cliente ideal", "agente", /^clientes\/agntia\/(agency\.json|personas\/marcos\/actor\/cognition\.json)$/],
  ["familias comerciales de SeVende", "agntia-sevende", "README.md"],
  ["misión de cierre de Claude", "agente", "docs/legacy/docs/ux-audit/MT62-MISION-CIERRE-CLAUDE.md"],
  ["bloqueos pendientes MT60", "agente", "docs/legacy/docs/ux-audit/MT60-BLOQUEOS.md"],
  ["postgres en termux", "agente", "docs/manual/POSTGRES-TERMUX.md"],
  ["auditoria comercial leads frios", "agntia-tenerife-sur", "docs/observatorio/2026-12-17/leads-frios/MT01-auditoria-comercial.md"],
  ["captación de reservas y atención", "agntia-la-laguna", "docs/observatorio/2026-12-17/leads-frios/MT03-captacion-reservas-atencion.md"],
  ["directorio de ONG y fundaciones", "agntia-s-c-de-tenerife", "docs/observatorio/2026-12-16/directorios/MT06-ong-fundaciones-y-organizaciones-sociales.md"],
];

/** Puntuación del RAG anterior: separa por \W (rompe las tildes) y BM25 sin IDF. */
function oldScore(q: string, text: string): number {
  const qw = q.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  const ws = text.toLowerCase().split(/\W+/).filter(Boolean);
  if (!qw.length || !ws.length) return 0;
  const tf = new Map<string, number>(); for (const w of ws) tf.set(w, (tf.get(w) ?? 0) + 1);
  const norm = 1 - 0.75 + 0.75 * (ws.length / 300); let s = 0;
  for (const w of qw) { const f = tf.get(w) ?? 0; if (f > 0) s += (f * 2.2) / (f + 1.2 * norm); }
  return s;
}

const snap = readSnapshot();
if (!snap) throw new Error("Sin índice: pnpm buscador:rastrear");
const index = new SearchIndex(snap.docs);
const projects = new Set(snap.docs.map(d => d.project));
const rank = (ids: string[], ok: (id: string) => boolean) => { const i = ids.findIndex(ok); return i < 0 ? Infinity : i + 1; };
const tally = () => ({ at1: 0, at3: 0, at5: 0, mrr: 0, n: 0 });
const now = tally(), old = tally();
const add = (t: ReturnType<typeof tally>, r: number) => { t.n++; if (r <= 1) t.at1++; if (r <= 3) t.at3++; if (r <= 5) t.at5++; if (r < Infinity) t.mrr += 1 / r; };
const fileDocs = snap.docs.filter(d => d.kind === "archivo");
for (const [q, project, path] of GOLD) {
  if (!projects.has(project)) continue;
  const ok = (id: string) => typeof path === "string" ? id === `archivo:${project}:${path}` : id.startsWith(`archivo:${project}:`) && path.test(id.slice(`archivo:${project}:`.length));
  const r = rank(index.search(q, { limit: 10 }).map(x => x.id), ok);
  const r0 = rank(fileDocs.map((d: SearchDoc) => ({ id: d.id, s: oldScore(q, `${d.title}\n${d.text}`) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 10).map(x => x.id), ok);
  add(now, r); add(old, r0);
  console.log(`${r <= 5 ? "✓" : "✗"} ${String(r === Infinity ? "—" : r).padStart(2)} (antes ${r0 === Infinity ? "—" : r0})  ${q}`);
}
const fmt = (t: ReturnType<typeof tally>) => `1º ${t.at1}/${t.n} · top3 ${t.at3}/${t.n} · top5 ${t.at5}/${t.n} · MRR ${(t.mrr / t.n).toFixed(2)}`;
console.log(`\nNuevo buscador: ${fmt(now)}\nRAG anterior:   ${fmt(old)}`);
