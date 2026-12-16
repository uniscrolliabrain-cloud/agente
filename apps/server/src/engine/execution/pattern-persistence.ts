import type { Store } from "../../db.ts";
import { TenantScopedStore } from "../../db-tenant.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import type { SOP } from "../../../../../packages/domain/src/sop.ts";

/** Pattern records have two distinct owners:
 *   shared: logical tenantId -> tenantId:tenantId
 *   SOP:    logical owner    -> tenantId:owner
 * The scoped store owns physical key construction and RLS binding. Raw Store
 * is retained only for isolated legacy callers/fixtures, never shared RLS.
 * Do not pass an already-prefixed key into a logical Store operation.
 */
export type PatternStore = Store | TenantScopedStore;
type TenantRecordKind = "procedural-learning" | "pattern-drafts" | "pattern-candidate-links" | "pattern-publications";
type PatternWriteKind = Exclude<TenantRecordKind, "procedural-learning">;
type TenantRecord = { id: string; tenantId: string };

export class PatternPersistence {
  constructor(private readonly db: PatternStore, readonly tenantId: string) {
    if (!tenantId?.trim()) throw Error("PATTERN_TENANT_REQUIRED");
  }

  assertScope(actorId?: string): void {
    const scope = currentTenantScope();
    if (scope && (scope.tenantId !== this.tenantId || (actorId !== undefined && scope.actorId !== actorId)))
      throw Error("PATTERN_STORAGE_SCOPE_MISMATCH");
    if (this.db instanceof TenantScopedStore) {
      if (!scope) throw Error("PATTERN_STORAGE_SCOPE_REQUIRED");
    } else if (this.db.recordsRls) {
      throw Error("PATTERN_SCOPED_STORE_REQUIRED");
    }
  }

  async transaction<T>(fn: (tx: PatternPersistence) => Promise<T>): Promise<T> {
    this.assertScope();
    // Both Store and TenantScopedStore delegate to the same underlying
    // transaction connection; nested draft/link writes participate in it.
    return this.db.transaction(() => fn(this));
  }

  async lockSopOwner(owner: string): Promise<void> {
    this.assertScope();
    this.requireOwner(owner);
    await this.db.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
      ["pattern-publication:" + this.tenantId + ":" + owner]);
  }

  private requireOwner(owner: string): void {
    if (!owner?.trim()) throw Error("PATTERN_SOP_OWNER_REQUIRED");
  }

  async getTenant<T = unknown>(kind: TenantRecordKind, id: string): Promise<T | null> {
    this.assertScope();
    return this.db.get<T>(this.tenantId, kind, id);
  }

  async insertTenant<T extends TenantRecord>(kind: PatternWriteKind, value: T): Promise<T | null> {
    this.assertScope();
    if (value.tenantId !== this.tenantId) throw Error("PATTERN_STORAGE_SCOPE_MISMATCH");
    return this.db.insertIfAbsent(this.tenantId, kind, value);
  }

  async getSop<T = unknown>(owner: string, id: string): Promise<T | null> {
    this.assertScope();
    this.requireOwner(owner);
    return this.db.get<T>(owner, "sops", id);
  }

  async insertSop(owner: string, sop: SOP): Promise<SOP | null> {
    this.assertScope();
    this.requireOwner(owner);
    return this.db.insertIfAbsent(owner, "sops", sop);
  }

  async compareAndSwapSop(owner: string, expected: SOP, patch: Partial<SOP>): Promise<SOP | null> {
    this.assertScope();
    this.requireOwner(owner);
    return this.db.compareAndSwapExact<SOP>(owner, "sops", expected.id, expected, patch);
  }

  async compareAndSwapPublication<T extends TenantRecord & Record<string, unknown>>(
    expected: T, patch: Record<string, unknown>,
  ): Promise<T | null> {
    this.assertScope();
    if (expected.tenantId !== this.tenantId) throw Error("PATTERN_STORAGE_SCOPE_MISMATCH");
    return this.db.compareAndSwapExact<T>(this.tenantId, "pattern-publications", expected.id, expected, patch);
  }

  async listPublications(owner: string, sopId: string): Promise<{ data: unknown }[]> {
    this.assertScope();
    this.requireOwner(owner);
    if (!sopId?.trim()) throw Error("PATTERN_SOP_ID_REQUIRED");
    if (!(this.db instanceof TenantScopedStore)) {
      return this.db.select<{ data: unknown }>(
        `SELECT data FROM records WHERE owner=$1 AND kind='pattern-publications'
         AND data->>'owner'=$2 AND data->>'sopId'=$3 LIMIT 2`,
        [this.tenantId, owner, sopId]);
    }
    const physical = await this.db.storageOwnerKey(this.tenantId);
    // Raw historic rows, if visible, are not authoritative scoped records.
    // Deny instead of silently treating their SOP as an unpublished one.
    // RLS may hide unpartitioned historic rows; migration remains explicit.
    const rows = await this.db.select<{ owner: string; data: unknown }>(
      `SELECT owner,data FROM records WHERE owner IN ($1,$2) AND kind='pattern-publications'
       AND data->>'owner'=$3 AND data->>'sopId'=$4 LIMIT 2`,
      [physical, this.tenantId, owner, sopId]);
    if (rows.some(row => row.owner !== physical))
      throw Error("PATTERN_LEGACY_PUBLICATION_REQUIRES_MIGRATION");
    return rows.map(({ data }) => ({ data }));
  }
}
