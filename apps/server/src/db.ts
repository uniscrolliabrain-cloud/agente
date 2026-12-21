// PGVECTOR_MERGED_V1 - extension vector + columna embedding + ivfflat.
// R4a-db_APPLIED
import { AsyncLocalStorage } from "node:async_hooks";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { backgroundFailure } from "./log.ts";
import { assertRecordsRls } from "./db-rls.ts";
import { currentTenantScope } from "./tenant-scope.ts";

type Row = { data: Record<string, unknown>; updated_at?: unknown };
interface Database {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Row[] }>;
  close: () => Promise<void>;
  transaction?: <T>(fn: (connection: Database) => Promise<T>) => Promise<T>;
}
interface StoreTransaction {
  connection: Database;
  active: boolean;
  binding?: { tenantId: string; ready: Promise<unknown> };
}

// An adapter rejection is not proof of rollback: COMMIT may have succeeded
// before the transport lost its acknowledgement.
export function transactionOutcome(error: unknown): "rolled_back" | "unknown" | undefined {
  return error instanceof Error ? (error as Error & { transactionOutcome?: "rolled_back" | "unknown" }).transactionOutcome : undefined;
}
function withTransactionOutcome(error: unknown, outcome: "rolled_back" | "unknown"): Error {
  const tagged = error instanceof Error ? error : new Error(String(error));
  try { Object.defineProperty(tagged, "transactionOutcome", { value: outcome, configurable: true }); return tagged; }
  catch { const wrapped = new Error(tagged.message, { cause: tagged }); Object.defineProperty(wrapped, "transactionOutcome", { value: outcome }); return wrapped; }
}

export interface ListOptions {
  limit?: number;
  cursorUpdatedAt?: string;
  cursorId?: string;
}

export class Store {
  /** Que motor hay debajo: PGlite embebido o Postgres real via pg. Decide rutas de codigo. */
  readonly backend: "pglite" | "postgres";
  private readonly transactionHooks = new AsyncLocalStorage<{ commit: (() => void | Promise<void>)[]; rollback: ((error: unknown) => void)[] }>();
  afterCommit(commit: () => void | Promise<void>, rollback?: (error: unknown) => void): boolean {
    const hooks = this.transactionHooks.getStore();
    if (!hooks || !this.inTransaction) return false;
    hooks.commit.push(commit); if (rollback) hooks.rollback.push(rollback); return true;
  }
  private readonly transactionConnection = new AsyncLocalStorage<StoreTransaction>();
  private readonly recordsTenant = new AsyncLocalStorage<string>();
  private readonly db: Database;
  readonly recordsRls: boolean;
  constructor(private readonly database: Database, backend: "pglite" | "postgres" = "pglite", readonly schemaMode: "legacy" | "runtime" | "migrate" = "legacy") {
    this.backend = backend;
    this.recordsRls = backend === "postgres" && process.env.MULTI_TENANT_SHARED === "true";
    this.db = {
      query: async (sql, params) => {
        const tx = this.transactionConnection.getStore();
        if (tx && !tx.active) throw Error("STORE_TRANSACTION_CLOSED");
        const tenantId = currentTenantScope()?.tenantId ?? this.recordsTenant.getStore();
        if (this.recordsRls && tenantId !== undefined) {
          return this.withRecordsTenant(tenantId, () => this.transactionConnection.getStore()!.connection.query(sql, params));
        }
        if (tx?.binding) throw Error("RECORDS_RLS_SCOPE_REQUIRED");
        return (tx?.connection ?? database).query(sql, params);
      },
      close: () => database.close(),
    };
  }

  async withRecordsTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    if (!this.recordsRls) return fn();
    if (!tenantId || /[:\u0000-\u0020\u007f]/.test(tenantId)) throw Error("RECORDS_RLS_INVALID_PARTITION");
    const active = currentTenantScope()?.tenantId ?? this.recordsTenant.getStore();
    if (active !== undefined && active !== tenantId) throw Error("TENANT_STORAGE_SCOPE_MISMATCH");
    if (tenantId === "system" && currentTenantScope()) throw Error("RECORDS_RLS_SYSTEM_ONLY");
    return this.onTransactionConnection(async () => {
      const tx = this.transactionConnection.getStore()!;
      if (tx.binding && tx.binding.tenantId !== tenantId) throw Error("TENANT_STORAGE_SCOPE_MISMATCH");
      // Share a single set_config even when the caller uses Promise.all.
      tx.binding ??= {
        tenantId,
        ready: tx.connection.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]),
      };
      await tx.binding.ready;
      return this.recordsTenant.run(tenantId, fn);
    });
  }

  /** Discover registered partitions durably. Each callback runs in a separate tenant transaction. */
  async forEachRecordsTenant(fn: (tenantId: string) => Promise<void>): Promise<void> {
    for await (const tenantId of this.registeredRecordsTenants()) {
      await this.withRecordsTenant(tenantId, () => fn(tenantId));
    }
  }

  async *registeredRecordsTenants(): AsyncGenerator<string> {
    if (!this.recordsRls || currentTenantScope() || this.inTransaction) throw Error("RECORDS_RLS_MAINTENANCE_SYSTEM_ONLY");
    let after = "";
    for (;;) {
      const rows = await this.withRecordsTenant("system", () => this.select<{ id: string }>(
        "SELECT id FROM records WHERE owner='system' AND kind='tenant-membership' AND id>$1 ORDER BY id LIMIT 100",
        [after],
      ));
      for (const { id } of rows) yield id;
      if (rows.length < 100) return;
      after = rows[rows.length - 1]!.id;
    }
  }

  /** true cuando el motor soporta pgvector (Postgres real, no PGlite). */
  get pgvectorReady(): boolean {
    return this.backend === "postgres" && Boolean((this.database as { pgvectorReady?: boolean }).pgvectorReady);
  }

  /**
   * SELECT arbitrario de solo lectura. Existe para lo que no cabe en get/list: detectar
   * extensiones de Postgres (pgvector) y ejecutar la busqueda vectorial en SQL. No usar
   * para escribir: el motor durable (leases, CAS, claim) sigue pasando por
   * put/compareAndSwap/take/claim para no saltarse sus invariantes.
   */
  async select<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const result = await this.db.query(sql, params);
    return result.rows as unknown as T[];
  }

  /** Query cruda para casos donde el RAG necesita columnas fuera de data (embedding). */
  async rawQuery<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const result = await this.db.query(sql, params);
    return result.rows as unknown as T[];
  }

  async get<T = Record<string, unknown>>(
    owner: string,
    kind: string,
    id: string,
  ): Promise<T | null> {
    const result = await this.db.query(
      "SELECT data FROM records WHERE owner=$1 AND kind=$2 AND id=$3",
      [owner, kind, id],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }
  /**
   * Backward compatible: without options, returns every record for the owner/kind.
   * With options.limit, caps results. With cursorUpdatedAt + cursorId, pages by
   * keyset (updated_at, id) descending. Callers can request a next page by passing
   * the last record updated_at / id pair. `updated_at` is not returned to the
   * caller here to keep the existing shape; page callers must read it themselves
   * if they need a cursor.
   */
  async list<T = Record<string, unknown>>(
    owner: string,
    kind: string,
    options: ListOptions = {},
  ): Promise<T[]> {
    const params: unknown[] = [owner, kind];
    let sql = "SELECT data FROM records WHERE owner=$1 AND kind=$2";
    if (options.cursorUpdatedAt !== undefined && options.cursorId !== undefined) {
      params.push(options.cursorUpdatedAt, options.cursorId);
      sql += ` AND (updated_at < $3::timestamptz OR (updated_at = $3::timestamptz AND id > $4))`;
    }
    sql += " ORDER BY updated_at DESC, id";
    // LIST_HARD_LIMIT ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â sin options.limit, aplicamos 1000 filas como techo de seguridad.
    // Los callers que necesiten mas deben usar listPaged con cursor.
    const effectiveLimit = options.limit ?? 1000;
    params.push(effectiveLimit);
    sql += ` LIMIT $${params.length}`;
    const result = await this.db.query(sql, params);
    return result.rows.map((row) => row.data as T);
  }
  /**
   * Paged list that returns data plus its `updated_at`. Callers that need to build
   * a cursor for the next page should use this: pass the last row `updatedAt` as
   * `cursorUpdatedAt` and its data id as `cursorId` on the next call.
   */
  async listPaged<T = Record<string, unknown>>(
    owner: string,
    kind: string,
    options: ListOptions = {},
  ): Promise<{ data: T; updatedAt: string }[]> {
    const params: unknown[] = [owner, kind];
    // Cursor timestamps must retain PostgreSQL microseconds; JS Date truncates them.
    let sql = `SELECT data, to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS updated_at FROM records WHERE owner=$1 AND kind=$2`;
    if (options.cursorUpdatedAt !== undefined && options.cursorId !== undefined) {
      params.push(options.cursorUpdatedAt, options.cursorId);
      sql += ` AND (updated_at < $3::timestamptz OR (updated_at = $3::timestamptz AND id > $4))`;
    }
    sql += " ORDER BY updated_at DESC, id";
    if (options.limit !== undefined) {
      params.push(options.limit);
      sql += ` LIMIT $${params.length}`;
    }
    const result = await this.db.query(sql, params);
    return result.rows.map((row) => ({
      data: row.data as T,
      updatedAt:
        row.updated_at instanceof Date
          ? row.updated_at.toISOString()
          : typeof row.updated_at === "string"
            ? row.updated_at
            : "",
    }));
  }
  /** Cuenta las filas de un owner/kind sin traerlas a memoria. */
  async count(owner: string, kind: string): Promise<number> {
    const result = await this.db.query(
      "SELECT count(*)::int AS total FROM records WHERE owner=$1 AND kind=$2",
      [owner, kind],
    );
    const total = (result.rows[0] as unknown as { total?: unknown } | undefined)?.total;
    if (typeof total === "number") return total;
    const parsed = Number(total);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  async put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T> {
    await this.db.query(
      "INSERT INTO records(owner,kind,id,data) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT(owner,kind,id) DO UPDATE SET data=excluded.data,updated_at=now()",
      [owner, kind, value.id, JSON.stringify(value)],
    );
    return value;
  }
  async remove(owner: string, kind: string, id: string): Promise<void> {
    await this.db.query("DELETE FROM records WHERE owner=$1 AND kind=$2 AND id=$3", [
      owner,
      kind,
      id,
    ]);
  }
  async compareAndSwap<T>(
    owner: string,
    kind: string,
    id: string,
    expected: Record<string, unknown>,
    patch: Record<string, unknown>,
  ): Promise<T | null> {
    const result = await this.db.query(
      "UPDATE records SET data=data || $5::jsonb,updated_at=now() WHERE owner=$1 AND kind=$2 AND id=$3 AND data @> $4::jsonb RETURNING data",
      [owner, kind, id, JSON.stringify(expected), JSON.stringify(patch)],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }
  /** Exact snapshot CAS, distinct from the existing partial JSON containment CAS.
   * Callers must supply the complete previously read record; no empty predicate.
   * Physical identity is immutable in both the expected snapshot and patch.
   */
  async compareAndSwapExact<T>(
    owner: string, kind: string, id: string,
    expected: Record<string, unknown>, patch: Record<string, unknown>,
  ): Promise<T | null> {
    if (expected.id !== id || (Object.hasOwn(patch, "id") && patch.id !== id))
      throw Error("CAS_RECORD_ID_MISMATCH");
    if (Object.hasOwn(patch, "tenantId") && patch.tenantId !== expected.tenantId)
      throw Error("CAS_TENANT_IMMUTABLE");
    const result = await this.db.query(
      "UPDATE records SET data=data || $5::jsonb,updated_at=now() WHERE owner=$1 AND kind=$2 AND id=$3 AND data = $4::jsonb RETURNING data",
      [owner, kind, id, JSON.stringify(expected), JSON.stringify(patch)],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }

  async insertIfAbsent<T extends { id: string }>(
    owner: string,
    kind: string,
    value: T,
  ): Promise<T | null> {
    const result = await this.db.query(
      "INSERT INTO records(owner,kind,id,data) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT DO NOTHING RETURNING data",
      [owner, kind, value.id, JSON.stringify(value)],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }
  /**
   * DB_APPEND_SEQUENCE_V1 - posicion monotona por (scope, kind).
   *
   * El contador vive en una fila de `records` y se incrementa con un unico
   * `INSERT ... ON CONFLICT DO UPDATE ... RETURNING`. Esa escritura toma el lock
   * de fila y lo mantiene hasta el final de la transaccion del llamador, asi que
   * dos escritores del mismo scope se serializan: la posicion asignada refleja
   * el orden de commit, no el de inicio de la transaccion.
   *
   * Es la garantia que necesita un cursor de replay durable. `updated_at` usa
   * `now()`, que en Postgres es la hora de INICIO de la transaccion: una
   * transaccion que empieza antes y commitea despues deja una fila con posicion
   * menor que otra ya visible, y un cursor que avanzo la pierde para siempre.
   *
   * La garantia vale mientras contador y fila compartan transaccion; el llamador
   * que necesite orden de commit debe agruparlos con `transaction`.
   */
  async nextSequence(scope: string, kind: string): Promise<number> {
    const result = await this.db.query(
      `INSERT INTO records(owner,kind,id,data) VALUES($1,'sequences',$2,'{"value":1}'::jsonb)
       ON CONFLICT(owner,kind,id) DO UPDATE
         SET data = jsonb_set(records.data,'{value}',to_jsonb(COALESCE((records.data->>'value')::bigint,0)+1)),
             updated_at = now()
       RETURNING (data->>'value')::bigint AS value`,
      [scope, kind],
    );
    const raw = (result.rows[0] as unknown as { value?: unknown } | undefined)?.value;
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < 1) throw new Error(`SEQUENCE_UNAVAILABLE: ${kind}`);
    return value;
  }

  /**
   * Scan de records por kind. `limit` opcional (default 1000, hard cap 50000):
   * antes no habia tope y un scan en maintain cargaba toda la tabla en memoria.
   */
  // DB_RECORDS_SCAN_LIMIT_V1
  async scan<T>(kind: string, limit = 1000): Promise<{ owner: string; value: T }[]> {
    const effective = Math.min(Math.max(1, Math.floor(limit)), 50000);
    const result = await this.db.query(
      "SELECT jsonb_build_object('owner',owner,'value',data) AS data FROM records WHERE kind=$1 ORDER BY updated_at ASC LIMIT $2",
      [kind, effective],
    );
    return result.rows.map((row) => row.data as { owner: string; value: T });
  }
  /**
   * Filter scan by one or more statuses. Backed by an index-friendly query.
   * Intended for maintenance loops that must not scan the whole table.
   */
  async scanByStatus<T>(
    kind: string,
    statuses: string[],
    limit = 1000,
  ): Promise<{ owner: string; value: T }[]> {
    if (!statuses.length) return [];
    // SCAN_STATUS_IN ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â IN con lista literal usa el indice de expresion mejor que ANY.
    const placeholders = statuses.map((_, i) => `$${i + 2}`).join(",");
    const result = await this.db.query(
      `SELECT jsonb_build_object('owner',owner,'value',data) AS data FROM records WHERE kind=$1 AND data->>'status' IN (${placeholders}) ORDER BY updated_at ASC LIMIT $${statuses.length + 2}`,
      [kind, ...statuses, limit],
    );
    return result.rows.map((row) => row.data as { owner: string; value: T });
  }

  /**
   * STORE_SCAN_BY_OWNER_PREFIX_V1 - variante de scan que filtra por prefijo
   * de owner en SQL. Lo usa TenantScopedStore para no traer filas de otros
   * tenants. El prefijo se pasa ya compuesto (por ejemplo "tenant-1:").
   * Defensa: solo acepta prefijos sin caracteres de escape LIKE salvo el
   * propio ":". Si el prefijo contiene "%" o "_" los escapamos.
   *
   * STORE_SCAN_PREFIX_ESCAPE_FIX_V1 - `ESCAPE '\\'` en el literal TS llegaba
   * al parser como dos caracteres (standard_conforming_strings=on) y Postgres
   * respondia "invalid escape string": TODA llamada con prefijo fallaba. El
   * escape LIKE correcto es un unico backslash.
   */
  // DB_RECORDS_SCAN_PREFIX_LIMIT_V1
  async scanByOwnerPrefix<T>(
    kind: string,
    ownerPrefix: string,
    limit = 1000,
  ): Promise<{ owner: string; value: T }[]> {
    // STORE_SCAN_PREFIX_VALIDATE_V1 - el prefijo viaja como parametro ligado,
    // asi que no hay inyeccion posible; aun asi el contrato es fail-closed y
    // rechaza comillas, comentarios SQL y espacios en lugar de "escaparlos".
    if (/["'`;\\]|\/\*|--|\s/.test(ownerPrefix))
      throw new Error(`Invalid owner prefix: ${ownerPrefix.slice(0, 40)}`);
    const effective = Math.min(Math.max(1, Math.floor(limit)), 50000);
    const escaped = ownerPrefix.replace(/[%_]/g, (m) => "\\" + m);
    const result = await this.db.query(
      "SELECT jsonb_build_object('owner',owner,'value',data) AS data FROM records WHERE kind=$1 AND owner LIKE $2 ESCAPE '\\' ORDER BY updated_at ASC LIMIT $3",
      [kind, escaped + "%", effective],
    );
    return result.rows.map((row) => row.data as { owner: string; value: T });
  }

  /**
   * SCAN_BY_STATUS_CURSOR_V1 - variante con cursor keyset (updated_at, id).
   * Devuelve hasta `limit` filas cuya updated_at es > cursorUpdatedAt.
   */
  // DB_RECORDS_STATUS_CURSOR_V1
  async scanByStatusWithCursor<T>(
    kind: string,
    statuses: string[],
    limit: number,
    cursorUpdatedAt?: string,
    cursorId?: string,
    ownerPrefix?:string,
    cursorOwner?: string,
  ): Promise<{ owner: string; value: T; updatedAt: string; id: string }[]> {
    if (!statuses.length) return [];
    const params: unknown[] = [kind, ...statuses];
    const placeholders = statuses.map((_, i) => `$${i + 2}`).join(",");
    const cursorTime = `to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS updated_at`;
    const idOrder = 'id COLLATE "C"';
    let sql = `SELECT jsonb_build_object('owner',owner,'value',data) AS data, ${cursorTime}, id FROM records WHERE kind=$1 AND data->>'status' IN (${placeholders})`;
    if(ownerPrefix!==undefined){
      if(!ownerPrefix||!ownerPrefix.endsWith(":"))throw Error("Invalid owner prefix");
      params.push(ownerPrefix);
      sql+=` AND left(owner,length($${params.length}::text))=$${params.length}::text`;
    }
    if (cursorUpdatedAt && cursorId) {
      params.push(cursorUpdatedAt, cursorId);
      if (cursorOwner !== undefined) {
        params.push(cursorOwner);
        sql += ` AND (updated_at, ${idOrder}, owner COLLATE "C") > ($${params.length - 2}::timestamptz, $${params.length - 1}, $${params.length})`;
      } else {
        sql += ` AND (updated_at, ${idOrder}) > ($${params.length - 1}::timestamptz, $${params.length})`;
      }
    }
    sql += ` ORDER BY updated_at ASC, ${idOrder} ASC, owner COLLATE "C" ASC LIMIT $${params.length + 1}`;
    params.push(limit);
    const result = await this.db.query(sql, params);
    return result.rows.map((row) => {
      const value = row.data as { owner: string; value: T };
      const updatedAtRaw = (row as unknown as { updated_at: unknown }).updated_at;
      const idRaw = (row as unknown as { id: unknown }).id;
      return {
        owner: value.owner,
        value: value.value,
        updatedAt:
          updatedAtRaw instanceof Date
            ? updatedAtRaw.toISOString()
            : typeof updatedAtRaw === "string"
              ? updatedAtRaw
              : "",
        id: typeof idRaw === "string" ? idRaw : "",
      };
    });
  }
  /**
   * SOP_TRIGGER_DURABLE_OWNER_V1 - keyset (updated_at, id) sin filtro de status.
   * Lo usa el evaluador de disparadores de SOP: los SOPs no tienen `status`, y
   * el scan por status devolvia siempre vacio y caia a un scan de 200 filas sin
   * cursor. Devuelve el owner compuesto tal cual esta guardado.
   */
  async scanWithCursor<T>(
    kind: string,
    limit: number,
    cursorUpdatedAt?: string,
    cursorId?: string,
    cursorOwner?: string,
    ownerPrefix?: string,
  ): Promise<{ owner: string; value: T; updatedAt: string; id: string }[]> {
    const params: unknown[] = [kind];
    const idOrder = 'id COLLATE "C"';
    const ownerOrder = 'owner COLLATE "C"';
    let sql = `SELECT jsonb_build_object('owner',owner,'value',data) AS data,
      to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS updated_at, id FROM records WHERE kind=$1`;
    if (cursorUpdatedAt && cursorId) {
      params.push(cursorUpdatedAt, cursorId);
      if (cursorOwner) {
        params.push(cursorOwner);
        sql += ` AND (updated_at, ${idOrder}, ${ownerOrder}) > ($2::timestamptz, $3, $4)`;
      } else {
        sql += ` AND (updated_at, ${idOrder}) > ($2::timestamptz, $3)`;
      }
    }
    if (ownerPrefix !== undefined) {
      params.push(ownerPrefix);
      sql += ` AND left(owner,length($${params.length}::text))=$${params.length}`;
    }
    params.push(Math.min(Math.max(1, Math.floor(limit)), 5000));
    sql += ` ORDER BY updated_at ASC, ${idOrder}, ${ownerOrder} LIMIT $${params.length}`;
    const result = await this.db.query(sql, params);
    return result.rows.map((row) => {
      const value = row.data as { owner: string; value: T };
      const raw = row as unknown as { updated_at: unknown; id: unknown };
      return {
        owner: value.owner,
        value: value.value,
        updatedAt: raw.updated_at instanceof Date ? raw.updated_at.toISOString() : typeof raw.updated_at === "string" ? raw.updated_at : "",
        id: typeof raw.id === "string" ? raw.id : "",
      };
    });
  }
  /**
   * Delete records of the given kind whose updated_at is older than `days`.
   * Returns the number of deleted rows.
   */
  // DB_RECORDS_PURGE_RETENTION_V1
  async purgeOlderThan(kind: string, days: number, ownerPrefix?: string): Promise<number> {
    if (!Number.isSafeInteger(days) || days < 0) throw Error("INVALID_RETENTION_DAYS");
    const scope = currentTenantScope()?.tenantId ?? this.recordsTenant.getStore();
    if (scope !== undefined) {
      if (!scope || /[:\u0000-\u0020\u007f]/.test(scope)) throw Error("INVALID_RETENTION_SCOPE");
      const expected = scope + ":";
      if (ownerPrefix !== undefined && ownerPrefix !== expected) throw Error("TENANT_STORAGE_SCOPE_MISMATCH");
      ownerPrefix = expected;
    }
    if (ownerPrefix !== undefined && !/^[^:\u0000-\u0020\u007f]+:$/.test(ownerPrefix)) throw Error("INVALID_RETENTION_PREFIX");
    // VIVA_C07_RETENTION_HOLD_V1: no automatic deletion from the primary
    // event journal before a verified compaction/checkpoint contract exists.
    // It carries causal evidence and may have an exact V2 journal counterpart.
    // Explicit, governed erasure/export is a separate operation, not this TTL.
    if (kind === "system-events") return 0;
    const result = await this.db.query(
      "DELETE FROM records WHERE kind=$1 AND updated_at < now() - ($2 || ' days')::interval" +
        (ownerPrefix === undefined ? "" : " AND left(owner,length($3::text))=$3::text") + " RETURNING id",
      ownerPrefix === undefined ? [kind, String(days)] : [kind, String(days), ownerPrefix],
    );
    return result.rows.length;
  }
  /**
   * TRANSACTION_V1 - ejecuta varias operaciones dentro de una transaccion.
   *
   * PGlite y pg soportan BEGIN/COMMIT/ROLLBACK. El callback recibe this para
   * que pueda usar put/get/cas sin cambiar de API. No se anida: si necesitas
   * dos transacciones, secuencialas.
   *
   * Uso:
   *   await db.transaction(async (tx) => {
   *     await tx.put(owner, "goals", goal);
   *     await tx.put(owner, "tasks", task);
   *   });
   *
   * Si el callback lanza, se hace ROLLBACK y el error se propaga.
   */
  // FIX_TX_GUARD_V1 - guard contra transaccion anidada. Antes dos BEGIN
  // seguidos reventaban Postgres con "there is already a transaction in
  // progress". Si ya estamos en transaccion, el callback corre sin BEGIN.
  // DB_TRANSACTION_GUARD_V1
  // C02_TX_CONNECTION_V2: scope the connection to the async call chain, never
  // a process-wide boolean. Closures using this Store see the same transaction.
  get inTransaction(): boolean { return this.transactionConnection.getStore()?.active === true; }
  async transaction<T>(fn: (tx: Store) => Promise<T>): Promise<T> {
    const tenantId = currentTenantScope()?.tenantId;
    return this.recordsRls && tenantId !== undefined
      ? this.withRecordsTenant(tenantId, () => fn(this))
      : this.onTransactionConnection(fn);
  }

  private async onTransactionConnection<T>(fn: (tx: Store) => Promise<T>): Promise<T> {
    const existing = this.transactionConnection.getStore();
    if (existing) {
      if (!existing.active) throw Error("STORE_TRANSACTION_CLOSED");
      return fn(this);
    }
    if (!this.database.transaction) {
      throw new Error("TRANSACTION_UNSUPPORTED: adapter must provide an atomic connection");
    }
    const hooks = { commit: [] as (() => void | Promise<void>)[], rollback: [] as ((error: unknown) => void)[] };
    let result: T;
    try {
      result = await this.database.transaction(async (connection) => {
        const tx: StoreTransaction = { connection, active: true };
        try {
          return await this.transactionHooks.run(hooks, () => this.transactionConnection.run(tx, () => fn(this)));
        } finally {
          tx.active = false;
        }
      });
    } catch (error) {
      const outcome = transactionOutcome(error) ?? "unknown";
      const tagged = withTransactionOutcome(error, outcome);
      for (const rollback of hooks.rollback) { try { rollback(tagged); } catch { /* preserve original transaction outcome */ } }
      throw tagged;
    }
    for (const commit of hooks.commit) {
      try { await commit(); } catch (error) { backgroundFailure("after commit notification", error); }
    }
    return result;
  }

  // DB_CLAIM_SQL_V1
  // DB_CLAIM_HASH_V1 - `expectedHash` opcional: el predicado corre en la misma
  // escritura atomica que estado/expiry/tarea, asi que una edicion concurrente
  // hace que el claim no devuelva fila en vez de aprobar otra revision.
  async claim<T>(
    owner: string,
    id: string,
    status: string,
    now: string,
    expectedHash?: string,
  ): Promise<T | null> {
    const result = await this.db.query(
      `UPDATE records AS action SET data=jsonb_set(data,'\{status\}',$4::jsonb),updated_at=now()
       WHERE owner=$1 AND kind='actions' AND id=$2 AND data->>'status'='awaiting_review'
       AND (data->>'expiresAt')::timestamptz>$3::timestamptz
       AND ($5::text IS NULL OR data->>'hash'=$5)
       AND ($4::jsonb <> '"executing"'::jsonb OR data->>'taskId' IS NULL OR EXISTS (
         SELECT 1 FROM records task WHERE task.owner=action.owner AND task.kind='tasks'
         AND task.id=action.data->>'taskId' AND task.data->>'status' IN ('running','waiting_approval')
       )) RETURNING data`,
      [owner, id, now, JSON.stringify(status), expectedHash ?? null],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }
  // DB_RECOVER_INTERRUPTED_ACTIONS_V1
  async recoverInterruptedActions(): Promise<void> {
    if (this.recordsRls && !this.recordsTenant.getStore() && !currentTenantScope()) {
      return this.forEachRecordsTenant(() => this.recoverInterruptedActions());
    }
    await this.db.query(
      `UPDATE records AS action SET data=action.data || '{"status":"outcome_unknown","reconciliationRequired":true,"errorKind":"outcome_unknown","error":"No active execution lease remains. Check the provider before creating another action."}'::jsonb
       WHERE action.kind='actions' AND action.data->>'status'='executing'
       AND NOT EXISTS (
         SELECT 1 FROM records AS intent
         WHERE intent.owner=action.owner AND intent.kind='action-dispatch' AND intent.id=action.id
         AND intent.data->>'status'='pending'
         AND (COALESCE(NULLIF(intent.data->>'leaseExpiresAt','')::timestamptz,
                       intent.updated_at + interval '5 minutes')) > now()
       )`,
    );
  }
  async take<T>(owner: string, kind: string, id: string): Promise<T | null> {
    const result = await this.db.query(
      "DELETE FROM records WHERE owner=$1 AND kind=$2 AND id=$3 RETURNING data",
      [owner, kind, id],
    );
    return (result.rows[0]?.data as T | undefined) ?? null;
  }
  close(): Promise<void> {
    return this.db.close();
  }
  async updateCredential(owner: string, connectionId: string, secret: string): Promise<boolean> {
    const result = await this.db.query(
      "UPDATE records SET data=jsonb_set(data,'\{secret\}',$3::jsonb),updated_at=now() WHERE owner=$1 AND kind='credentials' AND id='google' AND data->>'connectionId'=$2 RETURNING data",
      [owner, connectionId, JSON.stringify(secret)],
    );
    return result.rows.length === 1;
  }
}

/** Idle clients can be disconnected by a database restart; without a listener pg `error` event crashes the process. */
  // DB_CREATE_POOL_ERROR_V1
export function createPool(connectionString: string) {
  const caFile = process.env.DATABASE_CA_FILE?.trim();
  const max = Number(process.env.DATABASE_POOL_MAX?.trim() || "20");
  const connectionTimeoutMillis = Number(process.env.DATABASE_POOL_CONNECTION_TIMEOUT_MS?.trim() || "2000");
  if (!Number.isSafeInteger(max) || max < 1) throw Error("DATABASE_POOL_MAX must be a positive integer");
  if (!Number.isSafeInteger(connectionTimeoutMillis) || connectionTimeoutMillis < 1 ||
      connectionTimeoutMillis > 2_147_483_647) {
    throw Error("DATABASE_POOL_CONNECTION_TIMEOUT_MS must be a positive timer interval");
  }
  let poolConfig: pg.PoolConfig = { connectionString, max, connectionTimeoutMillis };
  if (caFile) {
    let url: URL;
    try {
      url = new URL(connectionString);
    } catch {
      throw new Error("DATABASE_CA_FILE requires DATABASE_URL to be a postgres:// URL");
    }
    if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
      throw new Error("DATABASE_CA_FILE requires DATABASE_URL to use postgres:// or postgresql://");
    }
    // node-postgres replaces `ssl` from the URL when sslmode/sslrootcert/etc.
    // are present. Keep URL host verification while supplying Supabase's CA.
    for (const key of [...url.searchParams.keys()]) {
      if (["sslmode", "sslrootcert", "sslcert", "sslkey"].includes(key.toLowerCase())) {
        url.searchParams.delete(key);
      }
    }
    poolConfig = {
      connectionString: url.toString(),
      ssl: { ca: readFileSync(caFile, "utf8"), rejectUnauthorized: true },
      max,
      connectionTimeoutMillis,
    };
  }
  const pool = new pg.Pool(poolConfig);
  pool.on("error", (error) => backgroundFailure("postgres pool", error));
  return pool;
}

export async function createStore(
  options: { dataDir?: string; databaseUrl?: string; schemaMode?: "runtime" | "migrate" } = {},
): Promise<Store> {
  return openStore(options, false);
}

/** Provisioning entry point used by the isolated PostgreSQL fixture. */
export function createProvisioningStore(databaseUrl: string): Promise<Store> {
  return openStore({ databaseUrl }, true);
}

async function openStore(
  options: { dataDir?: string; databaseUrl?: string; schemaMode?: "runtime" | "migrate" },
  provision: boolean,
): Promise<Store> {
  // RLS_REQUIRED_IN_SHARED_V1 - si MULTI_TENANT_SHARED=true, RLS es
  // obligatorio y PGlite no lo soporta. Antes se arrancaba sin RLS y el
  // aislamiento dependia solo de TenantScopedStore. Ahora es defensa en
  // profundidad o no arranca.
  if (process.env.MULTI_TENANT_SHARED === "true" && !options.databaseUrl) {
    throw new Error(
      "RLS_REQUIRED_IN_SHARED_V1: MULTI_TENANT_SHARED=true requiere DATABASE_URL (Postgres con RLS). PGlite no soporta Row Level Security.",
    );
  }
  let database: Database;
  if (options.databaseUrl) {
    const pool = createPool(options.databaseUrl);
    // DB_LOG_NO_CREDENTIALS_V1 - antes se imprimia la connection string
    // completa, con usuario y contrasena, en stdout/CI/logs. Ahora solo
    // host:puerto/base, que es lo unico util para diagnosticar.
    let where = "(url no parseable)";
    try {
      const { host, port, pathname } = new URL(options.databaseUrl);
      where = `${host}:${port || "5432"}/${pathname.slice(1) || "?"}`;
    } catch {
      // Un DSN con formato host=... no es una URL; no se imprime nada de el.
    }
    console.log(`[Laia] DB: Postgres (${where}) - backend: postgres`);
    database = {
      query: async (sql, params) => pool.query(sql, params), close: () => pool.end(),
      transaction: async (fn) => {
        const client = await pool.connect();
        let committing = false;
        let discard = false;
        try {
          await client.query("BEGIN");
          const value = await fn({ query: (sql, params) => client.query(sql, params), close: async () => {} });
          committing = true;
          const commit = await client.query("COMMIT");
          if (commit.command === "ROLLBACK") {
            throw withTransactionOutcome(Error("STORE_TRANSACTION_ABORTED"), "rolled_back");
          }
          return value;
        } catch (error) {
          if (transactionOutcome(error) === "rolled_back" && committing) throw error;
          let rolledBack = false;
          try { await client.query("ROLLBACK"); rolledBack = true; } catch { discard = true; }
          throw withTransactionOutcome(error, !committing && rolledBack ? "rolled_back" : "unknown");
        } finally { client.release(discard); }
      },
    };
  } else {
    // El directorio que guarda los datos es options.dataDir, no su padre: con
    // dataDir=".agente/postgres" un dirname() creaba ".agente" y dejaba el
    // PGDATA sin restringir. Ahi viven los hashes de contrasena.
    if (options.dataDir) await mkdir(options.dataDir, { recursive: true, mode: 0o700 });
    const embedded = new PGlite(options.dataDir);
    await embedded.waitReady;
    database = {
      query: (sql, params) => embedded.query<Row>(sql, params),
      close: () => embedded.close(),
      transaction: async (fn) => {
        let callbackError: unknown;
        try { return await embedded.transaction(async (tx) => {
          try { return await fn({ query: (sql, params) => tx.query<Row>(sql, params), close: async () => {} }); }
          catch (error) { callbackError = error; throw error; }
        }); } catch (error) { throw withTransactionOutcome(error, callbackError !== undefined && error === callbackError ? "rolled_back" : "unknown"); }
      },
    };
  }
  const store = new Store(database, options.databaseUrl ? "postgres" : "pglite", options.databaseUrl && !provision ? options.schemaMode ?? "legacy" : "legacy");
  if (store.recordsRls && !provision) {
    if (options.schemaMode === "migrate") { await store.close(); throw Error("USE_EXPLICIT_SHARED_RLS_MIGRATION"); }
    try {
      await assertRecordsRls(store);
      const [row] = await store.select<{ ready: boolean }>(`
        SELECT EXISTS (SELECT 1 FROM pg_attribute
          WHERE attrelid = 'records'::regclass AND attname = 'embedding'
            AND NOT attisdropped AND atttypid = to_regtype('vector')) AS ready
      `);
      (database as { pgvectorReady?: boolean }).pgvectorReady = row?.ready === true;
      return store;
    } catch (error) {
      await store.close();
      throw error;
    }
  }
  try {
    let pgvectorReady: boolean;
    if (options.databaseUrl && !provision && options.schemaMode === "runtime") {
      // Legacy installations require explicit migration, never implicit DDL at runtime.
      const ledger = await database.query("SELECT to_regclass('agntia_records_migrations') IS NOT NULL AS ready");
      if (ledger.rows[0]?.ready !== true) throw Error("RECORDS_SCHEMA_MIGRATION_REQUIRED");
      const receipts = await database.query("SELECT version FROM agntia_records_migrations WHERE version IN (1,2)");
      if (receipts.rows.length !== 2) throw Error("RECORDS_SCHEMA_MIGRATION_REQUIRED");
      await assertRecordsPhysicalSchema(database);
      pgvectorReady = await detectRecordsVector(database);
    } else if (options.databaseUrl && !provision && options.schemaMode === "migrate") {
      if (!database.transaction) throw Error("RECORDS_MIGRATION_TRANSACTION_REQUIRED");
      await database.transaction(async tx => {
        await tx.query("SELECT pg_advisory_xact_lock(173521, 1)");
        await tx.query("CREATE TABLE IF NOT EXISTS agntia_records_migrations(version integer PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
        const receipt = await tx.query("SELECT version FROM agntia_records_migrations WHERE version=1");
        if (!receipt.rows.length) {
          await bootstrapRecords(tx, true, true);
          await assertRecordsPhysicalSchema(tx);
          await tx.query("INSERT INTO agntia_records_migrations(version) VALUES (1)");
        } else {
          await assertRecordsPhysicalSchema(tx);
        }
      });
      pgvectorReady = await detectRecordsVector(database);
    } else {
      pgvectorReady = await bootstrapRecords(database, Boolean(options.databaseUrl), false);
    }
    (database as { pgvectorReady?: boolean }).pgvectorReady = pgvectorReady;
    return store;
  } catch (error) {
    await store.close();
    throw error;
  }
}

// Verify physical identity before adoption or runtime use; do not repair drift implicitly.
async function assertRecordsIdentity(database: Database): Promise<void> {
  const result = await database.query(`SELECT
    EXISTS (SELECT 1 FROM pg_class WHERE oid = to_regclass('records') AND relkind = 'r')
    AND NOT EXISTS (
      SELECT 1 FROM (VALUES
        ('owner', 'text'), ('kind', 'text'), ('id', 'text'),
        ('data', 'jsonb'), ('updated_at', 'timestamptz')
      ) AS expected(name, type_name)
      WHERE NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('records') AND a.attname = expected.name
          AND a.atttypid = to_regtype(expected.type_name)
          AND a.attnotnull AND NOT a.attisdropped
      )
    )
    AND EXISTS (
      SELECT 1 FROM pg_constraint k JOIN pg_index i ON i.indexrelid = k.conindid
      WHERE k.conrelid = to_regclass('records') AND k.contype = 'p'
        AND k.convalidated AND NOT k.condeferrable AND i.indisvalid AND i.indisready
        AND k.conkey = ARRAY[
          (SELECT attnum FROM pg_attribute WHERE attrelid = k.conrelid AND attname = 'owner' AND NOT attisdropped),
          (SELECT attnum FROM pg_attribute WHERE attrelid = k.conrelid AND attname = 'kind' AND NOT attisdropped),
          (SELECT attnum FROM pg_attribute WHERE attrelid = k.conrelid AND attname = 'id' AND NOT attisdropped)
        ]::smallint[]
    ) AS ready`);
  if (result.rows[0]?.ready !== true) throw Error("RECORDS_PHYSICAL_IDENTITY_MISMATCH");
}

async function assertRecordsPhysicalSchema(database: Database): Promise<void> {
  await assertRecordsIdentity(database);
  const result = await database.query(`SELECT NOT EXISTS (
    SELECT 1 FROM (VALUES
      ('records_owner_kind_updated_idx'), ('records_kind_status_idx'),
      ('records_kind_updated_idx'), ('records_system_events_idx'),
      ('records_system_events_type_ts_idx'), ('records_system_events_source_idx'),
      ('records_agent_roles_active_idx'), ('records_day_plans_date_idx'),
      ('records_build_status_idx'), ('records_tasks_role_idx'),
      ('records_tasks_tenant_updated_idx'), ('records_system_events_seq_idx')
    ) AS expected(name)
    WHERE NOT EXISTS (
      SELECT 1 FROM pg_index i JOIN pg_class idx ON idx.oid = i.indexrelid
      WHERE i.indrelid = to_regclass('records') AND idx.relname = expected.name
        AND i.indisvalid AND i.indisready AND i.indislive
    )
  ) AS ready`);
  if (result.rows[0]?.ready !== true) throw Error("RECORDS_PHYSICAL_INDEX_MISMATCH");
}

async function detectRecordsVector(database: Database): Promise<boolean> {
  const result = await database.query(`SELECT EXISTS (
    SELECT 1 FROM pg_attribute a
    JOIN pg_type t ON t.oid = a.atttypid
    JOIN pg_depend d ON d.classid = 'pg_type'::regclass AND d.objid = t.oid
      AND d.refclassid = 'pg_extension'::regclass AND d.deptype = 'e'
    JOIN pg_extension e ON e.oid = d.refobjid AND e.extname = 'vector'
    WHERE a.attrelid = 'records'::regclass AND a.attname = 'embedding'
      AND NOT a.attisdropped AND t.typname = 'vector' AND a.atttypmod = 768
      AND EXISTS (
        SELECT 1 FROM pg_index i
        JOIN pg_class idx ON idx.oid = i.indexrelid
        JOIN pg_am am ON am.oid = idx.relam
        JOIN pg_opclass opc ON opc.oid = i.indclass[0]
        WHERE i.indrelid = a.attrelid AND idx.relname = 'records_embedding_idx'
          AND i.indisvalid AND i.indisready AND i.indislive
          AND i.indnkeyatts = 1 AND i.indnatts = 1 AND i.indkey[0] = a.attnum
          AND i.indpred IS NULL AND i.indexprs IS NULL
          AND am.amname = 'hnsw' AND opc.opcname = 'vector_cosine_ops'
          AND opc.opcintype = t.oid
      )
  ) AS ready`);
  return (result.rows[0] as unknown as { ready?: boolean })?.ready === true;
}

async function bootstrapRecords(database: Database, postgres: boolean, migration: boolean): Promise<boolean> {
  await database.query(
    "CREATE TABLE IF NOT EXISTS records(owner text NOT NULL,kind text NOT NULL,id text NOT NULL,data jsonb NOT NULL,updated_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(owner,kind,id))",
  );
  if (migration) await assertRecordsIdentity(database);
  // DB_RECORDS_INDEX_PG_TENANT_V1
  // STORE_TENANT_CLEANUP_V1 - el aislamiento por tenant se hace en
  // TenantScopedStore con clave compuesta `tenantId:owner`. La columna
  // tenant_id en records queda sin uso.

  await database.query(
    "CREATE INDEX IF NOT EXISTS records_owner_kind_updated_idx ON records(owner, kind, updated_at DESC, id DESC)"
  );
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_kind_status_idx ON records(kind, (data->>'status'))"
  );
  // INDEX_CONCURRENTLY ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Postgres real: fuera de transaccion para no bloquear escrituras.
  // PGlite ignora CONCURRENTLY pero no se queja porque no hay transaccion envolvente.
  if (postgres && !migration) {
    try {
      await database.query("CREATE INDEX CONCURRENTLY IF NOT EXISTS records_kind_updated_idx ON records(kind, updated_at)");
      await database.query("ANALYZE records");
    } catch { /* legacy fixture bootstrap */ }
  } else {
    await database.query(
      "CREATE INDEX IF NOT EXISTS records_kind_updated_idx ON records(kind, updated_at)"
    );
  }
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_system_events_idx ON records(owner, kind, ((data->>'type')), updated_at DESC)"
  );
  // EVENTS_INDEX_AGG_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÆ’Ã‚Â­ndice para agregados GROUP BY type.
  // Ver: docs/audits/08-bus-de-eventos/miniaudit.md ("Faltan ÃƒÆ’Ã‚Â­ndices para agregados").
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_system_events_type_ts_idx ON records(kind, ((data->>'type')), updated_at DESC) WHERE kind = 'system-events'"
  );
  // EVENTS_INDEX_AGG_V1 ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â ÃƒÆ’Ã‚Â­ndice por source.kind para snapshots.
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_system_events_source_idx ON records(kind, ((data->'source'->>'kind')), updated_at DESC) WHERE kind = 'system-events'"
  );
  // STORE_INDICES_V2 - indices para el equipo digital y builds.
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_agent_roles_active_idx ON records(owner, kind, ((data->>'active'))) WHERE kind = 'agent-roles'"
  );
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_day_plans_date_idx ON records(owner, kind, ((data->>'date'))) WHERE kind = 'day-plans'"
  );
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_build_status_idx ON records(owner, kind, ((data->>'status'))) WHERE kind = 'build-specs'"
  );
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_tasks_role_idx ON records(owner, kind, ((data->'state'->>'roleId'))) WHERE kind = 'tasks'"
  );
  // OBSERVATION_INDEXES_V1 - el censo cuenta tareas por empresa y periodo.
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_tasks_tenant_updated_idx ON records(((data->>'tenantId')), ((data->>'updatedAt'))) WHERE kind = 'tasks'"
  );

  let pgvectorReady = false;
  if (postgres) {
    if (migration) await database.query("SAVEPOINT records_vector");
    try {
      await database.query("CREATE EXTENSION IF NOT EXISTS vector");
      await database.query("ALTER TABLE records ADD COLUMN IF NOT EXISTS embedding vector(768)");
      await database.query(
        "CREATE INDEX IF NOT EXISTS records_embedding_idx ON records USING hnsw (embedding vector_cosine_ops)"
      );
      pgvectorReady = await detectRecordsVector(database);
      if (!pgvectorReady) throw Error("RECORDS_VECTOR_SCHEMA_MISMATCH");
    } catch {
      if (migration) await database.query("ROLLBACK TO SAVEPOINT records_vector");
      pgvectorReady = false;
    }
    if (migration) await database.query("RELEASE SAVEPOINT records_vector");
  }
  // DB_EVENT_SEQUENCE_BACKFILL_V1 - los eventos escritos antes del cursor por
  // secuencia no tienen posicion durable. Se les asigna una de forma
  // determinista, en orden total (updated_at, id, owner), y se siembra el
  // contador por encima del maximo. Solo corre si existen filas sin `seq`: no es
  // una migracion recurrente ni una ventana temporal.
  const unsequenced = await database.query(
    "SELECT 1 AS pending FROM records WHERE kind='system-events' AND NOT (data ? 'seq') LIMIT 1",
  );
  if (unsequenced.rows.length > 0) {
    if (migration) {
      const ambiguous = await database.query("SELECT 1 FROM records WHERE kind=\'system-events\' AND (data ? \'seq\' OR NULLIF(data->>\'tenantId\', \'\') IS NULL) LIMIT 1");
      const counters = await database.query("SELECT 1 FROM records WHERE kind=\'sequences\' AND id=\'system-events\' LIMIT 1");
      if (ambiguous.rows.length || counters.rows.length) throw Error("RECORDS_SEQUENCE_BACKFILL_REQUIRES_RECONCILIATION");
    }
    await database.query(
      `WITH numbered AS (
         SELECT owner, kind, id,
                row_number() OVER (PARTITION BY data->>'tenantId' ORDER BY updated_at, id COLLATE "C", owner COLLATE "C") AS seq
           FROM records
          WHERE kind='system-events' AND NOT (data ? 'seq')
       )
       UPDATE records r
          SET data = r.data || jsonb_build_object('seq', n.seq)
         FROM numbered n
        WHERE r.owner = n.owner AND r.kind = n.kind AND r.id = n.id`,
    );
    await database.query(
      `INSERT INTO records(owner,kind,id,data)
       SELECT data->>'tenantId','sequences','system-events',
              jsonb_build_object('value', max((data->>'seq')::bigint))
         FROM records
        WHERE kind='system-events'
        GROUP BY data->>'tenantId'
       ON CONFLICT(owner,kind,id) DO UPDATE
          SET data = jsonb_build_object('value',
                GREATEST((records.data->>'value')::bigint, (EXCLUDED.data->>'value')::bigint)),
              updated_at = now()`,
    );
  }
  await database.query(
    "CREATE INDEX IF NOT EXISTS records_system_events_seq_idx ON records(kind, ((data->>'seq')::bigint)) WHERE kind = 'system-events'",
  );
  return pgvectorReady;
}
