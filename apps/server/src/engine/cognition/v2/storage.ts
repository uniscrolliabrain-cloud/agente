// C02_DURABLE_PROJECTIONS_V2: additive storage; source remains the existing EventBus.
import { hybridScore } from "../../rag.ts";
import { createHash, randomUUID } from "node:crypto";
import { currentTenantScope, runInTenantScope } from "../../../tenant-scope.ts";
import type { Store } from "../../../db.ts";
import { TenantScopedStore } from "../../../db-tenant.ts";
import type { EventSink, SystemEvent } from "../../events/types.ts";
import { fold, synonymsOf, terms, FOLDED_SQL } from "../../search/analyzer.ts";
import { StoreSink } from "../../events/sinks/store.ts";
import { cognitiveRecordSchema, cognitiveEdgeSchema, type CognitiveRecord } from "../../../../../../packages/domain/src/cognition-v2.ts";
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, val]) => [key, canonical(val)]));
  return value;
}
export const canonicalJson = (value: unknown): string => JSON.stringify(canonical(value));
export const digest = (value: unknown) => createHash("sha256").update(canonicalJson(value)).digest("hex");
export type SqlStore = Pick<Store, "rawQuery" | "transaction">;
/** Runtime entry point: shared Postgres must use a separately migrated
 * schema and restricted-role verification, never bootstrap DDL.
 * Composition remains responsible for authorization and scoped workers.
 */
export async function prepareCognitionStorage(db: Store, modules: import("./rls.ts").CognitionRlsModules = {}): Promise<void> {
  if (db.recordsRls) {
    const { assertCognitionRls } = await import("./rls.ts");
    await assertCognitionRls(db, modules);
    return;
  }
  if (process.env.MULTI_TENANT_SHARED === "true") throw Error("COGNITION_RLS_REQUIRES_SHARED_POSTGRES");
  await installCognitionV2(db);
}

export async function installCognitionV2(db: Store): Promise<void> {
  // No destructive changes; event source records and legacy readers remain intact.
  for (const sql of [
    `CREATE TABLE IF NOT EXISTS cognition_v2_egress_quotas (tenant text NOT NULL,day text NOT NULL,calls integer NOT NULL,PRIMARY KEY(tenant,day))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_egress_receipts (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,operation text NOT NULL,state text NOT NULL,grant_digest text NOT NULL,binding jsonb NOT NULL,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL,finished_at timestamptz,result jsonb,result_digest text,PRIMARY KEY(tenant,id),UNIQUE(tenant,operation))`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_egress_expiry ON cognition_v2_egress_receipts(tenant,expires_at,id) WHERE state='reserved'`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_rag_refs (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,source_id text NOT NULL,source_version text NOT NULL,PRIMARY KEY(tenant,id))`,
    `ALTER TABLE cognition_v2_rag_refs ADD COLUMN IF NOT EXISTS professional_scope jsonb`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_import_plans (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,data jsonb NOT NULL,state text NOT NULL,expires_at timestamptz NOT NULL,PRIMARY KEY(tenant,id))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_import_receipts (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,source_id text NOT NULL,source_revision integer NOT NULL,source_digest text NOT NULL,data jsonb NOT NULL,PRIMARY KEY(tenant,id),UNIQUE(tenant,actor,source_id,source_revision))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_attention (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,data jsonb NOT NULL,PRIMARY KEY(tenant,id))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_chat_runs (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,state text NOT NULL,response text,receipt_id text,input_event_id text,PRIMARY KEY(tenant,id))`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS input_event_id text`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS observation_pending boolean NOT NULL DEFAULT false`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_pending_observation ON cognition_v2_chat_runs(tenant,id) WHERE observation_pending AND state='completed'`,
    `CREATE UNIQUE INDEX IF NOT EXISTS cognition_v2_chat_input_event ON cognition_v2_chat_runs(tenant,input_event_id) WHERE input_event_id IS NOT NULL`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_lane_locks (tenant text NOT NULL,lane text NOT NULL,PRIMARY KEY(tenant,lane))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_lane_slots (tenant text NOT NULL,lane text NOT NULL,token text NOT NULL,expires_at timestamptz NOT NULL,PRIMARY KEY(tenant,lane,token))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_lane_usage (tenant text NOT NULL,lane text NOT NULL,day text NOT NULL,calls integer NOT NULL,PRIMARY KEY(tenant,lane,day))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_slow_jobs (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,data jsonb NOT NULL,state text NOT NULL,
      fence bigint NOT NULL DEFAULT 0,attempts integer NOT NULL DEFAULT 0,lease_until timestamptz,next_at timestamptz NOT NULL,output jsonb,classification jsonb,failure_code text,PRIMARY KEY(tenant,id))`,
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS failure_code text`,
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS output_context_digest text`,
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS output_digest text`,
    // SLOW_AL_KERNEL_V1 - si los borradores de este trabajo ya llegaron a la puerta del kernel, y cuándo volver a intentarlo.
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS proposals_state text`,
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS proposals_attempts integer NOT NULL DEFAULT 0`,
    `ALTER TABLE cognition_v2_slow_jobs ADD COLUMN IF NOT EXISTS proposals_next_at timestamptz`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_sequences (tenant text PRIMARY KEY, sequence bigint NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_events (tenant text NOT NULL, sequence bigint NOT NULL, event_id text NOT NULL,
      event jsonb NOT NULL, PRIMARY KEY(tenant,sequence), UNIQUE(tenant,event_id))`,
    // OBSERVATION_INDEXES_V1 - censo (eventos por tipo y periodo) y replay (por correlacion).
    `CREATE INDEX IF NOT EXISTS cognition_v2_events_type_seq ON cognition_v2_events(tenant, (event->>'type'), sequence)`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_events_correlation ON cognition_v2_events(tenant, (event->>'correlationId')) WHERE event ? 'correlationId'`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_human_turn_scope ON cognition_v2_events(tenant, (event->>'owner'), (event->'payload'->>'threadId'), sequence) WHERE event->>'type'='cognition.v2.turn.admitted'`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_cursors (tenant text NOT NULL, consumer text NOT NULL, sequence bigint NOT NULL DEFAULT 0,
      fence bigint NOT NULL DEFAULT 0, lease_owner text, lease_until timestamptz, PRIMARY KEY(tenant,consumer))`,
    `ALTER TABLE cognition_v2_cursors ADD COLUMN IF NOT EXISTS scan_actor text NOT NULL DEFAULT ''`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_inbox (tenant text NOT NULL, consumer text NOT NULL, event_id text NOT NULL,
      attempts integer NOT NULL DEFAULT 0, status text NOT NULL, digest text, next_at timestamptz, PRIMARY KEY(tenant,consumer,event_id))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_objects (tenant text NOT NULL, id text NOT NULL, revision integer NOT NULL,
      kind text NOT NULL, data jsonb NOT NULL, sequence bigint NOT NULL, PRIMARY KEY(tenant,id,revision))`,
    `ALTER TABLE cognition_v2_objects ADD COLUMN IF NOT EXISTS projection_event_id text`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_objects_kind ON cognition_v2_objects(tenant,kind,id,revision DESC)`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_edges (tenant text NOT NULL,id text NOT NULL,data jsonb NOT NULL,PRIMARY KEY(tenant,id))`,
    `ALTER TABLE cognition_v2_edges ADD COLUMN IF NOT EXISTS source_event_id text`,
    `ALTER TABLE cognition_v2_edges ADD COLUMN IF NOT EXISTS source_sequence text`,
    `ALTER TABLE cognition_v2_edges ADD COLUMN IF NOT EXISTS edge_digest text`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_revocations (tenant text NOT NULL, source text NOT NULL, PRIMARY KEY(tenant,source))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_deliveries (tenant text NOT NULL, id text NOT NULL, actor text NOT NULL,
      card_id text NOT NULL, revision integer NOT NULL, snapshot_id text NOT NULL, status text NOT NULL,
      fence bigint NOT NULL DEFAULT 0, lease_until timestamptz, receipt_id text, PRIMARY KEY(tenant,id))`,
    `ALTER TABLE cognition_v2_deliveries ADD COLUMN IF NOT EXISTS consumer_ref text`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_delivery_recoveries (tenant text NOT NULL,id text NOT NULL,actor text NOT NULL,data jsonb NOT NULL,PRIMARY KEY(tenant,id))`,
    `CREATE TABLE IF NOT EXISTS cognition_v2_snapshots (tenant text NOT NULL, id text NOT NULL, actor text NOT NULL,
      data jsonb NOT NULL, PRIMARY KEY(tenant,id))`,
    // C16_PROMPT_RUNTIME_V2 - el prompt que recibe cada lane es un objeto
    // durable y auditable, no una variable local del closure de chat.
    `CREATE TABLE IF NOT EXISTS cognition_v2_prompts (tenant text NOT NULL, id text NOT NULL, actor text NOT NULL, lane text NOT NULL,
      snapshot_id text NOT NULL, digest text NOT NULL, data jsonb NOT NULL, created_at timestamptz NOT NULL,
      expires_at timestamptz NOT NULL, PRIMARY KEY(tenant,id))`,
    `CREATE INDEX IF NOT EXISTS cognition_v2_prompts_run ON cognition_v2_prompts(tenant,actor,(data->>'runKey'))`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS snapshot_id text`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS prompt_id text`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS persona_id text`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS persona_digest text`,
    `ALTER TABLE cognition_v2_chat_runs ADD COLUMN IF NOT EXISTS response_digest text`,
  ]) await db.rawQuery(sql);
}
export class DurableEventSink implements EventSink {
  usesTransactionStore(db: Store): boolean {
    return this.db === db && (this.records === db || (this.records instanceof TenantScopedStore && this.records.usesTransactionStore(db)));
  }
  sharesTransactionWith(db:Store|TenantScopedStore):boolean {
    return (db===this.db||db===this.records||(db instanceof TenantScopedStore&&db.usesTransactionStore(this.db)))&&this.usesTransactionStore(this.db);
  }
  constructor(private readonly db: Store, private readonly records: Store | TenantScopedStore,
    private readonly tenants: ReadonlySet<string>) {}
  async write(event: SystemEvent): Promise<void> {
    if(!this.usesTransactionStore(this.db))throw Error("EVENT_SINK_TRANSACTION_MISMATCH");
    const scoped = currentTenantScope();
    if (scoped && scoped.tenantId !== event.tenantId) throw Error("EVENT_TENANT_SCOPE_MISMATCH");
    if(!this.tenants.has(event.tenantId)){
      return new StoreSink(this.records).write(event);
    }
    await runInTenantScope({ tenantId: event.tenantId, actorId: event.owner }, () => this.db.transaction(async () => {
      // Row lock serializes commit order per tenant. A sequence allocated by a
      // different uncommitted transaction can never be skipped by the reader.
      await this.db.rawQuery(`INSERT INTO cognition_v2_sequences(tenant,sequence) VALUES($1,0) ON CONFLICT DO NOTHING`, [event.tenantId]);
      await this.db.rawQuery(`SELECT sequence FROM cognition_v2_sequences WHERE tenant=$1 FOR UPDATE`, [event.tenantId]);
      const existing = await this.db.rawQuery<{ event: SystemEvent }>(`SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2`, [event.tenantId, event.id]);
      if (existing.length) {
        const saved=existing[0]!.event;
        const primary=await this.records.get<SystemEvent>(event.owner,"system-events",event.id);
        const candidate=event.seq===undefined&&saved.seq!==undefined?{...event,seq:saved.seq}:event;
        if(!primary||digest(saved)!==digest(primary)||digest(saved)!==digest(candidate))throw Error("EVENT_ID_CONFLICT");
        if(saved.seq!==undefined)event.seq=saved.seq;
        return;
      }
      // Primary log receives its real sequence under the same transaction.
      // A pre-existing row without journal counterpart is a conflict, not
      // evidence of a successful dual append.
      await new StoreSink(this.records).write(event);
      const [counter] = await this.db.rawQuery<{ sequence: string }>(`UPDATE cognition_v2_sequences SET sequence=sequence+1 WHERE tenant=$1 RETURNING sequence`, [event.tenantId]);
      await this.db.rawQuery(`INSERT INTO cognition_v2_events(tenant,sequence,event_id,event) VALUES($1,$2,$3,$4::jsonb)`, [event.tenantId, counter.sequence, event.id, JSON.stringify(event)]);
    }));
  }
}
export interface ProjectionLease { tenant: string; consumer: string; fence: number; owner: string }
export interface OrderedEvent { sequence: string; event: SystemEvent }
// Cursor/inbox integrity is a precondition, not a retryable projection error.
class ProjectionIntegrityError extends Error {}
function projectionSequence(value: unknown): bigint {
  const text = String(value);
  if (!/^(0|[1-9][0-9]*)$/.test(text) || (typeof value !== "string" && typeof value !== "bigint" && !Number.isSafeInteger(value)))
    throw new ProjectionIntegrityError("PROJECTION_SEQUENCE_INVALID");
  return BigInt(text);
}
type JournalRow = OrderedEvent & { event_id: string };
export class DurableProjector {
  constructor(readonly db: Store, readonly consumer = "cognitive-v2.1", private readonly clock = () => Date.now()) {}
  private assertTenant(tenant: string): void {
    const scope = currentTenantScope();
    if (!tenant || (scope && scope.tenantId !== tenant)) throw new ProjectionIntegrityError("PROJECTION_TENANT_MISMATCH");
  }
  private assertLease(lease: ProjectionLease): void {
    this.assertTenant(lease.tenant);
    if (lease.consumer !== this.consumer || !lease.owner || !Number.isSafeInteger(lease.fence) || lease.fence < 1)
      throw new ProjectionIntegrityError("STALE_FENCE");
  }
  private assertJournal(row: JournalRow, tenant: string): void {
    if (!row.event || row.event.tenantId !== tenant || !row.event_id || row.event.id !== row.event_id)
      throw new ProjectionIntegrityError("PROJECTION_JOURNAL_BINDING_INVALID");
  }
  async acquire(tenant: string, owner: string = randomUUID(), leaseMs = 30000): Promise<ProjectionLease | null> {
    this.assertTenant(tenant);
    if (!owner || !Number.isSafeInteger(leaseMs) || leaseMs < 1) throw new ProjectionIntegrityError("PROJECTION_LEASE_INVALID");
    return this.db.transaction(async () => {
      await this.db.rawQuery(`INSERT INTO cognition_v2_cursors(tenant,consumer) VALUES($1,$2) ON CONFLICT DO NOTHING`, [tenant, this.consumer]);
      const now = this.clock();
      const rows = await this.db.rawQuery<{ fence: string }>(`UPDATE cognition_v2_cursors SET fence=fence+1,lease_owner=$3,lease_until=$4
        WHERE tenant=$1 AND consumer=$2 AND (lease_until IS NULL OR lease_until <= $5) RETURNING fence`,
      [tenant, this.consumer, owner, new Date(now + leaseMs).toISOString(), new Date(now).toISOString()]);
      if (!rows[0]) return null;
      const lease = { tenant, consumer: this.consumer, owner, fence: Number(rows[0].fence) };
      this.assertLease(lease);
      return lease;
    });
  }
  async release(lease: ProjectionLease): Promise<void> {
    this.assertLease(lease);
    await this.db.rawQuery(`UPDATE cognition_v2_cursors SET lease_until=NULL WHERE tenant=$1 AND consumer=$2 AND fence=$3 AND lease_owner=$4`, [lease.tenant, lease.consumer, lease.fence, lease.owner]);
  }
  async batch(lease: ProjectionLease, apply: (event: SystemEvent, sequence: string) => Promise<void>, limit = 100): Promise<number> {
    this.assertLease(lease);
    if (!Number.isSafeInteger(limit) || limit < 1) throw new ProjectionIntegrityError("PROJECTION_LIMIT_INVALID");
    let count = 0;
    for (let i = 0; i < Math.min(500, limit); i++) {
      let candidate: JournalRow | undefined;
      let cursorBefore: string | undefined;
      try {
        const processed = await this.db.transaction(async () => {
          const [cursor] = await this.db.rawQuery<{ sequence: string; fence: string; lease_owner: string; valid: boolean }>(
            `SELECT sequence,fence,lease_owner,lease_until>$3::timestamptz AS valid FROM cognition_v2_cursors WHERE tenant=$1 AND consumer=$2 FOR UPDATE`,
            [lease.tenant, lease.consumer, new Date(this.clock()).toISOString()]);
          if (!cursor || !cursor.valid || Number(cursor.fence) !== lease.fence || cursor.lease_owner !== lease.owner)
            throw new ProjectionIntegrityError("STALE_FENCE");
          const position = projectionSequence(cursor.sequence);
          cursorBefore = position.toString();
          // A committed watermark bounds this read. Never skip a missing row or
          // silently accept a cursor ahead of the journal.
          const [head] = await this.db.rawQuery<{ sequence: string }>(
            "SELECT sequence FROM cognition_v2_sequences WHERE tenant=$1", [lease.tenant]);
          const watermark = projectionSequence(head?.sequence ?? "0");
          if (position > watermark) throw new ProjectionIntegrityError("PROJECTION_CURSOR_AHEAD");
          if (position > 0n) {
            const [prior] = await this.db.rawQuery<JournalRow & { status: string | null; digest: string | null }>(
              `SELECT e.sequence,e.event_id,e.event,i.status,i.digest FROM cognition_v2_events e
               LEFT JOIN cognition_v2_inbox i ON i.tenant=e.tenant AND i.event_id=e.event_id AND i.consumer=$3
               WHERE e.tenant=$1 AND e.sequence=$2`, [lease.tenant, cursorBefore, lease.consumer]);
            if (!prior) throw new ProjectionIntegrityError("PROJECTION_CURSOR_SOURCE_MISSING");
            this.assertJournal(prior, lease.tenant);
            if (prior.status !== "committed" || prior.digest !== digest(prior.event))
              throw new ProjectionIntegrityError("PROJECTION_CURSOR_RECEIPT_INVALID");
          }
          if (position === watermark) return false;
          const [row] = await this.db.rawQuery<JournalRow>(
            `SELECT sequence,event_id,event FROM cognition_v2_events WHERE tenant=$1 AND sequence>$2 AND sequence<=$3 ORDER BY sequence LIMIT 1`,
            [lease.tenant, cursorBefore, watermark.toString()]);
          if (!row || projectionSequence(row.sequence) !== position + 1n)
            throw new ProjectionIntegrityError("PROJECTION_JOURNAL_GAP");
          this.assertJournal(row, lease.tenant);
          const eventDigest = digest(row.event);
          const [inbox] = await this.db.rawQuery<{ status: string; next_at: string | null; digest: string | null }>(
            `SELECT status,next_at,digest FROM cognition_v2_inbox WHERE tenant=$1 AND consumer=$2 AND event_id=$3`,
            [lease.tenant, lease.consumer, row.event_id]);
          if (inbox && !["retry", "committed", "dead_letter"].includes(inbox.status))
            throw new ProjectionIntegrityError("PROJECTION_INBOX_STATUS_INVALID");
          if (inbox && ((inbox.digest !== null && inbox.digest !== eventDigest) || (inbox.status === "committed" && inbox.digest !== eventDigest)))
            throw new ProjectionIntegrityError("PROJECTION_INBOX_DIGEST_INVALID");
          // Dead letters are durable blockers. Advancing past a failed
          // revocation or activation could expose stale state as current.
          if (inbox?.status === "dead_letter") return false;
          if (inbox?.status === "retry" && inbox.next_at) {
            const nextAt = Date.parse(inbox.next_at);
            if (!Number.isFinite(nextAt)) throw new ProjectionIntegrityError("PROJECTION_RETRY_TIME_INVALID");
            if (nextAt > this.clock()) return false;
          }
          candidate = row;
          if (inbox?.status !== "committed") {
            // Contract: apply only transaction-bound local projections, never
            // external I/O. Cursor, receipt and projection commit together.
            await apply(structuredClone(row.event), projectionSequence(row.sequence).toString());
            await this.db.rawQuery(`INSERT INTO cognition_v2_inbox(tenant,consumer,event_id,status,digest) VALUES($1,$2,$3,'committed',$4)
              ON CONFLICT(tenant,consumer,event_id) DO UPDATE SET status='committed',digest=$4,next_at=NULL`,
              [lease.tenant, lease.consumer, row.event_id, eventDigest]);
          }
          const advanced = await this.db.rawQuery(
            `UPDATE cognition_v2_cursors SET sequence=$3 WHERE tenant=$1 AND consumer=$2 AND fence=$4
              AND lease_owner=$5 AND lease_until>$6 AND sequence=$7 RETURNING sequence`,
            [lease.tenant, lease.consumer, projectionSequence(row.sequence).toString(), lease.fence, lease.owner,
              new Date(this.clock()).toISOString(), cursorBefore]);
          if (advanced.length !== 1) throw new ProjectionIntegrityError("STALE_FENCE");
          return true;
        });
        if (!processed) break;
        count++;
      } catch (error) {
        if (!candidate || cursorBefore === undefined || error instanceof ProjectionIntegrityError) throw error;
        const failed = candidate;
        const failedDigest = digest(failed.event);
        // Failure accounting is fenced too. A successor or an uncertain
        // successful commit must not be overwritten by this failed attempt.
        await this.db.transaction(async () => {
          const valid = await this.db.rawQuery(`SELECT tenant FROM cognition_v2_cursors WHERE tenant=$1 AND consumer=$2 AND fence=$3
            AND lease_owner=$4 AND lease_until>$5 AND sequence=$6 FOR UPDATE`,
            [lease.tenant, lease.consumer, lease.fence, lease.owner, new Date(this.clock()).toISOString(), cursorBefore]);
          if (!valid.length) return;
          const [journal] = await this.db.rawQuery<JournalRow>(
            "SELECT sequence,event_id,event FROM cognition_v2_events WHERE tenant=$1 AND sequence=$2",
            [lease.tenant, failed.sequence]);
          if (!journal) throw new ProjectionIntegrityError("PROJECTION_JOURNAL_GAP");
          this.assertJournal(journal, lease.tenant);
          if (journal.event_id !== failed.event_id || digest(journal.event) !== failedDigest)
            throw new ProjectionIntegrityError("PROJECTION_JOURNAL_BINDING_INVALID");
          const [prior] = await this.db.rawQuery<{ digest: string | null; status: string }>(
            "SELECT digest,status FROM cognition_v2_inbox WHERE tenant=$1 AND consumer=$2 AND event_id=$3",
            [lease.tenant, lease.consumer, failed.event_id]);
          if (prior && prior.digest !== null && prior.digest !== failedDigest)
            throw new ProjectionIntegrityError("PROJECTION_INBOX_DIGEST_INVALID");
          if (prior?.status === "committed" || prior?.status === "dead_letter") return;
          await this.db.rawQuery(`INSERT INTO cognition_v2_inbox(tenant,consumer,event_id,attempts,status,next_at,digest)
            VALUES($1,$2,$3,1,'retry',$4,$5) ON CONFLICT(tenant,consumer,event_id) DO UPDATE
            SET attempts=cognition_v2_inbox.attempts+1,
            status=CASE WHEN cognition_v2_inbox.attempts>=4 THEN 'dead_letter' ELSE 'retry' END,next_at=$4,digest=$5
            WHERE cognition_v2_inbox.status='retry'`,
            [lease.tenant, lease.consumer, failed.event_id, new Date(this.clock() + 1000).toISOString(), failedDigest]);
        });
        break;
      }
    }
    return count;
  }
}
const EMPTY_WORDS = new Set(("a al ante con cual como cuando de del donde el ella ellos en es esa ese eso esta este esto estoy fue ha hay he la las le les lo los me mi mis muy más " +
  "no nos o para pero por porque que qué quien se ser si sí sin sobre son su sus te tu tus un una uno y ya yo the and of to in is it for on").split(" "));
/** SPANISH_RANKING_WORDS_V1 - accents belong to the word, and "de" or "que" say nothing about the subject. */
export function rankingWords(query: string): string[] {
  const words = [...new Set(query.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])];
  const useful = words.filter(word => !EMPTY_WORDS.has(word));
  return useful.length ? useful : words;
}
export interface SearchTerms { exact: string[]; near: string[] }
/** Word stems of the question; `near` holds their business synonyms, as a regular expression or "" when there are none. */
export function searchTerms(query: string): SearchTerms {
  const exact = [...new Set(terms(query))].filter(t => t.length > 2 || /\d/u.test(t)).slice(0, 24);
  return { exact, near: exact.map(t => { const same = synonymsOf(t).filter(s => s.length > 2); return same.length ? `\\m(${same.join("|")})` : ""; }) };
}
/** PREGUNTA_CON_HILO_V1 - "¿y cuánto cuesta?" says nothing on its own: it is looked up together with what the person said just before. */
export function askedWith(text: string, before: string): string {
  const follows = /^[¿¡\s]*(?:y|pero|entonces|eso|es[aeo]s?|est[aeo]s?|lo mismo)(?=[\s,?!.]|$)/iu.test(text) || searchTerms(text).exact.length <= 1;
  return follows && before.trim() && !/^[\s\p{P}]*(?:s[ií]|no|vale|ok|gracias|hola|perfecto|genial)[\s\p{P}]*$/iu.test(text) ? `${before.slice(-1500)}\n${text}`.slice(0, 4000) : text.slice(0, 4000);
}
/** How many of the asked words this text has: one point each, somewhat less for a synonym. $e and $n are the two lists. */
export const HITS_SQL = (text: string, exact: string, near: string) => `(SELECT COALESCE(sum(CASE WHEN ${text} ~ ('\\m'||w.word) THEN 1 WHEN w.near<>'' AND ${text} ~ w.near THEN 0.6 ELSE 0 END),0)::double precision FROM unnest(${exact}::text[],${near}::text[]) AS w(word,near))`;
/** The same count outside the database. */
export function textHits({ exact, near }: SearchTerms): (text: string) => number {
  const tests = exact.map((word, i) => [new RegExp(`(?<![\\p{L}\\p{N}])${word}`, "u"), near[i] ? new RegExp(near[i]!.replace("\\m", "(?<![\\p{L}\\p{N}])"), "u") : null] as const);
  return (text) => { const folded = fold(text); return tests.reduce((sum, [word, same]) => sum + (word.test(folded) ? 1 : same?.test(folded) ? .6 : 0), 0); };
}
/** Between two notes that answer equally well, what was decided weighs more than what was merely observed. */
export const FAMILY_WEIGHT: Readonly<Record<string, number>> = { decision: .4, risk: .2, opportunity: .1, procedure: .1 };
const FAMILY_SQL = `CASE latest.data->'ontology'->>'family' ${Object.entries(FAMILY_WEIGHT).map(([family, weight]) => `WHEN '${family}' THEN ${weight}`).join(" ")} ELSE 0 END`;
type EdgeRelation = "derived_from" | "supports" | "contradicts" | "about" | "supersedes";
/** Every link a note states: what it comes from, what it touches and, from its second revision on, the one it replaces. */
export const edgesOf = (record: CognitiveRecord): { to: CognitiveRecord["evidence"][number]; relation: EdgeRelation }[] => [
  ...[...record.evidence, ...(record.inferenceDependencies ?? [])].map((to) => ({ to, relation: "derived_from" as const })), ...(record.relations ?? []),
  ...(record.revision > 1 && (record.kind === "card" || record.kind === "memory") ? [{ to: { tenantId: record.tenantId, kind: record.kind, id: record.id, revision: record.revision - 1 }, relation: "supersedes" as const }] : []),
];
export const edgeId = (from: { id: string; revision: number }, to: CognitiveRecord["evidence"][number], relation: EdgeRelation) =>
  digest(relation === "derived_from" ? [from.id, from.revision, to] : [from.id, from.revision, to, relation]);
export class CognitiveProjectionStore {
  constructor(readonly db: Store) {}
  async apply(raw: unknown, sequence: string, projectionEventId?:string): Promise<void> {
    const record = cognitiveRecordSchema.parse(raw);
    return this.db.transaction(async()=>{
    await this.lock(record.tenantId);
    const dependencies = [record.id, record.sourceEventId, ...(projectionEventId?[projectionEventId]:[]), ...[...record.evidence, ...(record.inferenceDependencies ?? [])].map((e) => e.id)];
    for (const source of dependencies) {
      if (await this.revoked(record.tenantId, source)) {
        await this.revoke(record.tenantId, record.id);
        return;
      }
    }
    const [existing] = await this.db.rawQuery<{ data: CognitiveRecord;projection_event_id:string|null }>(`SELECT data,projection_event_id FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 AND revision=$3`, [record.tenantId, record.id, record.revision]);
    if (existing) {
      if (digest(existing.data) !== digest(record)|| (projectionEventId&&existing.projection_event_id!==null&&existing.projection_event_id!==projectionEventId)) throw Error("REVISION_CONFLICT");
      return;
    }
    // Bounded traversal of exact existing dependencies. Forward references
    // are not evidence until resolvable; closing a cycle is never allowed.
    const queue=[...record.evidence,...(record.inferenceDependencies??[])].filter(e=>e.kind==="card"||e.kind==="memory");
    const seen=new Set<string>();
    for(let i=0;i<queue.length;i++){
      const ref=queue[i]!;
      if(ref.id===record.id)throw Error("COGNITIVE_DEPENDENCY_CYCLE");
      const key=JSON.stringify([ref.kind,ref.id,ref.revision]);
      if(seen.has(key))continue;
      if(seen.size>=100||queue.length>10000)throw Error("COGNITIVE_DEPENDENCY_BUDGET");
      seen.add(key);
      const [parent]=await this.db.rawQuery<{data:unknown}>(`SELECT data FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 AND revision=$3`,[record.tenantId,ref.id,ref.revision]);
      if(!parent)continue;
      const parsed=cognitiveRecordSchema.parse(parent.data);
      if(parsed.id!==ref.id||parsed.tenantId!==record.tenantId||parsed.revision!==ref.revision||parsed.kind!==ref.kind)throw Error("COGNITIVE_DEPENDENCY_BINDING_INVALID");
      queue.push(...[...parsed.evidence,...(parsed.inferenceDependencies??[])].filter(e=>e.kind==="card"||e.kind==="memory"));
    }
    await this.db.rawQuery(`INSERT INTO cognition_v2_objects(tenant,id,revision,kind,data,sequence,projection_event_id) VALUES($1,$2,$3,$4,$5::jsonb,$6,$7)`, [record.tenantId, record.id, record.revision, record.kind, JSON.stringify(record), sequence,projectionEventId??null]);
    });
  }
  private async lock(tenant:string){
    await this.db.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))",["cognition-projection:"+tenant]);
  }
  /** One typed derived edge from a proposal; no arbitrary relation writer. */
  async projectEvidenceEdges(record:CognitiveRecord,event:SystemEvent,sequence:string):Promise<void>{
    await this.db.transaction(async()=>{
      await this.lock(record.tenantId);
      if(event.tenantId!==record.tenantId||event.type!=="cognition.v2.record.proposed"||
        digest(cognitiveRecordSchema.parse(event.payload.record))!==digest(record))throw Error("GRAPH_PROPOSAL_BINDING_INVALID");
      if(await this.revoked(record.tenantId,record.id)||await this.revoked(record.tenantId,event.id))return;
      const [stored]=await this.db.rawQuery<{data:CognitiveRecord}>(`SELECT data FROM cognition_v2_objects WHERE tenant=$1 AND id=$2 AND revision=$3`,[record.tenantId,record.id,record.revision]);
      if(!stored||digest(stored.data)!==digest(record))throw Error("GRAPH_RECORD_BINDING_INVALID");
      if(record.kind!=="card"&&record.kind!=="memory")return;
      for(const {to:evidence,relation} of edgesOf(record)){
        // Older working-memory events used the object ID as the journal ID.
        // The projection receipt already binds that source; a graph self-edge is invalid.
        if (record.kind === "memory" && record.memoryKind === "working" &&
          record.sourceEventId === event.id && record.id === event.id &&
          evidence.kind === "event" && evidence.id === event.id && evidence.revision === 1) continue;
        const edge=cognitiveEdgeSchema.parse({id:edgeId(record,evidence,relation),tenantId:record.tenantId,
          from:{tenantId:record.tenantId,kind:record.kind,id:record.id,revision:record.revision},to:evidence,relation});
        if(await this.revoked(record.tenantId,evidence.id)||await this.revoked(record.tenantId,edge.id))continue;
        const proof=digest({edge,eventId:event.id,sequence});
        const [previous]=await this.db.rawQuery<{data:unknown;source_event_id:string|null;source_sequence:string|null;edge_digest:string|null}>(
          "SELECT data,source_event_id,source_sequence,edge_digest FROM cognition_v2_edges WHERE tenant=$1 AND id=$2",[record.tenantId,edge.id]);
        if(previous){
          if(digest(previous.data)!==digest(edge))throw Error("GRAPH_EDGE_REVISION_CONFLICT");
          // Preserve historical rows; never assign provenance retrospectively.
          if(previous.source_event_id===null&&previous.source_sequence===null&&previous.edge_digest===null)continue;
          if(previous.source_event_id!==event.id||previous.source_sequence!==sequence||previous.edge_digest!==proof)
            throw Error("GRAPH_EDGE_REVISION_CONFLICT");
          continue;
        }
        await this.db.rawQuery("INSERT INTO cognition_v2_edges(tenant,id,data,source_event_id,source_sequence,edge_digest) VALUES($1,$2,$3::jsonb,$4,$5,$6)",
          [record.tenantId,edge.id,JSON.stringify(edge),event.id,sequence,proof]);
      }
    });
  }
  async revoke(tenant: string, source: string): Promise<void> {
    await this.db.transaction(async () => {
      await this.lock(tenant);
      await this.db.rawQuery(`INSERT INTO cognition_v2_revocations(tenant,source) VALUES($1,$2) ON CONFLICT DO NOTHING`, [tenant, source]);
      // Transitive closure through evidence references: source and logical IDs
      // are tombstoned, so replay cannot resurrect dependent revisions.
      await this.db.rawQuery(`WITH RECURSIVE invalid(id) AS (
        SELECT $2::text UNION
        SELECT o.id FROM cognition_v2_objects o JOIN invalid i ON
          (o.projection_event_id=i.id OR o.data->>'sourceEventId'=i.id OR EXISTS(SELECT 1 FROM jsonb_array_elements((o.data->'evidence') || COALESCE(o.data->'inferenceDependencies','[]'::jsonb)) e WHERE e->>'id'=i.id))
          WHERE o.tenant=$1
      ) INSERT INTO cognition_v2_revocations(tenant,source) SELECT $1,id FROM invalid ON CONFLICT DO NOTHING`, [tenant, source]);
    });
  }
  async revoked(tenant: string, source: string): Promise<boolean> {
    return (await this.db.rawQuery(`SELECT source FROM cognition_v2_revocations WHERE tenant=$1 AND source=$2`, [tenant, source])).length > 0;
  }
  /** PREPARED_KNOWLEDGE_V1 - document fragments compete among themselves and never crowd out the
   * cards, memories and receipts that latest() ranks. Local words only: rare ones weigh more, and
   * a fragment that shares none with the question is not a candidate. Serving still authorizes each. */
  async documents(tenant: string, actor: string, policyRevision: string, query: string, limit: number,
    /** Fragments that mean the same as the question, found off this store. They only order: what is served comes from here, with its permission. */
    meaning: readonly { sourceId: string; text: string; score: number }[] = []): Promise<CognitiveRecord[]> {
    const wanted = [...new Set(terms(query))].filter(t => t.length > 2 || /\d/u.test(t)).slice(0, 24);
    if (!wanted.length && !meaning.length) return [];
    const rows = await this.db.rawQuery<{ id: string; hits: number[]; near: number | null }>(`SELECT id,hits,near FROM (
      SELECT o.id,(SELECT max((m->>'score')::float8) FROM jsonb_array_elements($5::jsonb) m JOIN cognition_v2_rag_refs f ON f.tenant=o.tenant AND f.id=o.data->>'sourceEventId' AND f.actor=$2
        WHERE f.source_id=m->>'sourceId' AND o.data->>'body'=m->>'text') AS near,ARRAY(SELECT n::int FROM unnest($4::text[]) WITH ORDINALITY AS w(word,n)
        WHERE strpos(translate(lower((o.data->>'title')||' '||(o.data->>'body')),'áàäâéèëêíìïîóòöôúùüûñç','aaaaeeeeiiiioooouuuunc'),word)>0) AS hits
      FROM cognition_v2_objects o WHERE o.tenant=$1 AND o.kind='memory' AND o.id LIKE 'rag:%' AND o.data->>'lifecycle'='active'
        AND o.data->'visibility'->>'ownerActorId'=$2 AND o.data->'visibility'->>'policyRevision'=$3
        AND NOT EXISTS(SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=o.tenant AND r.source=o.id)
    ) scored WHERE cardinality(hits)>0 OR near IS NOT NULL`, [tenant, actor, policyRevision, wanted, JSON.stringify(meaning.map((m) => ({ ...m, text: m.text.slice(0, 4000) })))]);
    const seen = new Map<number, number>();
    for (const row of rows) for (const hit of row.hits) seen.set(hit, (seen.get(hit) ?? 0) + 1);
    const worded = rows.map(row => ({ id: row.id, near: Number(row.near ?? 0), words: row.hits.reduce((sum, hit) => sum + Math.log(1 + rows.length / seen.get(hit)!), 0) })), most = Math.max(...worded.map(w => w.words), 1e-9);
    const best = worded.map(w => ({ id: w.id, score: hybridScore(w.near, w.words / most) }))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, limit);
    const data = best.length ? await this.db.rawQuery<{ id: string; data: unknown }>(
      `SELECT DISTINCT ON (id) id,data FROM cognition_v2_objects WHERE tenant=$1 AND id=ANY($2::text[]) ORDER BY id,revision DESC`, [tenant, best.map(b => b.id)]) : [];
    const byId = new Map(data.map(row => [row.id, cognitiveRecordSchema.parse(row.data)]));
    return best.flatMap(b => byId.get(b.id) ?? []);
  }
  async latest(tenant: string, limit = 500, actor?: string,
    options: { query?: string; memoryKind?: CognitiveRecord["memoryKind"]; policyRevision?: string; now?: string; publicOnly?: boolean; excludeDocuments?: boolean } = {}): Promise<CognitiveRecord[]> {
    const asked = searchTerms(options.query ?? "");
    const rows = await this.db.rawQuery<{ data: CognitiveRecord }>(`SELECT latest.data FROM (
      SELECT DISTINCT ON (id) id,data FROM cognition_v2_objects WHERE tenant=$1 AND (NOT $10::boolean OR id NOT LIKE 'rag:%') ORDER BY id,revision DESC
    ) latest WHERE NOT EXISTS (SELECT 1 FROM cognition_v2_revocations r WHERE r.tenant=$1
      AND (r.source=latest.data->>'sourceEventId' OR r.source=latest.id OR EXISTS (SELECT 1 FROM jsonb_array_elements((latest.data->'evidence') || COALESCE(latest.data->'inferenceDependencies','[]'::jsonb)) dependency WHERE dependency->>'id'=r.source)))
    AND ($3::text IS NULL OR (latest.data->'visibility'->>'scope'='tenant' OR latest.data->'visibility'->>'ownerActorId'=$3))
    AND ($4::text IS NULL OR latest.data->>'memoryKind'=$4)
    AND ($5::text IS NULL OR latest.data->'visibility'->>'policyRevision'=$5
      OR (latest.data->'visibility'->>'scope'='private' AND latest.data->'visibility'->>'ownerActorId'=$3 AND latest.id NOT LIKE 'rag:%'))
    AND ($6::timestamptz IS NULL OR latest.data->>'expiresAt' IS NULL OR (latest.data->>'expiresAt')::timestamptz>$6)
    AND (NOT $7::boolean OR (latest.data->>'kind' NOT IN ('thought_ref','entity_ref') AND latest.data->>'lifecycle'='active'
      AND (jsonb_array_length(latest.data->'visibility'->'allowedActorIds')=0 OR latest.data->'visibility'->'allowedActorIds' ? $3)))
    ORDER BY CASE WHEN $9::boolean THEN (${HITS_SQL(FOLDED_SQL("(latest.data->>'title') || ' ' || (latest.data->>'body')"), "$8", "$11")} + ${FAMILY_SQL}
      + (latest.data->'signals'->>'relevance')::double precision * 0.5
      + (latest.data->'signals'->>'urgency')::double precision * 0.3
      + (latest.data->'signals'->>'novelty')::double precision * 0.2) ELSE 0 END DESC, CASE WHEN $9::boolean THEN latest.data->>'createdAt' END DESC NULLS LAST, latest.id
    LIMIT $2`, [tenant, Math.min(limit, 2000), actor ?? null, options.memoryKind ?? null,
      options.policyRevision ?? null, options.now ?? null, options.publicOnly ?? false, asked.exact, options.query !== undefined, options.excludeDocuments ?? false, asked.near]);
    return rows.map((r) => cognitiveRecordSchema.parse(r.data));
  }
}

/** Independent reads at the same time. Inside a transaction they share one connection, so they take turns. */
export async function together<T extends readonly unknown[]>(db: Pick<Store, "inTransaction">, ...reads: { [K in keyof T]: () => Promise<T[K]> }): Promise<T> {
  if (!db.inTransaction) return await Promise.all(reads.map((read) => read())) as unknown as T;
  const out: unknown[] = [];
  for (const read of reads) out.push(await read());
  return out as unknown as T;
}
