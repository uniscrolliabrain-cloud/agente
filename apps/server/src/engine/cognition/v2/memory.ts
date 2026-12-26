// C04_FIVE_MEMORIES_V2: all kinds reuse the revisioned projection store and
// authoritative source bus. Memory content never becomes executable SOP code.
import { randomUUID } from "node:crypto";
import type { CognitiveIdentity, CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest } from "./storage.ts";
import type { SystemEvent } from "../../events/types.ts";
import { words } from "../../search/analyzer.ts";
import { payloadSchemas } from "../../events/schemas.ts";
import { repeatedReportedProcedures, type ProceduralReport } from "./experience.ts";
/** C3: runtime reports are not verified external effects or executable SOPs. */
export function receiptMemoryKinds(event: SystemEvent): ("episodic" | "procedural")[] {
  const p = event.payload;
  const id = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v.length <= 200;
  switch (event.type) {
    case "sop.step_completed":
      return (event.source.kind === "sop" || (event.source.kind === "task" && p.taskId === event.source.id)) && id(event.source.id) && id(p.sopId) && id(p.stepId) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic","procedural"] : [];
    case "action.executed":
      return event.source.kind === "action" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    case "task.completed":
    case "task.failed":
      return event.source.kind === "task" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    default: return [];
  }
}
export class FiveMemories {
  constructor(readonly context: ContextServingFacade, readonly sink: DurableEventSink, private readonly clock = () => Date.now()) {}
  private async propose(identity: CognitiveIdentity, memoryKind: NonNullable<CognitiveRecord["memoryKind"]>,
    id: string, body: string, evidence: CognitiveRecord["evidence"], createdAt: string, expiresAt?: string, epistemic: CognitiveRecord["epistemic"] = "reported_fact", own: { title?: string; relevance?: number } = {}) {
    await this.context.assertAuthorized(identity);
    if (evidence.some((ref) => ref.tenantId !== identity.tenantId)) throw Error("EVIDENCE_TENANT_MISMATCH");
    if (await this.context.projections.revoked(identity.tenantId,id)) throw Error("MEMORY_SOURCE_REVOKED");
    for (const ref of evidence) if (await this.context.projections.revoked(identity.tenantId,ref.id)) throw Error("MEMORY_SOURCE_REVOKED");
    const [existing] = await this.context.projections.db.rawQuery<{event: SystemEvent}>(
      "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",
      [identity.tenantId,digest([identity.tenantId,id])]);
    if(existing){
      const previous=cognitiveRecordSchema.parse(existing.event.payload.record);
      if(existing.event.type!=="cognition.v2.record.proposed" || existing.event.owner!==identity.actorId ||
        previous.id!==id || previous.memoryKind!==memoryKind || previous.visibility.ownerActorId!==identity.actorId ||
        previous.tenantId!==identity.tenantId || digest(previous.evidence)!==digest(evidence) ||
        previous.body!==body || previous.epistemic!==epistemic || previous.expiresAt!==expiresAt)
        throw Error("MEMORY_PROPOSAL_CONFLICT");
      // A repeated source never renews an old policy grant or rewrites history.
      await this.sink.write(existing.event);
      return {id,receiptId:existing.event.id};
    }
    const record = cognitiveRecordSchema.parse({ schemaVersion: "2.0", id, tenantId: identity.tenantId, revision: 1,
      kind: "memory", memoryKind, title: own.title ?? `${memoryKind} memory`, body, epistemic, evidence,
      sourceEventId: evidence[0].id, sourceRevision: evidence[0].revision,
      visibility: { tenantId: identity.tenantId, ownerActorId: identity.actorId, scope: "private", allowedActorIds: [], policyRevision: identity.policyRevision },
      signals: { relevance: own.relevance ?? .5, confidence: 0, novelty: .5, urgency: 0, contradiction: 0 }, lifecycle: "active", createdAt, ...(expiresAt ? { expiresAt } : {}) });
    const event: SystemEvent = { id: digest([identity.tenantId, id]), schemaVersion: "1.0", tenantId: identity.tenantId,
      owner: identity.actorId, type: "cognition.v2.record.proposed", emittedAt: createdAt,
      source: { kind: "system", id: "five-memories-v2" }, payload: { record } };
    await this.sink.write(event); return { id, receiptId: event.id };
  }
  async fromEvent(identity: CognitiveIdentity, eventId: string, kind: "episodic" | "procedural") {
    await this.context.assertAuthorized(identity);
    const [source] = await this.context.projections.db.rawQuery<{ event: SystemEvent }>(`SELECT event FROM cognition_v2_events
      WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3`, [identity.tenantId, eventId, identity.actorId]);
    if (!source || source.event.id !== eventId || source.event.tenantId !== identity.tenantId || source.event.owner !== identity.actorId || !receiptMemoryKinds(source.event).includes(kind)) throw Error("SOURCE_NOT_A_RUNTIME_RECEIPT");
    // MEMORY_SOURCE_REVOCATION_V1 (core-09 PS-03, M15): reject already revoked source.
    if (await this.context.projections.revoked(identity.tenantId, eventId)) throw Error("MEMORY_SOURCE_REVOKED");
    const event = source.event;
    const body = JSON.stringify({ eventType: event.type, at: event.emittedAt, source: event.source, effectConfirmation: "not_established",
      ...(event.type === "sop.step_completed" ? { sopId: event.payload.sopId, stepId: event.payload.stepId, taskId: event.payload.taskId } : {}) });
    return this.propose(identity, kind, digest([eventId, kind]), body,
      [{ tenantId: identity.tenantId, kind: "event", id: eventId, revision: 1 }], event.emittedAt);
  }
  /** What the person asks to remember. It rests on the message where they said so: forgetting that message forgets this too. */
  async remember(identity: CognitiveIdentity, input: { text: string; about?: string; sourceEventId: string }) {
    const id = digest(["remembered-v1", identity.actorId, words(input.text)]);
    const [stored] = await this.context.projections.db.rawQuery<{ event_id: string }>("SELECT event_id FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2", [identity.tenantId, digest([identity.tenantId, id])]);
    if (stored && !await this.context.projections.revoked(identity.tenantId, id)) return { id, known: true };
    await this.propose(identity, "semantic", id, input.text, [{ tenantId: identity.tenantId, kind: "event", id: input.sourceEventId, revision: 1 }],
      new Date(this.clock()).toISOString(), undefined, "reported_fact", { title: input.about ?? "Pidió recordar esto", relevance: 1 });
    return { id, known: false };
  }
  async semanticFromCard(identity: CognitiveIdentity, id: string) {
    const source = await this.context.resolve(identity, id);
    if (source?.kind !== "card") throw Error("CARD_REQUIRED");
    // A derived summary retains attribution, not an inherited verification
    // certificate. Hypotheses remain hypotheses; verified source status stays
    // in the quoted metadata and the authorized parent reference.
    return this.propose(identity, "semantic", digest([id, source.revision, "semantic"]),
      JSON.stringify({ text: source.body.slice(0,2000), truncated: source.body.length>2000, epistemic: source.epistemic }),
      [{ tenantId: identity.tenantId, kind: "card", id, revision: source.revision }], source.createdAt, undefined,
      source.epistemic === "verified_fact" ? "reported_fact" : source.epistemic);
  }
  async autobiographical(identity: CognitiveIdentity, episodeIds: string[]) {
    if (!episodeIds.length || episodeIds.length > 20) throw Error("EPISODE_BUDGET");
    const episodes = [];
    // MEMORY_EPISODE_UNIQUE_V1 (core-09 PS-04, M11): one reference per episode.
    for (const id of new Set(episodeIds)) {
      const r = await this.context.resolve(identity, id);
      if (r?.memoryKind !== "episodic") throw Error("AUTHORIZED_EPISODE_REQUIRED");
      episodes.push(r);
    }
    episodes.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
    return this.propose(identity, "autobiographical", digest(["autobiographical-v2", identity.actorId, identity.policyRevision, episodes.map((r) => ({id:r.id,revision:r.revision}))]),
      JSON.stringify(episodes.map((r) => ({ episodeId: r.id, at: r.createdAt, summary: r.body.slice(0,240), epistemic:r.epistemic }))),
      episodes.map((r) => ({ tenantId: identity.tenantId, kind: "memory", id: r.id, revision: r.revision })), episodes.at(-1)!.createdAt, undefined,
      episodes.every(r=>r.epistemic==="reported_fact"||r.epistemic==="verified_fact") ? "reported_fact" : "unknown");
  }
  /** Reuse historical plan signatures/Jaccard without incrementing legacy
   * learning counters. Only authorized, exact reported step references are used. */
  async reportedPattern(identity:CognitiveIdentity,anchor:CognitiveRecord) {
    await this.context.assertAuthorized(identity);
    const rows=await this.context.projections.latest(identity.tenantId,100,identity.actorId,
      {memoryKind:"procedural",policyRevision:identity.policyRevision,now:new Date(this.clock()).toISOString()});
    const reports:ProceduralReport[]=[];
    for(const row of rows){
      const current=await this.context.resolve(identity,row.id,row.revision);
      if(!current||current.evidence.length!==1||current.evidence[0].kind!=="event")continue;
      const [source]=await this.context.projections.db.rawQuery<{event:SystemEvent}>(
        "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3",
        [identity.tenantId,current.sourceEventId,identity.actorId]);
      if(source&&source.event.id===current.sourceEventId&&!await this.context.projections.revoked(identity.tenantId,source.event.id))
        reports.push({memory:current,event:source.event});
    }
    const candidate=repeatedReportedProcedures(reports,anchor.id);
    if(!candidate)return null;
    const sources=candidate.operations.flatMap(o=>o.reports.map(r=>r.memory));
    const refs=sources.map(r=>({tenantId:identity.tenantId,kind:"memory" as const,id:r.id,revision:r.revision}));
    const body=JSON.stringify({kind:"reported_procedure_pattern",sopId:candidate.sopId,signature:candidate.signature,
      similarity:candidate.similarity,reportedOperations:2,effectConfirmation:"not_established",review:"proposed",authority:"none"});
    if(body.length>16000)return null;
    return this.propose(identity,"semantic",digest(["reported-pattern-v1",identity.actorId,identity.policyRevision,refs]),body,refs,
      sources.map(r=>r.createdAt).sort().at(-1)!,undefined,"hypothesis");
  }
  /** Reuse the historical failure signature, without counting the same
   * failure in a second observer. Error text is untrusted report, not cause. */
  async failureLesson(identity:CognitiveIdentity,anchor:CognitiveRecord) {
    await this.context.assertAuthorized(identity);
    const current=await this.context.resolve(identity,anchor.id,anchor.revision);
    if(!current||current.memoryKind!=="episodic"||current.epistemic!=="reported_fact"||
      current.evidence.length!==1||current.evidence[0].kind!=="event"||
      current.evidence[0].id!==current.sourceEventId)return null;
    const [row]=await this.context.projections.db.rawQuery<{event:SystemEvent}>(
      "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3",
      [identity.tenantId,current.sourceEventId,identity.actorId]);
    const event=row?.event;
    if(!event||event.tenantId!==identity.tenantId||event.owner!==identity.actorId||
      event.id!==current.sourceEventId||event.type!=="task.failed"||event.source.kind!=="task"||
      await this.context.projections.revoked(identity.tenantId,event.id))return null;
    const error=typeof event.payload.error==="string"?event.payload.error.trim().slice(0,200):"";
    if(!error)return null;
    const refs=[{tenantId:identity.tenantId,kind:"memory" as const,id:current.id,revision:current.revision}];
    // Do not surface potentially sensitive provider error strings in prompts.
    // The digest supports exact recurrence recognition, not similarity of causes.
    return this.propose(identity,"semantic",digest(["failure-lesson-v2",current.id,current.revision]),
      JSON.stringify({kind:"failure_lesson",errorSignature:digest(error),reportedFailure:true,rootCause:"unknown",
        correction:"not_established",effectConfirmation:"not_established",authority:"none",review:"proposed"}),
      refs,current.createdAt,undefined,"hypothesis");
  }
  async working(identity: CognitiveIdentity, body: string, ttlMs: number) {
    if (!Number.isFinite(ttlMs) || ttlMs < 1000 || ttlMs > 3600000) throw Error("WORKING_TTL_INVALID");
    const createdAt = new Date(this.clock()).toISOString();
    const id = randomUUID();
    const sourceId = digest([identity.tenantId, id]);
    return this.propose(identity, "working", id, body,
      [{ tenantId: identity.tenantId, kind: "event", id: sourceId, revision: 1 }], createdAt, new Date(this.clock() + ttlMs).toISOString());
  }
  async recall(identity: CognitiveIdentity, kind: NonNullable<CognitiveRecord["memoryKind"]>) {
    await this.context.assertAuthorized(identity);
    const rows = await this.context.projections.latest(identity.tenantId, 2000, identity.actorId, {memoryKind:kind,policyRevision:identity.policyRevision,now:new Date(this.clock()).toISOString(),publicOnly:true});
    const hits = [];
    for (const row of rows) {
      if (row.kind !== "memory" || row.memoryKind !== kind) continue;
      const current = await this.context.resolve(identity, row.id, row.revision);
      if (current && digest(current) === digest(row)) hits.push(current);
    }
    return { hits, degraded: rows.length >= 2000, reason: rows.length >= 2000 ? "MEMORY_QUERY_LIMIT" : null };
  }
}
