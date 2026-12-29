import { readNotificationPrefs } from "../../notification-preferences-store.ts";
import { cognitiveHumanTurnPayloadSchema } from "../../../../../packages/domain/src/cognition-v2.ts";
import { createHash } from "node:crypto";
import { transactionOutcome, type Store } from "../../db.ts";
import type { TenantScopedStore } from "../../db-tenant.ts";
import { backgroundFailure } from "../../log.ts";
// BUS_TENANT_SCOPE_V1 - tenant de la petición para owner/storage del sink.
import { currentTenantScope, runInTenantScope } from "../../tenant-scope.ts";
import { payloadSchemas,eventTypeSchema,eventSourceSchema,eventEnvelopeSchema,causalLinkSchema } from "./schemas.ts";
// EVENTBUS_SCHEMA_REGISTRY_V1 - registry consultable.
import { SchemaRegistry } from "./schema-registry.ts";
export const globalSchemaRegistry = new SchemaRegistry();
for (const [t, s] of Object.entries(payloadSchemas)) {
  try { globalSchemaRegistry.register({ type: t as SystemEventType, version: "1.0", schema: s }); } catch { /* ya registrado */ }
}
import { StoreQuery, StoreSink } from "./sinks/store.ts";
import type {
  EventAggregate,
  EventFilter,
  EventQuery,
  EventSink,
  SystemEvent,
  SystemEventSource,
  SystemEventType,
} from "./types.ts";
import { ulid } from "./ulid.ts";
import { globalSubscribers } from "./subscriber.ts";
import { observeKernel } from "../observability/hooks.ts";
// SERVICE_PRINCIPAL_V1 - identidad de servicio autenticada por contexto.
import { currentServicePrincipal } from "./service-principal.ts";

const KIND = "system-events";
/** BANDEJA_SIN_EMPRESA_V1 - aquí queda lo que nadie sabe de qué empresa es. No es una empresa: nadie puede entrar en ella y sus avisos no se reparten. */
export const UNASSIGNED = "sin-empresa";
const DEDUPE_KIND = "dedupe-state";
const PUBLICATION_KIND = "event-publications";
// EVENTBUS_DEDUPE_TTL_V1 - TTL configurable.
const DEDUPE_TTL_MS = Math.max(1, Math.min(86_400_000, Number(process.env.EVENTBUS_DEDUPE_TTL_MS) || 60_000));
// EVENTBUS_DEDUPE_LRU_V1 - LRU configurable.
const DEDUPE_MAX_ENTRIES = Math.max(1, Math.min(4096, Math.floor(Number(process.env.EVENTBUS_DEDUPE_LRU) || 64)));

/** EVENTS_CAUSAL_ENVELOPE_V1 - vinculo causal explicito del productor gobernado. */
export type CausalLink = { kind: "root" } | { kind: "derived"; causationId: string };

export interface EmitOptions {
  correlationId?: string;
  causationId?: string;
  /** EVENTS_CAUSAL_ENVELOPE_V1 - actor autenticado o principal de servicio. */
  actorId?: string;
  /**
   * EVENTS_ACTOR_PROVENANCE_V1 - naturaleza del actor. Un principal de servicio
   * debe declararse como tal y usar un id con prefijo `service:`; un actor
   * humano solo se acepta si coincide con el actor del contexto autorizado.
   */
  actorKind?: "human" | "service";
  /** EVENTS_CAUSAL_ENVELOPE_V1 - exige actor, tenant y correlacion explicitos. */
  causal?: CausalLink;
  /**
   * EVENTBUS_DEDUPE_KEY_V1 - clave de deduplicacion explicita.
   *
   * Si se pasa, el bus deduplica: dos emisiones con la misma clave en la
   * ventana de 60s solo escriben la primera. Los emisores de RUIDO
   * (reintentos, estados que cambian repetidamente) la pasan.
   *
   * Si NO se pasa, el bus NO deduplica. Los emisores FACTUALES
   * (entity.updated, entity.created, relation.created) no la pasan,
   * porque cada emision es un hecho nuevo y no debe descartarse.
   *
   * Antes de esto, el bus deduplicaba siempre con
   * `${owner}:${type}:${source.kind}:${source.id}`. Eso descartaba el
   * segundo entity.updated del mismo cliente en 60s, corrompiendo el
   * event log factual.
   */
  dedupeKey?: string;
  /** Stable producer transition key, independent of the TTL noise filter. */
  publicationKey?: string;
  /** MULTI_TENANT_V1 - tenantId. Si no se pasa, se usa owner. */
  tenantId?: string;
  notify?: { title: string; body: string; key: string };
}

/** Resultado de una emision: persistido y cuantos subscribers lo recibieron. */
export interface EmitResult {
  id: string;
  tenantId: string;
  persisted: boolean;
  delivered: number;
  pendingCommit?: boolean;
  commitOutcome?: "unknown";
  duplicate?: boolean;
  error?: string;
}

interface DedupeState {
  id: string;
  version: number;
  seen: { key: string; at: number }[];
}

export class EventBus {
  constructor(
    private readonly db: Store | TenantScopedStore,
    private readonly sink: EventSink = new StoreSink(db),
    private readonly query: EventQuery = new StoreQuery(db),
    private readonly options: {
      /** Resuelve el tenant real de un owner cuando no hay scope de peticion. */
      tenantForOwner?: (owner: string) => Promise<string>;
      browserNotice?: (notice: import("../../browser-push.ts").BrowserNotice) => void;
    } = {},
  ) {}

  /** Verify a caller's transaction store before a governed publication
   * stages any event. A sink on another connection is not atomic with it. */
  usesTransactionStore(db:Store):boolean {
    return (this.db===db || ("usesTransactionStore" in this.db && this.db.usesTransactionStore(db))) &&
      this.sink.sharesTransactionWith?.(this.db)===true;
  }

  async emit<T extends Record<string, unknown>>(
    owner: string,
    type: SystemEventType,
    source: SystemEventSource,
    payload: T,
    options: EmitOptions = {},
  ): Promise<EmitResult> {
    const startedAt = Date.now();
    let proposedEvent: { id: string; tenantId: string } | undefined;
    let committed: EmitResult | undefined;
    try {
      // EVENTS_BUS_EMIT_VALIDATES_TENANT_V1
      // EVENTBUS_METRIC_ERRORS_V1
      if(options.publicationKey!==undefined){
        if(!options.publicationKey.trim()||options.publicationKey.length>1024||options.dedupeKey!==undefined||!options.tenantId||options.notify)
          throw Error("EVENT_PUBLICATION_KEY_INVALID");
        if(this.db.inTransaction||this.sink.sharesTransactionWith?.(this.db)!==true)
          throw Error("EVENT_PUBLICATION_TRANSACTION_REQUIRED");
      }
      eventTypeSchema.parse(type);
      source=eventSourceSchema.parse(source);
      if(options.causal!==undefined)causalLinkSchema.parse(options.causal);
      if(options.actorKind!==undefined&&!["human","service"].includes(options.actorKind))throw Error("EVENT_ACTOR_KIND_INVALID");
      if(this.db.inTransaction&&this.sink.sharesTransactionWith?.(this.db)!==true)throw Error("EVENT_SINK_TRANSACTION_MISMATCH");
      const schema = payloadSchemas[type];
      const parsed = schema.parse(payload) as T;
      // EVENTBUS_TENANT_RESOLVE_V1 - owner es el usuario; tenantId es la
      // empresa. Antes se hacia `tenantId: options.tenantId ?? owner`, asi que
      // todo evento sin tenant explicito quedaba atribuido al usuario y el
      // subscriber del kernel abria turnos en un tenant fantasma.
      const requestTenant = currentTenantScope()?.tenantId;
      if (requestTenant && options.tenantId && requestTenant !== options.tenantId) {
        throw new Error(`TENANT_MISMATCH: request scope ${requestTenant} != event tenant ${options.tenantId}`);
      }
      const tenantId = await this.resolveTenant(owner, options.tenantId, type);
      // El evento y el StoreSink deben usar la misma partición. TenantScopedStore
      // resuelve por owner; fijamos el tenant ya validado durante las escrituras.
      const emitInTenant = <T>(operation: () => T): T =>
        runInTenantScope({ tenantId, actorId: requestTenant ? currentTenantScope()?.actorId ?? owner : owner }, operation);
      // EVENTS_CAUSAL_ENVELOPE_V1 - admision del perfil causal-1. No se deduce
      // root de la ausencia de causationId y no se admite un derivado cuyo
      // antecedente no exista en el mismo tenant y correlacion.
      const causal = options.causal;
      const scopedActor = currentTenantScope()?.actorId;
      // EVENTS_ACTOR_AUTHENTICITY_V1 - exigir `actorId` no lo autentica. En el
      // perfil causal-1 el actor sale del contexto autorizado; un id aportado
      // por el llamador solo se acepta si coincide con el. Un proceso interno
      // usa una identidad de servicio explicita (`service:*`), nunca una
      // identidad humana inventada ni la personalidad visible.
      let actorKind: "human" | "service" | undefined;
      if (causal) {
        if (!options.tenantId) throw new Error("CAUSAL_TENANT_REQUIRED");
        if (!options.correlationId) throw new Error("CAUSAL_CORRELATION_REQUIRED");
        const declared = options.actorId;
        // SERVICE_PRINCIPAL_AUTHENTICATED_V1 - la identidad de servicio no se
        // deduce de un prefijo: solo existe si el kernel abrio el scope del
        // principal registrado con `runAsServicePrincipal`. El `actorKind` del
        // llamador se contrasta con la identidad ambiente; nunca la crea. Un
        // principal ambiente puede aportar el actor; un campo declarado, no.
        const principal = currentServicePrincipal();
        if (!declared && !scopedActor && !principal) throw new Error("CAUSAL_ACTOR_REQUIRED");
        if (declared && scopedActor && declared !== scopedActor)
          throw new Error("ACTOR_NOT_AUTHENTICATED");
        let actorId: string;
        if (principal) {
          if (scopedActor) throw new Error("SERVICE_SCOPE_CONFLICT");
          if (options.actorKind === "human") throw new Error("ACTOR_KIND_MISMATCH");
          if (declared && declared !== principal.id)
            throw new Error("ACTOR_NOT_AUTHENTICATED");
          if (!principal.sources.includes(source.kind))
            throw new Error("SERVICE_ACTOR_SOURCE_INVALID");
          actorId = principal.id;
          actorKind = "service";
        } else {
          if (options.actorKind === "service") throw new Error("ACTOR_NOT_AUTHENTICATED");
          // Un id humano declarado sin contexto autorizado es exactamente la
          // identidad inventada que este perfil no acepta.
          if (!scopedActor) throw new Error("ACTOR_NOT_AUTHENTICATED");
          actorId = declared ?? scopedActor;
          actorKind = "human";
        }
        if (source.personaId && source.personaId === actorId)
          throw new Error("PERSONA_IS_NOT_AN_ACTOR");
        options = { ...options, actorId };
        if (causal.kind === "root" && options.causationId)
          throw new Error("CAUSAL_ROOT_WITH_CAUSATION");
        if (causal.kind === "derived") {
          if (options.causationId && options.causationId !== causal.causationId)
            throw new Error("CAUSAL_CAUSATION_MISMATCH");
          const antecedent = await emitInTenant(() =>
            this.db.get<SystemEvent>(owner, KIND, causal.causationId),
          );
          if (!antecedent)
            throw new Error(`CAUSAL_ANTECEDENT_NOT_FOUND: ${causal.causationId}`);
          if (antecedent.id!==causal.causationId||antecedent.owner!==owner)throw Error("CAUSAL_ANTECEDENT_IDENTITY_MISMATCH");
          if (antecedent.tenantId !== tenantId)
            throw new Error("CAUSAL_ANTECEDENT_TENANT_MISMATCH");
          if (antecedent.correlationId !== options.correlationId)
            throw new Error("CAUSAL_ANTECEDENT_CORRELATION_MISMATCH");
          eventEnvelopeSchema.parse(antecedent);
          payloadSchemas[antecedent.type].parse(antecedent.payload);
          if(!antecedent.causalKind)throw Error("CAUSAL_ANTECEDENT_UNGOVERNED");
        }
      }
      if (type === "cognition.v2.turn.admitted") {
        const turn = cognitiveHumanTurnPayloadSchema.parse(parsed);
        if (causal?.kind !== "root" || actorKind !== "human" || source.kind !== "context" ||
            turn.identity.tenantId !== tenantId || turn.identity.actorId !== options.actorId ||
            turn.identity.owner !== owner || scopedActor !== owner)
          throw new Error("HUMAN_TURN_ENVELOPE_DENIED");
      }
      // EVENTBUS_CTX_FALLBACK_V1 - hereda correlationId/causationId si no vienen.
      const logCtx = (await import("../../log.ts")).logContext.getStore();
      const finalCorrelationId = options.correlationId ?? logCtx?.correlationId;
      const finalCausationId =
        options.causationId ?? (causal?.kind === "derived" ? causal.causationId : undefined);
      const event: SystemEvent<T> = {
        id: ulid(),
        schemaVersion: "1.0",
        // EVENTS_BUS_TENANT_SCOPED_FALLBACK_V1
        tenantId,
        owner,
        type,
        emittedAt: new Date().toISOString(),
        source,
        ...(finalCorrelationId ? { correlationId: finalCorrelationId } : {}),
        ...(finalCausationId ? { causationId: finalCausationId } : {}),
        ...(options.actorId ? { actorId: options.actorId } : {}),
        ...(actorKind ? { actorKind } : {}),
        ...(causal ? { causalKind: causal.kind } : {}),
        payload: parsed,
      };
      eventEnvelopeSchema.parse(event);
      // Detach mutable producer objects and reject non-JSON payloads before append.
      const serialized=JSON.stringify(event);
      if(Buffer.byteLength(serialized,"utf8")>1048576)throw Error("EVENT_SIZE_LIMIT");
      const durableEvent=eventEnvelopeSchema.parse(JSON.parse(serialized)) as SystemEvent<T>;
      proposedEvent = { id: durableEvent.id, tenantId };
      // Dedupe and journal append must commit or roll back together.
      // No process-local cache may suppress an event after a rolled-back reservation.
      let previousPublication:string|undefined;
      const append = async () => {
        if(options.publicationKey!==undefined){
          const receiptId=createHash("sha256").update(JSON.stringify([tenantId,owner,options.publicationKey])).digest("hex");
          const binding=createHash("sha256").update(JSON.stringify([type,source,parsed,options.correlationId??null,options.causationId??null,options.actorId??null,actorKind??null,causal??null])).digest("hex");
          const reserved=await this.db.insertIfAbsent(owner,PUBLICATION_KIND,{id:receiptId,eventId:durableEvent.id,binding});
          if(!reserved){
            const receipt=await this.db.get<{id:string;eventId:string;binding:string}>(owner,PUBLICATION_KIND,receiptId);
            if(!receipt||receipt.binding!==binding)throw Error("EVENT_PUBLICATION_CONFLICT");
            const prior=await this.db.get<SystemEvent>(owner,KIND,receipt.eventId);
            if(!prior||prior.id!==receipt.eventId||prior.tenantId!==tenantId||prior.owner!==owner||prior.type!==type||!Number.isSafeInteger(prior.seq)||prior.seq!<1)
              throw Error("EVENT_PUBLICATION_EVIDENCE_MISSING");
            previousPublication=prior.id;
            return false;
          }
        }
        if (options.dedupeKey !== undefined) {
          if (this.sink.sharesTransactionWith?.(this.db) !== true)
            throw Error("EVENT_DEDUPE_TRANSACTION_MISMATCH");
          if (!await this.reserveDedupe(tenantId, owner, options.dedupeKey)) return false;
        }
        await this.sink.write(durableEvent);
        if(options.publicationKey!==undefined&&(!Number.isSafeInteger(durableEvent.seq)||durableEvent.seq!<1))
          throw Error("EVENT_PUBLICATION_SEQUENCE_REQUIRED");
        return true;
      };
      const appended = await emitInTenant(() => options.dedupeKey === undefined && options.publicationKey === undefined
        ? append()
        : this.db.transaction(append));
      if(!appended)return previousPublication
        ?{id:previousPublication,tenantId,persisted:true,delivered:0,duplicate:true}
        :{id:"",tenantId,persisted:false,delivered:0,duplicate:true};
      const result: EmitResult = { id: event.id, tenantId, persisted: !this.db.inTransaction, delivered: 0,
        ...(this.db.inTransaction ? { pendingCommit: true } : {}) };
      committed = result;
      const notifyCommitted = async () => {
        result.persisted = true; result.pendingCommit = false;
        // KERNEL_TELEMETRY_BUS_COMMIT_V1 - la etapa se publica DESPUES del
        // commit durable; un sink lento no puede retrasar ni cambiar el emit.
        observeKernel({
          stage: "bus.commit",
          status: "ok",
          durationMs: Date.now() - startedAt,
          ...(finalCorrelationId ? { correlationId: finalCorrelationId } : {}),
        });
        try {
      // EVENTS_BUS_PUBLISH_V1 Ã¢â‚¬â€ publicar a subscribers en vivo (SSE, mÃƒÂ©tricas).
      // Ver: docs/audits/08-bus-de-eventos/miniaudit.md ("Sin SSE").
      // EVENTBUS_PUBLISH_SUBSCRIBERS_V1
      if (tenantId === UNASSIGNED) return;
      const delivered = globalSubscribers.publish(durableEvent);
      result.delivered = delivered;
      if (options.notify) {
        // BUS_NOTIFY_PREFS_V1 - antes el bus escribia siempre en
        // notifications, ignorando las preferencias del usuario en
        // notification-prefs. Ahora consultamos prefs y, si el tipo esta
        // deshabilitado, no escribimos la notificacion. El evento sigue
        // emitiendose al bus por si otros consumidores lo quieren.
        const prefs = await emitInTenant(() => readNotificationPrefs(this.db, owner, event.tenantId)
          .catch(() => null));
        // EVENTBUS_NOTIFY_PREF_FILTER_V1
        const disabled = prefs?.disabled ?? [];
        if (!disabled.includes(type)) {
          const notify = options.notify;
          const inserted = await emitInTenant(() => this.db.insertIfAbsent(owner, "notifications", {
            id: createHash("sha256").update(notify.key).digest("hex"),
            taskId: source.kind === "task" ? source.id : undefined,
            title: notify.title.slice(0, 200),
            body: notify.body.slice(0, 2000),
            createdAt: event.emittedAt,
            read: false,
          }));
          if (inserted) this.options.browserNotice?.({ owner, tenantId: event.tenantId, type });
        }
      }

        } catch (error) {
          result.error = "POST_COMMIT_NOTIFICATION_FAILED";
          backgroundFailure(`event notification ${type}`, error);
        }
      };
      if (typeof this.db.afterCommit === "function" && this.db.afterCommit(notifyCommitted, (error) => {
        result.persisted = false; result.pendingCommit = false;
        const outcome = transactionOutcome(error);
        if (outcome === "unknown") {
          result.commitOutcome = "unknown"; result.error = "OUTER_TRANSACTION_OUTCOME_UNKNOWN";
        } else result.error = "OUTER_TRANSACTION_ROLLED_BACK";
        observeKernel({
          stage: "bus.rollback",
          status: outcome === "unknown" ? "unknown" : "failed",
          durationMs: Date.now() - startedAt,
          errorClass: outcome === "unknown" ? "commit_unknown" : "rolled_back",
        });
      })) return result;
      if(result.pendingCommit){
        result.pendingCommit=false;
        result.error="EVENT_COMMIT_HOOK_UNAVAILABLE";
        return result;
      }
      await notifyCommitted();
      return result;
    } catch (error) {
      // A joined transaction cannot independently roll back a reservation.
      // Let the owning transaction fail instead of returning a soft error.
      if (options.dedupeKey !== undefined && this.db.inTransaction && !committed) throw error;
      // EVENTBUS_ERROR_METRIC_V1 - contador de errores.
      import("../../metrics/registry.ts")
        .then(({ globalMetrics }) => { globalMetrics.inc("event_bus_errors_total", { type }); })
        .catch(() => {});
      backgroundFailure(`event emit ${type}`, error);
      if (committed) return { ...committed, error: "POST_COMMIT_NOTIFICATION_FAILED" };
      if (transactionOutcome(error) === "unknown") return {
        id: proposedEvent?.id ?? "", tenantId: proposedEvent?.tenantId ?? options.tenantId ?? "",
        persisted: false, delivered: 0, commitOutcome: "unknown", error: "TRANSACTION_COMMIT_OUTCOME_UNKNOWN",
      };
      return {
        id: "",
        tenantId: options.tenantId ?? currentTenantScope()?.tenantId ?? owner,
        persisted: false,
        delivered: 0,
        error: error instanceof Error ? error.message : "unknown",
      };
    }
  }

  /**
   * EVENTBUS_RESOLVE_TENANT_V1 - prioridad: explicito, scope de la peticion,
   * resolver inyectado. Si el resolver no lo sabe, no se adivina: va a la
   * bandeja, con metrica y registro. `system` es la instalacion. Un bus sin
   * resolver (pruebas y herramientas) conserva el owner.
   */
  private async resolveTenant(owner: string, explicit: string | undefined, type: string): Promise<string> {
    if (explicit) return explicit;
    const scoped = currentTenantScope()?.tenantId;
    if (scoped) return scoped;
    if (this.options.tenantForOwner && owner !== "system") {
      const resolved = await this.options.tenantForOwner(owner).catch((error) => { backgroundFailure(`event sin empresa: ${type}`, error); return undefined; });
      if (resolved) return resolved;
      import("../../metrics/registry.ts")
        .then(({ globalMetrics }) => { globalMetrics.inc("event_bus_missing_tenant_total", {}); })
        .catch(() => {});
      return UNASSIGNED;
    }
    if (owner !== "system") {
      import("../../metrics/registry.ts")
        .then(({ globalMetrics }) => { globalMetrics.inc("event_bus_missing_tenant_total", {}); })
        .catch(() => {});
    }
    return owner;
  }

  /**
   * EVENTBUS_REPLAY_TENANT_V1 - relee el log persistido de un tenant. Es la
   * base para consumidores con cursor: si el proceso pierde el evento en vivo,
   * puede recuperarlo del store en vez de perderlo para siempre.
   */
  async replayTenant(
    tenantId: string,
    filter: EventFilter,
    handler: (event: SystemEvent) => void | Promise<void>,
  ): Promise<number> {
    const db = this.db as unknown as {
      scanByPrefix?: <U>(
        kind: string,
        tenantId: string,
        limit?: number,
      ) => Promise<{ owner: string; value: U }[]>;
    };
    const limit = Math.min(Math.max(1, filter.limit ?? 200), 200);
    // EVENTS_PAGE_BEFORE_LIMIT_V1 - el cursor y los filtros se aplican en el
    // store ANTES del limite. Antes, `scanByPrefix(...,limit)` podia devolver
    // solo eventos anteriores al cursor y la recuperacion quedaba vacia pese a
    // existir filas posteriores.
    const scope=currentTenantScope();
    if(scope&&scope.tenantId!==tenantId)throw Error("EVENT_REPLAY_TENANT_MISMATCH");
    if (typeof this.query.pageTenant === "function") {
      const page = await this.query.pageTenant(tenantId, filter, limit);
      if (page) {
        if(page.some(e=>e.tenantId!==tenantId))throw Error("EVENT_REPLAY_TENANT_MISMATCH");
        for (const event of page) await handler(event);
        return page.length;
      }
    }
    // EVENTS_REPLAY_FALLBACK_EXPLICIT_V1 - el camino sin SQL no puede aplicar
    // cursor ni filtros antes de truncar. Antes devolvia una ventana truncada
    // que parecia una recuperacion completa; ahora falla explicitamente. Solo
    // se conserva el scan historico para una relectura sin filtros.
    const filtered = Boolean(
      filter.sinceId || filter.type || filter.since || filter.until || filter.sourceId || filter.projectId,
    );
    if (filtered)
      throw new Error(
        "EVENT_REPLAY_UNSUPPORTED: durable paging requires a store with select(); refusing a truncated replay",
      );
    if (typeof db.scanByPrefix !== "function") return 0;
    const rows = await db.scanByPrefix<SystemEvent>("system-events", tenantId, limit);
    const events = rows
      .map((row) => row.value)
      .filter((event) => event && event.tenantId === tenantId)
      .filter((event) => !filter.type || (Array.isArray(filter.type) ? filter.type.includes(event.type) : event.type === filter.type))
      .filter((event) => !filter.sinceId || event.id > filter.sinceId)
      .filter((event) => !filter.since || event.emittedAt >= filter.since)
      .filter((event) => !filter.until || event.emittedAt <= filter.until)
      .sort((a, b) => a.emittedAt.localeCompare(b.emittedAt) || a.id.localeCompare(b.id))
      .slice(0, limit);
    for (const event of events) await handler(event);
    return events.length;
  }

  async list(owner: string, filter: EventFilter = {}): Promise<SystemEvent[]> {
    return this.query.recent(owner, filter);
  }

  async aggregate(owner: string, hours = 24): Promise<EventAggregate[]> {
    return this.query.aggregate(owner, hours);
  }

  async purge(days = 90): Promise<number> {
    return this.db.purgeOlderThan(KIND, days);
  }

  /**
   * Durable bounded dedupe for explicitly opted-in noise events. A write to
   * the common LRU row serializes reservations across processes. Its update
   * and the journal append share the caller's transaction.
   */
  private async reserveDedupe(tenantId: string, owner: string, key: string): Promise<boolean> {
    if (!key.trim() || key.length > 1024) throw Error("EVENT_DEDUPE_KEY_INVALID");
    // Include tenant even when a legacy unscoped Store is injected.
    const id = "lru:" + createHash("sha256").update(JSON.stringify([tenantId, owner])).digest("hex");
    await this.db.insertIfAbsent(owner, DEDUPE_KIND, { id, version: 0, seen: [] });
    for (let attempt = 0; attempt < 8; attempt++) {
      const state = await this.db.get<DedupeState>(owner, DEDUPE_KIND, id);
      if (!state || !Array.isArray(state.seen)) throw Error("EVENT_DEDUPE_STATE_INVALID");
      const now = Date.now();
      const seen = state.seen.filter(entry => now - entry.at < DEDUPE_TTL_MS);
      // CAS with an exact scalar revision, not JSONB array containment alone.
      const version = state.version;
      if (!Number.isSafeInteger(version) || version < 0 || version >= Number.MAX_SAFE_INTEGER)
        throw Error("EVENT_DEDUPE_VERSION_INVALID");
      if (seen.some(entry => entry.key === key)) return false;
      const updated = await this.db.compareAndSwap<DedupeState>(owner, DEDUPE_KIND, id,
        { id, version, seen: state.seen },
        { version: version + 1, seen: [...seen, { key, at: now }].slice(-DEDUPE_MAX_ENTRIES) });
      if (updated) return true;
    }
    throw Error("EVENT_DEDUPE_RESERVATION_CONFLICT");
  }
}
