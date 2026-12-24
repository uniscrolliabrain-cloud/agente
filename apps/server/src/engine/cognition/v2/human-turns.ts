import {
  cognitiveHumanTurnPayloadSchema,
  type CognitiveHumanTurnPayload,
  type CognitiveIdentity,
} from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { SystemEvent } from "../../events/types.ts";
import type { LongitudinalMemory } from "./longitudinal/memory.ts";
import type { Store } from "../../../db.ts";
import type { ContextServingFacade } from "./context.ts";
import { DurableEventSink, digest, together } from "./storage.ts";

/** Private, authenticated request provenance in the existing durable event journal. */
export class HumanTurnJournal {
  constructor(
    private readonly db: Store,
    private readonly sink: DurableEventSink,
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "projections" | "once" | "freshPass" | "singlePass">,
    private readonly longitudinal?: Pick<LongitudinalMemory, "ingest">,
  ) {}

  private boundEvent(
    identity: CognitiveIdentity,
    event: SystemEvent,
    threadId: string,
  ): SystemEvent<CognitiveHumanTurnPayload> {
    const parsed = cognitiveHumanTurnPayloadSchema.safeParse(event.payload);
    if (!parsed.success) throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
    const payload = parsed.data;
    if (
      event.type !== "cognition.v2.turn.admitted" ||
      event.actorKind !== "human" ||
      event.causalKind !== "root" ||
      event.tenantId !== identity.tenantId ||
      event.owner !== identity.owner ||
      event.actorId !== identity.actorId ||
      payload.identity.tenantId !== identity.tenantId ||
      payload.identity.owner !== identity.owner ||
      payload.identity.actorId !== identity.actorId ||
      payload.threadId !== threadId ||
      event.id !== `human:${digest(payload)}` ||
      event.source?.kind !== "context" ||
      event.source.id !== digest([identity.tenantId, identity.actorId, threadId]) ||
      event.correlationId !== event.id ||
      event.causationId !== undefined ||
      !Number.isFinite(Date.parse(event.emittedAt))
    )
      throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
    return { ...event, type: "cognition.v2.turn.admitted", payload };
  }

  async admit(
    identity: CognitiveIdentity,
    input: Omit<CognitiveHumanTurnPayload, "identity" | "schemaVersion">,
  ): Promise<string> {
    if (!this.db.inTransaction || !this.sink.usesTransactionStore(this.db))
      throw Error("HUMAN_ADMISSION_TRANSACTION_REQUIRED");
    const payload = cognitiveHumanTurnPayloadSchema.parse({ ...input, identity, schemaVersion: "1.0" });
    if (Buffer.byteLength(JSON.stringify(payload), "utf8") > 32000) throw Error("HUMAN_TURN_BUDGET");
    await this.context.assertAuthorized(identity);
    const id = `human:${digest(payload)}`;
    const runKey = digest([identity.tenantId, identity.actorId, payload.threadId, payload.runId]);
    const bound = await this.db.rawQuery(
      `UPDATE cognition_v2_chat_runs SET input_event_id=$4
      WHERE tenant=$1 AND id=$2 AND actor=$3 AND state='accepted'
      AND (input_event_id IS NULL OR input_event_id=$4) RETURNING id`,
      [identity.tenantId, runKey, identity.actorId, id],
    );
    if (!bound.length) throw Error("HUMAN_RUN_BINDING_REQUIRED");
    const [previous] = await this.db.rawQuery<{ event: SystemEvent }>(
      `SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2`,
      [identity.tenantId, id],
    );
    if (previous) {
      this.boundEvent(identity, previous.event, payload.threadId);
      if (digest(previous.event.payload) !== digest(payload)) throw Error("HUMAN_TURN_CONFLICT");
      return id;
    }
    const event: SystemEvent<CognitiveHumanTurnPayload> = {
      id,
      schemaVersion: "1.0",
      tenantId: identity.tenantId,
      owner: identity.owner,
      actorId: identity.actorId,
      actorKind: "human",
      causalKind: "root",
      correlationId: id,
      type: "cognition.v2.turn.admitted",
      emittedAt: new Date().toISOString(),
      source: { kind: "context", id: digest([identity.tenantId, identity.actorId, payload.threadId]) },
      payload,
    };
    await this.sink.write(event);
    if (this.longitudinal) await this.longitudinal.ingest(identity, {sourceEventId:id,text:payload.text});
    return id;
  }

  /** Exact source lookup for a bound thread, independent of history window size. */
  async resolve(
    identity: CognitiveIdentity,
    threadId: string,
    eventId: string,
  ): Promise<SystemEvent<CognitiveHumanTurnPayload> | null> {
    if (!threadId || threadId.length > 200 || !eventId || eventId.length > 200)
      throw Error("HUMAN_JOURNAL_QUERY_INVALID");
    return this.context.once(digest(["human-turn", identity, threadId, eventId]), () => this.resolveNow(identity, threadId, eventId));
  }
  private async resolveNow(identity: CognitiveIdentity, threadId: string, eventId: string): Promise<SystemEvent<CognitiveHumanTurnPayload> | null> {
    await this.context.assertAuthorized(identity);
    const [[row], gone] = await together(this.db, () => this.db.rawQuery<{ event_id: string; event: SystemEvent }>(
      `SELECT e.event_id,e.event FROM cognition_v2_events e WHERE e.tenant=$1 AND e.event_id=$2
       AND e.event->>'type'='cognition.v2.turn.admitted' AND e.event->>'owner'=$3 AND e.event->>'actorId'=$4
       AND e.event->'payload'->>'threadId'=$5 AND EXISTS (
         SELECT 1 FROM cognition_v2_chat_runs runs WHERE runs.tenant=e.tenant AND runs.actor=$4 AND runs.input_event_id=e.event_id)`,
      [identity.tenantId, eventId, identity.owner, identity.actorId, threadId],
    ), () => this.context.projections.revoked(identity.tenantId, eventId));
    if (!row || gone) return null;
    if (row.event.id !== row.event_id) throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
    const event = this.boundEvent(identity, row.event, threadId);
    const runKey = digest([identity.tenantId, identity.actorId, threadId, event.payload.runId]);
    const [[run], , revoked] = await together(this.db, () => this.db.rawQuery<{ id: string }>(
      "SELECT id FROM cognition_v2_chat_runs WHERE tenant=$1 AND actor=$2 AND id=$3 AND input_event_id=$4",
      [identity.tenantId, identity.actorId, runKey, eventId]),
      () => this.context.assertAuthorized(identity), () => this.context.projections.revoked(identity.tenantId, eventId));
    if (!run || run.id !== runKey || revoked) return null;
    return event;
  }

  /** Private response and receipt for the exact durable run. */
  readCompletedResponse(identity: CognitiveIdentity, threadId: string, runId: string, eventId: string) {
    return this.context.once(digest(["human-response", identity, threadId, runId, eventId]), () => this.readCompletedResponseNow(identity, threadId, runId, eventId));
  }
  private async readCompletedResponseNow(identity: CognitiveIdentity, threadId: string, runId: string, eventId: string) {
    const human = await this.resolve(identity, threadId, eventId);
    if (!human || human.payload.runId !== runId) return null;
    const key = digest([identity.tenantId, identity.actorId, threadId, runId]);
    const [row] = await this.db.rawQuery<{ state: string; response: unknown; receipt_id: unknown; response_digest:unknown }>(
      `SELECT state,response,receipt_id,response_digest FROM cognition_v2_chat_runs
       WHERE tenant=$1 AND id=$2 AND actor=$3 AND input_event_id=$4`,
      [identity.tenantId, key, identity.actorId, eventId],
    );
    if (!row || row.state !== "completed" || typeof row.response !== "string" ||
        typeof row.receipt_id !== "string" || !row.receipt_id) return null;
    if (row.response_digest !== digest(row.response) || await this.context.projections.revoked(identity.tenantId,row.receipt_id)) return null;
    if (!await this.resolve(identity, threadId, eventId)) return null;
    await this.context.assertAuthorized(identity);
    return { response: row.response, receipt: { id: row.receipt_id, responseDigest: row.response_digest as string, kind: "server_consumer" as const } };
  }

  async readReceipt(identity: CognitiveIdentity, threadId: string, runId: string, eventId: string) {
    return (await this.readCompletedResponse(identity, threadId, runId, eventId))?.receipt ?? null;
  }

  /** C04 continuity: newest completed, authorized turns from the existing journal.
   * Never trust prior messages supplied by the client or replay incomplete runs.
   * Stop at the byte budget; retain complete user/assistant pairs. */
  recentCompleted(...args: Parameters<HumanTurnJournal["recentCompletedNow"]>) { return this.context.singlePass(() => this.recentCompletedNow(...args)); }
  private async recentCompletedNow(identity: CognitiveIdentity, threadId: string, beforeMessageId: string, personaId: string | null, personaDigest: string | null, limit = 9, retainedOrigins?: {threadId:string;runId:string;inputEventId:string}[]) {
    if (!threadId || threadId.length > 200 || !beforeMessageId || beforeMessageId.length > 200 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100)
      throw Error("HUMAN_JOURNAL_QUERY_INVALID");
    await this.context.assertAuthorized(identity);
    const rows = await this.db.rawQuery<{ event_id: string; event: SystemEvent }>(
      `SELECT e.event_id,e.event FROM cognition_v2_events e
       JOIN cognition_v2_chat_runs r ON r.tenant=e.tenant AND r.input_event_id=e.event_id
       WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.turn.admitted'
       AND e.event->>'owner'=$2 AND e.event->>'actorId'=$3
       AND e.event->'payload'->>'threadId'=$4 AND r.actor=$3 AND r.state='completed'
       AND r.persona_id IS NOT DISTINCT FROM $5 AND r.persona_digest IS NOT DISTINCT FROM $6
       AND NOT EXISTS (SELECT 1 FROM cognition_v2_revocations v WHERE v.tenant=e.tenant AND (v.source=e.event_id OR v.source=r.receipt_id))
       ORDER BY e.sequence DESC LIMIT $7`,
      [identity.tenantId, identity.owner, identity.actorId, threadId, personaId, personaDigest, limit]);
    const pairs: { id: string; role: "user" | "assistant"; content: string }[][] = [];
    const origins: { threadId: string; runId: string; inputEventId: string }[] = [];
    const seen = new Set<string>();
    let bytes = 2;
    // TURN_PASS_V1 - the turns are read together; the loop below still decides one by one.
    await Promise.allSettled(rows.map(async (row) => {
      const human = await this.resolve(identity, threadId, row.event_id);
      if (human) await this.readCompletedResponse(identity, threadId, human.payload.runId, row.event_id);
    }));
    for (const row of rows) {
      const human = await this.resolve(identity, threadId, row.event_id);
      if (!human) throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
      if (human.payload.messageId === beforeMessageId) throw Error("HUMAN_TURN_ALREADY_COMPLETED");
      const completed = await this.readCompletedResponse(identity, threadId, human.payload.runId, row.event_id);
      if (!completed) throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
      const pair = [
        { id: human.payload.messageId, role: "user" as const, content: human.payload.text },
        { id: completed.receipt.id, role: "assistant" as const, content: completed.response },
      ];
      if (pair[0].id === pair[1].id || pair.some(message => seen.has(message.id)))
        throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
      const size = Buffer.byteLength(JSON.stringify(pair), "utf8") + 1;
      if (bytes + size > 16000) break;
      bytes += size;
      pairs.push(pair);
      origins.push({threadId,runId:human.payload.runId,inputEventId:human.id});
      for (const message of pair) seen.add(message.id);
    }
    // Do not publish partial origins if any retained pair becomes unavailable.
    const recheck = async (i: number) => {
      const origin = origins[i];
      const completed = await this.readCompletedResponse(identity, threadId, origin.runId, origin.inputEventId);
      const key = digest([identity.tenantId, identity.actorId, threadId, origin.runId]);
      const [scoped] = await this.db.rawQuery<{ id: string }>(
        `SELECT id FROM cognition_v2_chat_runs WHERE tenant=$1 AND id=$2 AND actor=$3
         AND input_event_id=$4 AND state='completed'
         AND persona_id IS NOT DISTINCT FROM $5 AND persona_digest IS NOT DISTINCT FROM $6`,
        [identity.tenantId, key, identity.actorId, origin.inputEventId, personaId, personaDigest]);
      if (!scoped || !completed || completed.receipt.id !== pairs[i][1].id ||
          completed.response !== pairs[i][1].content)
        throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
    };
    await this.context.freshPass(() => Promise.all(origins.map((_, i) => recheck(i))));
    await this.context.assertAuthorized(identity);
    retainedOrigins?.push(...origins);
    return pairs.reverse().flat();
  }

  /** Bounded keyset read, scoped to the currently authorized actor and exact thread. */
  async thread(
    identity: CognitiveIdentity,
    threadId: string,
    after = "0",
    limit = 50,
  ): Promise<{ sequence: string; event: SystemEvent<CognitiveHumanTurnPayload> }[]> {
    if (
      !threadId ||
      threadId.length > 200 ||
      !/^(0|[1-9][0-9]*)$/.test(after) ||
      after.length > 19 ||
      BigInt(after) > 9223372036854775807n ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100
    )
      throw Error("HUMAN_JOURNAL_QUERY_INVALID");
    await this.context.assertAuthorized(identity);
    const rows = await this.db.rawQuery<{ sequence: string; event_id: string; event: SystemEvent }>(
      `SELECT e.sequence::text,e.event_id,e.event FROM cognition_v2_events e
       WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.turn.admitted'
       AND e.event->>'owner'=$2 AND e.event->>'actorId'=$3 AND e.event->'payload'->>'threadId'=$4
       AND EXISTS (SELECT 1 FROM cognition_v2_chat_runs runs WHERE runs.tenant=e.tenant AND runs.actor=$3 AND runs.input_event_id=e.event_id)
       AND e.sequence>$5::bigint AND NOT EXISTS (
         SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=e.tenant AND r.source=e.event_id)
       ORDER BY e.sequence LIMIT $6`,
      [identity.tenantId, identity.owner, identity.actorId, threadId, after, limit],
    );
    const result = [];
    for (const row of rows) {
      if (row.event_id !== row.event.id || (await this.context.projections.revoked(identity.tenantId, row.event_id)))
        throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
      const bound = await this.resolve(identity, threadId, row.event_id);
      if (!bound || digest(bound) !== digest(this.boundEvent(identity, row.event, threadId)))
        throw Error("HUMAN_JOURNAL_EVIDENCE_UNAVAILABLE");
      result.push({ sequence: row.sequence, event: bound });
    }
    await this.context.assertAuthorized(identity);
    return result;
  }
}
