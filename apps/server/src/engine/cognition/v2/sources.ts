// FUENTES_DE_LA_RESPUESTA_V1 - en qué se apoya cada respuesta: los documentos y notas que el agente tenía delante y que ella repite.
//
// Se lee del contexto ya guardado de cada turno, sin otro registro. Lo retirado o sin permiso hoy ya no aparece.
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { fold, stem, words } from "../../search/analyzer.ts";
import { opinionsOf, type Opinion } from "./opinions.ts";
import type { CognitionV2Runtime } from "./runtime.ts";

export interface TurnSource { kind: "documento" | "nota"; title: string; at: string; /** El archivo de Drive, si se puede abrir. */ drive?: string }
const numbers = (text: string) => new Set(fold(text).match(/\d[\d.,]*\d/g) ?? []);
const MONTHS = new Set("enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre".split(" "));
const roots = (text: string) => new Set(words(text).filter((w) => w.length > 3 && !/^\d+$/.test(w) && !MONTHS.has(w)).map(stem));
/** Tres palabras propias, una cifra larga, o una corta con una palabra. Los meses y los años no cuentan: casi todas las notas llevan su fecha. */
export function restsOn(answer: string, source: string): boolean {
  const said = roots(answer), shared = [...roots(source)].filter((w) => said.has(w)).length, figures = numbers(answer);
  const same = [...numbers(source)].filter((n) => figures.has(n) && !/^(?:19|20)\d\d$/.test(n));
  return shared >= 3 || same.some((n) => n.replace(/\D/g, "").length >= 3) || (shared >= 1 && same.length > 0);
}

/** Un documento que la respuesta nombra, o que contesta en dos palabras a lo que se preguntó («30 días», «Lucía»). */
export function answersFrom(question: string, answer: string, document: { title: string; body: string }): boolean {
  const name = fold(document.title.replace(/\.[a-z0-9]{1,5}$/iu, "")).trim();
  if (name.length > 3 && fold(answer).includes(name)) return true;
  if (words(answer).length > 12) return false;
  const inside = roots(document.body), asked = roots(question), said = roots(answer);
  return [...said].some((w) => inside.has(w)) && [...new Set([...asked, ...said])].filter((w) => inside.has(w)).length >= 2;
}
export interface TurnAnswer { messageId: string; sources: TurnSource[]; opinion?: Opinion }
/** De cada respuesta, en qué se apoya y qué le pareció a la persona. */
export async function turnSources(runtime: CognitionV2Runtime, identity: CognitiveIdentity, threadId: string): Promise<TurnAnswer[]> {
  await runtime.context.assertAuthorized(identity);
  const rows = await runtime.db.rawQuery<{ message_id: string; question: string | null; response: string; refs: { id: string; revision: number }[] }>(
    `SELECT e.event->'payload'->>'messageId' AS message_id,e.event->'payload'->>'text' AS question,r.response,s.data->'refs' AS refs FROM cognition_v2_chat_runs r
     JOIN cognition_v2_events e ON e.tenant=r.tenant AND e.event_id=r.input_event_id
     JOIN cognition_v2_snapshots s ON s.tenant=r.tenant AND s.actor=r.actor AND s.id=r.snapshot_id
     WHERE r.tenant=$1 AND r.actor=$2 AND r.state='completed' AND e.event->>'owner'=$3 AND e.event->>'actorId'=$2 AND e.event->'payload'->>'threadId'=$4
     ORDER BY e.sequence DESC LIMIT 20`, [identity.tenantId, identity.actorId, identity.owner, threadId]);
  return runtime.context.singlePass(async () => {
    const out: TurnAnswer[] = [], opinions = await opinionsOf(runtime, identity, rows.map((row) => row.message_id));
    for (const row of rows) {
      const found = new Map<string, TurnSource>();
      for (const ref of row.refs ?? []) {
        const document = ref.id.startsWith("rag:");
        if (found.size >= 4 || !(document || ref.id.startsWith("slow:")) || typeof row.response !== "string") continue;
        const record = await runtime.context.resolve(identity, ref.id, ref.revision);
        if (!record || !(restsOn(row.response, record.body) || (document && answersFrom(row.question ?? "", row.response, record)))) continue;
        const [from] = document ? await runtime.db.rawQuery<{ source_id: string }>("SELECT source_id FROM cognition_v2_rag_refs WHERE tenant=$1 AND id=$2 AND actor=$3", [identity.tenantId, record.sourceEventId, identity.actorId]) : [];
        const drive = from?.source_id.startsWith("propio:") ? from.source_id.slice(7) : undefined;
        found.set(from?.source_id ?? ref.id, { kind: document ? "documento" : "nota", title: record.title, at: record.createdAt, ...(drive ? { drive } : {}) });
      }
      const opinion = opinions.get(row.message_id);
      out.push({ messageId: row.message_id, sources: [...found.values()], ...(opinion ? { opinion } : {}) });
    }
    return out;
  });
}
