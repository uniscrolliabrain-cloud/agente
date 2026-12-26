// EXAMEN_MEMORIA_V1 - las cuarenta preguntas con los modelos de verdad. Se lanza a mano, nunca en CI: gasta.
//
//   EXAMEN_DATABASE_URL=postgres://…/base_vacia_y_desechable npx tsx scripts/examen-real.ts
//
// Todo lo que se cuenta es inventado. Se para al llegar a EXAMEN_TOPE_TOKENS (600.000 si no se dice otra cosa).
import { writeFileSync } from "node:fs";
import { RagService } from "../apps/server/src/engine/rag.ts";
import { CopilotInferenceProvider } from "../apps/server/src/engine/cognition/v2/provider.ts";
import { PreparedRagContext } from "../apps/server/src/engine/cognition/v2/rag.ts";
import { turnSources } from "../apps/server/src/engine/cognition/v2/sources.ts";
import { mundo, PENSAR } from "../tests/examen/mundo.ts";
import { CONTADO, DOCUMENTOS, NO_LO_SE, PREGUNTAS, type Pregunta } from "../tests/examen/preguntas.ts";

const url = process.env.EXAMEN_DATABASE_URL, tope = Number(process.env.EXAMEN_TOPE_TOKENS ?? 600_000);
if (!url || !/examen/.test(new URL(url).pathname)) throw Error("Falta EXAMEN_DATABASE_URL: una base vacía cuyo nombre lleve «examen»");
let tokens = 0;
const fallos = new Set<string>();
const cuenta = (u: { inputTokens?: number | null; outputTokens?: number | null }) => { tokens += (u.inputTokens ?? 0) + (u.outputTokens ?? 0); };
const real = new CopilotInferenceProvider(), dentro = () => { if (tokens > tope) throw Error("TOPE_DE_GASTO"); };
const m = await mundo(undefined, { databaseUrl: url, provider: {
  infer: (input, signal, use) => { dentro(); return real.infer!(input, signal, (u) => { cuenta(u); use?.(u); }); },
  stream: (request, prompt, lane, signal, emit, use, ...rest) => { dentro(); return real.stream(request, prompt, lane, signal, emit, (u) => { cuenta(u); use?.(u); }, ...rest).catch((e: Error) => { fallos.add(e.message.slice(0, 200)); throw e; }); },
} });
const [vacia] = await m.db.rawQuery<{ n: string }>("SELECT count(*)::text AS n FROM cognition_v2_events");
if (Number(vacia!.n)) throw Error("La base del examen no está vacía");
m.profesional("carla", "Carla", "Marketing");
const empezo = Date.now();
for (const [i, x] of CONTADO.entries()) { await m.di(x.texto, `contado-${i}`, x.agente, "Entendido.", x.quien); if (i === 10) await m.reposo(5); }
await m.reposo(5);
const rag = new RagService(m.db), identity = await m.identity();
m.runtime.preparedRag = new PreparedRagContext(m.runtime.context, m.runtime.sink, rag);
m.runtime.context.documentMeaning = (who, query) => rag.meaning(who.owner, query, 12, 1500);
for (const d of DOCUMENTOS) await m.runtime.preparedRag.prepareSource(identity, await rag.ingestSource("alicia", { sourceId: d.id, sourceName: d.nombre, kind: "upload" }, d.texto), 0, 10);
while (await m.runtime.projector.tick("A"));
const notas = await m.db.rawQuery<{ title: string; body: string }>("SELECT data->>'title' AS title,data->>'body' AS body FROM cognition_v2_objects WHERE id LIKE 'slow:%'");
console.log(`Preparado en ${Math.round((Date.now() - empezo) / 1000)} s. Notas de Slow: ${notas.length}`);
for (const n of notas) console.log(`  · ${n.title}: ${n.body.slice(0, 160)}`);

type Fila = Pregunta & { respuesta: string; ms: number; bien: boolean; fuentes: string[] };
const filas: Fila[] = [], cola = PREGUNTAS.map((p, i) => ({ p, i }));
await Promise.all([1, 2, 3].map(async () => {
  for (let x = cola.shift(); x; x = cola.shift()) {
    const { p, i } = x, hilo = `pregunta-${i}`, t = Date.now();
    const respuesta = await m.di(p.pregunta, hilo, p.agente, PENSAR).catch((e: Error) => `[ERROR] ${e.message}`);
    const bien = !respuesta.startsWith("[ERROR]") && (p.espera ? p.espera.test(respuesta) : NO_LO_SE.test(respuesta)) && !(p.nunca?.test(respuesta));
    filas.push({ ...p, respuesta, ms: Date.now() - t, bien, fuentes: (await turnSources(m.runtime, identity, hilo)).flatMap((s) => s.sources.map((f) => f.title)) });
  }
}));
const media = [...filas].sort((a, b) => a.ms - b.ms)[Math.floor(filas.length / 2)]!.ms, bien = filas.filter((f) => f.bien).length;
const porTipo = [...new Set(PREGUNTAS.map((p) => p.tipo))].map((t) => { const de = filas.filter((f) => f.tipo === t); return `${t} ${de.filter((f) => f.bien).length}/${de.length}`; });
const conFuente = filas.filter((f) => f.tipo === "documento" && f.bien), citadas = conFuente.filter((f) => f.fuentes.some((x) => DOCUMENTOS.some((d) => d.nombre === x)));
console.log(`\nNOTA ${bien} de ${filas.length} · ${porTipo.join(" · ")}`);
console.log(`Fuente enseñada en documentos: ${citadas.length} de ${conFuente.length} · respuesta completa (mitad de las veces): ${media} ms · tokens: ${tokens}`);
if (fallos.size) console.log("Fallos del proveedor:", [...fallos].join(" | "));
for (const f of filas.filter((x) => !x.bien)) console.log(`MAL [${f.tipo}] ${f.pregunta}\n    → ${f.respuesta.replace(/\s+/g, " ").slice(0, 260)}`);
if (process.env.EXAMEN_INFORME) writeFileSync(process.env.EXAMEN_INFORME, JSON.stringify({ bien, porTipo, media, tokens, filas: filas.map(({ espera: _e, nunca: _n, ...f }) => f) }, null, 1));
await m.close(); process.exit(0);
