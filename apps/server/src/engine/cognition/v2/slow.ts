import type { OperationProposal } from "../../../../../../packages/domain/src/operation-proposal.ts";
// C07_ASYNC_SLOW_V2: durable jobs; model work is outside projection transactions.
import { matchesSlowDraft, operationDraftSchema, type OperationDraft } from "../../authority/slow-proposals.ts";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { cognitiveIdentitySchema, cognitiveRefSchema, slowOutputSchema, classificationV2Schema, cognitiveRecordSchema,
  type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { backgroundFailure } from "../../../log.ts";
import { payloadSchemas } from "../../events/schemas.ts";
import type { SystemEvent } from "../../events/types.ts";
import type { Store } from "../../../db.ts";
import { DurableEventSink, digest } from "./storage.ts";
import type { ContextServingFacade } from "./context.ts";
import { RuntimeOutcomeProjector } from "./runtime-outcome.ts";
import { CognitiveGraphQuery } from "./graph.ts";
import { InferenceLane } from "./inference.ts";
import { CardOntologyService } from "../chromatic/card-ontology.ts";
import { cognitiveSkillCatalog, cognitiveSkillCatalogDigest } from "./longitudinal/selector.ts";
import { candidateDeltaFromCard } from "./longitudinal/proposal.ts";
function boundSlowContextDigest(input: SlowInput, context: NonNullable<SlowInferenceInput["context"]>) {
  return digest({ input, context });
}
const jobInput = z.strictObject({ identity: cognitiveIdentitySchema, prompt: z.string().min(1).max(4000),
  origin: z.strictObject({ threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200), inputEventId: z.string().min(1).max(200) }).optional(),
  skill: z.strictObject({id:z.string().min(1).max(40),version:z.literal("1.0.0"),catalogDigest:z.string().regex(/^[a-f0-9]{64}$/)}).optional(),
  evidence: z.array(cognitiveRefSchema).min(1).max(30) }).refine((j) => j.evidence.every((e) => e.tenantId === j.identity.tenantId), "cross-tenant evidence");
/** SLOW_VE_LO_SABIDO_V1 - notes already in force, numbered so the model never writes an identifier. They are not evidence. */
export interface KnownNote { n: number; title: string; body: string; noted: string }
const KNOWN_NOTES = 8;
const changesSchema = z.array(z.object({ note: z.number().int().positive(), relation: z.enum(["precisa", "discute", "sustituye"]) })).max(20);
/** How soon it matters, from the date the text itself gives. Without a date there is no urgency. */
export function urgencyOf(deadline: string | undefined, now: number): number {
  const days = deadline ? (Date.parse(deadline) - now) / 86400000 : Number.NaN;
  return Number.isNaN(days) || days < -1 ? 0 : days <= 1 ? 1 : days <= 7 ? .7 : days <= 30 ? .4 : .2;
}
const SUPPORT = { none: 0, indirect: .5, direct: .8, corroborated: 1 } as const;
/** SLOW_CITA_DE_MAS_V1 - the estimate may quote another turn it was given that the note itself does not rest on. That
 * quote is dropped, not the note. A reference it was never given is left there, and annotating it fails. */
function anchored<T extends { evidenceRefs: SlowInput["evidence"] }>(ontology: T | undefined, evidence: SlowInput["evidence"], given: SlowInput["evidence"]): T | undefined {
  if (!ontology) return ontology;
  const among = (refs: SlowInput["evidence"], r: SlowInput["evidence"][number]) => refs.some((e) => digest(e) === digest(r));
  const refs = ontology.evidenceRefs.filter((r) => among(evidence, r) || !among(given, r));
  return { ...ontology, evidenceRefs: refs.length ? refs : evidence };
}
const deliberationOutputSchema = slowOutputSchema.extend({ proposals: z.array(operationDraftSchema).max(3).optional() });
export type SlowInput = z.infer<typeof jobInput>;
export type SlowCapabilityTarget = { kind?: "capability"; id: string; contractDigest: string };
export type SlowSopTarget = { kind: "sop"; id: string; version: number; contractDigest: string; name?: string };
export type SlowCatalogTarget = SlowCapabilityTarget | SlowSopTarget;
/** SEPARA_CATALOGO_SLOW_V1 - no mezcla digests de capacidad con SOP. */
export function splitSlowCatalog(catalog: readonly SlowCatalogTarget[] | undefined,
  allowResponseEdit: boolean): { capabilities: { id: string; contractDigest: string }[]; sops: { id: string; version: number; contractDigest: string; name?: string }[] } {
  const capabilities: { id: string; contractDigest: string }[] = [];
  const sops: { id: string; version: number; contractDigest: string; name?: string }[] = [];
  for (const target of catalog ?? []) {
    if (target.kind === "sop") {
      sops.push({ id: target.id, version: target.version, contractDigest: target.contractDigest,
        ...(target.name ? { name: target.name } : {}) });
      continue;
    }
    if (target.id === "response_edit" && !allowResponseEdit) continue;
    capabilities.push({ id: target.id, contractDigest: target.contractDigest });
  }
  return { capabilities, sops };
}
export type SlowInferenceInput = SlowInput & { capabilities?: { id: string; contractDigest: string }[]; sops?: { id: string; version: number; contractDigest: string; name?: string }[]; context?: { id: string; body: string; epistemic: string }[]; contextDigest?: string; waiting?: { id: string; about: string }[]; known?: KnownNote[] };
export interface SlowProvider { infer(input: SlowInferenceInput, signal: AbortSignal, onUsage?: import("./provider.ts").UsageObserver, models?: readonly import("../../../llm-config.ts").LaneProfile[]): Promise<unknown> }
export interface SemanticEvaluationContext {
  identity: CognitiveIdentity; evidence: SlowInput["evidence"]; contextDigest: string; operationId?: string;
  origin?: SlowInput["origin"];
  ontologyId: "agntiapro.cards"; ontologyVersion: "1.0.0";
}
export interface SemanticClassifier {
  classify(body: string, signal: AbortSignal, context?: SemanticEvaluationContext): Promise<unknown>;
  reconcileEgress?(tenant: string): Promise<number>;
  /** Bounded wait for a remote classifier. Slow is off the chat path; the default stays 500 ms. */
  readonly timeoutMs?: number;
}
export class RulesClassifier implements SemanticClassifier {
  async classify(body: string) {
    const labels: ("risk" | "question" | "summary" | "uncertain")[] = [];
    if (/riesgo|risk/iu.test(body)) labels.push("risk");
    if (/\?/u.test(body)) labels.push("question");
    if (!labels.length) labels.push("summary");
    return classificationV2Schema.parse({ classifier: "rules", version: "1", labels, uncertainty: 1, review: "proposed" });
  }
}
export class SlowCognitionQueue {
  /** Optional revision-aware check. Until installed, editorial effects are denied. */
  verifyResponseEditDraft?: (identity: CognitiveIdentity, input: SlowInput, draft: OperationDraft) => Promise<boolean>;
  operationCatalog?: (identity: CognitiveIdentity) => Promise<SlowCatalogTarget[]>;
  capture?: (identity: CognitiveIdentity, input: { operationId: string; content: string; createdAt: string; epistemic: string; correlationId?: string }) => Promise<{ id: string }>;
  verifyOrigin?: (identity: CognitiveIdentity, origin: NonNullable<SlowInput["origin"]>) => Promise<boolean>;
  /** VISTAS_CHAT_V4 - dentro de este mismo trabajo, Slow puede ordenar lo ya preparado para la espera. */
  waiting?: import("../../views/waiting-cards.ts").WaitingOrder;
  /** MEMORIA_QUE_MADURA_V1 - what two notes disagree on waits here for the person. */
  doubts?: import("./doubts.ts").MemoryDoubts;
  readonly lane: InferenceLane;
  readonly ontology: CardOntologyService;
  constructor(readonly db: Store, readonly sink: DurableEventSink, readonly context: ContextServingFacade,
    readonly provider: SlowProvider, readonly classifier: SemanticClassifier = new RulesClassifier(),
    readonly clock = () => Date.now()) {
    this.lane = new InferenceLane(db, "slow", 2, 45000, 100);
    this.ontology = new CardOntologyService(db);
  }
  private async emit(input: SlowInput, id: string, state: "queued" | "running" | "completed" | "failed" | "cancelled", suffix: string) {
    const event: SystemEvent = { id: digest([id, suffix]), tenantId: input.identity.tenantId, owner: input.identity.actorId,
      type: "cognition.v2.slow.status", schemaVersion: "1.0", emittedAt: new Date(this.clock()).toISOString(),
      ...(input.origin ? { correlationId: input.origin.inputEventId } : {}),
      source: { kind: "system", id: "slow-v2" }, payload: { jobId: id, state, receiptId: digest([id, suffix]) } };
    payloadSchemas[event.type].parse(event.payload); await this.sink.write(event);
  }
  async enqueue(raw: SlowInput, key: string): Promise<{ id: string; state: string }> {
    const input = jobInput.parse(raw); await this.context.assertAuthorized(input.identity);
    if(input.skill && (!input.origin || input.skill.catalogDigest!==cognitiveSkillCatalogDigest ||
      !cognitiveSkillCatalog.some(s=>s.id===input.skill?.id && s.version===input.skill?.version)))throw Error("SLOW_SKILL_BINDING_INVALID");
    if (input.origin && (!this.verifyOrigin || !await this.verifyOrigin(input.identity, input.origin))) throw Error("SLOW_ORIGIN_DENIED");
    for (const ref of input.evidence) {
      if (ref.kind !== "card" && ref.kind !== "memory" && ref.kind !== "event") throw Error("UNRESOLVABLE_EVIDENCE");
      if (!await this.context.resolveInferenceEvidence(input.identity, ref)) throw Error("EVIDENCE_DENIED");
    }
    await this.ontology.install();
    const id = digest([input.identity.tenantId, input.identity.actorId, key]);
    return this.db.transaction(async () => {
      const rows = await this.db.rawQuery(`INSERT INTO cognition_v2_slow_jobs(tenant,id,actor,data,state,next_at)
        VALUES($1,$2,$3,$4::jsonb,'queued',$5) ON CONFLICT DO NOTHING RETURNING id`,
        [input.identity.tenantId, id, input.identity.actorId, JSON.stringify(input), new Date(this.clock()).toISOString()]);
      const [job] = await this.db.rawQuery<{ data: SlowInput; state: string }>(`SELECT data,state FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=$2`, [input.identity.tenantId, id]);
      if (digest(job.data) !== digest(input)) throw Error("IDEMPOTENCY_CONFLICT");
      if (input.origin && (!this.verifyOrigin || !await this.verifyOrigin(input.identity, input.origin))) throw Error("SLOW_ORIGIN_DENIED");
      if (rows.length) await this.emit(input, id, "queued", "accepted");
      return { id, state: job.state };
    });
  }
  async readOrigin(identity: CognitiveIdentity, origin: NonNullable<SlowInput["origin"]>) {
    await this.context.assertAuthorized(identity);
    if (!this.verifyOrigin || !await this.verifyOrigin(identity, origin)) throw Error("SLOW_ORIGIN_DENIED");
    const rows = await this.db.rawQuery<{ id: string; state: string; data: SlowInput; output: unknown; output_digest:string|null; output_context_digest:string|null }>(
      `SELECT id,state,data,output,output_digest,output_context_digest FROM cognition_v2_slow_jobs
        WHERE tenant=$1 AND actor=$2 AND data->'origin'=$3::jsonb ORDER BY id LIMIT 21`,
      [identity.tenantId, identity.actorId, JSON.stringify(origin)]);
    const jobs = [];
    let incomplete = false;
    for (const row of rows.slice(0, 20)) {
      const parsed = jobInput.safeParse(row.data);
      if (!parsed.success || parsed.data.identity.tenantId !== identity.tenantId ||
          parsed.data.identity.actorId !== identity.actorId || parsed.data.identity.owner !== identity.owner ||
          digest(parsed.data.origin) !== digest(origin) ||
          parsed.data.identity.policyRevision !== identity.policyRevision) { incomplete=true; continue; }
      if (!["queued","running","completed","failed","cancelled"].includes(row.state)) { incomplete=true; continue; }
      const context: NonNullable<SlowInferenceInput["context"]> = [];
      let available = true;
      for (const ref of parsed.data.evidence) {
        const source=await this.context.resolveInferenceEvidence(identity, ref);
        if (!source) { available = false; break; }
        context.push({id:source.id,body:source.body,epistemic:source.epistemic});
      }
      if (!available) { incomplete=true; continue; }
      const output = row.state === "completed" && row.output_digest && digest(row.output) === row.output_digest &&
        row.output_context_digest===boundSlowContextDigest(parsed.data,context) ? deliberationOutputSchema.safeParse(row.output) : null;
      const eventId = digest([row.id, "record"]);
      const [published] = await this.db.rawQuery<{ event: SystemEvent }>(
        `SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2
          AND event->>'owner'=$3 AND event->>'correlationId'=$4
          AND event->>'type'='cognition.v2.record.proposed'`,
        [identity.tenantId, eventId, identity.actorId, origin.inputEventId]);
      const record = cognitiveRecordSchema.safeParse(published?.event.payload && (published.event.payload as { record?: unknown }).record);
      let capture: { proposalEventId: string; cardId: string; thoughtId: string } | null = null;
      if (row.state === "completed" && output?.success && record.success && record.data.tenantId === identity.tenantId &&
          record.data.id === `slow:${row.id}` && record.data.sourceEventId === row.id &&
          published?.event.id === eventId && published.event.tenantId === identity.tenantId && published.event.source?.kind === "system" && published.event.source.id === "slow-v2" &&
          record.data.title === output.data.title && record.data.body === output.data.body && record.data.epistemic === output.data.epistemic &&
          digest(record.data.inferenceDependencies) === digest(parsed.data.evidence) &&
          record.data.visibility.ownerActorId === identity.actorId &&
          record.data.visibility.policyRevision === identity.policyRevision &&
          !await this.context.projections.revoked(identity.tenantId, eventId) &&
          !await this.context.projections.revoked(identity.tenantId, record.data.id)) {
        const thought = record.data.evidence.find(ref => ref.kind === "thought" && ref.tenantId === identity.tenantId);
        if (thought && !await this.context.projections.revoked(identity.tenantId, thought.id)) {
          const [stored] = await this.db.rawQuery<{ data: { tenantId?: string; owner?: string } }>(
            `SELECT data FROM records WHERE owner=$1 AND kind='cognitive-thoughts' AND id=$2`,
            [identity.tenantId, thought.id]);
          if (stored?.data.tenantId === identity.tenantId && stored.data.owner === identity.owner)
            capture = { proposalEventId: eventId, cardId: record.data.id, thoughtId: thought.id };
        }
      }
      const graph = capture ? await new CognitiveGraphQuery(this.context).neighbors(identity, capture.cardId, 1) : null;
      const root = graph?.nodes.find(node => node.id === capture?.cardId);
      const projection = root && root.sourceEventId === row.id && graph ? {
        cardId: root.id, revision: root.revision, neighborCount: graph.nodes.length - 1,
        edgeCount: graph.edges.length, truncated: graph.truncated,
      } : null;
      let runtimeReceipt: { id: string; state: "completed" | "failed" | "cancelled"; outcomeCardId: string; projected: boolean } | null = null;
      if (row.state === "completed" || row.state === "failed" || row.state === "cancelled") {
        const receiptId = digest([row.id, row.state]);
        const [receipt] = await this.db.rawQuery<{ event: SystemEvent }>(
          `SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2
            AND event->>'owner'=$3 AND event->>'correlationId'=$4`,
          [identity.tenantId, receiptId, identity.actorId, origin.inputEventId]);
        if (receipt && !await this.context.projections.revoked(identity.tenantId, receiptId)) {
          const outcome = await new RuntimeOutcomeProjector(this.db).fromSlowReceipt(receipt.event);
          if (!await this.context.projections.revoked(identity.tenantId, outcome.id)) {
            const projected = await this.context.resolve(identity, outcome.id, outcome.revision);
            runtimeReceipt = { id: receiptId, state: row.state, outcomeCardId: outcome.id,
              projected: Boolean(projected && digest(projected) === digest(outcome)) };
          }
        }
      }
      jobs.push({ runtimeReceipt, projection, capture, id: row.id, state: row.state as "queued" | "running" | "completed" | "failed" | "cancelled",
        proposalDigest: output?.success ? digest(output.data) : null });
    }
    if (!await this.verifyOrigin(identity, origin)) throw Error("SLOW_ORIGIN_DENIED");
    await this.context.assertAuthorized(identity);
    const auditTypes = ["kernel.thought.action","kernel.thought.critic","kernel.turn.opened","verification.disagreement","policy.denied","state.transition_denied"] as const;
    const auditRows = await this.db.rawQuery<{ event: SystemEvent; sequence: string }>(
      `SELECT event,sequence FROM cognition_v2_events WHERE tenant=$1 AND event->>'owner'=$2
        AND event->>'correlationId'=$3 AND event->>'type'=ANY($4::text[])
        ORDER BY sequence LIMIT 101`, [identity.tenantId, identity.actorId, origin.inputEventId, auditTypes]);
    const kernelEvents = [];
    let kernelIncomplete = false;
    for (const { event, sequence } of auditRows.slice(0,100)) {
      const type = auditTypes.find(allowed => allowed === event.type);
      if (event.tenantId !== identity.tenantId || event.owner !== identity.actorId ||
          event.correlationId !== origin.inputEventId || !type ||
          await this.context.projections.revoked(identity.tenantId,event.id)) { kernelIncomplete=true; continue; }
      kernelEvents.push({ id: event.id, type, sequence: String(sequence), emittedAt: event.emittedAt });
    }
    if (!await this.verifyOrigin(identity, origin)) throw Error("SLOW_ORIGIN_DENIED");
    await this.context.assertAuthorized(identity);
    return { jobs, truncated: rows.length > 20 || incomplete, kernelEvents, kernelEventsTruncated: auditRows.length > 100 || kernelIncomplete };
  }
  /** Read-only handoff. No role, authority, or execution granted by Slow. */
  async readOperationDrafts(identity: CognitiveIdentity, origin: NonNullable<SlowInput["origin"]>): Promise<{ jobId: string; drafts: OperationDraft[]; authorizedEvidence: SlowInput["evidence"] }[]> {
    const closure = await this.readOrigin(identity, origin);
    if (closure.truncated) throw Error("SLOW_CLOSURE_INCOMPLETE");
    const result: { jobId: string; drafts: OperationDraft[]; authorizedEvidence: SlowInput["evidence"] }[] = [];
    for (const job of closure.jobs) {
      if (job.state !== "completed" || !job.capture || !job.runtimeReceipt?.projected || !job.proposalDigest) continue;
      const [row] = await this.db.rawQuery<{output: unknown; data: unknown}>(`SELECT output,data FROM cognition_v2_slow_jobs WHERE tenant=$1 AND actor=$2 AND id=$3 AND state='completed'`, [identity.tenantId,identity.actorId,job.id]);
      const output = deliberationOutputSchema.parse(row?.output);
      if (digest(output) !== job.proposalDigest) throw Error("SLOW_OUTPUT_BINDING_CHANGED");
      const drafts = output.proposals ?? [];
      for (const draft of drafts) {
        if (draft.target.kind === "capability" && draft.target.capabilityId === "response_edit" &&
            !await this.verifyResponseEditDraft?.(identity, jobInput.parse(row?.data), draft))
          throw Error("RESPONSE_EDIT_EVIDENCE_DENIED");
      }
      for (const draft of drafts) for (const ref of draft.evidence) {
        if (!output.evidence.some(e => digest(e) === digest(ref)) || !await this.context.resolveInferenceEvidence(identity, ref)) throw Error("EVIDENCE_REVOKED");
      }
      if (drafts.length) result.push({ jobId: job.id, drafts, authorizedEvidence: output.evidence });
    }
    await this.context.assertAuthorized(identity);
    if (!this.verifyOrigin || !await this.verifyOrigin(identity,origin)) throw Error("SLOW_ORIGIN_DENIED");
    return result;
  }
  async verifiesPublishedProposal(proposal: OperationProposal): Promise<boolean> {
    const { proposer, tenantId } = proposal;
    if (proposer.kind !== "slow") return false;
    const [row] = await this.db.rawQuery<{ data: unknown }>(`SELECT data FROM cognition_v2_slow_jobs
      WHERE tenant=$1 AND id=$2 AND actor=$3 AND state='completed'`, [tenantId, proposer.jobId, proposer.actorId]);
    const input = jobInput.safeParse(row?.data);
    if (!input.success || !input.data.origin || input.data.identity.tenantId !== tenantId ||
        input.data.identity.actorId !== proposer.actorId) return false;
    try {
      const job = (await this.readOperationDrafts(input.data.identity, input.data.origin))
        .find(candidate => candidate.jobId === proposer.jobId);
      return Boolean(job && matchesSlowDraft(proposal, job.drafts, input.data.origin));
    } catch {
      return false;
    }
  }
  /** SLOW_AL_KERNEL_V1 - set by the composition: takes the drafts of one completed job to the authority gate.
   * null: nobody has said yet in whose role they would run; they wait without using up attempts. */
  submitDrafts?: (identity: CognitiveIdentity, origin: NonNullable<SlowInput["origin"]>, jobId: string) => Promise<readonly unknown[] | null>;
  /** One completed job with drafts, to the kernel. It uses no model and grants nothing: the gate decides, and a person approves.
   * A crash in between repeats it, and the gate answers the same decision. True when it delivered one. */
  async deliverProposals(tenant: string): Promise<boolean> {
    if (!this.submitDrafts) return false;
    const now = this.clock();
    const [job] = await this.db.rawQuery<{ id: string; data: unknown; proposals_attempts: number }>(`UPDATE cognition_v2_slow_jobs
      SET proposals_attempts=proposals_attempts+1,proposals_next_at=$2::timestamptz+LEAST(3600,2*power(2,proposals_attempts))*interval '1 second'
      WHERE tenant=$1 AND id=(SELECT id FROM cognition_v2_slow_jobs WHERE tenant=$1 AND state='completed' AND proposals_state IS NULL
        AND jsonb_typeof(output->'proposals')='array' AND output->'proposals'<>'[]'::jsonb AND data->'origin' IS NOT NULL
        AND (proposals_next_at IS NULL OR proposals_next_at<=$2::timestamptz) ORDER BY proposals_next_at NULLS FIRST,id FOR UPDATE SKIP LOCKED LIMIT 1)
      RETURNING id,data,proposals_attempts`, [tenant, new Date(now).toISOString()]);
    if (!job) return false;
    try {
      const input = jobInput.parse(job.data);
      if (input.identity.tenantId !== tenant || !input.origin) throw Error("SLOW_PROPOSAL_SCOPE_INVALID");
      if (!await this.submitDrafts(input.identity, input.origin, job.id)) {
        await this.db.rawQuery("UPDATE cognition_v2_slow_jobs SET proposals_attempts=0,proposals_next_at=$3 WHERE tenant=$1 AND id=$2",
          [tenant, job.id, new Date(now + 3_600_000).toISOString()]);
        return false;
      }
      await this.db.rawQuery("UPDATE cognition_v2_slow_jobs SET proposals_state='sent',proposals_next_at=NULL WHERE tenant=$1 AND id=$2", [tenant, job.id]);
      return true;
    } catch (error) {
      // Its card may not be projected yet, or its evidence was withdrawn: it is tried again for some hours, then stays recorded as failed.
      if (Number(job.proposals_attempts) >= 12) {
        await this.db.rawQuery("UPDATE cognition_v2_slow_jobs SET proposals_state='failed',proposals_next_at=NULL WHERE tenant=$1 AND id=$2", [tenant, job.id]);
        backgroundFailure("slow proposals to kernel", error);
      }
      return false;
    }
  }

  async cancel(identity: CognitiveIdentity, id: string): Promise<boolean> {
    await this.context.assertAuthorized(identity);
    return this.db.transaction(async () => {
      const [job] = await this.db.rawQuery<{ data: SlowInput }>(`UPDATE cognition_v2_slow_jobs SET state='cancelled',fence=fence+1
        WHERE tenant=$1 AND id=$2 AND actor=$3 AND state IN ('queued','running') RETURNING data`, [identity.tenantId, id, identity.actorId]);
      if (job) await this.emit(job.data, id, "cancelled", "cancelled");
      return Boolean(job);
    });
  }
  async tick(tenant: string, shutdown?: AbortSignal): Promise<boolean> {
    if (shutdown?.aborted) return false;
    const job = await this.db.transaction(async () => {
      if (shutdown?.aborted) return undefined;
      // Exhausted abandoned jobs must reach an auditable terminal state.
      const exhausted = await this.db.rawQuery<{ id: string; data: SlowInput }>(`UPDATE cognition_v2_slow_jobs SET state='failed',failure_code='LEASE_ATTEMPTS_EXHAUSTED' WHERE tenant=$1 AND attempts>=5 AND lease_until<=$2 AND state='running' RETURNING id,data`, [tenant, new Date(this.clock()).toISOString()]);
      for (const failed of exhausted) await this.emit(failed.data, failed.id, "failed", "failed");
      if (shutdown?.aborted) return undefined;
      const [claimed] = await this.db.rawQuery<{ id: string; data: SlowInput; fence: string; attempts: number; output: unknown; output_context_digest:string|null; output_digest:string|null }>(
        `UPDATE cognition_v2_slow_jobs SET state='running',fence=fence+1,attempts=attempts+1,lease_until=$3
        WHERE tenant=$1 AND id=(SELECT id FROM cognition_v2_slow_jobs WHERE tenant=$1 AND attempts<5
          AND ((state='queued' AND next_at<=$2) OR (state='running' AND lease_until<=$2)) ORDER BY next_at,id FOR UPDATE SKIP LOCKED LIMIT 1)
        RETURNING id,data,fence,attempts,output,output_context_digest,output_digest`, [tenant, new Date(this.clock()).toISOString(), new Date(this.clock() + 60000).toISOString()]);
      if (claimed) await this.emit(claimed.data, claimed.id, "running", `running:${claimed.fence}`);
      return claimed;
    });
    if (!job) return false;
    const cancellation = new AbortController();
    let checking = false, lastAuthorization = 0;
    const monitor = setInterval(() => {
      if (checking) return;
      checking = true;
      void this.db.rawQuery<{ state: string; fence: string }>(`SELECT state,fence FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=$2`, [tenant, job.id])
        .then(async ([r]) => {
          if (!r || r.state !== "running" || r.fence !== job.fence) { cancellation.abort(); return; }
          if (this.clock() - lastAuthorization >= 1000) {
            lastAuthorization = this.clock();
            await this.context.assertAuthorized(job.data.identity);
            if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity,job.data.origin))) cancellation.abort();
            for (const ref of job.data.evidence) if (!await this.context.resolveInferenceEvidence(job.data.identity, ref)) cancellation.abort();
          }
        })
        .catch(() => cancellation.abort()).finally(() => { checking = false; });
    }, 100);
    let waitingOrder: unknown;
    try {
      await this.context.assertAuthorized(job.data.identity);
      if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity, job.data.origin))) throw Error("SLOW_ORIGIN_DENIED");
      const preparedContext: NonNullable<SlowInferenceInput["context"]> = [];
      for (const ref of job.data.evidence) {
        const record = await this.context.resolveInferenceEvidence(job.data.identity, ref);
        if (!record) throw Error("EVIDENCE_REVOKED");
        preparedContext.push({ id: record.id, body: record.body, epistemic: record.epistemic });
      }
      if (Buffer.byteLength(JSON.stringify(preparedContext), "utf8") > 32000) throw Error("SLOW_CONTEXT_BUDGET");
      const contextDigest = boundSlowContextDigest(job.data,preparedContext);
      if (job.output !== null && job.output !== undefined &&
          (job.output_context_digest !== contextDigest || job.output_digest !== digest(job.output)))
        throw Error("SLOW_OUTPUT_BINDING_CHANGED");
      const raw = job.output ?? await this.lane.run(tenant, async (signal) => {
        await this.context.assertAuthorized(job.data.identity);
        for (const ref of job.data.evidence) if (!await this.context.resolveInferenceEvidence(job.data.identity, ref)) throw Error("EVIDENCE_REVOKED");
        if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity, job.data.origin))) throw Error("SLOW_ORIGIN_DENIED");
        signal.throwIfAborted();
        const catalog = await this.operationCatalog?.(job.data.identity);
        const { capabilities, sops } = splitSlowCatalog(catalog, Boolean(this.verifyResponseEditDraft));
        const { tenantId, actorId } = job.data.identity;
        const waiting = await this.waiting?.offer({ tenantId, owner: actorId }).catch(() => []);
        const known = job.data.origin ? await this.context.nearest(job.data.identity, preparedContext.map(c => c.body).join("\n").slice(0, 6000), KNOWN_NOTES, job.data.origin.inputEventId) : [];
        signal.throwIfAborted();
        const answer = await this.provider.infer({ ...job.data, context: preparedContext, contextDigest,
          ...(known.length ? { known: known.map((r, i) => ({ n: i + 1, title: r.title, body: r.body.slice(0, 500), noted: r.createdAt.slice(0, 10) })) } : {}),
          ...(capabilities.length ? { capabilities } : {}), ...(sops.length ? { sops } : {}),
          ...(waiting && waiting.length > 1 ? { waiting } : {}) }, signal);
        // The order is a hint outside the note: it is taken apart before the note is validated and saved.
        if (typeof answer !== "object" || answer === null) return answer;
        const { waiting: order, changes, ...note } = answer as Record<string, unknown>;
        if ("waiting" in answer) waitingOrder = order;
        // A wrong pointer loses the link, not the note.
        const seen = new Set<number>(), touched = (changesSchema.safeParse(changes).data ?? []).flatMap(({ note: n, relation }) => {
          const r = known[n - 1];
          // What the agent already wrote down from this same turn is the same fact, not another one that denies it.
          if (r?.evidence.some(e => e.id === job.data.origin?.inputEventId)) return [];
          if (!r || seen.has(n) || (r.kind !== "card" && r.kind !== "memory")) return [];
          seen.add(n);
          return [{ to: { tenantId, kind: r.kind, id: r.id, revision: r.revision }, relation }];
        }).slice(0, 3);
        return { ...note, ...(touched.length ? { changes: touched } : {}) };
      }, AbortSignal.any([cancellation.signal, ...(shutdown ? [shutdown] : [])]));
      const output = deliberationOutputSchema.parse(raw);
      if (Buffer.byteLength(JSON.stringify(raw), "utf8") > 32000) throw Error("SLOW_OUTPUT_BUDGET");
      // SLOW_EVIDENCE_BEFORE_RECEIPT_V1 (core-06 PS-01, L24): reject fabricated references before durable replay.
      if (output.evidence.some((r) => !job.data.evidence.some((e) => digest(e) === digest(r)))) throw Error("FABRICATED_EVIDENCE");
      // Persist validated output and its exact input binding together. No replay
      // of a legacy/unbound output, even when a worker lease expires.
      await this.context.assertAuthorized(job.data.identity);
      if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity,job.data.origin))) throw Error("SLOW_ORIGIN_DENIED");
      for (const ref of job.data.evidence) if (!await this.context.resolveInferenceEvidence(job.data.identity,ref)) throw Error("EVIDENCE_REVOKED");
      for (const draft of output.proposals ?? []) {
        if (!job.data.origin || draft.evidence.some(ref => !output.evidence.some(e => digest(e) === digest(ref)))) throw Error("FABRICATED_EVIDENCE");
        if (draft.target.kind === "capability" && draft.target.capabilityId === "response_edit" &&
            !await this.verifyResponseEditDraft?.(job.data.identity, job.data, draft)) throw Error("RESPONSE_EDIT_EVIDENCE_DENIED");
      }
      const outputDigest=digest(output);
      const saved = await this.db.rawQuery(`UPDATE cognition_v2_slow_jobs SET output=$4::jsonb,output_context_digest=$6,output_digest=$7 WHERE tenant=$1 AND id=$2 AND fence=$3 AND state='running' AND lease_until>$5 RETURNING id`,
        [tenant, job.id, job.fence, JSON.stringify(output), new Date(this.clock()).toISOString(),contextDigest,outputDigest]);
      if (!saved.length) throw Error("STALE_SLOW_FENCE");
      // Classification is optional and bounded; it never promotes factuality.
      const classifierMs = Math.min(Math.max(this.classifier.timeoutMs ?? 500, 100), 8000);
      let classification = await new RulesClassifier().classify(output.body);
      try {
        classification = classificationV2Schema.parse(await Promise.race([
          this.classifier.classify(output.body, AbortSignal.any([cancellation.signal, AbortSignal.timeout(classifierMs)]),
            { identity: job.data.identity, evidence: output.evidence, contextDigest, operationId: job.id,
              ...(job.data.origin && output.evidence.some(ref => ref.kind === "event") ? { origin: job.data.origin } : {}), ontologyId: "agntiapro.cards", ontologyVersion: "1.0.0" }),
          new Promise((_, reject) => { const t = setTimeout(() => reject(Error("CLASSIFIER_TIMEOUT")), classifierMs); t.unref(); }),
        ]));
        if (classification.ontology) {
          const proposal = classification.ontology;
          if ([...proposal.evidenceRefs, ...(proposal.targetGoalRef ? [proposal.targetGoalRef] : [])].some(r => !output.evidence.some(e => digest(e) === digest(r)))) throw Error("unanchored_evidence");
          if (proposal.contextDigest && proposal.contextDigest !== contextDigest) throw Error("context_mismatch");
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        classification = { ...await new RulesClassifier().classify(output.body), fallbackReason:
          message === "unanchored_evidence" || message === "context_mismatch" ? message : message === "CLASSIFIER_TIMEOUT" || message === "JEV_TIMEOUT" ? "timeout" : error instanceof z.ZodError ? "invalid_response" : "provider_error" };
      }
      const ontology = await this.ontology.annotate({ slow: anchored(output.ontology, output.evidence, job.data.evidence),
        evaluator: classification.ontology ? { proposal: classification.ontology, name: classification.classifier, version: classification.version } : undefined,
        evidence: output.evidence, contextDigest, evaluatedAt: new Date(this.clock()).toISOString() });
      await this.db.transaction(async () => {
        const [current] = await this.db.rawQuery<{ fence: string; state: string; valid: boolean }>(`SELECT fence,state,lease_until>$3 AS valid FROM cognition_v2_slow_jobs WHERE tenant=$1 AND id=$2 FOR UPDATE`, [tenant, job.id, new Date(this.clock()).toISOString()]);
        if (!current || current.state !== "running" || current.fence !== job.fence || !current.valid) throw Error("STALE_SLOW_FENCE");
        await this.context.assertAuthorized(job.data.identity);
        for (const ref of job.data.evidence) if (!await this.context.resolveInferenceEvidence(job.data.identity, ref)) throw Error("EVIDENCE_REVOKED");
        if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity,job.data.origin))) throw Error("SLOW_ORIGIN_DENIED");
        if (!this.capture) throw Error("KERNEL_CAPTURE_UNCONFIGURED");
        const createdAt = new Date(this.clock()).toISOString();
        const thought = await this.capture(job.data.identity, { operationId: job.id, content: output.body, createdAt, epistemic: output.epistemic, ...(job.data.origin ? { correlationId: job.data.origin.inputEventId } : {}) });
        const changes = output.changes ?? [], disputes = changes.some(c => c.relation !== "precisa");
        // NOTA_VACIA_V1 - si Slow mismo dice que no sabe nada, que apenas sirve y que no es nuevo, se archiva: consta, pero nadie la lee.
        const { relevance, novelty } = ontology.dimensions, empty = output.epistemic === "unknown" && relevance !== null && relevance <= .3 && novelty !== null && novelty <= .2 &&
          !changes.length && !output.proposals?.length;
        const record = cognitiveRecordSchema.parse({ schemaVersion: "2.0", id: `slow:${job.id}`, tenantId: tenant, revision: 1,
          kind: "card", title: output.title, body: output.body, epistemic: output.epistemic, evidence: [...output.evidence, { tenantId: tenant, kind: "thought", id: thought.id, revision: 1 }],
          inferenceDependencies: job.data.evidence,
          ...(changes.length ? { relations: changes.map(c => ({ relation: c.relation === "precisa" ? "supports" : "contradicts", to: c.to })) } : {}),
          sourceEventId: job.id, sourceRevision: 1, visibility: { tenantId: tenant, ownerActorId: job.data.identity.actorId,
            scope: "private", allowedActorIds: [], policyRevision: job.data.identity.policyRevision },
          // Its own estimate only orders the notes offered to Fast; it is not confidence nor authority.
          signals: { relevance: ontology.dimensions.relevance ?? .5, confidence: SUPPORT[ontology.dimensions.evidence_support ?? "none"], novelty: ontology.dimensions.novelty ?? .5,
            urgency: urgencyOf(ontology.dimensions.urgency?.deadlineAt, this.clock()), contradiction: disputes ? 1 : 0 }, classification, ontology, lifecycle: empty ? "expired" : "active", createdAt: new Date(this.clock()).toISOString() });
        if (job.data.origin && (!this.verifyOrigin || !await this.verifyOrigin(job.data.identity, job.data.origin))) throw Error("SLOW_ORIGIN_DENIED");
        const event: SystemEvent = { id: digest([job.id, "record"]), tenantId: tenant, owner: job.data.identity.actorId,
          type: "cognition.v2.record.proposed", schemaVersion: "1.0", emittedAt: record.createdAt,
          ...(job.data.origin ? { correlationId: job.data.origin.inputEventId } : {}),
          source: { kind: "system", id: "slow-v2" }, payload: { record } };
        payloadSchemas[event.type].parse(event.payload); await this.sink.write(event);
        for (const change of changes) if (change.relation !== "precisa") await this.doubts?.open(job.data.identity, change.to, record);
        // Persist an additive longitudinal proposal using the existing card/journal
        // contract. No separate store, new inference or anchor mutation.
        if(!empty && job.data.skill && job.data.origin && output.body.length<=4000){
          const [cursor]=await this.db.rawQuery<{sequence:string}>(
            "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'",[tenant]);
          const skill=job.data.skill;
          const scope={identity:job.data.identity,threadId:job.data.origin.threadId};
          const cardRef={tenantId:tenant,kind:"card" as const,id:record.id,revision:record.revision};
          const delta=candidateDeltaFromCard(scope,skill,output.body,[cardRef],String(cursor?.sequence??"0"),
            await Promise.all(changes.filter(c=>c.to.kind==="card").map(async c=>({to:c.to,relation:c.relation,stated:(await this.context.resolve(job.data.identity,c.to.id,c.to.revision))?.epistemic==="reported_fact"}))));
          const candidateBody=JSON.stringify({scope:{threadId:scope.threadId},delta,review:"proposed",authority:"none"});
          // A serialized optional delta must not invalidate an otherwise valid card.
          if(candidateBody.length<=16000){
          const candidate=cognitiveRecordSchema.parse({
            schemaVersion:"2.0",id:digest(["longitudinal-candidate-v1",job.id]),tenantId:tenant,revision:1,kind:"memory",memoryKind:"semantic",
            title:"Propuesta longitudinal",body:candidateBody,
            epistemic:output.epistemic,evidence:[cardRef],sourceEventId:record.id,sourceRevision:record.revision,
            visibility:record.visibility,signals:record.signals,lifecycle:"active",createdAt:record.createdAt
          });
          await this.sink.write({id:digest([candidate.id,"proposal"]),schemaVersion:"1.0",tenantId:tenant,owner:job.data.identity.actorId,
            type:"cognition.v2.record.proposed",emittedAt:candidate.createdAt,source:{kind:"system",id:"longitudinal-proposal-v1"},
            correlationId:job.data.origin.inputEventId,payload:{record:candidate}});
          }
        }
        await this.db.rawQuery(`UPDATE cognition_v2_slow_jobs SET state='completed',output=$3::jsonb,classification=$4::jsonb WHERE tenant=$1 AND id=$2`, [tenant, job.id, JSON.stringify(output), JSON.stringify(classification)]);
        await this.emit(job.data, job.id, "completed", "completed");
      });
      if (waitingOrder !== undefined) await this.waiting?.choose({ tenantId: job.data.identity.tenantId, owner: job.data.identity.actorId }, waitingOrder).catch(() => {});
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const terminal = error instanceof z.ZodError || error instanceof SyntaxError || ["FABRICATED_EVIDENCE", "SLOW_OUTPUT_BUDGET", "SLOW_CONTEXT_BUDGET", "KERNEL_CAPTURE_UNCONFIGURED", "EVIDENCE_REVOKED", "DENIED", "SLOW_ORIGIN_DENIED", "SLOW_OUTPUT_BINDING_CHANGED"].includes(message);
      const code = error instanceof z.ZodError || error instanceof SyntaxError ? "SLOW_INVALID_OUTPUT" : ["DENIED", "EVIDENCE_REVOKED", "FABRICATED_EVIDENCE", "INFERENCE_TIMEOUT", "INFERENCE_CANCELLED", "LANE_SATURATED", "LANE_BUDGET_EXHAUSTED", "STALE_SLOW_FENCE", "SLOW_CONTEXT_BUDGET", "KERNEL_CAPTURE_UNCONFIGURED", "SLOW_OUTPUT_BINDING_CHANGED", "SLOW_ORIGIN_DENIED",
        "UNANCHORED_ONTOLOGY_EVIDENCE", "PROVIDER_ERROR", "OUTPUT_TOO_LARGE", "INVALID_PROVIDER_EVENT", "SLOW_OUTPUT_BUDGET"].includes(message) ? message : "SLOW_EXECUTION_FAILED";
      // SLOW_WAIT_WITHOUT_ATTEMPT_V1 (core-06 PS-03, L23): admission pressure is not a failed inference.
      const waiting = !terminal && (message === "LANE_SATURATED" || message === "LANE_BUDGET_EXHAUSTED");
      const next = new Date(this.clock() + 1000 * 2 ** job.attempts);
      if (message === "LANE_BUDGET_EXHAUSTED") {
        next.setTime(this.clock());
        next.setUTCHours(24, 0, 0, 0);
      }
      const failed = terminal || (!waiting && job.attempts >= 5);
      await this.db.transaction(async () => {
        const rows = await this.db.rawQuery(`UPDATE cognition_v2_slow_jobs SET state=$4,next_at=$5,lease_until=NULL,failure_code=$6,attempts=attempts-$7
          WHERE tenant=$1 AND id=$2 AND fence=$3 AND state='running' RETURNING id`, [tenant, job.id, job.fence,
          failed ? "failed" : "queued", next.toISOString(), code, waiting ? 1 : 0]);
        if (rows.length && failed) await this.emit(job.data, job.id, "failed", "failed");
      });
    }
    finally { clearInterval(monitor); }
    return true;
  }
}
