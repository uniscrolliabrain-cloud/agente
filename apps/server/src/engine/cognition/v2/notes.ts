// MEMORIA_A_LA_VISTA_V1 - lo que los agentes recuerdan de una persona, en sus manos: verlo, corregirlo, tenerlo a mano y olvidarlo.
//
// Son las mismas notas que leen los agentes. Corregir publica la versión siguiente y guarda lo de antes. Olvidar retira la nota y
// el mensaje del que salió: con él se van su texto literal, las demás notas que dependían de él y los resúmenes donde estaba.
import type { CognitiveIdentity, CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { isWorkSignal, saidBy } from "./context.ts";
import type { CognitionV2Runtime } from "./runtime.ts";
import { searchTerms, textHits } from "./storage.ts";

export interface Note { id: string; revision: number; title: string; text: string; at: string; /** Lo dijo o lo confirmó la persona. */ sure: boolean; pinned: boolean }
const HISTORY = /\n(?:Confirmado por la persona|Corregido por la persona) el /u;
const shown = (r: CognitiveRecord): Note => ({ id: r.id, revision: r.revision, title: r.title, text: r.body, at: r.createdAt, sure: r.epistemic === "reported_fact" || r.epistemic === "verified_fact", pinned: r.signals.relevance === 1 });
const isNote = (r: CognitiveRecord) => (r.kind === "card" || r.memoryKind === "semantic") && !isWorkSignal(r) && !r.runtimeOutcome && saidBy(r) === r.id && r.epistemic !== "unknown" && r.lifecycle === "active" && !r.id.startsWith("rag:");

export async function listNotes(runtime: CognitionV2Runtime, identity: CognitiveIdentity, text = "", limit = 60): Promise<Note[]> {
  await runtime.context.assertAuthorized(identity);
  const hits = textHits(searchTerms(text)), out: Note[] = [];
  const rows = await runtime.context.projections.latest(identity.tenantId, 1000, identity.actorId, { ...(text ? { query: text } : {}), policyRevision: identity.policyRevision, now: new Date().toISOString(), publicOnly: true, excludeDocuments: true });
  const mine = rows.filter((r) => isNote(r) && r.visibility.ownerActorId === identity.actorId && (!text || hits(`${r.title} ${r.body}`) >= 1));
  if (!text) mine.sort((a, b) => Number(b.signals.relevance === 1) - Number(a.signals.relevance === 1) || b.createdAt.localeCompare(a.createdAt));
  await runtime.context.singlePass(async () => {
    for (const r of mine) { if (out.length >= limit) break; if (await runtime.context.resolve(identity, r.id, r.revision)) out.push(shown(r)); }
  });
  return out;
}
/** null: ya no está o ha cambiado. */
async function current(runtime: CognitionV2Runtime, identity: CognitiveIdentity, id: string, revision?: number) {
  const r = await runtime.context.resolve(identity, id, revision);
  return r && isNote(r) && r.visibility.ownerActorId === identity.actorId ? r : null;
}
export async function changeNote(runtime: CognitionV2Runtime, identity: CognitiveIdentity, id: string, revision: number, change: { text?: string | undefined; pinned?: boolean | undefined }): Promise<Note | null> {
  return runtime.db.transaction(async () => {
    const old = await current(runtime, identity, id, revision);
    if (!old) return null;
    const at = new Date().toISOString(), text = change.text?.trim(), before = old.body.split(HISTORY)[0]!;
    const { classification: _c, inferenceDependencies: _i, relations: _r, expiresAt: _e, ...base } = old;
    const next: CognitiveRecord = { ...(text && text !== before ? { ...base, ...(old.inferenceDependencies ? { inferenceDependencies: old.inferenceDependencies } : {}), epistemic: "reported_fact" as const, createdAt: at,
      body: `${text}\nCorregido por la persona el ${at.slice(0, 10)}. Antes, desde el ${old.createdAt.slice(0, 10)}: ${before.slice(0, 800)}` } : old),
      revision: old.revision + 1, signals: { ...old.signals, relevance: change.pinned === undefined ? old.signals.relevance : change.pinned ? 1 : .5 } };
    if (next.body === old.body && next.signals.relevance === old.signals.relevance) return shown(old);
    await runtime.doubts.publish(identity, next);
    return shown(next);
  });
}
export async function forgetNote(runtime: CognitionV2Runtime, identity: CognitiveIdentity, id: string): Promise<boolean> {
  return runtime.db.transaction(async () => {
    const note = await current(runtime, identity, id);
    if (!note) return false;
    // El mensaje solo es suyo: el diario lo comprueba al resolver la nota.
    const sources = [note.id, ...note.evidence.filter((ref) => ref.kind === "event" && ref.id.startsWith("human:")).map((ref) => ref.id)];
    for (const source of sources) {
      await runtime.context.projections.revoke(identity.tenantId, source);
      await runtime.sink.write({ id: `revoke:${source}:${note.revision}`, tenantId: identity.tenantId, owner: identity.actorId, schemaVersion: "1.0", type: "cognition.v2.source.revoked",
        source: { kind: "system", id: "authorized-revocation" }, emittedAt: new Date().toISOString(), payload: { sourceId: source } });
    }
    return true;
  });
}
