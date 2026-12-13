// KERNEL_META_HINTS_DB_V1
import { createHash } from "node:crypto";
import type { Store } from "../../db.ts";
import { metaHintSchema, type MetaHint } from "../../kernel/observers/meta.ts";

export interface PersistedMetaHint extends MetaHint {
  id: string;
  tenantId: string;
  owner: string;
  turnId: string;
  persistedAt: string;
  consumedAt?: string;
}

export class MetaHintsStore {
  constructor(private readonly db: Store) {}

  async persist(
    tenantId: string,
    owner: string,
    turnId: string,
    hints: MetaHint[],
  ): Promise<PersistedMetaHint[]> {
    if (!tenantId || !owner || !turnId) throw Error("META_HINT_SCOPE_REQUIRED");
    const out: PersistedMetaHint[] = [];
    for (let i = 0; i < hints.length; i++) {
      const h = metaHintSchema.parse(hints[i]);
      if (h.rule === "nothing_to_report") continue;
      const id = `mh-${createHash("sha256").update(JSON.stringify([tenantId, owner, turnId, h.rule, h.urgency, h.message, h.thoughtId ?? null])).digest("hex")}`;
      const value: PersistedMetaHint = {
        ...h,
        id,
        tenantId,
        owner,
        turnId,
        persistedAt: new Date().toISOString(),
      };
      const inserted = await this.db.insertIfAbsent(tenantId, "meta-hints", value);
      const stored = inserted ? value : await this.db.get<PersistedMetaHint>(tenantId, "meta-hints", id);
      if (!stored || stored.tenantId !== tenantId || stored.owner !== owner || stored.turnId !== turnId) throw Error("META_HINT_SCOPE_MISMATCH");
      out.push(stored);
    }
    return out;
  }

  async consume(tenantId: string, id: string): Promise<void> {
    const existing = await this.db.get<PersistedMetaHint>(tenantId, "meta-hints", id);
    if (!existing || existing.tenantId !== tenantId) return;
    await this.acknowledge(tenantId, existing.owner, existing.turnId, id);
  }

  /** Explicit consumer ACK; never acknowledge merely because a hint was read. */
  async acknowledge(tenantId: string, owner: string, turnId: string, id: string): Promise<boolean> {
    return this.db.transaction(async () => {
      await this.db.nextSequence(tenantId, "meta-hint-ack");
      const row = await this.db.get<PersistedMetaHint>(tenantId, "meta-hints", id);
      if (!row || row.tenantId !== tenantId || row.owner !== owner || row.turnId !== turnId) return false;
      if (!row.consumedAt) await this.db.put(tenantId, "meta-hints", { ...row, consumedAt: new Date().toISOString() });
      return true;
    });
  }

  // KERNEL_META_HINTS_CLEANUP_METHOD_V1
  // KERNEL_META_HINT_INDEX_V1
  async byTurn(tenantId: string, turnId: string): Promise<PersistedMetaHint[]> {
    const all = await this.db.list<PersistedMetaHint>(tenantId, "meta-hints", { limit: 500 });
    return all.filter((h) => h.tenantId === tenantId && h.turnId === turnId);
  }

  async purgeOlderThan(tenantId: string, maxAgeMs: number): Promise<number> {
    // META_HINTS_PURGE_CURSOR_V1 - keyset pagination para no cargar 5000 en memoria.
    if (!tenantId || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) throw Error("META_HINT_RETENTION_INVALID");
    const cutoff = Date.now() - maxAgeMs;
    let removed = 0;
    let cursorUpdatedAt: string | undefined;
    let cursorId: string | undefined;
    const PAGE = 500;
    for (;;) {
      const page = await this.db.listPaged<PersistedMetaHint>(tenantId, "meta-hints", {
        limit: PAGE,
        ...(cursorUpdatedAt && cursorId ? { cursorUpdatedAt, cursorId } : {}),
      });
      if (page.length === 0) break;
      for (const { data: h } of page) {
        if (h.tenantId === tenantId && h.consumedAt && Date.parse(h.consumedAt) < cutoff && Date.parse(h.persistedAt) < cutoff) {
          await this.db.remove(tenantId, "meta-hints", h.id);
          removed++;
        }
      }
      const last = page[page.length - 1];
      cursorUpdatedAt = last.updatedAt;
      cursorId = last.data.id;
      if (page.length < PAGE) break;
    }
    return removed;
  }

  async pendingForOwner(tenantId: string, owner: string, limit = 20): Promise<PersistedMetaHint[]> {
    if (!tenantId || !owner || !Number.isInteger(limit) || limit < 1 || limit > 100) throw Error("META_HINT_QUERY_INVALID");
    const result: PersistedMetaHint[] = [];
    let cursorUpdatedAt: string | undefined;
    let cursorId: string | undefined;
    for (;;) {
      const page = await this.db.listPaged<PersistedMetaHint>(tenantId, "meta-hints", { limit: 500, ...(cursorUpdatedAt && cursorId ? { cursorUpdatedAt, cursorId } : {}) });
      for (const { data: h } of page) {
        if (h.tenantId === tenantId && h.owner === owner && !h.consumedAt && h.rule !== "nothing_to_report") result.push(h);
        if (result.length === limit) return result;
      }
      if (page.length < 500) return result;
      const last = page[page.length - 1];
      cursorUpdatedAt = last.updatedAt;
      cursorId = last.data.id;
    }
  }
}