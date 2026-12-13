// KERNEL_STORE_AUDIT_STORE_V2 - audit persistente con hash chain atomica.
//
// Cambios respecto a V1:
//   - append() usa transaction() para que lastHash + put sean atomicos.
//     Antes, dos procesos concurrentes podian leer el mismo lastHash y
//     escribir dos entradas con el mismo previousHash, rompiendo la cadena.
//   - verify() lee en orden cronologico real (updated_at ASC via listPaged).
//   - list() con tope duro para no traer 100.000 entradas de golpe.
//   - MAX_LIST ampliable por env var para tenants grandes.
//
// SOC-2: este es el store que se activa en produccion. InMemoryAuditStore
// solo para tests. app.ts cambia en P2.7.

import { createHash, randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { auditEntrySchema, type AuditEntry } from "./entry.ts";
import type { AuditAppendInput, AuditStore } from "./store.ts";
// AUDIT_STORE_TENANT_V1 | 2026-10-21 | applied
import { assertNotHardcodedTenantId } from "../../engine/tenant.ts";

const KIND = "audit-entries";
const DEFAULT_MAX_LIST = 10_000;

  // KERNEL_AUDIT_MAX_LIST_ENV_V1
function maxList(): number {
  const raw = process.env.KERNEL_AUDIT_MAX_LIST;
  if (!raw) return DEFAULT_MAX_LIST;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : DEFAULT_MAX_LIST;
}

// AUDIT_CANONICAL_HASH_FIX_V1 - JSON.stringify no garantiza orden de claves
// en objetos anidados (payload, actor). Si el orden cambia entre append y
// verify, el hash no coincide y la cadena "falla" sin motivo real. Aqui
// ordenamos recursivamente las claves antes de serializar.
  // KERNEL_AUDIT_STORE_CANONICAL_V1
function canonicalize(value: unknown): unknown {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const obj = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(obj).sort()) out[key] = canonicalize(obj[key]);
  return out;
}

function computeHash(input: {
  id: string;
  tenantId: string;
  owner: string;
  action: string;
  actor: { kind: string; id: string };
  payload: Record<string, unknown>;
  timestamp: string;
  previousHash?: string;
}): string {
  return createHash("sha256")
    .update(
      JSON.stringify(
        canonicalize({
          id: input.id,
          tenantId: input.tenantId,
          owner: input.owner,
          action: input.action,
          actor: input.actor,
          payload: input.payload,
          timestamp: input.timestamp,
          previousHash: input.previousHash ?? null,
        }),
      ),
    )
    .digest("hex");
}

export class StoreAuditStore implements AuditStore {
  constructor(private readonly db: Store) {}

  private storageOwner(tenantId: string): string {
    if (!tenantId || tenantId.includes(":")) throw Error("AUDIT_TENANT_INVALID");
    const scope = currentTenantScope();
    if (scope && scope.tenantId !== tenantId) throw Error("AUDIT_TENANT_SCOPE_MISMATCH");
    // Legacy storage stays readable in non-RLS profiles; RLS requires an
    // explicit tenant partition. Historical rows need a reviewed migration.
    return this.db.recordsRls ? tenantId + ":" + tenantId : tenantId;
  }

  private scoped<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    this.storageOwner(tenantId);
    if (!this.db.recordsRls) return fn();
    return this.db.withRecordsTenant(tenantId, async () => {
      // The migration coordinator must attest the legacy chain was copied
      // (or that the tenant is new). Never silently start a second chain.
      const migration = await this.db.get<{ tenantId: string; version: number }>(
        this.storageOwner(tenantId), "audit-migration", "partition-v1");
      if (migration?.tenantId !== tenantId || migration.version !== 1)
        throw Error("AUDIT_PARTITION_MIGRATION_REQUIRED");
      return fn();
    });
  }

  // AUDIT_APPEND_CAS_FIX_V1 - el `db.transaction()` original era decorativo:
  // lastHash usaba una conexion distinta del pool, asi que dos appends
  // concurrentes podian leer el mismo previousHash y romper la cadena.
  // Ahora usamos CAS sobre un anchor con id fijo que guarda el hash actual.
  // Si dos procesos van a la vez, uno gana; el otro reintenta con el nuevo
  // previousHash.
  /**
   * AUDIT_VERIFY_BEFORE_APPEND_V1 — verifica el chain antes de escribir.
   * Ver: auditoría profunda 09 (verify no se llamaba nunca).
   */
  // KERNEL_AUDIT_VERIFY_BEFORE_APPEND_WIRE_V1
  async verifyAndAppend(input: AuditAppendInput): Promise<AuditEntry> {
    return this.scoped(input.tenantId, () => this.db.transaction(async () => {
      // Lock the current anchor before verifying and keep the lock to commit.
      // Empty / pre-anchor chains use the verified head CAS below.
      const owner = this.storageOwner(input.tenantId);
      await this.db.rawQuery("SELECT id FROM records WHERE owner=$1 AND kind=$2 AND id='__audit_anchor__' FOR UPDATE", [owner, KIND]);
      const verified = await this.verifyStable(input.tenantId);
      if (!verified.valid) throw Error("AUDIT_CHAIN_INVALID");
      return this.appendAtomic(input, { head: verified.head });
    }));
  }

  async append(input: AuditAppendInput): Promise<AuditEntry> {
    return this.scoped(input.tenantId, () => this.db.transaction(() => this.appendAtomic(input)));
  }

  private async appendAtomic(input: AuditAppendInput, verified?: { head: string | undefined }): Promise<AuditEntry> {
    const storageOwner = this.storageOwner(input.tenantId);
    // AUDIT_APPEND_KERNEL_INDEX_V1
    // AUDIT_STORE_TENANT_V1
    if (process.env.MULTI_TENANT_SHARED === "true") {
      assertNotHardcodedTenantId(input.tenantId, "StoreAuditStore.append");
    }
    // AUDIT_APPEND_BACKOFF_V1 — backoff entre reintentos para evitar
    // thundering herd sobre el anchor cuando hay writes concurrentes.
    // Ver: auditoría profunda 09.
    // KERNEL_AUDIT_APPEND_BACKOFF_V1
    const MAX_ATTEMPTS = 8;
    const backoff = (attempt: number) =>
      new Promise<void>((resolve) =>
        setTimeout(resolve, Math.min(500, 20 * 2 ** attempt) + Math.floor(Math.random() * 20)),
      );
    let lastError: Error | undefined;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const timestamp = new Date().toISOString();
      const previousHash = await this.lastHash(input.tenantId);
      if (verified && previousHash !== verified.head) throw Error("AUDIT_CHAIN_CHANGED_RETRY");
      const id = randomUUID();
      const hash = computeHash({
        id,
        tenantId: input.tenantId,
        owner: input.owner,
        action: input.action,
        actor: input.actor,
        payload: input.payload,
        timestamp,
        ...(previousHash !== undefined ? { previousHash } : {}),
      });
      const entry = auditEntrySchema.parse({
        id,
        tenantId: input.tenantId,
        owner: input.owner,
        action: input.action,
        actor: input.actor,
        payload: input.payload,
        ...(previousHash !== undefined ? { previousHash } : {}),
        hash,
        timestamp,
      });
      // Anchor con id fijo. Guarda el hash actual de la cadena.
      // KERNEL_AUDIT_ANCHOR_ID_V1
      const anchorId = "__audit_anchor__";
      const anchor = await this.db
        .get<{ hash: string }>(storageOwner, KIND, anchorId);
      const anchorHash = anchor?.hash;
      if (anchor && anchorHash !== previousHash) {
        lastError = new Error(`Audit chain advanced during append (attempt ${attempt + 1})`);
        await backoff(attempt);
        continue;
      }
      // CAS sobre el anchor. Si el anchor no existia, insertIfAbsent.
      if (anchor === null) {
        const inserted = await this.db.insertIfAbsent(storageOwner, KIND, {
          id: anchorId,
          hash,
        } as { id: string } & Record<string, unknown>);
        if (!inserted) {
          lastError = new Error(`Audit anchor insert lost (attempt ${attempt + 1})`);
          continue;
        }
      } else {
        const updated = await this.db.compareAndSwap<{ hash: string }>(
          storageOwner,
          KIND,
          anchorId,
          { hash: anchorHash },
          { hash },
        );
        if (!updated) {
          lastError = new Error(`Audit anchor CAS failed (attempt ${attempt + 1})`);
          continue;
        }
      }
      await this.db.put(storageOwner, KIND, entry);
      return entry;
    }
    throw lastError ?? new Error("Audit append failed after retries");
  }

  // AUDIT_LASTHASH_ANCHOR_FIX_V1 - tras el fix del append, existe una entrada
  // con id "__audit_anchor__" que guarda el hash actual de la cadena. Se lee
  // primero. Si no existe (cadena pre-fix), cae a la ultima entrada real.
  // KERNEL_AUDIT_APPEND_LASTHASH_ANCHOR_V1
  async lastHash(tenantId: string): Promise<string | undefined> {
    return this.scoped(tenantId, () => this.lastHashScoped(tenantId));
  }

  private async lastHashScoped(tenantId: string): Promise<string | undefined> {
    const owner = this.storageOwner(tenantId);
    const anchor = await this.db
      .get<{ hash: string }>(owner, KIND, "__audit_anchor__");
    if (anchor?.hash) return anchor.hash;
    const list = await this.db.list<AuditEntry>(owner, KIND, { limit: 1 });
    return list[0]?.hash;
  }

  // AUDIT_LIST_EXCLUDE_ANCHOR_FIX_V1 - tras introducir el anchor con id
  // "__audit_anchor__", el list debe excluirlo porque no es una entrada real
  // (es el puntero al hash actual). Filtramos en memoria; el anchor es 1 fila.
  // KERNEL_AUDIT_QUERY_BY_ACTION_V1
  async listByAction(tenantId: string, action: string, limit: number): Promise<AuditEntry[]> {
    const all = await this.list(tenantId, Math.min(limit * 10, 10000));
    return all.filter((e) => e.action === action).slice(-limit);
  }

  async list(tenantId: string, limit: number): Promise<AuditEntry[]> {
    const capped = Math.min(Math.max(1, limit), maxList());
    // Pedimos capped + 1 por si el anchor entra en la pagina.
    const rows = await this.scoped(tenantId, () => this.db.listPaged<AuditEntry>(this.storageOwner(tenantId), KIND, { limit: capped + 1 }));
    const entries = rows
      .map((row) => row.data)
      .filter((entry) => entry.id !== "__audit_anchor__")
      .slice(0, capped);
    // KERNEL_AUDIT_LIST_EXCLUDE_ANCHOR_V1
    // listPaged ordena por updated_at DESC, id DESC. El audit trail quiere
    // orden ascendente para verificar la cadena, asi que invertimos.
    return entries.reverse();
  }

  // AUDIT_VERIFY_INCOMPLETE_FIX_V1 - antes verify() topaba a maxList() (10.000
  // por defecto) y devolvia true aunque no hubiera verificado las entradas
  // antiguas. Ahora devuelve false si el list llego al tope, porque no puede
  // garantizar que la cadena entera este intacta.
  // KERNEL_AUDIT_VERIFY_INCOMPLETE_V1
  async verify(tenantId: string): Promise<boolean> {
    return this.scoped(tenantId, async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const result = await this.verifyStable(tenantId);
        if (!result.changed) return result.valid;
      }
      // Concurrent advancement is not evidence of a corrupt chain.
      throw Error("AUDIT_CHAIN_CHANGED_RETRY");
    });
  }

  private async verifyStable(tenantId: string): Promise<{ valid: boolean; changed?: boolean; head?: string }> {
    const owner = this.storageOwner(tenantId);
    const before = await this.db.get<{ hash: string }>(owner, KIND, "__audit_anchor__");
    const entries = new Map<string, AuditEntry>();
    let cursor = "";
    let invalid = false;
    for (;;) {
      const page = await this.db.rawQuery<{ id: string; data: AuditEntry }>(
        "SELECT id, data FROM records WHERE owner=$1 AND kind=$2 AND id>$3 AND id<>'__audit_anchor__' ORDER BY id LIMIT 1000",
        [owner, KIND, cursor],
      );
      for (const row of page) {
        const parsed = auditEntrySchema.safeParse(row.data);
        if (!parsed.success || parsed.data.id !== row.id || parsed.data.tenantId !== tenantId) { invalid = true; continue; }
        const entry = parsed.data;
        if (computeHash(entry) !== entry.hash || entries.has(entry.hash)) invalid = true;
        entries.set(entry.hash, entry);
      }
      if (page.length < 1000) break;
      const next = page[page.length - 1].id;
      if (typeof next !== "string" || next <= cursor) throw Error("AUDIT_PAGE_CURSOR_INVALID");
      cursor = next;
    }
    const anchor = await this.db.get<{ hash: string }>(owner, KIND, "__audit_anchor__");
    if (before?.hash !== anchor?.hash) return { valid: false, changed: true };
    if (invalid) return { valid: false };
    if (!entries.size) return { valid: !anchor };
    let head = anchor?.hash;
    if (!anchor) {
      const parents = new Set([...entries.values()].map(entry => entry.previousHash));
      const tails = [...entries.keys()].filter(hash => !parents.has(hash));
      if (tails.length !== 1) return { valid: false };
      head = tails[0];
    }
    const verifiedHead = head;
    while (head !== undefined) {
      const entry = entries.get(head);
      if (!entry) return { valid: false };
      entries.delete(head);
      head = entry.previousHash;
    }
    return { valid: entries.size === 0, head: verifiedHead };
  }
}
