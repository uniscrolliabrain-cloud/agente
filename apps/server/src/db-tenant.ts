// TENANT_SCOPED_STORE_V1 - envuelve el Store para aislar por tenant.
//
// Composicion de clave: `${tenantId}:${owner}`. Asi dos owners identicos en
// tenants distintos no colisionan. Todos los metodos del Store pasan por aqui.

import type { ListOptions, Store } from "./db.ts";
import { currentTenantScope } from "./tenant-scope.ts";

function tenantPrefix(tenantId: string): string {
  if (!tenantId || tenantId.includes(":")) {
    throw new Error("Invalid tenant ID for storage prefix");
  }
  return `${tenantId}:`;
}

export class TenantScopedStore {
  usesTransactionStore(store: Store): boolean { return this.store === store; }
  constructor(
    private readonly store: Store,
    private readonly resolver: (owner: string) => Promise<string>,
  ) {}

  // DB_TENANT_SCOPED_DEFAULT_V1
  private async key(owner: string): Promise<string> {
    const tenantId = await this.resolver(owner);
    const scope=currentTenantScope();
    if(scope&&tenantId!==scope.tenantId)throw Error("TENANT_STORAGE_SCOPE_MISMATCH");
    const prefix = tenantPrefix(tenantId);
    this.tenantPrefixes.add(tenantId);
    return prefix + owner;
  }

  // EVENT_SQL_OWNER_KEY_V1 (core-08 PS-02, B19/B20): reuse the same validated storage key for SQL readers.
  async storageOwnerKey(owner: string): Promise<string> { return this.key(owner); }

  async get<T = Record<string, unknown>>(owner: string, kind: string, id: string): Promise<T | null> {
    return this.store.get<T>(await this.key(owner), kind, id);
  }

  async list<T = Record<string, unknown>>(owner: string, kind: string, options: ListOptions = {}): Promise<T[]> {
    return this.store.list<T>(await this.key(owner), kind, options);
  }

  async listPaged<T = Record<string, unknown>>(
    owner: string,
    kind: string,
    options: ListOptions = {},
  ): Promise<{ data: T; updatedAt: string }[]> {
    return this.store.listPaged<T>(await this.key(owner), kind, options);
  }

  async count(owner: string, kind: string): Promise<number> {
    return this.store.count(await this.key(owner), kind);
  }

  async put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T> {
    return this.store.put(await this.key(owner), kind, value);
  }

  async remove(owner: string, kind: string, id: string): Promise<void> {
    return this.store.remove(await this.key(owner), kind, id);
  }

  async compareAndSwap<T>(
    owner: string,
    kind: string,
    id: string,
    expected: Record<string, unknown>,
    patch: Record<string, unknown>,
  ): Promise<T | null> {
    return this.store.compareAndSwap<T>(await this.key(owner), kind, id, expected, patch);
  }

  async insertIfAbsent<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T | null> {
    return this.store.insertIfAbsent(await this.key(owner), kind, value);
  }

  /**
   * DB_APPEND_SEQUENCE_V1 - el scope ya identifica la particion (el tenant del
   * evento), asi que se delega sin volver a componer la clave: el contador debe
   * ser el mismo para todos los escritores de esa particion.
   */
  async nextSequence(scope: string, kind: string): Promise<number> {
    return this.store.nextSequence(scope, kind);
  }

  // DB_CLAIM_HASH_V1 - propaga la revision esperada tras componer la clave.
  async claim<T>(
    owner: string,
    id: string,
    status: string,
    now: string,
    expectedHash?: string,
  ): Promise<T | null> {
    return this.store.claim(await this.key(owner), id, status, now, expectedHash);
  }

  async take<T>(owner: string, kind: string, id: string): Promise<T | null> {
    return this.store.take<T>(await this.key(owner), kind, id);
  }

  async updateCredential(owner: string, connectionId: string, secret: string): Promise<boolean> {
    return this.store.updateCredential(await this.key(owner), connectionId, secret);
  }

  async transaction<T>(fn: (tx: TenantScopedStore) => Promise<T>): Promise<T> {
    return this.store.transaction(() => fn(this));
  }

  // TENANT_SCAN_SQL_FILTER_V1 - registramos los prefijos de tenant vistos
  // para poder filtrar en SQL. Antes scan traia filas de TODOS los tenants
  // y el caller filtraba en memoria (50x trabajo con 50 tenants).
  private readonly tenantPrefixes = new Set<string>();

  /**
   * TENANT_PREFIXES_SET_V1 Ã¢â‚¬â€ los prefijos vistos durante la vida del proceso.
   * Antes se guardaba solo el ÃƒÂºltimo en una variable; ahora se acumulan
   * en un Set para que un `scan` global pueda iterar por todos.
   * Ver: docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
   */
  allTenantPrefixes(): string[] {
    return [...this.tenantPrefixes];
  }

  /**
   * TENANT_SCAN_BY_PREFIX_V1 Ã¢â‚¬â€ scan explÃƒÂ­cito por un prefijo concreto.
   * ÃƒÅ¡til en `maintain` cuando ya sabemos el tenant a mantener.
   */
  async scanByPrefix<T>(
    kind: string,
    tenantId: string,
    limit = 500,
  ): Promise<{ owner: string; value: T }[]> {
    const scope=currentTenantScope();
    if(scope&&scope.tenantId!==tenantId)throw Error("TENANT_STORAGE_SCOPE_MISMATCH");
    const prefix = tenantPrefix(tenantId);
    const rows = await this.store.scanByOwnerPrefix<T>(kind, prefix, limit);
    if(rows.some(r=>!r.owner.startsWith(prefix)))throw Error("TENANT_SCAN_SCOPE_MISMATCH");
    return rows.map((r) => ({ owner: this.peel(r.owner), value: r.value }));
  }

  async scan<T>(kind: string, limit = 1000): Promise<{ owner: string; value: T }[]> {
    const scope=currentTenantScope();
    if(scope)return this.scanByPrefix<T>(kind,scope.tenantId,limit);
    // TENANT_SCAN_PEEL_V1 - el store subyacente guarda owner = "tenantId:owner".
    // El caller (TaskWorker) espera el owner limpio para poder volver a componer
    // la clave al hacer compareAndSwap/get. Si devolveramos el owner compuesto,
    // el worker compondria doble y no encontraria la tarea.
    // TENANT_SCAN_SQL_FILTER_V1 - si el store subyacente expone
    // scanByOwnerPrefix, filtramos en SQL por tenant. Si no, caemos al scan
    // sin filtro (comportamiento previo).
    const storeWithPrefix = this.store as Store & {
      scanByOwnerPrefix?: <U>(
        kind: string,
        ownerPrefix: string,
        limit: number,
      ) => Promise<{ owner: string; value: U }[]>;
    };
    // TENANT_SCAN_ALL_PREFIXES_V1 - antes esto usaba SOLO el primer prefijo
    // visto. Con dos empresas en el mismo proceso, `scan` devolvia las filas de
    // una y las de la otra desaparecian (no se filtraban: se omitian). Ahora
    // se recorren todos los prefijos conocidos.
    const prefixes = this.allTenantPrefixes();
    if (prefixes.length > 0 && typeof storeWithPrefix.scanByOwnerPrefix === "function") {
      try {
        const out: { owner: string; value: T }[] = [];
        for (const prefix of prefixes) {
          const rows = await storeWithPrefix.scanByOwnerPrefix<T>(kind, `${prefix}:`, limit);
          for (const row of rows) out.push({ owner: this.peel(row.owner), value: row.value });
        }
        return out.slice(0, limit);
      } catch {
        // Fallback al scan sin filtro si la query falla.
      }
    }
    const rows = await this.store.scan<T>(kind, limit);
    return rows.map((r) => ({ owner: this.peel(r.owner), value: r.value }));
  }

  /**
   * TENANT_SCAN_WITH_TENANT_V1 - scan que conserva el tenant de cada fila.
   *
   * Existe por el worker: sin contexto de peticion, `scan` devolvia el owner ya
   * pelado (`tenantId:owner` -> `owner`) y la reclamacion volvia a resolver la
   * membership *primaria* del usuario. Con un usuario en dos empresas, la tarea
   * de la segunda se buscaba en la primera y no se reclamaba nunca. Aqui el
   * tenant viaja con la fila para que el tick fije el scope correcto.
   *
   * Filas escritas sin scope (tests con store crudo, datos antiguos) devuelven
   * `tenantId: null` y el caller mantiene el comportamiento anterior.
   */
  async scanByStatusWithTenant<T>(
    kind: string,
    statuses: string[],
    limit = 1000,
  ): Promise<{ tenantId: string | null; owner: string; value: T }[]> {
    const scope=currentTenantScope();
    if(scope){
      const rows=await this.scopedStatus<T>(kind,statuses,limit,scope.tenantId);
      return rows.map(r=>({...r,tenantId:scope.tenantId}));
    }
    const prefixes = this.allTenantPrefixes();
    const matches = (value: unknown) => {
      const status = (value as { status?: string }).status;
      return Boolean(status && statuses.includes(status));
    };
    if (prefixes.length > 0) {
      const out: { tenantId: string; owner: string; value: T }[] = [];
      for (const prefix of prefixes) {
        const rows = await this.scanByPrefix<T>(kind, prefix, limit);
        for (const row of rows) {
          if (matches(row.value)) out.push({ tenantId: prefix, owner: row.owner, value: row.value });
        }
        if (out.length >= limit) break;
      }
      if (out.length > 0) return out.slice(0, limit);
    }
    // Sin prefijos conocidos (arranque del worker) se deriva el tenant de la
    // propia clave compuesta, que es donde vive la verdad.
    const rows = await this.store.scan<T>(kind, limit);
    const out: { tenantId: string | null; owner: string; value: T }[] = [];
    for (const row of rows) {
      if (!matches(row.value)) continue;
      const idx = row.owner.indexOf(":");
      out.push({
        tenantId: idx > 0 ? row.owner.slice(0, idx) : null,
        owner: this.peel(row.owner),
        value: row.value,
      });
    }
    return out.slice(0, limit);
  }

  /**
   * SOP_TRIGGER_DURABLE_OWNER_V1 - pagina keyset que conserva el tenant de la
   * fila. El tenant sale de la clave compuesta durable, no de la membership
   * primaria del owner ni del primer agent-settings. Es un recorrido de
   * sistema: con scope de peticion activo se rechaza (fail-closed), porque
   * filtrar en memoria romperia el cursor keyset.
   */
  async scanWithTenantCursor<T>(
    kind: string,
    limit: number,
    cursorUpdatedAt?: string,
    cursorId?: string,
  ): Promise<{ tenantId: string | null; owner: string; value: T; updatedAt: string; id: string }[]> {
    if (currentTenantScope()) throw Error("SCAN_WITH_TENANT_CURSOR_SYSTEM_ONLY");
    const rows = await this.store.scanWithCursor<T>(kind, limit, cursorUpdatedAt, cursorId);
    const out: { tenantId: string | null; owner: string; value: T; updatedAt: string; id: string }[] = [];
    for (const row of rows) {
      const idx = row.owner.indexOf(":");
      const tenantId = idx > 0 ? row.owner.slice(0, idx) : null;
      out.push({ tenantId, owner: this.peel(row.owner), value: row.value, updatedAt: row.updatedAt, id: row.id });
    }
    return out;
  }

  // TENANT_SCAN_STATUS_ISOLATION_V1
  // Antes llamaba a store.scanByStatus (crudo) sin filtrar por tenant.
  // Ahora itera por cada prefix conocido y filtra en SQL por prefijo.
  private async scopedStatus<T>(kind:string,statuses:string[],limit:number,tenantId:string){
    const prefix=tenantPrefix(tenantId);
    const rows=await this.store.scanByStatusWithCursor<T>(kind,statuses,limit,undefined,undefined,prefix);
    if(rows.some(r=>!r.owner.startsWith(prefix)))throw Error("TENANT_SCAN_SCOPE_MISMATCH");
    return rows.map(r=>({owner:this.peel(r.owner),value:r.value}));
  }
  async scanByStatus<T>(kind: string, statuses: string[], limit = 1000): Promise<{ owner: string; value: T }[]> {
    const scope=currentTenantScope();
    if(scope)return this.scopedStatus<T>(kind,statuses,limit,scope.tenantId);
    const prefixes = this.allTenantPrefixes();
    if (prefixes.length === 0) {
      const rows = await this.store.scanByStatus<T>(kind, statuses, limit);
      return rows.map((r) => ({ owner: this.peel(r.owner), value: r.value }));
    }
    const storeWithPrefix = this.store as Store & {
      scanByOwnerPrefix?: <U>(
        kind: string,
        ownerPrefix: string,
        limit: number,
      ) => Promise<{ owner: string; value: U }[]>;
    };
    if (typeof storeWithPrefix.scanByOwnerPrefix !== "function") {
      const rows = await this.store.scanByStatus<T>(kind, statuses, limit);
      return rows.map((r) => ({ owner: this.peel(r.owner), value: r.value }));
    }
    const out: { owner: string; value: T }[] = [];
    for (const prefix of prefixes) {
      const rows = await storeWithPrefix.scanByOwnerPrefix<T>(kind, `${prefix}:`, limit);
      for (const row of rows) {
        const status = (row.value as { status?: string }).status;
        if (status && statuses.includes(status)) {
          out.push({ owner: this.peel(row.owner), value: row.value });
        }
      }
      if (out.length >= limit) break;
    }
    return out.slice(0, limit);
  }

  // TENANT_SCAN_STATUS_CURSOR_ISOLATION_V1
  // Antes llamaba a store.scanByStatusWithCursor (crudo) sin filtrar por tenant.
  // Ahora filtra en memoria por prefix de tenant. El cursor es por updatedAt/id,
  // no por owner, así que no se puede usar scanByOwnerPrefix directamente.
  async scanByStatusWithCursor<T>(
    kind: string,
    statuses: string[],
    limit: number,
    cursorUpdatedAt?: string,
    cursorId?: string,
  ) {
    const scope=currentTenantScope();
    if(scope){
      const prefix=tenantPrefix(scope.tenantId);
      const scoped=await this.store.scanByStatusWithCursor<T>(kind,statuses,limit,cursorUpdatedAt,cursorId,prefix);
      if(scoped.some(r=>!r.owner.startsWith(prefix)))throw Error("TENANT_SCAN_SCOPE_MISMATCH");
      return scoped.map(r=>({...r,owner:this.peel(r.owner)}));
    }
    const rows = await this.store.scanByStatusWithCursor<T>(kind, statuses, limit, cursorUpdatedAt, cursorId);
    const prefixes = this.allTenantPrefixes();
    const filtered = prefixes.length > 0
      ? rows.filter((r) => prefixes.some((p) => r.owner.startsWith(`${p}:`)))
      : rows;
    return filtered.map((r) => ({ ...r, owner: this.peel(r.owner) }));
  }

  /**
   * TENANT_SCAN_PEEL_V1 - quita el prefijo "tenantId:" de una clave compuesta.
   * Si no hay prefijo (fila escrita sin tenant), devuelve el owner tal cual.
   * El separador es el primero ":" que separa tenantId de owner.
   * Como los tenantId no contienen ":", esto es seguro.
   */
  // DB_TENANT_PEEL_V1
  private peel(composed: string): string {
    const idx = composed.indexOf(":");
    return idx >= 0 ? composed.slice(idx + 1) : composed;
  }

  async purgeOlderThan(kind: string, days: number): Promise<number> {
    return this.store.purgeOlderThan(kind, days);
  }

  afterCommit(commit: () => void | Promise<void>, rollback?: (error: unknown) => void): boolean { return this.store.afterCommit(commit, rollback); }
  get inTransaction() { return this.store.inTransaction; }
  get backend() { return this.store.backend; }
  get pgvectorReady() { return this.store.pgvectorReady; }

  async select<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.store.select<T>(sql, params);
  }

  async rawQuery<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.store.rawQuery<T>(sql, params);
  }

  async recoverInterruptedActions(): Promise<void> {
    return this.store.recoverInterruptedActions();
  }

  close(): Promise<void> { return this.store.close(); }
}
