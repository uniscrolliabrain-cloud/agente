// KERNEL_META_HINTS_DB_V1
import type { Store } from "../../db.ts";
import { metaHintSchema, type MetaHint } from "../../kernel/observers/meta.ts";
import { digest } from "../cognition/v2/storage.ts";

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
    if (!tenantId || !owner || !turnId || hints.length > 500) throw Error("META_HINT_SCOPE_INVALID");
    return this.db.transaction(async tx => {
    const out: PersistedMetaHint[] = [];
    for (let i = 0; i < hints.length; i++) {
      const h = metaHintSchema.parse(hints[i]);
      const value: PersistedMetaHint = {
        ...h,
        id: `mh-${turnId}-${i}`,
        tenantId,
        owner,
        turnId,
        persistedAt: new Date().toISOString(),
      };
      const inserted = await tx.insertIfAbsent(tenantId, "meta-hints", value);
      const saved = inserted ?? await tx.get<PersistedMetaHint>(tenantId, "meta-hints", value.id);
      if (!saved || saved.id !== value.id || saved.tenantId !== tenantId || saved.owner !== owner || saved.turnId !== turnId ||
          digest(metaHintSchema.parse(saved)) !== digest(h)) throw Error("META_HINT_REPLAY_CONFLICT");
      out.push(saved);
    }
    return out;
    });
  }

  async consume(tenantId: string, id: string): Promise<void> {
    // JSONB containment does not match an absent field against null.
    // Atomic conditional update covers both legacy absent and null ACK fields.
    await this.db.rawQuery("UPDATE records SET data=data || jsonb_build_object('consumedAt',$4::text),updated_at=now() WHERE owner=$1 AND kind='meta-hints' AND id=$2 AND data->>'tenantId'=$3 AND data->>'consumedAt' IS NULL",
      [tenantId,id,tenantId,new Date().toISOString()]);
  }

  // KERNEL_META_HINTS_CLEANUP_METHOD_V1
  // KERNEL_META_HINT_INDEX_V1
  async byTurn(tenantId: string, turnId: string): Promise<PersistedMetaHint[]> {
    const all = await this.db.list<PersistedMetaHint>(tenantId, "meta-hints", { limit: 500 });
    return all.filter((h) => h.turnId === turnId);
  }

  async purgeOlderThan(tenantId: string, maxAgeMs: number): Promise<number> {
    // META_HINTS_PURGE_CURSOR_V1 - keyset pagination para no cargar 5000 en memoria.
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
        if (Date.parse(h.persistedAt) < cutoff) {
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
    const all = await this.db.list<PersistedMetaHint>(tenantId, "meta-hints", { limit });
    return all.filter((h) => h.owner === owner && !h.consumedAt).slice(0, limit);
  }
}