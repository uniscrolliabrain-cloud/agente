import { toldInMemory } from "./receipt-kinds.ts";
import { AsyncLocalStorage } from "node:async_hooks";
import { professionalRagScopeSchema, professionalRagScopeDigest, type ProfessionalRagScope } from "./professional-rag-scope.ts";
// C06_C09_C10_CONTEXT_V2: authorized projection reads and durable delivery.
import { randomUUID } from "node:crypto";
import type { CognitiveIdentity, CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { cognitiveIdentitySchema, cognitiveRecordSchema, contextRequestV2Schema, deliveryAckV2Schema } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { CognitiveProjectionStore, digest, canonicalJson, FAMILY_WEIGHT, searchTerms, textHits, together } from "./storage.ts";
import type { LongitudinalMemory } from "./longitudinal/memory.ts";
import { RuntimeOutcomeProjector } from "./runtime-outcome.ts";
import { FeedbackScoring } from "../../feedback/scoring.ts";
// Direction-systems: client navigation is a proposal, never a principal.
import { z } from "zod";
import { currentTenantScope } from "../../../tenant-scope.ts";
const navigationId = z.string().min(1).max(200).regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/);
const navigationRevision = z.string().min(1).max(200).regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]*$/);
const navigationResource = z.strictObject({id: navigationId, revision: navigationRevision});
export const turnNavigationSchema = z.strictObject({
  surfaceId: navigationId, workspaceId: navigationId.optional(),
  sectionId: navigationId.optional(), exerciseId: navigationId.optional(),
  resource: navigationResource.optional(),
  selection: z.strictObject({resourceId:navigationId, revision:navigationRevision, blockId:navigationId}).optional(),
  pinnedSources: z.array(navigationResource).max(20).optional(),
}).superRefine((value, ctx) => {
  if (value.selection && (!value.resource || value.selection.resourceId !== value.resource.id ||
      value.selection.revision !== value.resource.revision))
    ctx.addIssue({code:"custom",message:"NAVIGATION_SELECTION_BINDING"});
});
export type TurnNavigation = z.infer<typeof turnNavigationSchema>;
export function parseTurnNavigation(state: unknown): TurnNavigation | undefined {
  if (typeof state !== "object" || state === null || !Object.hasOwn(state,"navigationContext")) return undefined;
  return turnNavigationSchema.parse((state as {navigationContext:unknown}).navigationContext);
}
export function assertTurnScope(identity: CognitiveIdentity): void {
  const scope = currentTenantScope();
  cognitiveIdentitySchema.parse(identity);
  if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId ||
      identity.owner !== identity.actorId || identity.purpose !== "chat")
    throw Error("TURN_CONTEXT_SCOPE_DENIED");
}
export interface AuthorizedTurnLocation {
  surfaceId: string; workspaceId?: string; sectionId?: string; exerciseId?: string;
  resource?: {id:string; revision:string};
}
export interface TurnLocationPort {
  // Must resolve the canonical route/catalog and current ACL; no client labels.
  resolve(identity:CognitiveIdentity, proposal:TurnNavigation):Promise<AuthorizedTurnLocation|null>;
}
export async function resolveTurnLocation(
  context:Pick<ContextServingFacade,"assertAuthorized">, identity:CognitiveIdentity,
  proposal:TurnNavigation, port:TurnLocationPort,
):Promise<AuthorizedTurnLocation|null> {
  assertTurnScope(identity);
  await context.assertAuthorized(identity);
  const resolved=await port.resolve(identity, structuredClone(proposal));
  await context.assertAuthorized(identity);
  if (!resolved) return null;
  const expected={surfaceId:proposal.surfaceId,workspaceId:proposal.workspaceId,
    sectionId:proposal.sectionId,exerciseId:proposal.exerciseId,resource:proposal.resource};
  if (digest(resolved)!==digest(expected)) throw Error("TURN_LOCATION_BINDING_MISMATCH");
  return structuredClone(resolved);
}

/** Shared scoring for the prepared snapshot and the attention view of its references. */
export function contextScorer(query: string, feedback:Readonly<Record<string,number>>={}): (record: Pick<CognitiveRecord,"title"|"body"|"signals"> & Partial<Pick<CognitiveRecord,"kind"|"memoryKind"|"ontology">>) => number {
  const hits = textHits(searchTerms(query));
  return (record) => {
    const { relevance, urgency, novelty } = record.signals;
    // Only the explicit operation reference of a receipt-derived memory can
    // bind legacy task feedback. Never interpret arbitrary card text as a key.
    let multiplier=1;
    if(record.kind==="memory" && ["episodic","procedural"].includes(record.memoryKind??"")){
      try {
        const body=JSON.parse(record.body);
        const key=body.source?.id;
        if(typeof key==="string" && ["task","sop"].includes(body.source?.kind) && Object.hasOwn(feedback,key)){
          const value=feedback[key];
          if(Number.isFinite(value))multiplier=Math.max(.5,Math.min(1.5,value));
        }
      }catch{/* non-receipt memories use neutral weighting */}
    }
    return (relevance * .5 + urgency * .3 + novelty * .2 +
      (FAMILY_WEIGHT[record.ontology?.family ?? ""] ?? 0) + hits(`${record.title} ${record.body}`))*multiplier;
  };
}
/** UNA_FRASE_UN_SITIO_V1 - the semantic copy and the longitudinal proposal of a card repeat its words. They take its place, not another. */
export function saidBy(record: CognitiveRecord): string {
  const card = record.memoryKind === "semantic" && record.evidence.length === 1 && record.evidence[0]!.kind === "card" ? record.evidence[0]!.id : undefined;
  return card ?? record.id;
}
/** Slow's own notice and receipt of having finished a note. They stay in the journal and in Mentes. */
export const isWorkSignal = (record: CognitiveRecord) => record.kind === "meta_hint" || record.runtimeOutcome?.scope === "slow_cognition_job";
const plazos = (d: NonNullable<CognitiveRecord["ontology"]>["dimensions"]) => {
  const due = d.urgency?.deadlineAt, until = d.freshness?.validUntil, horizon = d.business_impact?.horizonAt;
  return { ...(due ? { due: due.slice(0, 10) } : {}), ...(until ? { valid_until: until.slice(0, 10) } : {}), ...(horizon && horizon !== due ? { horizon: horizon.slice(0, 10) } : {}) };
};
/** CERTEZA_EN_CLARO_V1 - how sure each thing is, in words the agent can repeat. `epistemic` stays for the machine. */
const CERTEZA: Partial<Record<CognitiveRecord["epistemic"], string>> = {
  reported_fact: "lo dijo o lo confirmó la persona", verified_fact: "comprobado", inference: "se entendió de lo hablado; la persona no lo ha confirmado",
  hypothesis: "es una suposición", unknown: "no se sabe si es cierto", contradicted: "otra nota dice lo contrario" };
function certeza(record: CognitiveRecord): string | undefined {
  if (record.runtimeOutcome || (record.kind !== "card" && record.memoryKind !== "semantic")) return undefined;
  if (record.id.startsWith("rag:")) return "lo dice un documento";
  if (record.relations?.some((link) => link.relation === "contradicts")) return CERTEZA.contradicted;
  return CERTEZA[record.epistemic];
}
function renderRecord(record: CognitiveRecord): string {
  const sure = certeza(record);
  return canonicalJson({
    title: record.title,
    content: toldInMemory(record) ?? record.body,
    epistemic: record.epistemic,
    ...(sure ? { certainty: sure } : {}),
    // Hashes and scopes say nothing to the reader and used most of the budget; the record keeps them.
    basis: [...new Set(record.evidence.map(ref => ref.kind))].sort(),
    noted: record.createdAt.slice(0, 10),
    ...(record.ontology ? {
      ontology: {
        version: record.ontology.ontologyVersion,
        family: record.ontology.family,
        review: record.ontology.review,
        disputed: record.ontology.disputed,
        profile: record.ontology.profile,
      },
      // NOTAS_CON_PLAZO_V1 - until when it holds and when it is due; whoever answers knows today's date.
      ...plazos(record.ontology.dimensions),
    } : {}),
    ...(record.runtimeOutcome ? {
      ontology: {
        version: record.runtimeOutcome.ontologyVersion,
        family: "outcome",
        review: "runtime_receipt",
        scope: record.runtimeOutcome.scope,
      },
    } : {}),
  });
}

export interface CognitivePolicy {
  // Must revalidate current membership/policy, not trust claims from a prompt.
  authorize(identity: CognitiveIdentity, record?: CognitiveRecord): Promise<boolean>;
}
export interface ContextSnapshotV2 {
  schemaVersion: "2.0"; id: string; identity: CognitiveIdentity;
  refs: { id: string; revision: number; sourceEventId: string; kind?: "longitudinal" }[];
  segments: { refId: string; text: string; trust: "untrusted_data"; tokens: number }[];
  watermark: string; usedTokens: number; maxTokens: number; createdAt: string;
  expiresAt: string; digest: string; truncated: boolean;
  queryDigest?: string;
  maxRefs?: number;
  sourceGeneration?: string;
  /** Frozen, owner-scoped ranking inputs; never rendered as instructions. */
  feedbackWeights?: Record<string,number>;
  professionalScopeDigest?: string;
}
export class ContextServingFacade {
  private readonly professionalPass = new AsyncLocalStorage<{scope: ProfessionalRagScope; assertAuthorized: () => Promise<void>; pins?: readonly {sourceId:string;sourceVersion:string}[]}>();
  /** Server-side only. The caller must revalidate the publication and bindings. */
  async withProfessionalScope<T>(identity: CognitiveIdentity, rawScope: ProfessionalRagScope, verify: () => Promise<void>, work: () => Promise<T>, pins?: readonly {sourceId:string;sourceVersion:string}[]): Promise<T> {
    const scope = professionalRagScopeSchema.parse(rawScope);
    if (scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId || this.professionalPass.getStore()) throw Error("RAG_PROFESSIONAL_SCOPE");
    await this.assertAuthorized(identity);
    await verify();
    const result = await this.professionalPass.run({scope, assertAuthorized: verify, pins: pins?.map(pin=>({...pin}))}, work);
    await verify();
    await this.assertAuthorized(identity);
    return result;
  }
  currentProfessionalScope(identity: CognitiveIdentity) {
    const current = this.professionalPass.getStore();
    if (current && (current.scope.tenantId !== identity.tenantId || current.scope.actorId !== identity.actorId)) throw Error("RAG_PROFESSIONAL_SCOPE");
    return current;
  }
  private scopeDigest(identity: CognitiveIdentity) {
    const current = this.currentProfessionalScope(identity);
    return current ? professionalRagScopeDigest(current.scope) : undefined;
  }
  /** Journal adapter supplied by the runtime; completed receipts only. */
  completedHumanEvidence?: (identity: CognitiveIdentity, eventId: string, expected?: { threadId: string; runId: string }) => Promise<string | null>;
  constructor(readonly projections: CognitiveProjectionStore, readonly policy: CognitivePolicy,
    private readonly clock = () => Date.now(),
    // UTF-8 bytes is an intentionally conservative byte-level upper bound for
    // byte/BPE tokenizers, not a claim of exact provider tokenization.
    private readonly countTokens = (text: string) => Buffer.byteLength(text, "utf8"),
    // LONGITUDINAL_CONTEXT_V1 - memoria longitudinal montada. Opcional: sin ella
    // la atencion no inventa contexto narrativo, falla cerrado.
    private readonly longitudinal?: Pick<LongitudinalMemory, "context"> & Partial<Pick<LongitudinalMemory,"resolveSegment"|"resolveSource">>) {}
  /** A journal-bound projection is not evidence if its source was lost.
   * Legacy/direct imports without a projection event remain descriptive;
   * their separate provenance contracts are not upgraded by this check. */
  private async assertProjectionSource(identity: CognitiveIdentity, record: CognitiveRecord): Promise<void> {
    const db = this.projections.db;
    const [row] = await db.rawQuery<{ data: unknown; projection_event_id: string | null; sequence: string }>(
      "SELECT data,projection_event_id,sequence::text AS sequence FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 AND revision=$3",
      [identity.tenantId, record.id, record.revision]);
    if (!row || digest(row.data) !== digest(record)) throw Error("PROJECTION_SOURCE_CHANGED");
    if (record.runtimeOutcome && !await new RuntimeOutcomeProjector(db).validates(record))
      throw Error("PROJECTION_RECEIPT_UNAVAILABLE");
    if (!row.projection_event_id) return;
    const [source] = await db.rawQuery<{ event_id: string; event: { id: string; tenantId: string; type: string; payload: { record?: unknown } }; sequence: string }>(
      "SELECT event_id,event,sequence::text AS sequence FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",
      [identity.tenantId, row.projection_event_id]);
    if (!source || source.event_id !== row.projection_event_id || source.event?.id !== source.event_id ||
        source.event.tenantId !== identity.tenantId || source.sequence !== row.sequence ||
        await this.isRevoked(identity.tenantId, source.event_id))
      throw Error("PROJECTION_SOURCE_UNAVAILABLE");
    if (source.event.type === "cognition.v2.record.proposed") {
      if (digest(cognitiveRecordSchema.parse(source.event.payload.record)) !== digest(record))
        throw Error("PROJECTION_SOURCE_CHANGED");
    } else if (source.event.type !== "cognition.v2.slow.status" || record.sourceEventId !== source.event_id) {
      throw Error("PROJECTION_SOURCE_CHANGED");
    }
    for (const ref of [...record.evidence, ...(record.inferenceDependencies ?? [])]) {
      if (ref.kind !== "event") continue;
      const [event] = await db.rawQuery<{ event_id: string; event: { id: string; tenantId: string; owner: string } }>(
        "SELECT event_id,event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2", [identity.tenantId, ref.id]);
      if (ref.revision !== 1 || !event || event.event_id !== ref.id || event.event?.id !== ref.id ||
          event.event.tenantId !== identity.tenantId || event.event.owner !== identity.actorId)
        throw Error("PROJECTION_EVIDENCE_UNAVAILABLE");
    }
  }
  /** A snapshot watermark is a cursor receipt, not merely a number. */
  private async validWatermark(tenant: string, watermark: unknown): Promise<boolean> {
    if (typeof watermark !== "string" || !/^(0|[1-9][0-9]{0,18})$/.test(watermark) ||
        BigInt(watermark) > 9223372036854775807n) return false;
    const [row] = await this.projections.db.rawQuery<{ head: string; cursor: string; event_id: string | null; event: { id: string; tenantId: string } | null; status: string | null; digest: string | null }>(
      `SELECT COALESCE((SELECT sequence FROM cognition_v2_sequences WHERE tenant=$1),0)::text AS head,
        COALESCE((SELECT sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'),0)::text AS cursor,
        e.event_id,e.event,i.status,i.digest FROM (SELECT 1) AS base
        LEFT JOIN cognition_v2_events e ON e.tenant=$1 AND e.sequence=$2::bigint
        LEFT JOIN cognition_v2_inbox i ON i.tenant=e.tenant AND i.event_id=e.event_id AND i.consumer='cognitive-v2.1'`,
      [tenant, watermark]);
    if (!row || BigInt(row.cursor) > BigInt(row.head) || BigInt(row.cursor) < BigInt(watermark)) return false;
    return watermark === "0" || Boolean(row.event && row.event.id === row.event_id &&
      row.event.tenantId === tenant && row.status === "committed" && row.digest === digest(row.event));
  }
  async assertAuthorized(identity: CognitiveIdentity, record?: CognitiveRecord, seen = new Set<string>(), visiting = new Set<string>()): Promise<void> {
    cognitiveIdentitySchema.parse(identity);
    this.currentProfessionalScope(identity);
    if(record)record=cognitiveRecordSchema.parse(record);
    if (record && (record.tenantId !== identity.tenantId || record.visibility.tenantId !== identity.tenantId)) throw Error("DENIED");
    if (!(await this.policy.authorize(identity, record))) throw Error("DENIED");
    if (record) {
      const key=JSON.stringify([record.id,record.revision]);
      if(visiting.has(record.id))throw Error("EVIDENCE_GRAPH_CYCLE");
      if(seen.has(key))return;
      if(seen.size+visiting.size>=100)throw Error("EVIDENCE_GRAPH_BUDGET");
      visiting.add(record.id);
      const v = record.visibility;
      // ROL_NO_OCULTA_V1 - `identity` was just checked against the living membership. A new role does not hide the
      // person's own private notes; what they rest on (documents, parents) is checked below with today's permissions.
      if ((v.policyRevision !== identity.policyRevision && !(v.scope === "private" && v.ownerActorId === identity.actorId)) ||
        (v.scope === "private" && v.ownerActorId !== identity.actorId) ||
        (v.allowedActorIds.length > 0 && !v.allowedActorIds.includes(identity.actorId))) throw Error("DENIED");
      if (record.lifecycle !== "active" || (record.expiresAt && Date.parse(record.expiresAt) <= this.clock()) ||
        await this.isRevoked(record.tenantId, record.sourceEventId) || await this.isRevoked(record.tenantId, record.id)) throw Error("REVOKED");
      await this.assertProjectionSource(identity, record);
      for (const evidence of [...record.evidence, ...(record.inferenceDependencies ?? [])]) {
        if (await this.isRevoked(identity.tenantId, evidence.id)) throw Error("EVIDENCE_REVOKED");
        if(evidence.kind==="event"&&evidence.id.startsWith("human:")&&record.inferenceDependencies?.some(ref=>ref.kind==="event"&&ref.id===evidence.id)){
          if(!await this.resolveInferenceEvidence(identity,evidence))throw Error("EVIDENCE_UNAVAILABLE");
        }
        if (evidence.kind === "card" || evidence.kind === "memory") {
          const [parent] = await this.projections.db.rawQuery<{ data: CognitiveRecord }>(`SELECT data FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 ORDER BY revision DESC LIMIT 1`, [identity.tenantId, evidence.id]);
          if (!parent || parent.data.id!==evidence.id || parent.data.kind!==evidence.kind || parent.data.revision !== evidence.revision) throw Error("EVIDENCE_UNAVAILABLE");
          await this.assertAuthorized(identity, parent.data, seen,visiting);
        }
      }
      visiting.delete(record.id);seen.add(key);
    }
  }
  /** Pack narrativo autorizado. Revalida permiso antes y despues de leer. */
  async longitudinalContext(
    identity: CognitiveIdentity,
    options: { query?: string; budget?: number; limit?: number } = {},
  ) {
    if (!this.longitudinal) throw Error("LONGITUDINAL_MEMORY_NOT_MOUNTED");
    await this.assertAuthorized(identity);
    const pack = await this.longitudinal.context(identity, options);
    await this.assertAuthorized(identity);
    return pack;
  }

  /** Slow evidence is either an authorized projection or a bound, private human journal event.
   * Event content must be reconstructed from the verified longitudinal store. */
  async resolveInferenceEvidence(identity:CognitiveIdentity,ref:{tenantId:string;kind:string;id:string;revision:number},
    completedTurn?: { threadId: string; runId: string }):Promise<{id:string;body:string;epistemic:string}|null>{
    await this.assertAuthorized(identity);
    if(ref.tenantId!==identity.tenantId)return null;
    if(ref.kind==="card"||ref.kind==="memory"){
      const record=await this.resolve(identity,ref.id,ref.revision);
      return record&&record.kind===ref.kind?{id:record.id,body:record.id.startsWith("rag:")?`Documento «${record.title}»: ${record.body}`:record.body,epistemic:record.epistemic}:null;
    }
    if(ref.kind!=="event"||ref.revision!==1||!ref.id.startsWith("human:"))return null;
    if(!this.longitudinal?.resolveSegment){
      const text=await this.once(digest(["human-evidence",identity,ref.id,completedTurn??null]),async()=>this.completedHumanEvidence?.(identity,ref.id,completedTurn));
      if(!text?.trim()||Buffer.byteLength(text,"utf8")>16000)return null;
      await this.assertAuthorized(identity);
      if(await this.isRevoked(identity.tenantId,ref.id))return null;
      return {id:ref.id,body:text,epistemic:"untrusted_journal_excerpt"};
    }
    // Derived memories must bind to a completed human receipt even without an explicit origin.
    if(!await this.completedHumanEvidence?.(identity,ref.id,completedTurn))return null;
    if(await this.isRevoked(identity.tenantId,ref.id))return null;
    // Never infer source completeness from the first missing segment.
    const chunks=await this.longitudinal.resolveSource?.(identity,ref.id,16);
    if(!chunks?.length)return null;
    const body=JSON.stringify(chunks);
    if(Buffer.byteLength(body,"utf8")>16000)return null;
    await this.assertAuthorized(identity);
    if(await this.isRevoked(identity.tenantId,ref.id))return null;
    if(!await this.completedHumanEvidence?.(identity,ref.id,completedTurn))return null;
    return {id:ref.id,body,epistemic:"untrusted_journal_excerpt"};
  }

  /** SINGLE_PASS_V1 - one snapshot read checks many cards that share the same human, profile and
   * source turn. Inside that one read each of those facts is verified once; nothing survives
   * it, and the next read (there are several per turn) verifies them again. */
  private readonly pass = new AsyncLocalStorage<{ known: Map<string, Promise<unknown>>; open: boolean }>();
  /** One preparation, one read of each fact. */
  get inPass(): boolean { return this.pass.getStore()?.open === true; }
  once<T>(key: string, work: () => Promise<T>): Promise<T> {
    const pass = this.pass.getStore();
    if (!pass?.open) return work();
    let result = pass.known.get(key) as Promise<T> | undefined;
    if (!result) pass.known.set(key, result = work());
    return result;
  }
  /** TURN_PASS_V1 - preparing an answer asks the same facts hundreds of times: each is read once until
   * `close()`, which the turn calls before dispatch. From there on every pass reads the store again. */
  singlePass<T>(work: (close: () => void) => Promise<T>): Promise<T> {
    if (this.inPass) return work(() => {});
    const pass = { known: new Map<string, Promise<unknown>>(), open: true };
    return this.pass.run(pass, () => work(() => { pass.open = false; }));
  }
  /** Nothing remembered so far is used by `work`. */
  freshPass<T>(work: () => Promise<T>): Promise<T> { return this.pass.run({ known: new Map(), open: true }, work); }
  private isRevoked(tenant: string, source: string): Promise<boolean> {
    return this.once(JSON.stringify(["revoked", tenant, source]), () => this.projections.revoked(tenant, source));
  }
  async resolve(identity: CognitiveIdentity, id: string, revision?: number): Promise<CognitiveRecord | null> {
    await this.assertAuthorized(identity);
    // Query the latest revision directly. Never return a superseded historical
    // revision because a caller knows its old ID/revision.
    const [row] = await this.projections.db.rawQuery<{ data: CognitiveRecord }>(
      `SELECT data FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 ORDER BY revision DESC LIMIT 1`, [identity.tenantId, id]);
    if (row?.data.kind === "thought_ref") return null;
    if (!row || row.data.id!==id || (revision !== undefined && row.data.revision !== revision)) return null;
    try { await this.assertAuthorized(identity, row.data); return row.data; } catch { return null; }
  }
  /** RAG_HIBRIDA_V1 - fragments of this person's documents that mean what is asked. Set by composition; bounded in time and optional. */
  documentMeaning?: (identity: CognitiveIdentity, query: string) => Promise<{ sourceId: string; text: string; score: number }[]>;
  /** Notes in force of this person that talk about the same, from any conversation. For Slow: Fast has its own selection.
   * `upTo` is the turn being read: turns may be read late, and what was said after it is not something it changes. */
  async nearest(identity: CognitiveIdentity, text: string, limit: number, upTo?: string): Promise<CognitiveRecord[]> {
    await this.assertAuthorized(identity);
    const said = async (ids: string[]) => (await this.projections.db.rawQuery<{ at: string | null }>(
      "SELECT max((event->>'emittedAt')::timestamptz)::text AS at FROM cognition_v2_events WHERE tenant=$1 AND event_id=ANY($2::text[]) AND event->>'owner'=$3", [identity.tenantId, ids, identity.actorId]))[0]?.at;
    const turnAt = upTo ? await said([upTo]) : undefined;
    const hits = textHits(searchTerms(text)), out: CognitiveRecord[] = [];
    for (const r of await this.projections.latest(identity.tenantId, limit * 5, identity.actorId, { query: text, policyRevision: identity.policyRevision, now: new Date(this.clock()).toISOString(), publicOnly: true, excludeDocuments: true })) {
      if (out.length >= limit) break;
      if ((r.kind !== "card" && r.memoryKind !== "semantic") || isWorkSignal(r) || r.runtimeOutcome || saidBy(r) !== r.id || r.epistemic === "unknown" || hits(`${r.title} ${r.body}`) < 1) continue;
      try { await this.assertAuthorized(identity, r); } catch { continue; /* not theirs any more */ }
      if (turnAt) {
        const at = await said(r.evidence.filter((ref) => ref.kind === "event" && ref.id.startsWith("human:")).map((ref) => ref.id));
        if (Date.parse(at ?? r.createdAt) > Date.parse(turnAt)) continue;
      }
      out.push(r);
    }
    return out;
  }
  /** FRASE_CON_FECHA_V1 - their exact words, with the day they said them: without it "today" becomes "the other day". */
  private async excerpt(identity: CognitiveIdentity, bound: { text: string; sourceEventId: string }): Promise<string> {
    const said = await this.once(digest(["excerpt-day", identity.tenantId, bound.sourceEventId]), async () => (await this.projections.db.rawQuery<{ day: string | null }>(
      "SELECT left(event->>'emittedAt',10) AS day FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2", [identity.tenantId, bound.sourceEventId]))[0]?.day);
    return canonicalJson({ kind: "longitudinal_excerpt", content: bound.text, sourceEventId: bound.sourceEventId, ...(said ? { said } : {}) });
  }
  private async meaningOf(identity: CognitiveIdentity, query: string) {
    if (!this.documentMeaning || !searchTerms(query).exact.length) return [];
    // Nobody waits for a model when there are no documents to look into.
    const [some] = await this.projections.db.rawQuery("SELECT id FROM cognition_v2_rag_refs WHERE tenant=$1 AND actor=$2 LIMIT 1", [identity.tenantId, identity.actorId]);
    return some ? this.documentMeaning(identity, query).catch(() => []) : [];
  }
  private async sourceGeneration(tenant: string): Promise<string> {
    const [row] = await this.projections.db.rawQuery<{ version: string }>(
      // Preparing a document in the background must not interrupt a turn that is choosing its
      // context: an added fragment invalidates nothing, and every chosen one is revalidated.
      `SELECT (SELECT count(*) FROM cognition_v2_objects WHERE tenant=$1 AND id NOT LIKE 'rag:%')::text || ':' ||
              (SELECT count(*) FROM cognition_v2_revocations WHERE tenant=$1)::text AS version`, [tenant]);
    return row.version;
  }
  async getSnapshot(identity: CognitiveIdentity, options: { query: string; question?: string | undefined; maxTokens: number; maxRefs: number }): Promise<ContextSnapshotV2> {
    await this.currentProfessionalScope(identity)?.assertAuthorized();
    const snapshot = await this.singlePass(() => this.selectSnapshot(identity, options));
    await this.currentProfessionalScope(identity)?.assertAuthorized();
    await this.assertAuthorized(identity);
    return snapshot;
  }
  private async selectSnapshot(identity: CognitiveIdentity, options: { query: string; question?: string | undefined; maxTokens: number; maxRefs: number }): Promise<ContextSnapshotV2> {
    options = contextRequestV2Schema.parse(options);
    await this.assertAuthorized(identity);
    const sourceGeneration = await this.sourceGeneration(identity.tenantId);
    const records = await this.projections.latest(identity.tenantId, Math.min(200, options.maxRefs * 8) + 1, identity.actorId, {query:options.query,policyRevision:identity.policyRevision,now:new Date(this.clock()).toISOString(),publicOnly:true,excludeDocuments:true});
    const eligible: CognitiveRecord[] = [];
    for (const r of records) {
      // Internal Thought references are not public reasoning/context.
      if (r.kind === "thought_ref" || r.kind === "entity_ref" || toldInMemory(r) === null) continue;
      try { await this.assertAuthorized(identity, r); eligible.push(r); } catch { /* private/expired/denied excluded without metadata */ }
    }
    const weights = await new FeedbackScoring(this.projections.db).multipliersFor(identity.tenantId,identity.actorId);
    const score = contextScorer(options.query,weights);
    // At equal value the newest note wins; the identifier only breaks exact ties.
    eligible.sort((a, b) => score(b) - score(a) || Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id));
    const refs: ContextSnapshotV2["refs"] = [], segments: ContextSnapshotV2["segments"] = [];
    let usedTokens = 0;
    // Prepare narrative first (bounded local retrieval), but append after records
    // to preserve prompt ordering. Reserve only the capacity actually used.
    const narrative: {ref:ContextSnapshotV2["refs"][number];segment:ContextSnapshotV2["segments"][number]}[]=[];
    let narrativeTokens=0;
    let narrativeTruncated=false;
    if(this.longitudinal?.resolveSegment){
      const budget=Math.floor(options.maxTokens/4);
      if(budget>0){
        const pack=await this.longitudinalContext(identity,{query:options.query.slice(0,500),budget,limit:40});
        narrativeTruncated=pack.degraded;
        for(const item of pack.items){
          if(narrative.length>=Math.max(1,Math.floor(options.maxRefs/4))){narrativeTruncated=true;break;}
          const id="longitudinal:"+item.ref.id;
          if(id.length>200||narrative.some(x=>x.ref.id===id)||eligible.some(x=>x.id===id))continue;
          const bound=await this.longitudinal.resolveSegment(identity,item.ref.id);
          if(!bound||bound.text!==item.text)throw Error("CONTEXT_CHANGED_RETRY");
          // The turn being answered is not a memory of itself, and what was said with someone no longer reachable stays with them.
          if(this.completedHumanEvidence&&!await this.once(digest(["human-evidence",identity,bound.sourceEventId,null]),()=>this.completedHumanEvidence!(identity,bound.sourceEventId)))continue;
          const text=await this.excerpt(identity,bound);
          const tokens=this.countTokens(text);
          if(!Number.isSafeInteger(tokens)||tokens<0||narrativeTokens+tokens>budget){narrativeTruncated=true;continue;}
          narrative.push({ref:{id,revision:1,sourceEventId:bound.sourceEventId,kind:"longitudinal"},segment:{refId:id,text,trust:"untrusted_data",tokens}});
          narrativeTokens+=tokens;
        }
      }
    }
    // PREPARED_KNOWLEDGE_V1 - documents already prepared off Fast. Same rule as the narrative:
    // chosen first within half of the budget, appended last, reserving only what they use.
    const documents: {ref:ContextSnapshotV2["refs"][number];segment:ContextSnapshotV2["segments"][number]}[]=[];
    let documentTokens=0,documentsSkipped=false;
    for(const r of await this.projections.documents(identity.tenantId,identity.actorId,identity.policyRevision,options.query,8,await this.meaningOf(identity,options.question??options.query))){
      const text=renderRecord(r),tokens=this.countTokens(text);
      if(documents.length>=Math.floor(options.maxRefs/2)||!Number.isSafeInteger(tokens)||tokens<0||
        documentTokens+tokens>Math.min(Math.floor(options.maxTokens/2),options.maxTokens-narrativeTokens)){documentsSkipped=true;continue;}
      try{await this.assertAuthorized(identity,r);}catch{continue;}
      documents.push({ref:{id:r.id,revision:r.revision,sourceEventId:r.sourceEventId},segment:{refId:r.id,text,trust:"untrusted_data",tokens}});
      documentTokens+=tokens;
    }
    const selectedIds = new Set<string>(), cards = new Set(eligible.map((r) => r.id)), alreadySaid = new Set<string>();
    const about = textHits(searchTerms(options.query)), asked = searchTerms(options.query).exact.length > 0;
    for (const r of eligible) {
      if (refs.length >= options.maxRefs-narrative.length-documents.length) break;
      if (selectedIds.has(r.id) || alreadySaid.has(saidBy(r)) || (saidBy(r) !== r.id && cards.has(saidBy(r)))) continue;
      // "An analysis was saved" says nothing to whoever answers, unless that is what they are asked about.
      if (asked && isWorkSignal(r) && !about(r.title)) continue;
      const text = renderRecord(r);
      const tokens = this.countTokens(text);
      if (!Number.isSafeInteger(tokens) || tokens < 0 || tokens + usedTokens + narrativeTokens + documentTokens > options.maxTokens) continue;
      selectedIds.add(r.id); alreadySaid.add(saidBy(r));
      refs.push({ id: r.id, revision: r.revision, sourceEventId: r.sourceEventId });
      segments.push({ refId: r.id, text, trust: "untrusted_data", tokens }); usedTokens += tokens;
    }
    for(const entry of [...documents,...narrative]){refs.push(entry.ref);segments.push(entry.segment);usedTokens+=entry.segment.tokens;}
    // Every chosen revision is revalidated at the serving boundary.
    for (const ref of refs) {
      if(ref.kind==="longitudinal"){
        const bound=await this.longitudinal?.resolveSegment?.(identity,ref.id.slice("longitudinal:".length));
        if(!bound||bound.sourceEventId!==ref.sourceEventId||segments.find(s=>s.refId===ref.id)?.text!==await this.excerpt(identity,bound))throw Error("CONTEXT_CHANGED_RETRY");
      }else {
        const current = await this.resolve(identity, ref.id, ref.revision);
        if (!current || current.sourceEventId !== ref.sourceEventId ||
            segments.find(segment => segment.refId === ref.id)?.text !== renderRecord(current))
          throw Error("CONTEXT_CHANGED_RETRY");
      }
    }
    // Revalidation catches a membership/policy change during preparation.
    await this.assertAuthorized(identity);
    const [counter] = await this.projections.db.rawQuery<{ sequence: string }>(`SELECT sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'`, [identity.tenantId]);
    if (!await this.validWatermark(identity.tenantId, String(counter?.sequence ?? "0")) ||
        sourceGeneration !== await this.sourceGeneration(identity.tenantId)) throw Error("CONTEXT_CHANGED_RETRY");
    const professionalScopeDigest = this.scopeDigest(identity);
    const content = { ...(professionalScopeDigest ? {professionalScopeDigest} : {}), sourceGeneration, ...(Object.keys(weights).length ? {feedbackWeights:weights}:{}), maxRefs: options.maxRefs, identity, refs, segments, watermark: String(counter?.sequence ?? "0"), usedTokens, maxTokens: options.maxTokens, queryDigest: digest(options.query) };
    const snapshot: ContextSnapshotV2 = { schemaVersion: "2.0", id: randomUUID(), ...content,
      createdAt: new Date(this.clock()).toISOString(), expiresAt: new Date(this.clock() + 60000).toISOString(),
      digest: digest(content), truncated: narrativeTruncated || documentsSkipped || records.length > Math.min(200, options.maxRefs * 8) || eligible.length > refs.filter(ref=>ref.kind===undefined).length-documents.length };
    await this.projections.db.rawQuery(`INSERT INTO cognition_v2_snapshots(tenant,id,actor,data) VALUES($1,$2,$3,$4::jsonb)`, [identity.tenantId, snapshot.id, identity.actorId, JSON.stringify(snapshot)]);
    return snapshot;
  }
  /** CONTEXT_RETRY_V1 - the background worker may store a card while a turn is choosing its
   * context. That is not a failure of the turn: choose again, validating everything from
   * scratch. Bounded; a source that keeps changing still fails closed. */
  async prepared(identity: CognitiveIdentity, query: string, maxTokens = 4000, maxRefs = 10, question?: string): Promise<ContextSnapshotV2> {
    for (let attempt = 1; ; attempt++) {
      try { return await (attempt === 1 ? this.prepareOnce(identity, query, maxTokens, maxRefs, question) : this.freshPass(() => this.prepareOnce(identity, query, maxTokens, maxRefs, question))); }
      catch (error) {
        if (attempt >= 5 || !(error instanceof Error && error.message === "CONTEXT_CHANGED_RETRY")) throw error;
        await new Promise(resolve => setTimeout(resolve, 40 * attempt));
      }
    }
  }
  private async prepareOnce(identity: CognitiveIdentity, query: string, maxTokens: number, maxRefs: number, question?: string): Promise<ContextSnapshotV2> {
    await this.assertAuthorized(identity);
    contextRequestV2Schema.parse({query,maxTokens,maxRefs});
    if(this.longitudinal?.resolveSegment)return this.getSnapshot(identity,{query,maxTokens,maxRefs,...(question?{question}:{})});
    const generation = await this.sourceGeneration(identity.tenantId);
    const [feedbackWeights, candidates, [cursor]] = await together(this.projections.db,
      () => new FeedbackScoring(this.projections.db).multipliersFor(identity.tenantId,identity.actorId),
      () => this.projections.db.rawQuery<{ id: string }>(`SELECT id FROM cognition_v2_snapshots WHERE tenant=$1 AND actor=$2
      AND data->'identity'->>'policyRevision'=$3 AND (data->>'expiresAt')::timestamptz>$4 AND data->>'queryDigest'=$5
      AND (data->>'professionalScopeDigest') IS NOT DISTINCT FROM $6::text
      ORDER BY data->>'createdAt' DESC LIMIT 5`, [identity.tenantId, identity.actorId, identity.policyRevision, new Date(this.clock()).toISOString(), digest(query), this.scopeDigest(identity) ?? null]),
      () => this.projections.db.rawQuery<{ sequence: string }>(`SELECT sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'`, [identity.tenantId]));
    for (const candidate of candidates) {
      const snapshot = await this.readSnapshot(identity, candidate.id);
      if (snapshot && digest(snapshot.feedbackWeights??{})===digest(feedbackWeights) && snapshot.maxTokens === maxTokens && snapshot.maxRefs === maxRefs && snapshot.sourceGeneration === generation && snapshot.watermark === String(cursor?.sequence ?? "0") && generation === await this.sourceGeneration(identity.tenantId)) return snapshot;
    }
    // Cold start remains bounded SQL only. Slow, embeddings and external RAG
    // never run on this path; prepared sources are refreshed separately.
    return this.getSnapshot(identity, { query, maxTokens, maxRefs, ...(question ? { question } : {}) });
  }
  async readSnapshot(identity: CognitiveIdentity, id: string): Promise<ContextSnapshotV2 | null> {
    await this.currentProfessionalScope(identity)?.assertAuthorized();
    const snapshot = await this.singlePass(() => this.readSnapshotOnce(identity, id));
    await this.currentProfessionalScope(identity)?.assertAuthorized();
    if (snapshot) await this.assertAuthorized(identity); // Outside the pass: read again, not remembered.
    return snapshot;
  }
  private async readSnapshotOnce(identity: CognitiveIdentity, id: string): Promise<ContextSnapshotV2 | null> {
    await this.assertAuthorized(identity);
    const [row] = await this.projections.db.rawQuery<{ data: ContextSnapshotV2 }>(`SELECT data FROM cognition_v2_snapshots WHERE tenant=$1 AND id=$2 AND actor=$3`, [identity.tenantId, id, identity.actorId]);
    const s = row?.data;
    if (!s || s.professionalScopeDigest !== this.scopeDigest(identity) || s.id !== id || s.schemaVersion !== "2.0" || !cognitiveIdentitySchema.safeParse(s.identity).success ||
        digest(s.identity) !== digest(identity) || !Number.isFinite(Date.parse(s.expiresAt)) || Date.parse(s.expiresAt) <= this.clock() ||
        !Array.isArray(s.refs) || !Array.isArray(s.segments) || s.refs.length !== s.segments.length ||
        !Number.isSafeInteger(s.maxTokens) || s.maxTokens < 64 || s.maxTokens > 16000 ||
        !Number.isSafeInteger(s.usedTokens) || s.usedTokens < 0 ||
        s.refs.length > 50 || (s.maxRefs !== undefined && (!Number.isSafeInteger(s.maxRefs) || s.maxRefs < 1 || s.maxRefs > 50))) return null;
    const { id: snapshotId, schemaVersion, createdAt, expiresAt, digest: expectedDigest, truncated, ...content } = s;
    if (digest(content) !== expectedDigest || !await this.validWatermark(identity.tenantId, s.watermark)) return null;
    let tokens = 0;
    const seen = new Set<string>();
    for (let i = 0; i < s.refs.length; i++) {
      const ref = s.refs[i], segment = s.segments[i];
      if (!ref || !segment || typeof ref.id !== "string" || !Number.isSafeInteger(ref.revision) ||
          ref.revision < 1 || seen.has(ref.id) || segment.refId !== ref.id || segment.trust !== "untrusted_data") return null;
      seen.add(ref.id);
      if(ref.kind==="longitudinal"){
        if(ref.revision!==1||!ref.id.startsWith("longitudinal:"))return null;
        const bound=await this.longitudinal?.resolveSegment?.(identity,ref.id.slice("longitudinal:".length));
        if(!bound||bound.sourceEventId!==ref.sourceEventId||segment.text!==await this.excerpt(identity,bound))return null;
      }else{
        if(ref.kind!==undefined)return null;
        const record = await this.resolve(identity, ref.id, ref.revision);
        if (!record || record.sourceEventId !== ref.sourceEventId || segment.text !== renderRecord(record)) return null;
      }
      const measured = this.countTokens(segment.text);
      if (!Number.isSafeInteger(measured) || measured < 0 || measured !== segment.tokens) return null;
      tokens += measured;
    }
    if (tokens !== s.usedTokens || tokens > s.maxTokens || (s.maxRefs !== undefined && s.refs.length > s.maxRefs)) return null;
    await this.assertAuthorized(identity);
    return s;
  }
  /** Resolve a bounded informational pulse against the exact served snapshot.
   * It is a read operation, not a new snapshot, queue or grant. */
  async graphPulse(identity:CognitiveIdentity,snapshotId:string){
    const snapshot=await this.readSnapshot(identity,snapshotId);
    if(!snapshot)return null;
    const {CognitiveGraphQuery}=await import("./graph.ts");
    const graph=new CognitiveGraphQuery(this);
    for(const ref of snapshot.refs){
      if(ref.kind==="longitudinal")continue;
      const record=await this.resolve(identity,ref.id,ref.revision);
      if(!record||(record.kind!=="card"&&record.kind!=="memory"))continue;
      const {refs,truncated}=await graph.evidencePulseReport(identity,record.id,record.revision);
      if(!await this.readSnapshot(identity,snapshotId))return null;
      return {snapshotId,root:{id:record.id,revision:record.revision},refs,truncated,authority:"none" as const};
    }
    return {snapshotId,root:null,refs:[],truncated:snapshot.truncated,authority:"none" as const};
  }
  async getDelta(identity: CognitiveIdentity, baseId: string, nextId: string) {
    const base = await this.readSnapshot(identity, baseId), next = await this.readSnapshot(identity, nextId);
    if (!base || !next) return null;
    return { baseId, nextId, policyRevision: identity.policyRevision, watermark: next.watermark,
      added: next.refs.filter((r) => !base.refs.some((b) => b.id === r.id)),
      changed: next.refs.filter((r) => base.refs.some((b) => b.id === r.id &&
        (digest(b)!==digest(r) || digest(base.segments.find(s=>s.refId===b.id))!==digest(next.segments.find(s=>s.refId===r.id))))),
      removedIds: base.refs.filter((b) => !next.refs.some((r) => r.id === b.id)).map((r) => r.id) };
  }
}
export class CardDeliveryLedger {
  constructor(readonly context: ContextServingFacade, private readonly clock = () => Date.now()) {}
  async reserve(identity: CognitiveIdentity, snapshotId: string, cardId: string, leaseMs = 30000, consumerRef?: string) {
    if (!Number.isInteger(leaseMs) || leaseMs < 1 || leaseMs > 60000) throw Error("INVALID_DELIVERY_LEASE");
    if (consumerRef !== undefined && (!consumerRef.trim() || consumerRef.length > 256)) throw Error("INVALID_DELIVERY_CONSUMER");
    const db = this.context.projections.db;
    return db.transaction(async () => {
      const snapshot = await this.context.readSnapshot(identity, snapshotId);
      const ref = snapshot?.refs.find((r) => r.id === cardId);
      if (!ref) throw Error("SNAPSHOT_INVALID");
      const card = await this.context.resolve(identity, cardId, ref.revision);
      if (card?.kind !== "card" && card?.kind !== "meta_hint") throw Error("CARD_REQUIRED");
      // Preserve IDs of legacy reservations; explicit consumers get one delivery per run.
      const parts = [identity.tenantId, identity.actorId, identity.purpose, snapshotId, cardId, ref.revision];
      const id = digest(consumerRef === undefined ? parts : [...parts, "consumer", consumerRef]);
      await db.rawQuery(`INSERT INTO cognition_v2_deliveries(tenant,id,actor,card_id,revision,snapshot_id,status,consumer_ref)
        VALUES($1,$2,$3,$4,$5,$6,'pending',$7) ON CONFLICT DO NOTHING`, [identity.tenantId, id, identity.actorId, cardId, ref.revision, snapshotId, consumerRef ?? null]);
      const [lease] = await db.rawQuery<{ fence: string }>(`UPDATE cognition_v2_deliveries SET status='leased',fence=fence+1,lease_until=$4
        WHERE tenant=$1 AND id=$2 AND actor=$3 AND status IN ('pending','leased','rendered') AND (lease_until IS NULL OR lease_until<=$5) RETURNING fence`,
        [identity.tenantId, id, identity.actorId, new Date(this.clock() + leaseMs).toISOString(), new Date(this.clock()).toISOString()]);
      return lease ? { id, fence: Number(lease.fence), cardId, revision: ref.revision } : null;
    });
  }
  /** DELIVERY_BATCH_V1 - every card of one turn in one transaction. Reserving one by one
   * re-read the whole snapshot for each card (N cards x N validations): seconds of silence
   * before the first word. Same checks, once before and once after, all or nothing. */
  async reserveRendered(identity: CognitiveIdentity, snapshotId: string, cards: readonly { id: string; revision: number }[], consumerRef: string, leaseMs = 30000) {
    if (!Number.isInteger(leaseMs) || leaseMs < 1 || leaseMs > 60000) throw Error("INVALID_DELIVERY_LEASE");
    if (!consumerRef.trim() || consumerRef.length > 256) throw Error("INVALID_DELIVERY_CONSUMER");
    if (!cards.length) return [];
    const db = this.context.projections.db;
    return db.transaction(async () => {
      const snapshot = await this.context.readSnapshot(identity, snapshotId);
      const leases: { id: string; fence: number }[] = [];
      for (const card of cards) {
        if (!snapshot?.refs.some(r => r.id === card.id && r.revision === card.revision && r.kind === undefined)) throw Error("SNAPSHOT_INVALID");
        const id = digest([identity.tenantId, identity.actorId, identity.purpose, snapshotId, card.id, card.revision, "consumer", consumerRef]);
        await db.rawQuery(`INSERT INTO cognition_v2_deliveries(tenant,id,actor,card_id,revision,snapshot_id,status,consumer_ref)
          VALUES($1,$2,$3,$4,$5,$6,'pending',$7) ON CONFLICT DO NOTHING`, [identity.tenantId, id, identity.actorId, card.id, card.revision, snapshotId, consumerRef]);
        const [lease] = await db.rawQuery<{ fence: string }>(`UPDATE cognition_v2_deliveries SET status='rendered',fence=fence+1,lease_until=$4
          WHERE tenant=$1 AND id=$2 AND actor=$3 AND status IN ('pending','leased','rendered') AND (lease_until IS NULL OR lease_until<=$5) RETURNING fence`,
          [identity.tenantId, id, identity.actorId, new Date(this.clock() + leaseMs).toISOString(), new Date(this.clock()).toISOString()]);
        if (!lease) throw Error("DELIVERY_RESERVATION_UNAVAILABLE");
        leases.push({ id, fence: Number(lease.fence) });
      }
      if (!await this.context.readSnapshot(identity, snapshotId)) throw Error("SNAPSHOT_INVALID");
      return leases;
    });
  }
  /** Acknowledge the cards of one completed turn together; any stale lease refuses them all. */
  async ackAll(identity: CognitiveIdentity, snapshotId: string, leases: readonly { id: string; fence: number }[], receiptId: string): Promise<boolean> {
    if (!leases.length) return true;
    for (const lease of leases) deliveryAckV2Schema.parse({ deliveryId: lease.id, fence: lease.fence, receiptId });
    const db = this.context.projections.db;
    return db.transaction(async () => {
      if (!await this.context.readSnapshot(identity, snapshotId)) return false;
      for (const lease of leases) {
        const rows = await db.rawQuery(`UPDATE cognition_v2_deliveries SET status='acknowledged',receipt_id=$5 WHERE tenant=$1 AND id=$2 AND actor=$3
          AND fence=$4 AND snapshot_id=$6 AND status='rendered' AND lease_until>$7 RETURNING id`,
          [identity.tenantId, lease.id, identity.actorId, lease.fence, receiptId, snapshotId, new Date(this.clock()).toISOString()]);
        if (rows.length !== 1) return false;
      }
      return true;
    });
  }
  async rendered(identity: CognitiveIdentity, id: string, fence: number): Promise<boolean> {
    return this.transition(identity, id, fence, "rendered");
  }
  async ack(identity: CognitiveIdentity, id: string, fence: number, receiptId: string): Promise<boolean> {
    deliveryAckV2Schema.parse({ deliveryId: id, fence, receiptId });
    return this.transition(identity, id, fence, "acknowledged", receiptId);
  }
  /** Reconcile expired reservations; recovery never implies delivery or ACK. */
  async recover(identity: CognitiveIdentity, limit = 100): Promise<number> {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw Error("INVALID_RECOVERY_LIMIT");
    const db = this.context.projections.db;
    return db.transaction(async () => {
      await this.context.assertAuthorized(identity);
      const now = new Date(this.clock()).toISOString();
      const rows = await db.rawQuery<{ id: string; snapshot_id: string; fence: string; status: string }>(
        `SELECT id,snapshot_id,fence,status FROM cognition_v2_deliveries
         WHERE tenant=$1 AND actor=$2 AND status IN ('leased','rendered') AND lease_until<=$3
         ORDER BY lease_until,id LIMIT $4 FOR UPDATE SKIP LOCKED`, [identity.tenantId, identity.actorId, now, limit]);
      for (const row of rows) {
        const [snapshot] = await db.rawQuery<{ identity: unknown }>(`SELECT data->'identity' AS identity FROM cognition_v2_snapshots WHERE tenant=$1 AND actor=$2 AND id=$3`, [identity.tenantId, identity.actorId, row.snapshot_id]);
        const original = cognitiveIdentitySchema.safeParse(snapshot?.identity);
        const sameScope = original.success && original.data.tenantId === identity.tenantId && original.data.actorId === identity.actorId &&
          original.data.owner === identity.owner && original.data.policyRevision === identity.policyRevision;
        const valid = sameScope && await this.context.readSnapshot(original.data, row.snapshot_id);
        const next = valid ? "pending" : "invalidated";
        const receipt = { deliveryId: row.id, previousFence: String(row.fence), previousState: row.status,
          state: next, reason: valid ? "lease_expired" : "snapshot_unavailable", recoveredAt: now,
          policyRevision: identity.policyRevision };
        await db.rawQuery(`UPDATE cognition_v2_deliveries SET status=$4,fence=fence+1,lease_until=NULL
          WHERE tenant=$1 AND actor=$2 AND id=$3`, [identity.tenantId, identity.actorId, row.id, next]);
        await db.rawQuery(`INSERT INTO cognition_v2_delivery_recoveries(tenant,id,actor,data) VALUES($1,$2,$3,$4::jsonb)`,
          [identity.tenantId, digest([row.id, String(row.fence)]), identity.actorId, JSON.stringify(receipt)]);
      }
      await this.context.assertAuthorized(identity);
      return rows.length;
    });
  }
  private async transition(identity: CognitiveIdentity, id: string, fence: number, state: string, receiptId?: string): Promise<boolean> {
    const db = this.context.projections.db;
    return db.transaction(async () => {
      await this.context.assertAuthorized(identity);
      const [delivery] = await db.rawQuery<{ snapshot_id: string; status: string; receipt_id: string; fence: string }>(`SELECT snapshot_id,status,receipt_id,fence FROM cognition_v2_deliveries WHERE tenant=$1 AND id=$2 AND actor=$3 FOR UPDATE`, [identity.tenantId, id, identity.actorId]);
      if (!delivery || Number(delivery.fence) !== fence) return false;
      if (!await this.context.readSnapshot(identity, delivery.snapshot_id)) return false;
      if (delivery.status === "acknowledged") return state === "acknowledged" && delivery.receipt_id === receiptId;
      const rows = await db.rawQuery(`UPDATE cognition_v2_deliveries SET status=$5,receipt_id=$6 WHERE tenant=$1 AND id=$2 AND actor=$3
        AND fence=$4 AND lease_until>$7 AND status=$8 RETURNING id`,
      [identity.tenantId, id, identity.actorId, fence, state, receiptId ?? null, new Date(this.clock()).toISOString(), state === "rendered" ? "leased" : "rendered"]);
      return rows.length === 1;
    });
  }
}
