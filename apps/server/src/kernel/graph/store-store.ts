// CLOSE_TURN_RECURSIVE_V2 - closeTurnAndChildren cierra hijos abiertos.
// KERNEL_STORE_STORE_V2 - TurnStore persistente con transacciones y tenant checks.
//
// Cambios respecto a V1:
//   - append() y openChildTurn() usan transaction() para que thought + turn.thoughtIds
//     sean atomicos. Antes, si el proceso moria entre put(thought) y put(turn), el
//     thought quedaba huerfano y el turn no lo referenciaba.
//   - Tenant validado en cada operacion: no se puede escribir en un turno de otro tenant.
//   - listTurns() con tope duro para evitar traer 100.000 turnos de golpe.
//   - closeTurnAndChildren() cierra recursivamente los hijos abiertos.
//   - listOpenTurnsForThread() permite reusar un turno abierto del mismo owner.
//   - MAX_THOUGHTS_PER_TURN evita que un bucle infinito infle el turno.

import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import { thoughtSchema, type Thought } from "./thought.ts";
import { turnSchema, type Turn, type TurnCloseReason, type TurnClosedBy } from "./turn.ts";
import type { SnapshotImportCounts, TurnStore } from "./store.ts";
import { AppError } from "../../errors.ts";

export interface StorePort {
  put(tenantId: string, kind: string, id: string, data: unknown): Promise<void>;
  get(tenantId: string, kind: string, id: string): Promise<unknown>;
  list(tenantId: string, kind: string, limit: number): Promise<{ id: string; data: unknown }[]>;
  lockKey?(tenantId: string, key: string): Promise<void>;
  transaction<T>(fn: (tx: StorePort) => Promise<T>): Promise<T>;
}

const TURNS_KIND = "cognitive-turns";
// New indexes live separately; historical indexes under TURNS_KIND are retained
// and ignored by turn readers below.
const TURN_THOUGHT_INDEX_KIND = "cognitive-turn-thought-indexes";
const THOUGHTS_KIND = "cognitive-thoughts";
// MAX_THOUGHTS_WIRE_V1 - usa TenantConfig.maxThoughtsPerTurn.
// FIX_8A_MAX_THOUGHTS_V1 - default. Configurable por tenant via setLimitForTenant.
const DEFAULT_MAX_THOUGHTS_PER_TURN = 500;
const MAX_TURNS_LISTED = 200;
const MAX_TURN_STORAGE_ROWS = MAX_TURNS_LISTED * 5;
const MAX_CHILD_DEPTH = 10;

function tenantMismatch(expected: string, actual: string): AppError {
  return new AppError(`Tenant mismatch: ${expected} != ${actual}`, 409);
}

export class StoreTurnStore implements TurnStore {
  // FIX_8A_MAX_THOUGHTS_V1 - limite por tenant. Default 500.
  private readonly maxThoughtsByTenant = new Map<string, number>();
  constructor(private readonly store: StorePort) {}

  // FIX_8A_MAX_THOUGHTS_V1 - el kernel o el service pueden fijar el limite
  // por tenant leyendo TenantConfig.maxThoughtsPerTurn.
  setLimitForTenant(tenantId: string, limit: number): void {
    if (Number.isFinite(limit) && limit > 0) {
      this.maxThoughtsByTenant.set(tenantId, Math.floor(limit));
    }
  }
  private limitFor(tenantId: string): number {
    return this.maxThoughtsByTenant.get(tenantId) ?? DEFAULT_MAX_THOUGHTS_PER_TURN;
  }

  // STORE_TURN_PERSONA_V1 - persiste el personaId que abre el turno. Opcional.
  async openTurn(tenantId: string, owner: string, trigger: string, personaId?: string): Promise<Turn> {
    const turn = turnSchema.parse({
      id: randomUUID(),
      tenantId,
      owner,
      ...(personaId ? { personaId } : {}),
      startedAt: new Date().toISOString(),
      status: "open",
      triggers: [trigger],
    });
    await this.store.put(tenantId, TURNS_KIND, turn.id, turn);
    return turn;
  }

  async openChildTurn(
    tenantId: string,
    owner: string,
    parentTurnId: string,
    trigger: string,
  ): Promise<Turn> {
    return this.store.transaction(async (tx) => {
      await tx.lockKey?.(tenantId, parentTurnId);
      const raw = await tx.get(tenantId, TURNS_KIND, parentTurnId);
      if (!raw) throw new AppError(`Parent turn not found: ${parentTurnId}`, 404);
      const parent = turnSchema.parse(raw);
      if (parent.tenantId !== tenantId) throw tenantMismatch(tenantId, parent.tenantId);
      if (parent.owner !== owner) throw new AppError("Parent turn not accessible", 404);
      if (parent.childTurnIds.length >= 100) throw new AppError("Child turn limit reached", 409);
      // A late child is independent work; the parent remains closed.
      const child = turnSchema.parse({
        id: randomUUID(),
        tenantId,
        owner,
        parentTurnId,
        startedAt: new Date().toISOString(),
        status: "open",
        triggers: [trigger],
      });
      parent.childTurnIds.push(child.id);
      await tx.put(tenantId, TURNS_KIND, parent.id, parent);
      await tx.put(tenantId, TURNS_KIND, child.id, child);
      // El padre cambio: la cache de lectura no puede servir su version sin el hijo.
      this.getTurnCache.delete(`${tenantId}:${parent.id}`);
      return child;
    });
  }

  // C07_ASYNC_RESULT_CAPTURE_V2: independent closed turn, deterministic IDs.
  // No dependency on a still-open parent conversation.
  async captureClosedResult(rawTurn: Turn, rawThought: Thought): Promise<{ thought: Thought; created: boolean }> {
    const turn = turnSchema.parse(rawTurn), thought = thoughtSchema.parse(rawThought);
    if (turn.tenantId !== thought.tenantId || turn.id !== thought.turnId || turn.owner !== thought.owner || turn.status !== "closed") throw new AppError("Invalid async result scope", 409);
    return this.store.transaction(async (tx) => {
      if (!tx.lockKey) throw new AppError("Atomic capture lock unavailable", 503);
      await tx.lockKey(thought.tenantId, thought.id);
      const existing = await tx.get(thought.tenantId, THOUGHTS_KIND, thought.id);
      if (existing) {
        const saved = thoughtSchema.parse(existing);
        if (saved.owner !== thought.owner || saved.tenantId !== thought.tenantId || saved.turnId !== thought.turnId || JSON.stringify(saved.content) !== JSON.stringify(thought.content)) throw new AppError("Async result idempotency conflict", 409);
        return { thought: saved, created: false };
      }
      await tx.put(thought.tenantId, THOUGHTS_KIND, thought.id, thought);
      await tx.put(turn.tenantId, TURNS_KIND, turn.id, turn);
      return { thought, created: true };
    });
  }

  // KERNEL_SNAPSHOT_IMPORT_V2 - restauracion idempotente: un registro igual al
  // existente no se reescribe; uno distinto con el mismo id es un conflicto.
  // No pasa por append (que exige turno abierto) ni dispara hooks o bus.
  async importSnapshot(tenantId: string, rawTurns: Turn[], rawThoughts: Thought[]): Promise<SnapshotImportCounts> {
    const turns = rawTurns.map((t) => turnSchema.parse(t));
    const thoughts = rawThoughts.map((t) => thoughtSchema.parse(t));
    for (const item of [...turns, ...thoughts]) if (item.tenantId !== tenantId) throw tenantMismatch(tenantId, item.tenantId);
    const turnById = new Map(turns.map((t) => [t.id, t]));
    if (turnById.size !== turns.length) throw new AppError("Snapshot contains duplicate turns", 409);
    if (new Set(thoughts.map((t) => t.id)).size !== thoughts.length) throw new AppError("Snapshot contains duplicate thoughts", 409);
    return this.store.transaction(async (tx) => {
      const counts: SnapshotImportCounts = { turnsWritten: 0, thoughtsWritten: 0, unchanged: 0 };
      for (const turn of turns) {
        await tx.lockKey?.(tenantId, turn.id);
        const existing = await tx.get(tenantId, TURNS_KIND, turn.id);
        if (existing) {
          if (!isDeepStrictEqual(turnSchema.parse(existing), turn)) throw new AppError(`Snapshot turn conflict: ${turn.id}`, 409);
          counts.unchanged += 1;
          continue;
        }
        await tx.put(tenantId, TURNS_KIND, turn.id, turn);
        counts.turnsWritten += 1;
      }
      for (const thought of thoughts) {
        let turn = turnById.get(thought.turnId);
        if (!turn) {
          const raw = await tx.get(tenantId, TURNS_KIND, thought.turnId);
          if (!raw) throw new AppError(`Snapshot thought without turn: ${thought.id}`, 409);
          turn = turnSchema.parse(raw);
        }
        if (turn.owner !== thought.owner) throw new AppError(`Snapshot thought owner mismatch: ${thought.id}`, 409);
        if (!turn.thoughtIds.includes(thought.id)) throw new AppError(`Snapshot thought not listed by its turn: ${thought.id}`, 409);
        const existing = await tx.get(tenantId, THOUGHTS_KIND, thought.id);
        if (existing) {
          if (!isDeepStrictEqual(thoughtSchema.parse(existing), thought)) throw new AppError(`Snapshot thought conflict: ${thought.id}`, 409);
          counts.unchanged += 1;
          continue;
        }
        await tx.put(tenantId, THOUGHTS_KIND, thought.id, thought);
        await tx.put(tenantId, TURN_THOUGHT_INDEX_KIND, `${turn.id}:${thought.id}`,
          { id: `${turn.id}:${thought.id}`, turnId: turn.id, thoughtId: thought.id, tenantId });
        counts.thoughtsWritten += 1;
      }
      for (const turn of turns) this.getTurnCache.delete(`${tenantId}:${turn.id}`);
      return counts;
    });
  }

  async append(thought: Thought): Promise<Thought> {
    const parsed = thoughtSchema.parse(thought);
    return this.store.transaction(async (tx) => {
      await tx.lockKey?.(parsed.tenantId, parsed.id);
      await tx.lockKey?.(parsed.tenantId, parsed.turnId);
      const existing = await tx.get(parsed.tenantId, THOUGHTS_KIND, parsed.id);
      if (existing) {
        const saved = thoughtSchema.parse(existing);
        if (!isDeepStrictEqual(saved, parsed)) throw new AppError("Thought identity conflict", 409);
        return saved;
      }
      const raw = await tx.get(parsed.tenantId, TURNS_KIND, parsed.turnId);
      if (!raw) throw new AppError(`Turn not found: ${parsed.turnId}`, 404);
      const turn = turnSchema.parse(raw);
      if (turn.status !== "open") throw new AppError(`Turn is not open: ${parsed.turnId}`, 409);
      if (turn.tenantId !== parsed.tenantId)
        throw tenantMismatch(parsed.tenantId, turn.tenantId);
      if (turn.owner !== parsed.owner) throw new AppError("Thought owner mismatch", 409);
      // KERNEL_STORE_MAX_THOUGHTS_HONOR_V1
      const maxForTenant = this.limitFor(parsed.tenantId); // FIX_8A_MAX_THOUGHTS_V1
      if (turn.thoughtIds.length >= maxForTenant)
        throw new AppError(`Turn exceeds ${maxForTenant} thoughts`, 409);
      await tx.put(parsed.tenantId, THOUGHTS_KIND, parsed.id, parsed);
      // STORE_APPEND_O1_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â antes hacÃƒÆ’Ã‚Â­amos push sobre el array completo
      // (O(n) por append, O(nÃƒâ€šÃ‚Â²) por turno). Ahora escribimos el thoughtId
      // como entrada independiente y solo actualizamos quiescentAt en el
      // turno. thoughtsOf() reconstruye la lista desde las entradas.
      // Ver: auditorÃƒÆ’Ã‚Â­a profunda 09 (append lee turno entero).
      await tx.put(
        parsed.tenantId,
        TURN_THOUGHT_INDEX_KIND,
        `${turn.id}:${parsed.id}`,
        { id: `${turn.id}:${parsed.id}`, turnId: turn.id, thoughtId: parsed.id, tenantId: parsed.tenantId },
      );
      // KERNEL_TURN_THOUGHTID_DEDUPE_V1
      turn.thoughtIds.push(parsed.id);
      turn.quiescentAt = new Date().toISOString();
      await tx.put(turn.tenantId, TURNS_KIND, turn.id, turn);
      return parsed;
    });
  }

  /**
   * THOUGHTS_OF_INDEXED_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â usa `scanByOwnerPrefix` si estÃƒÆ’Ã‚Â¡ disponible,
   * que hace 1 query SQL por turno. Si no, cae al batching de 20.
   * Ver: auditorÃƒÆ’Ã‚Â­a profunda 09 (500 queries por turno con 500 thoughts).
   */
  async thoughtsOf(tenantId: string, turnId: string): Promise<Thought[]> {
    const storeWithPrefix = this.store as unknown as {
      scanByOwnerPrefix?: <T>(
        kind: string,
        ownerPrefix: string,
        limit: number,
      ) => Promise<{ owner: string; value: T }[]>;
    };
    if (typeof storeWithPrefix.scanByOwnerPrefix === "function") {
      try {
        const rows = await storeWithPrefix.scanByOwnerPrefix<Thought>(
          THOUGHTS_KIND,
          `${tenantId}:${turnId}:`,
          this.limitFor(tenantId),
        );
        if (rows.length > 0) {
          const thoughts = rows
            .map((r) => thoughtSchema.parse(r.value))
            .sort((a, b) => a.provenance.timestamp.localeCompare(b.provenance.timestamp));
          return thoughts;
        }
      } catch {
        // Fallback al batching si el scan falla.
      }
    }
    // Fallback al comportamiento previo (batching de 20).
    const raw = await this.store.get(tenantId, TURNS_KIND, turnId);
    if (!raw) return [];
    const turn = turnSchema.parse(raw);
    if (turn.tenantId !== tenantId) return [];
    // STORE_TURN_THOUGHTS_BATCHED_FIX_V1 - antes hacÃƒÆ’Ã‚Â­amos Promise.all sobre
    // todos los thoughtIds. Con MAX_THOUGHTS_PER_TURN=500 son 500 queries
    // concurrentes: en Postgres con pool de 5 bloquea el pool entero. Ahora
    // procesamos en lotes de 20 en serie.
    // KERNEL_STORE_THOUGHTS_OF_BATCH_SIZE_V1
    const BATCH = 20;
    const out: Thought[] = [];
    for (let i = 0; i < turn.thoughtIds.length; i += BATCH) {
      const batch = turn.thoughtIds.slice(i, i + BATCH);
      const rows = await Promise.all(
        batch.map((tid) => this.store.get(tenantId, THOUGHTS_KIND, tid)),
      );
      for (const row of rows) if (row) out.push(thoughtSchema.parse(row));
    }
    // THOUGHTS_OF_SORTED_V1 - ordenamos por provenance.timestamp para que el
    // analisis de atencion vea los thoughts en el orden real de escritura.
    return out.sort((a, b) =>
      a.provenance.timestamp.localeCompare(b.provenance.timestamp),
    );
  }
  async closeTurn(
    tenantId: string,
    turnId: string,
    reason: TurnCloseReason,
    closedBy: TurnClosedBy,
  ): Promise<Turn> {
    for (;;) {
      const result = await this.store.transaction(async (tx): Promise<{ turn?: Turn; waitMs?: number }> => {
        await tx.lockKey?.(tenantId, turnId);
        const raw = await tx.get(tenantId, TURNS_KIND, turnId);
        if (!raw) throw new AppError(`Turn not found: ${turnId}`, 404);
        const turn = turnSchema.parse(raw);
        if (turn.tenantId !== tenantId) throw tenantMismatch(tenantId, turn.tenantId);
        if (turn.status !== "open") return { turn };
        if (reason === "quiescence" && turn.quiescentAt) {
          const remaining = turn.quiescenceMs - (Date.now() - Date.parse(turn.quiescentAt));
          if (remaining > 0) return { waitMs: Math.min(remaining, 60000) };
        }
        turn.status = "closed";
        turn.closedAt = new Date().toISOString();
        turn.closeReason = reason;
        turn.closedBy = closedBy;
        await tx.put(tenantId, TURNS_KIND, turn.id, turn);
        return { turn };
      });
      if (result.turn) return result.turn;
      await new Promise((resolve) => setTimeout(resolve, result.waitMs));
    }
  }

  /**
   * CLOSE_CHILDREN_V1 - cierra recursivamente los hijos abiertos.
   * Cierra #198: closeTurn no cerraba hijos huerfanos.
   */
  async closeTurnAndChildren(
    tenantId: string,
    turnId: string,
    reason: TurnCloseReason,
    closedBy: TurnClosedBy,
  ): Promise<Turn[]> {
    const closed: Turn[] = [];
    // CLOSE_TURN_CHILDREN_DEPTH_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â respeta el tope de profundidad.
      // Ver: auditorÃƒÆ’Ã‚Â­a profunda 09 (la constante existÃƒÆ’Ã‚Â­a pero no se usaba).
      // KERNEL_STORE_CLOSE_TURN_CHILDREN_DEPTH_V1
      const visit = async (id: string, depth: number): Promise<void> => {
        if (depth > MAX_CHILD_DEPTH) {
          throw new AppError(
            `closeTurnAndChildren: profundidad ${depth} supera el lÃƒÆ’Ã‚Â­mite ${MAX_CHILD_DEPTH}`,
            409,
          );
        }
      const raw = await this.store.get(tenantId, TURNS_KIND, id);
      if (!raw) return;
      const turn = turnSchema.parse(raw);
      if (turn.tenantId !== tenantId) return;
      for (const childId of turn.childTurnIds) await visit(childId, depth + 1);
      if (turn.status === "open") closed.push(await this.closeTurn(tenantId, id, reason, closedBy));
    };
    await visit(turnId, 0);
    return closed;
  }

  // STORE_GET_TURN_CACHE_V1 - cache en memoria con TTL 1s para turnos
  // abiertos. Antes cada thoughtsOf hacia getTurn y volvia a leer el
  // turno entero. Con turnos de 500 thoughts era 1 read extra por
  // operacion.
  private readonly getTurnCache = new Map<string, { at: number; turn: Turn }>();
  async getTurn(tenantId: string, turnId: string): Promise<Turn | undefined> {
    const cacheKey = `${tenantId}:${turnId}`;
    const cached = this.getTurnCache.get(cacheKey);
    if (cached && Date.now() - cached.at < 1000) return cached.turn;
    const raw = await this.store.get(tenantId, TURNS_KIND, turnId);
    if (!raw) return undefined;
    const turn = turnSchema.parse(raw);
    if (turn.tenantId !== tenantId) return undefined;
    if (turn.status === "open") this.getTurnCache.set(cacheKey, { at: Date.now(), turn });
    else this.getTurnCache.delete(cacheKey);
    return turn;
  }

  // KERNEL_STORE_LIST_TURNS_CAP_V1
  async listTurns(tenantId: string, limit: number): Promise<Turn[]> {
    const capped = Math.min(Math.max(1, limit), MAX_TURNS_LISTED);
    return this.listStoredTurns(tenantId, capped);
  }

  /** Skip legacy thought-index rows retained in cognitive-turns. */
  private async listStoredTurns(tenantId: string, limit: number, owner?: string, status?: Turn["status"]): Promise<Turn[]> {
    // Historical indexes may occupy the first slots in Store.list(). Overfetch
    // boundedly, validate entries as turns, and keep their existing order.
    const rows = await this.store.list(tenantId, TURNS_KIND, Math.min(MAX_TURN_STORAGE_ROWS, Math.max(limit * 5, limit)));
    const turns: Turn[] = [];
    for (const row of rows) {
      const parsed = turnSchema.safeParse(row.data);
      if (!parsed.success) {
        // Only ignore the exact legacy index shape; malformed turn records still fail closed.
        const legacyIndex = z.object({ id: z.string(), turnId: z.string(), thoughtId: z.string(), tenantId: z.string() }).strict().safeParse(row.data);
        if (legacyIndex.success && legacyIndex.data.id === row.id && legacyIndex.data.tenantId === tenantId) continue;
        throw parsed.error;
      }
      if (parsed.data.tenantId !== tenantId) continue;
      if (owner !== undefined && parsed.data.owner !== owner) continue;
      if (status !== undefined && parsed.data.status !== status) continue;
      turns.push(parsed.data);
      if (turns.length === limit) break;
    }
    return turns;
  }

  // KERNEL_LIST_TURNS_ALL_PERSONAS_V1 - lista turnos del owner sin filtrar
  // por personaId. La usa Laia (supervisora) para leer a los 12 agentes.
  // KERNEL_STORE_LIST_TURNS_FOR_OWNER_CAP_V1
  async listTurnsForOwner(tenantId: string, owner: string, limit: number): Promise<Turn[]> {
    const capped = Math.min(Math.max(1, limit), MAX_TURNS_LISTED);
    return this.listStoredTurns(tenantId, capped, owner);
  }

  /**
   * OPEN_TURNS_FOR_THREAD_V1 - lista turnos abiertos para un owner.
   * Cierra #197: openTurn no deduplicaba por thread.
   */
  async listOpenTurnsForThread(tenantId: string, owner: string): Promise<Turn[]> {
    // OPEN_TURNS_BY_OWNER_FIX_V1 - antes traia los 200 turnos mas recientes
    // del tenant y filtraba en memoria. Si el owner tenia un turno abierto
    // viejo (>200 turnos), no lo encontraba y se abria uno nuevo: turnos
    // huerfanos acumulandose. Ahora pedimos mas (500) y filtramos, con un
    // tope duro para no explotar memoria. La solucion completa necesita un
    // indice por owner+status; aqui acotamos el dano.
    // STORE_TURN_OPEN_TURNS_SCOPED_FIX_V1 - mismo fix con marca.
    return this.listStoredTurns(tenantId, 500, owner, "open");
  }
}
