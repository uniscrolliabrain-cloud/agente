// PULGARES_QUE_ENSENAN_V1 - la persona dice si una respuesta le sirvió. Lo que falló, con sus palabras, pasa a ser una nota suya: la
// leen todos los agentes en el turno siguiente y Slow la tiene como nota conocida. La respuesta que falló no se copia en la nota.
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { FeedbackCollector } from "../../feedback/collector.ts";
import type { CognitionV2Runtime } from "./runtime.ts";
import { digest } from "./storage.ts";

export interface Opinion { good: boolean; comment?: string }
interface Stored { id: string; rating: "useful" | "not_useful" | "neutral"; comment?: string; noteId?: string }
const keyOf = (identity: CognitiveIdentity, messageId: string) => `fb-turn-${digest([identity.actorId, messageId])}`;

export async function opinionsOf(runtime: CognitionV2Runtime, identity: CognitiveIdentity, messageIds: readonly string[]): Promise<Map<string, Opinion>> {
  const out = new Map<string, Opinion>();
  await Promise.all(messageIds.map(async (messageId) => {
    const row = await runtime.db.get<Stored>(identity.tenantId, "feedback", keyOf(identity, messageId));
    if (row && row.rating !== "neutral") out.set(messageId, { good: row.rating === "useful", ...(row.comment ? { comment: row.comment } : {}) });
  }));
  return out;
}
/** false: esa respuesta no es de esta persona o ya no está. Cambiar de opinión sustituye la anterior y retira su nota. */
export async function giveOpinion(runtime: CognitionV2Runtime, identity: CognitiveIdentity, messageId: string, opinion: Opinion): Promise<boolean> {
  await runtime.context.assertAuthorized(identity);
  return runtime.db.transaction(async () => {
    const [turn] = await runtime.db.rawQuery<{ event_id: string; question: string }>(
      `SELECT e.event_id,e.event->'payload'->>'text' AS question FROM cognition_v2_chat_runs r JOIN cognition_v2_events e ON e.tenant=r.tenant AND e.event_id=r.input_event_id
        WHERE r.tenant=$1 AND r.actor=$2 AND r.state='completed' AND e.event->>'actorId'=$2 AND e.event->>'owner'=$3 AND e.event->'payload'->>'messageId'=$4 ORDER BY e.sequence DESC LIMIT 1`,
      [identity.tenantId, identity.actorId, identity.owner, messageId]);
    if (!turn) return false;
    const id = keyOf(identity, messageId), before = await runtime.db.get<Stored>(identity.tenantId, "feedback", id), comment = opinion.comment?.trim();
    const rating = opinion.good ? "useful" as const : "not_useful" as const;
    if (before?.rating === rating && (before.comment ?? "") === (comment ?? "")) return true;
    if (before?.noteId && before.comment !== comment) {
      await runtime.context.projections.revoke(identity.tenantId, before.noteId);
      await runtime.sink.write({ id: `revoke:${before.noteId}:1`, tenantId: identity.tenantId, owner: identity.actorId, schemaVersion: "1.0", type: "cognition.v2.source.revoked",
        source: { kind: "system", id: "authorized-revocation" }, emittedAt: new Date().toISOString(), payload: { sourceId: before.noteId } });
    }
    const asked = turn.question.replace(/\s+/gu, " ").trim().slice(0, 200);
    const note = comment ? await runtime.memories.remember(identity, { sourceEventId: turn.event_id, about: opinion.good ? "Le gustó una respuesta" : "Corrigió una respuesta",
      text: `${opinion.good ? "Le sirvió cómo se contestó" : "No le sirvió lo que se contestó"} a «${asked}». Con sus palabras: ${comment}` }) : undefined;
    await new FeedbackCollector(runtime.db).record({ id, tenantId: identity.tenantId, owner: identity.owner, messageId, rating, ...(comment ? { comment } : {}), ...(note ? { noteId: note.id } : {}) });
    return true;
  });
}
