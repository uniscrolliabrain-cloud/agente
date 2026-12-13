// KERNEL_CONSOLIDATE_ON_CLOSE_V1 - consolidate se ejecuta al cerrar turno.
// KERNEL_V2
//
// Cambios respecto a V1:
//   - openTurn ahora lee el tenant y lo pasa explicitamente al store.
//   - openChildTurn: si el slow sigue tras cerrar el padre, abre hijo.
//   - closeTurn recibe closedBy ademas de reason.
//   - thoughtsOf pasa tenantId.

import { createHash, randomUUID } from "node:crypto";
import type { AuditStore } from "./audit/store.ts";
import type { KernelContext } from "./context/kernel-context.ts";
import type {
  KernelThought,
  KernelWriterPort,
} from "../../../../packages/domain/src/kernel.ts";
import type { TenantConfigResolver } from "./config/tenant-config.ts";
import { thoughtSchema, type Thought } from "./graph/thought.ts";
import type { TurnStore } from "./graph/store.ts";
import type { Turn, TurnCloseReason, TurnClosedBy } from "./graph/turn.ts";
import type { TenantResolver } from "./tenancy/resolver.ts";
import { globalMetrics } from "../metrics/registry.ts";
import type { GraphPort } from "./graph/port.ts";

export interface KernelDeps {
  // KERNEL_DEPS_EXTEND_V1 - hooks de append y open para que bus-emitter
  // pueda emitir sin acoplarse al kernel. Ambos se disparan en try/catch
  // y no pueden romper la operacion del kernel.
  onThoughtAppended?: (thought: import("./graph/thought.ts").Thought) => void;
  onTurnOpened?: (turn: import("./graph/turn.ts").Turn) => void;
  store: TurnStore;
  // KERNEL_ATOMIC_EVIDENCE_V1 - transaccion compartida por store y audit. Si
  // se inyecta, cada mutacion del kernel y su entrada de auditoria se
  // confirman o se revierten juntas. Debe ser reentrante (Store.transaction
  // lo es por AsyncLocalStorage) y cubrir la misma conexion que store y audit.
  transaction?: <T>(fn: () => Promise<T>) => Promise<T>;
  // KERNEL_TURN_RESERVATION_V1 - bloqueo de fila dentro de `transaction`.
  // Serializa la busqueda+apertura de un turno idempotente.
  lock?: (tenantId: string, key: string) => Promise<void>;
  tenants: TenantResolver;
  audit: AuditStore;
  config: TenantConfigResolver;
  // VIEWS_BUSINESS_GRAPH_V1
  // Ver: auditor
  businessGraph?: {
    entities?: (tenantId: string, params: Record<string, unknown>) => Promise<unknown>;
    neighborhood?: (tenantId: string, params: Record<string, unknown>) => Promise<unknown>;
    timeline?: (tenantId: string, params: Record<string, unknown>) => Promise<unknown>;
  };

  // KERNEL_GRAPH_PORT_WIRE_V1 - puerto tipado hacia el grafo de negocio.
  // businessGraph se mantiene por compatibilidad; graph es el contrato nuevo.
  graph?: GraphPort;
}

// KERNEL_METRICS_V1
// Ver: auditor
globalMetrics.counter(
  "agente_kernel_turns_opened_total",
  "Turnos abiertos por el kernel",
);
globalMetrics.counter(
  "agente_kernel_turns_closed_total",
  "Turnos cerrados",
);
globalMetrics.counter(
  "agente_kernel_thoughts_appended_total",
  "Thoughts agregados por el kernel",
);

export class Kernel implements KernelWriterPort {
  // KERNEL_DEPS_PUBLIC_V1 - deps publico para que kernel-routes, views y
  // debug endpoints puedan leer store, tenants y audit sin cast.
  // KERNEL_DEPS_PUBLIC_V1 - deps publico para kernel-routes, views y debug.
  constructor(readonly deps: KernelDeps) {}

  // KERNEL_ATOMIC_EVIDENCE_V1 - sin transaccion inyectada (dobles de test,
  // stores en memoria) se conserva el comportamiento secuencial previo.
  private atomically<T>(fn: () => Promise<T>): Promise<T> {
    return this.deps.transaction ? this.deps.transaction(fn) : fn();
  }

  // KERNEL_TENANT_SINGLE_SOURCE_V1 - un unico lugar resuelve el tenant.
  // Antes openTurn/appendThought respetaban ctx.tenantId y closeTurn/thoughtsOf
  // volvian a resolver por owner: con un cambio de membership entre medias el
  // cierre buscaba el turno en otro tenant.
  private async tenantOf(ctx: KernelContext): Promise<string> {
    const { currentTenantScope }=await import("../tenant-scope.ts");
    if(!ctx.tenantId||ctx.tenantId.includes(":"))throw Error("KERNEL_TENANT_REQUIRED");
    const scope=currentTenantScope();
    if(scope&&scope.tenantId!==ctx.tenantId)throw Error("KERNEL_TENANT_SCOPE_MISMATCH");
    return ctx.tenantId;
  }

  /** Tree ownership is independent of tenant membership. */
  private async ownedTurn(ctx: KernelContext, tenantId: string, turnId: string): Promise<Turn> {
    const turn = await this.deps.store.getTurn(tenantId, turnId);
    if (!turn || turn.tenantId !== tenantId || turn.owner !== ctx.owner) {
      throw new Error("KERNEL_TURN_NOT_ACCESSIBLE");
    }
    return turn;
  }

  // KERNEL_ATTENTION_BY_PERSONA_V1
  // KERNEL_LIST_TURNS_FOR_OWNER_V1
  // KERNEL_ATTENTION_PAIRS_EXPORT_V1
  async attentionPairs(ctx: KernelContext, personaA: string, personaB: string): Promise<unknown> {
    const turnsA = (await this.listTurns(ctx, 200)).filter((t) => t.personaId === personaA);
    const turnsB = (await this.listTurns(ctx, 200)).filter((t) => t.personaId === personaB);
    return { personaA, personaB, turnCountA: turnsA.length, turnCountB: turnsB.length };
  }

  async listTurnsForOwner(ctx: KernelContext, owner: string, limit: number): Promise<import("./graph/turn.ts").Turn[]> {
    const all = await this.listTurns(ctx, limit);
    return all.filter((t) => t.owner === owner).slice(0, limit);
  }

  // KERNEL_OPEN_TURN_HOOK_V1
  // KERNEL_ACTOR_PROPAGATE_V1 - actor.id = ctx.actorId. owner se mantiene.
  async openTurn(ctx: KernelContext, trigger: string): Promise<Turn> {
    // KERNEL_CTX_TENANT_V1 - si el ctx trae tenantId ya resuelto, se usa.
    const tenantId = await this.tenantOf(ctx);
    // KERNEL_SET_LIMIT_V1 — propaga maxThoughtsPerTurn al store si esta disponible.
    try {
      const cfg = await this.deps.config.resolve(tenantId);
      const store = this.deps.store as TurnStore & { setLimitForTenant?: (t: string, n: number) => void };
      store.setLimitForTenant?.(tenantId, cfg.maxThoughtsPerTurn);
    } catch { /* nonfatal */ }
    // KERNEL_OPEN_TURN_PERSONA_V1 - propaga el personaId del contexto al store.
    const turn = await this.atomically(() => this.recordOpenedTurn(ctx, tenantId, trigger));
    // KERNEL_APPEND_THOUGHT_FIRE_HOOK_V1 - hook y metrica tras el commit: un
    // turno revertido no se anuncia.
    try { this.deps.onTurnOpened?.(turn); } catch { /* nonfatal */ }
    globalMetrics.inc("agente_kernel_turns_opened_total", {});
    return turn;
  }

  private async recordOpenedTurn(ctx: KernelContext, tenantId: string, trigger: string): Promise<Turn> {
    const opened = await this.deps.store.openTurn(tenantId, ctx.owner, trigger, ctx.personaId);
    await this.deps.audit.append({
      tenantId,
      owner: ctx.owner,
      action: "turn.opened",
      actor: { kind: ctx.role, id: ctx.actorId },
      payload: { turnId: opened.id, trigger, requestId: ctx.requestId },
    });
    return opened;
  }

  /**
   * KERNEL_OPEN_TURN_IDEMPOTENT_V1
   * ya hay uno abierto con la misma correlationId o trigger.
   * Ver: auditor
   */
  async openTurnIdempotent(ctx: KernelContext, trigger: string): Promise<Turn> {
    const tenantId = await this.tenantOf(ctx);
    const store = this.deps.store as TurnStore & {
      listOpenTurnsForThread?: (tenantId: string, owner: string) => Promise<Turn[]>;
    };
    if (typeof store.listOpenTurnsForThread !== "function") throw new Error("KERNEL_RESERVATION_UNSUPPORTED");
    const listOpen = store.listOpenTurnsForThread.bind(store);
    // Never advertise durable idempotency without a transactional lock.
    if (!this.deps.transaction || !this.deps.lock) throw new Error("KERNEL_RESERVATION_LOCK_REQUIRED");
    // KERNEL_TURN_RESERVATION_V1 - busqueda y apertura dentro de una misma
    // transaccion y bajo un bloqueo por (owner, persona, trigger): dos mensajes
    // simultaneos comparten un turno en vez de abrir dos.
    const reserved = await this.atomically(async () => {
      if (this.deps.transaction && this.deps.lock) {
        const key = createHash("sha256").update(JSON.stringify([ctx.owner, ctx.personaId ?? null, trigger])).digest("hex");
        await this.deps.lock(tenantId, `open-turn:${key}`);
      }
      const open = await listOpen(tenantId, ctx.owner);
      // KERNEL_OPEN_TURN_IDEMPOTENT_PERSONA_V1 - si el ctx trae personaId, filtra por el.
      const matching = open.find(
        (turn) =>
          turn.triggers.includes(trigger) &&
          (turn.personaId ?? null) === (ctx.personaId ?? null) &&
          turn.owner === ctx.owner && turn.tenantId === tenantId && turn.status === "open",
      );
      if (!matching) return { turn: await this.recordOpenedTurn(ctx, tenantId, trigger), created: true };
      await this.deps.audit.append({
        tenantId,
        owner: ctx.owner,
        action: "turn.opened",
        actor: { kind: ctx.role, id: ctx.actorId },
        payload: {
          turnId: matching.id,
          trigger,
          requestId: ctx.requestId,
          reused: true,
        },
      });
      return { turn: matching, created: false };
    });
    // Emit creation hook only for a newly committed reservation, never on reuse.
    if (reserved.created) {
      try { this.deps.onTurnOpened?.(reserved.turn); } catch { /* nonfatal */ }
    }
    if (reserved.created) globalMetrics.inc("agente_kernel_turns_opened_total", {});
    return reserved.turn;
  }

  async openChildTurn(ctx: KernelContext, parentTurnId: string, trigger: string): Promise<Turn> {
    const tenantId = await this.tenantOf(ctx);
    return this.atomically(async () => {
      await this.ownedTurn(ctx, tenantId, parentTurnId);
      const turn = await this.deps.store.openChildTurn(tenantId, ctx.owner, parentTurnId, trigger);
      await this.deps.audit.append({
        tenantId,
        owner: ctx.owner,
        action: "turn.opened",
        actor: { kind: ctx.role, id: ctx.actorId },
        payload: {
          turnId: turn.id,
          parentTurnId,
          trigger,
          requestId: ctx.requestId,
          child: true,
        },
      });
      return turn;
    });
  }

  // C07_KERNEL_ASYNC_RESULT_V2: durable cognitive recording, not execution.
  async captureAsyncResult(ctx: KernelContext, input: { operationId: string; content: string; createdAt: string; epistemic: string }): Promise<Thought> {
    const tenantId = await this.tenantOf(ctx);
    if (!this.deps.store.captureClosedResult) throw new Error("ASYNC_KERNEL_CAPTURE_UNSUPPORTED");
    const key = createHash("sha256").update(JSON.stringify([tenantId, ctx.owner, input.operationId])).digest("hex");
    const turnId = `async-turn:${key}`, thoughtId = `async-thought:${key}`;
    const thought = thoughtSchema.parse({ id: thoughtId, tenantId, turnId, owner: ctx.owner,
      actor: { kind: "slow-llm", id: "slow-v2", onBehalfOf: ctx.actorId }, role: "observation",
      content: input.content, attention: { id: `attention:${key}`, author: "slow", primary: `task:${input.operationId}`,
        query: "async cognitive result", intent: "record_result", confidence: 0, timestamp: input.createdAt,
        metadata: { epistemic: input.epistemic, sourceOperationId: input.operationId } },
      provenance: { source: "slow.v2", timestamp: input.createdAt, correlationId: ctx.correlationId ?? input.operationId } });
    const captureClosedResult = this.deps.store.captureClosedResult.bind(this.deps.store);
    // KERNEL_ATOMIC_EVIDENCE_V1 - captura y auditoria en la misma transaccion:
    // un reintento con los mismos IDs no puede encontrar el thought sin su
    // entrada de auditoria.
    const captured = await this.atomically(async () => {
      const result = await captureClosedResult({ id: turnId, tenantId, owner: ctx.owner,
        startedAt: input.createdAt, closedAt: input.createdAt, status: "closed", closeReason: "response", closedBy: "system",
        thoughtIds: [thoughtId], childTurnIds: [], triggers: ["async.cognition.result"], quiescenceMs: 0 }, thought);
      if (result.created) await this.deps.audit.append({ tenantId, owner: ctx.owner, action: "thought.appended",
        actor: { kind: "slow-llm", id: "slow-v2" }, payload: { thoughtId, turnId, role: "observation", sourceOperationId: input.operationId } });
      return result;
    });
    return captured.thought;
  }

  async appendThought(
    ctx: KernelContext,
    input: Omit<Thought, "id" | "tenantId" | "turnId" | "owner" | "provenance"> & {
      turnId: string;
      provenance?: Partial<Thought["provenance"]>;
    },
  ): Promise<Thought> {
    // KERNEL_CTX_TENANT_RESPECT_FIX_V1 - antes siempre resolviamos el tenant
    // desde ctx.owner, ignorando ctx.tenantId si venia. Si el resolver cambia
    // de tenant (por TTL de cache) entre openTurn y appendThought, el thought
    // apunta a otro tenant y el append falla con Tenant mismatch. Ahora
    // respetamos ctx.tenantId cuando viene.
    const tenantId = await this.tenantOf(ctx);
    // KERNEL_APPEND_THOUGHT_PERSONA_V1 - si el ctx trae personaId, se persiste en el actor.
    const baseActor = { ...(input as { actor?: Record<string, unknown> }).actor } as Record<string, unknown>;
    const enrichedActor = ctx.personaId
      ? { ...baseActor, personaId: ctx.personaId }
      : baseActor;
    const thought = thoughtSchema.parse({
      ...input,
      id: randomUUID(),
      tenantId,
      turnId: input.turnId,
      owner: ctx.owner,
      ...(ctx.personaId ? { actor: enrichedActor } : {}),
      provenance: {
        source: input.provenance?.source ?? ctx.role,
        timestamp: input.provenance?.timestamp ?? new Date().toISOString(),
        ...(input.provenance?.parentId !== undefined
          ? { parentId: input.provenance.parentId }
          : {}),
        // KERNEL_CORRELATION_PROPAGATE_V1 - correlationId del request al Thought.
        ...(input.provenance?.correlationId !== undefined
          ? { correlationId: input.provenance.correlationId }
          : ctx.correlationId !== undefined
            ? { correlationId: ctx.correlationId }
            : {}),
      },
    });
    const saved = await this.atomically(async () => {
      await this.ownedTurn(ctx, tenantId, thought.turnId);
      const appended = await this.deps.store.append(thought);
      await this.deps.audit.append({
        tenantId,
        owner: ctx.owner,
        action: "thought.appended",
        actor: { kind: appended.actor.kind, id: appended.actor.id },
        payload: {
          thoughtId: appended.id,
          turnId: appended.turnId,
          role: appended.role,
          requestId: ctx.requestId,
        },
      });
      return appended;
    });
    // KERNEL_APPEND_THOUGHT_HOOK_V1 - hook tras el commit del thought y su audit.
    try { this.deps.onThoughtAppended?.(saved); } catch { /* nonfatal */ }
    return saved;
  }

  async readTurn(ctx: KernelContext, turnId: string): Promise<Turn | undefined> {
    const tenantId = await this.tenantOf(ctx);
    const turn = await this.deps.store.getTurn(tenantId, turnId);
    return turn?.tenantId === tenantId && turn.owner === ctx.owner ? turn : undefined;
  }

  async thoughtsOf(ctx: KernelContext, turnId: string): Promise<Thought[]> {
    const turn = await this.readTurn(ctx, turnId);
    if (!turn) return [];
    return (await this.deps.store.thoughtsOf(turn.tenantId, turnId)).filter(
      (thought) => thought.tenantId === turn.tenantId && thought.owner === turn.owner && thought.turnId === turnId,
    );
  }

  // KERNEL_CLOSE_EMITS_BUS_V1
  async closeTurn(
    ctx: KernelContext,
    turnId: string,
    reason: TurnCloseReason,
    closedBy: TurnClosedBy,
  ): Promise<Turn> {
    const tenantId = await this.tenantOf(ctx);
    return this.atomically(async () => {
    await this.ownedTurn(ctx, tenantId, turnId);
    const turn = await this.deps.store.closeTurn(tenantId, turnId, reason, closedBy);
    // KERNEL_CLOSE_CHILDREN_V1 - si el store soporta cierre recursivo, lo usamos.
    // Cierra #198: los turnos hijos abiertos quedaban huerfanos.
    const store = this.deps.store as TurnStore & {
      closeTurnAndChildren?: (
        tenantId: string,
        turnId: string,
        reason: TurnCloseReason,
        closedBy: TurnClosedBy,
      ) => Promise<Turn[]>;
    };
    if (store.closeTurnAndChildren) {
      await store.closeTurnAndChildren(tenantId, turnId, reason, closedBy);
    }
    await this.deps.audit.append({
      tenantId,
      owner: ctx.owner,
      action: "turn.closed",
      actor: { kind: ctx.role, id: ctx.actorId },
      payload: { turnId, reason, closedBy, requestId: ctx.requestId },
    });
    return turn;
    });
  }

  async config(ctx: KernelContext) {
    const tenantId = await this.tenantOf(ctx);
    return this.deps.config.resolve(tenantId);
  }

  /**
   * KERNEL_LIST_TURNS_V1 - lista turnos del owner en su tenant.
   * Cierra #203: no habia forma de listar turnos para debug.
   */
  async listTurns(ctx: KernelContext, limit = 50): Promise<Turn[]> {
    const tenantId = await this.tenantOf(ctx);
    const store = this.deps.store as TurnStore & {
      listTurns?: (tenantId: string, limit: number) => Promise<Turn[]>;
    };
    if (!store.listTurns) return [];
    // KERNEL_LIST_TURNS_OWNER_FILTER_FIX_V1 - antes pediamos `limit` al store
    // (que no filtra por owner) y luego filtr
    // tenia 200 turnos de otros owners antes que los del nuestro, `limit=50`
    // devolvia 50 de otros y el filtro dejaba 0. Ahora pedimos un multiplo
    // (5x el limit, tope 200) y cortamos al limit real tras filtrar.
    const fetch = Math.min(limit * 5, 200);
    const all = await store.listTurns(tenantId, fetch);
    // KERNEL_LIST_TURNS_PERSONA_V1 - si el ctx trae personaId, filtra por el.
    return all
      .filter((turn) => turn.tenantId === tenantId && turn.owner === ctx.owner)
      .filter((turn) => !ctx.personaId || turn.personaId === ctx.personaId)
      .slice(0, limit);
  }

  // KERNEL_LIST_TURNS_ALL_PERSONAS_V1 - lista turnos del owner sin filtrar
  // por personaId. La usa Laia (supervisora) para leer a los 12 agentes.
  // KERNEL_ATTENTION_OF_PERSONA_V1 - agrega la atencion de todos los turnos
  // de una persona. La usa Laia (supervisora) para leer a los 12.
  async attentionOfPersona(
    ctx: KernelContext,
    personaId: string,
  ): Promise<{
    personaId: string;
    totalThoughts: number;
    topMatched: Array<{ node: string; weight: number; reason: string; resolved?: boolean }>;
    ignored: Array<{ node: string; reason: string }>;
    totalAttention: number;
  }> {
    const { totalAttention } = await import("./graph/attention.ts");
    const turns = await this.listTurnsAllPersonas(ctx, 50);
    const mine = turns.filter((t) => t.personaId === personaId);
    const thoughts = (
      await Promise.all(mine.map((t) => this.thoughtsOf(ctx, t.id)))
    ).flat();
    const vectors = thoughts.map((th) => th.attention);
    const allMatched = vectors.flatMap((v) => v.matched);
    const allIgnored = vectors.flatMap((v) => v.ignored);
    const byNode = new Map<string, { node: string; weight: number; reason: string }>();
    for (const m of allMatched) {
      const prev = byNode.get(m.node);
      if (!prev || m.weight > prev.weight) {
        byNode.set(m.node, { node: m.node, weight: m.weight, reason: String(m.reason) });
      }
    }
    const top = [...byNode.values()].sort((a, b) => b.weight - a.weight).slice(0, 10);
    // KERNEL_ATTENTION_RESOLVE_V1 - si hay GraphPort, cada nodo dice si existe
    // de verdad en el grafo. Un nodo inventado por el LLM ya no se presenta
    // como evidencia sin marcar.
    const tenantId = await this.tenantOf(ctx);
    const resolved = await Promise.all(
      top.map(async (entry) => {
        if (!this.deps.graph) return entry;
        const node = await this.deps.graph
          .resolveNode(tenantId, entry.node)
          .catch(() => undefined);
        return { ...entry, resolved: Boolean(node) };
      }),
    );
    const total = vectors.reduce((acc, v) => acc + totalAttention(v), 0);
    return {
      personaId,
      totalThoughts: thoughts.length,
      topMatched: resolved,
      ignored: allIgnored.map((i) => ({ node: i.node, reason: String(i.reason) })),
      totalAttention: total,
    };
  }

  async listTurnsAllPersonas(ctx: KernelContext, limit = 200): Promise<Turn[]> {
    const tenantId = await this.tenantOf(ctx);
    const store = this.deps.store as TurnStore & {
      listTurnsForOwner?: (tenantId: string, owner: string, limit: number) => Promise<Turn[]>;
    };
    if (typeof store.listTurnsForOwner === "function") {
      return (await store.listTurnsForOwner(tenantId, ctx.owner, limit))
        .filter((turn) => turn.tenantId === tenantId && turn.owner === ctx.owner).slice(0, limit);
    }
    // Fallback si el store no implementa el metodo nuevo.
    const all = await this.deps.store.listTurns(tenantId, limit * 5);
    return all.filter((turn) => turn.tenantId === tenantId && turn.owner === ctx.owner).slice(0, limit);
  }

  /**
   * KERNEL_FIND_OPEN_TURN_V1 - encuentra un turno abierto del thread actual.
   * Cierra #197: conversation.ts puede reusar el turno abierto en vez de crear
   * uno nuevo por cada mensaje del usuario.
   */
  // B-31 - listOpenTurnsForThread implementa el metodo de KernelPort.
  async listOpenTurnsForThread(ctx: KernelContext): Promise<Turn[]> {
    const tenantId = await this.tenantOf(ctx);
    const store = this.deps.store as TurnStore & {
      listOpenTurnsForThread?: (tenantId: string, owner: string) => Promise<Turn[]>;
    };
    if (!store.listOpenTurnsForThread) return [];
    return (await store.listOpenTurnsForThread(tenantId, ctx.owner)).filter(
      (turn) => turn.tenantId === tenantId && turn.owner === ctx.owner && turn.status === "open",
    );
  }

  /** KERNEL_GRAPH_RESOLVE_V1 - resuelve una referencia contra el grafo real. */
  async resolveNode(
    ctx: KernelContext,
    ref: string,
  ): Promise<{ id: string; kind: string; label?: string } | undefined> {
    const tenantId = await this.tenantOf(ctx);
    return this.deps.graph?.resolveNode(tenantId, ref);
  }

  /** KERNEL_GRAPH_NEIGHBORS_V1 - vecinos de una entidad con profundidad. */
  async graphNeighbors(
    ctx: KernelContext,
    ref: string,
    depth = 1,
  ): Promise<Array<{ id: string; kind: string; label?: string }>> {
    const tenantId = await this.tenantOf(ctx);
    if (!this.deps.graph) return [];
    return this.deps.graph.neighbors(tenantId, ref, Math.min(Math.max(1, depth), 5));
  }

  /** KERNEL_GRAPH_TIMELINE_V1 - historial del nodo, vacio si no hay adapter. */
  async graphTimeline(
    ctx: KernelContext,
    ref: string,
    limit = 50,
  ): Promise<Array<{ id: string; at: string; type: string }>> {
    const tenantId = await this.tenantOf(ctx);
    if (!this.deps.graph) return [];
    return this.deps.graph.timeline(tenantId, ref, Math.min(Math.max(1, limit), 200));
  }

  /**
   * KERNEL_TURN_RECONCILE_V1 - cierra turnos abiertos que superaron su TTL.
   * Sin esto, un proceso que muere entre open y close deja turnos huerfanos
   * para siempre y `attentionOfPersona` los sigue contando.
   */
  async reconcileOpenTurns(
    ctx: KernelContext,
    olderThanMs = 15 * 60_000,
  ): Promise<{ scanned: number; closed: number; turnIds: string[] }> {
    const turns = await this.listTurnsAllPersonas(ctx, 200);
    const cutoff = Date.now() - Math.max(0, olderThanMs);
    const stale = turns.filter(
      (turn) => turn.status === "open" && Date.parse(turn.startedAt) < cutoff,
    );
    const turnIds: string[] = [];
    for (const turn of stale) {
      await this.closeTurn(ctx, turn.id, "timeout", "system");
      turnIds.push(turn.id);
    }
    return { scanned: turns.length, closed: turnIds.length, turnIds };
  }

  /**
   * KERNEL_WRITER_PORT_WIRE_V1 - el kernel es un writer del puerto del dominio:
   * un autor escribe sin saber si el store es in-memory o persistente.
   */
  async write(ctx: KernelContext, input: unknown): Promise<KernelThought> {
    return this.appendThought(ctx as never, input as never) as Promise<KernelThought>;
  }

  async findOpenTurnForThread(ctx: KernelContext): Promise<Turn | undefined> {
    if (!ctx.threadId) return undefined;
    const tenantId = await this.tenantOf(ctx);
    const store = this.deps.store as TurnStore & {
      listOpenTurnsForThread?: (tenantId: string, owner: string) => Promise<Turn[]>;
    };
    if (!store.listOpenTurnsForThread) return undefined;
    const open = await store.listOpenTurnsForThread(tenantId, ctx.owner);
    // KERNEL_FIND_OPEN_TURN_PERSONA_V1 - si el ctx trae personaId, filtra por el.
    return open.find(
      (turn) =>
        turn.tenantId === tenantId && turn.owner === ctx.owner && turn.status === "open" &&
        turn.triggers.some((t) => t.includes(ctx.threadId as string)) &&
        (!ctx.personaId || turn.personaId === ctx.personaId),
    );
  }
}