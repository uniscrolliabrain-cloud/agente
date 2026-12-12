// C04_FIVE_MEMORIES_V2: all kinds reuse the revisioned projection store and
// authoritative source bus. Memory content never becomes executable SOP code.
import { randomUUID } from "node:crypto";
import type { CognitiveIdentity, CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveRecordSchema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest } from "./storage.ts";
import type { SystemEvent } from "../../events/types.ts";
import { repeatedReportedProcedures, type ProceduralReport } from "./experience.ts";
import { receiptMemoryKinds } from "./receipt-memory.ts";
export class FiveMemories {
  constructor(readonly context: ContextServingFacade, readonly sink: DurableEventSink, private readonly clock = () => Date.now()) {}
  /** Revalidate every source immediately before writing or returning a proposal.
   * Working memory is the sole self-originating descriptive event. */
  private async assertSources(identity:CognitiveIdentity,id:string,evidence:CognitiveRecord["evidence"],working:boolean){
    await this.context.assertAuthorized(identity);
    const db=this.context.projections.db;
    if(await this.context.projections.revoked(identity.tenantId,id) ||
       await this.context.projections.revoked(identity.tenantId,digest([identity.tenantId,id])))throw Error("MEMORY_SOURCE_REVOKED");
    if(!evidence.length)throw Error("MEMORY_SOURCE_REQUIRED");
    for(const ref of evidence){
      if(ref.tenantId!==identity.tenantId)throw Error("EVIDENCE_TENANT_MISMATCH");
      if(await this.context.projections.revoked(identity.tenantId,ref.id))throw Error("MEMORY_SOURCE_REVOKED");
      if(ref.kind==="card"||ref.kind==="memory"){
        const record=await this.context.resolve(identity,ref.id,ref.revision);
        if(!record||record.kind!==ref.kind)throw Error("MEMORY_SOURCE_REVOKED");
      }else if(ref.kind==="event"){
        if(working&&ref.id===digest([identity.tenantId,id])&&ref.revision===1)continue;
        const [row]=await db.rawQuery<{event:SystemEvent}>("SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3",[identity.tenantId,ref.id,identity.actorId]);
        if(ref.revision!==1||!row||row.event.id!==ref.id||row.event.tenantId!==identity.tenantId||row.event.owner!==identity.actorId||!receiptMemoryKinds(row.event).length)throw Error("MEMORY_SOURCE_REVOKED");
      }else throw Error("MEMORY_SOURCE_REQUIRED");
    }
    await this.context.assertAuthorized(identity);
  }
  private async propose(identity: CognitiveIdentity, memoryKind: NonNullable<CognitiveRecord["memoryKind"]>,
    id: string, body: string, evidence: CognitiveRecord["evidence"], createdAt: string, expiresAt?: string, epistemic: CognitiveRecord["epistemic"] = "reported_fact") {
    await this.assertSources(identity,id,evidence,memoryKind==="working");
    return this.context.projections.db.transaction(async()=>{
    await this.assertSources(identity,id,evidence,memoryKind==="working");
    if(expiresAt && Date.parse(expiresAt)<=this.clock())throw Error("MEMORY_EXPIRED");
    const [existing] = await this.context.projections.db.rawQuery<{event: SystemEvent}>(
      "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",
      [identity.tenantId,digest([identity.tenantId,id])]);
    if(existing){
      const previous=cognitiveRecordSchema.parse(existing.event.payload.record);
      if(existing.event.type!=="cognition.v2.record.proposed" || existing.event.owner!==identity.actorId ||
        previous.id!==id || previous.memoryKind!==memoryKind || previous.visibility.ownerActorId!==identity.actorId ||
        previous.tenantId!==identity.tenantId || digest(previous.evidence)!==digest(evidence) ||
        previous.body!==body || previous.epistemic!==epistemic || previous.createdAt!==createdAt || previous.expiresAt!==expiresAt ||
        previous.visibility.policyRevision!==identity.policyRevision)
        throw Error("MEMORY_PROPOSAL_CONFLICT");
      // A repeated source never renews an old policy grant or rewrites history.
      await this.assertSources(identity,id,evidence,memoryKind==="working");
      await this.sink.write(existing.event);
      await this.assertSources(identity,id,evidence,memoryKind==="working");
      return {id,receiptId:existing.event.id};
    }
    const record = cognitiveRecordSchema.parse({ schemaVersion: "2.0", id, tenantId: identity.tenantId, revision: 1,
      kind: "memory", memoryKind, title: `${memoryKind} memory`, body, epistemic, evidence,
      sourceEventId: evidence[0].id, sourceRevision: evidence[0].revision,
      visibility: { tenantId: identity.tenantId, ownerActorId: identity.actorId, scope: "private", allowedActorIds: [], policyRevision: identity.policyRevision },
      signals: { relevance: .5, confidence: 0, novelty: .5, urgency: 0, contradiction: 0 }, lifecycle: "active", createdAt, ...(expiresAt ? { expiresAt } : {}) });
    const event: SystemEvent = { id: digest([identity.tenantId, id]), schemaVersion: "1.0", tenantId: identity.tenantId,
      owner: identity.actorId, type: "cognition.v2.record.proposed", emittedAt: createdAt,
      source: { kind: "system", id: "five-memories-v2" }, payload: { record } };
    await this.sink.write(event);
    await this.assertSources(identity,id,evidence,memoryKind==="working");
    if(expiresAt && Date.parse(expiresAt)<=this.clock())throw Error("MEMORY_EXPIRED");
    return { id, receiptId: event.id };
    });
  }
  async fromEvent(identity: CognitiveIdentity, eventId: string, kind: "episodic" | "procedural") {
    await this.context.assertAuthorized(identity);
    const [source] = await this.context.projections.db.rawQuery<{ event: SystemEvent }>(`SELECT event FROM cognition_v2_events
      WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3`, [identity.tenantId, eventId, identity.actorId]);
    if (!source || source.event.id !== eventId || source.event.tenantId !== identity.tenantId || source.event.owner !== identity.actorId || !receiptMemoryKinds(source.event).includes(kind)) throw Error("SOURCE_NOT_A_RUNTIME_RECEIPT");
    // MEMORY_SOURCE_REVOCATION_V1 (core-09 PS-03, M15): reject already revoked source.
    if (await this.context.projections.revoked(identity.tenantId, eventId)) throw Error("MEMORY_SOURCE_REVOKED");
    const event = source.event;
    // Admission and runtime status are reports, never a proof of an effect.
    const body = JSON.stringify({ eventType: event.type, at: event.emittedAt, source: event.source, effectConfirmation: "not_established",
      ...(kind === "procedural" ? { sopId: event.payload.sopId, stepId: event.payload.stepId } : {}) });
    await this.context.assertAuthorized(identity);
    if (await this.context.projections.revoked(identity.tenantId,eventId)) throw Error("MEMORY_SOURCE_REVOKED");
    return this.propose(identity, kind, digest([eventId, kind]), body,
      [{ tenantId: identity.tenantId, kind: "event", id: eventId, revision: 1 }], event.emittedAt);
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
    if (!Number.isSafeInteger(ttlMs) || ttlMs < 1000 || ttlMs > 3600000) throw Error("WORKING_TTL_INVALID");
    const now = this.clock();
    const createdAt = new Date(now).toISOString();
    const id = randomUUID();
    const sourceId = digest([identity.tenantId, id]);
    return this.propose(identity, "working", id, body,
      [{ tenantId: identity.tenantId, kind: "event", id: sourceId, revision: 1 }], createdAt, new Date(now + ttlMs).toISOString());
  }
  async recall(identity: CognitiveIdentity, kind: NonNullable<CognitiveRecord["memoryKind"]>) {
    await this.context.assertAuthorized(identity);
    const db=this.context.projections.db;
    const generation=async()=>{
      const [row]=await db.rawQuery<{version:string}>(`SELECT (SELECT count(*) FROM cognition_v2_objects WHERE tenant=$1)::text || ':' || (SELECT count(*) FROM cognition_v2_revocations WHERE tenant=$1)::text AS version`,[identity.tenantId]);
      return row?.version;
    };
    const before=await generation();
    const rows = await this.context.projections.latest(identity.tenantId, 2000, identity.actorId, {memoryKind:kind,policyRevision:identity.policyRevision,now:new Date(this.clock()).toISOString()});
    const hits = [];
    for (const row of rows) {
      if (row.kind !== "memory" || row.memoryKind !== kind) continue;
      const current = await this.context.resolve(identity, row.id, row.revision);
      if (current?.kind === "memory" && current.memoryKind === kind) hits.push(current);
    }
    // Recheck the whole selected set after the asynchronous traversal.
    const verified=[];
    for(const hit of hits){
      const current=await this.context.resolve(identity,hit.id,hit.revision);
      if(current && digest(current)===digest(hit))verified.push(current);
    }
    await this.context.assertAuthorized(identity);
    if(before!==await generation())return {hits:[],degraded:true,reason:"MEMORY_CHANGED_RETRY"};
    await this.context.assertAuthorized(identity);
    if(verified.some(hit=>hit.expiresAt&&Date.parse(hit.expiresAt)<=this.clock()))return {hits:[],degraded:true,reason:"MEMORY_CHANGED_RETRY"};
    return { hits:verified, degraded: rows.length >= 2000, reason: rows.length >= 2000 ? "MEMORY_QUERY_LIMIT" : null };
  }
}
