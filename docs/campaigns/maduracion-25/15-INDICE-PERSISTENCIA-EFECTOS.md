# Índice de persistencia, efectos y recuperación

178 entradas extraídas de archivos de la rama. Títulos españoles manuales para conceptos centrales y descomposición léxica automática para el resto; no implica interpretación funcional completa. Incluye contratos, métodos, errores y configuración, no funcionalidades independientes. Líneas y blobs permiten revisar contexto. No se ejecutaron pruebas. No se modifica código.

## db.ts

Archivo: `apps/server/src/db.ts`. Blob: `66aef01f0dcea0540e516526003860fb8361f311`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P001 | Contrato o método: row | `Row` | 12 | `type Row = { data: Record<string, unknown>; updated_at?: unknown };` |
| P002 | Contrato o método: database | `Database` | 13 | `interface Database {` |
| P003 | Contrato o método: store transaction | `StoreTransaction` | 18 | `interface StoreTransaction {` |
| P004 | Resultado de transacción | `transactionOutcome` | 26 | `export function transactionOutcome(error: unknown): "rolled_back" ¦ "unknown" ¦ undefined {` |
| P005 | Contrato o método: with transaction outcome | `withTransactionOutcome` | 29 | `function withTransactionOutcome(error: unknown, outcome: "rolled_back" ¦ "unknown"): Error {` |
| P006 | Contrato o método: list options | `ListOptions` | 35 | `export interface ListOptions {` |
| P007 | Contrato o método: store | `Store` | 41 | `export class Store {` |
| P008 | Invariante, estado o configuración: store transaction closed | `STORE_TRANSACTION_CLOSED` | 60 | `if (tx && !tx.active) throw Error("STORE_TRANSACTION_CLOSED");` |
| P009 | Invariante, estado o configuración: records rls scope required | `RECORDS_RLS_SCOPE_REQUIRED` | 65 | `if (tx?.binding) throw Error("RECORDS_RLS_SCOPE_REQUIRED");` |
| P010 | Ámbito RLS de registros | `withRecordsTenant` | 72 | `async withRecordsTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {` |
| P011 | Invariante, estado o configuración: records rls invalid partition | `RECORDS_RLS_INVALID_PARTITION` | 74 | `if (!tenantId ¦¦ /[:\u0000-\u0020\u007f]/.test(tenantId)) throw Error("RECORDS_RLS_INVALID_PARTITION");` |
| P012 | Invariante, estado o configuración: tenant storage scope mismatch | `TENANT_STORAGE_SCOPE_MISMATCH` | 76 | `if (active !== undefined && active !== tenantId) throw Error("TENANT_STORAGE_SCOPE_MISMATCH");` |
| P013 | Invariante, estado o configuración: records rls system only | `RECORDS_RLS_SYSTEM_ONLY` | 77 | `if (tenantId === "system" && currentTenantScope()) throw Error("RECORDS_RLS_SYSTEM_ONLY");` |
| P014 | Mantenimiento por empresa | `forEachRecordsTenant` | 92 | `async forEachRecordsTenant(fn: (tenantId: string) => Promise<void>): Promise<void> {` |
| P015 | Invariante, estado o configuración: records rls maintenance system only | `RECORDS_RLS_MAINTENANCE_SYSTEM_ONLY` | 99 | `if (!this.recordsRls ¦¦ currentTenantScope() ¦¦ this.inTransaction) throw Error("RECORDS_RLS_MAINTENANCE_SYSTEM_ONLY");` |
| P016 | Contrato o método: count | `count` | 207 | `async count(owner: string, kind: string): Promise<number> {` |
| P017 | Contrato o método: put | `put` | 217 | `async put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T> {` |
| P018 | Contrato o método: remove | `remove` | 224 | `async remove(owner: string, kind: string, id: string): Promise<void> {` |
| P019 | Contrato o método: compare and swap | `compareAndSwap` | 231 | `async compareAndSwap<T>(` |
| P020 | Contrato o método: compare and swap exact | `compareAndSwapExact` | 248 | `async compareAndSwapExact<T>(` |
| P021 | Invariante, estado o configuración: cas record id mismatch | `CAS_RECORD_ID_MISMATCH` | 253 | `throw Error("CAS_RECORD_ID_MISMATCH");` |
| P022 | Invariante, estado o configuración: cas tenant immutable | `CAS_TENANT_IMMUTABLE` | 255 | `throw Error("CAS_TENANT_IMMUTABLE");` |
| P023 | Contrato o método: insert if absent | `insertIfAbsent` | 263 | `async insertIfAbsent<T extends { id: string }>(` |
| P024 | Secuencia durable | `nextSequence` | 291 | `async nextSequence(scope: string, kind: string): Promise<number> {` |
| P025 | Contrato o método: scan | `scan` | 311 | `async scan<T>(kind: string, limit = 1000): Promise<{ owner: string; value: T }[]> {` |
| P026 | Contrato o método: scan by status | `scanByStatus` | 323 | `async scanByStatus<T>(` |
| P027 | Contrato o método: scan by owner prefix | `scanByOwnerPrefix` | 351 | `async scanByOwnerPrefix<T>(` |
| P028 | Contrato o método: scan by status with cursor | `scanByStatusWithCursor` | 375 | `async scanByStatusWithCursor<T>(` |
| P029 | Contrato o método: scan with cursor | `scanWithCursor` | 430 | `async scanWithCursor<T>(` |
| P030 | Retención temporal | `purgeOlderThan` | 475 | `async purgeOlderThan(kind: string, days: number, ownerPrefix?: string): Promise<number> {` |
| P031 | Invariante, estado o configuración: invalid retention days | `INVALID_RETENTION_DAYS` | 476 | `if (!Number.isSafeInteger(days) ¦¦ days < 0) throw Error("INVALID_RETENTION_DAYS");` |
| P032 | Invariante, estado o configuración: invalid retention scope | `INVALID_RETENTION_SCOPE` | 479 | `if (!scope ¦¦ /[:\u0000-\u0020\u007f]/.test(scope)) throw Error("INVALID_RETENTION_SCOPE");` |
| P033 | Invariante, estado o configuración: invalid retention prefix | `INVALID_RETENTION_PREFIX` | 484 | `if (ownerPrefix !== undefined && !/^[^:\u0000-\u0020\u007f]+:$/.test(ownerPrefix)) throw Error("INVALID_RETENTION_PREFIX");` |
| P034 | Contrato o método: transaction | `transaction` | 519 | `async transaction<T>(fn: (tx: Store) => Promise<T>): Promise<T> {` |
| P035 | Contrato o método: on transaction connection | `onTransactionConnection` | 526 | `private async onTransactionConnection<T>(fn: (tx: Store) => Promise<T>): Promise<T> {` |
| P036 | Contrato o método: claim | `claim` | 562 | `async claim<T>(` |
| P037 | Recuperación de acciones interrumpidas | `recoverInterruptedActions` | 583 | `async recoverInterruptedActions(): Promise<void> {` |
| P038 | Contrato o método: take | `take` | 599 | `async take<T>(owner: string, kind: string, id: string): Promise<T ¦ null> {` |
| P039 | Contrato o método: update credential | `updateCredential` | 609 | `async updateCredential(owner: string, connectionId: string, secret: string): Promise<boolean> {` |
| P040 | Pool PostgreSQL | `createPool` | 620 | `export function createPool(connectionString: string) {` |
| P041 | Inicialización almacenamiento | `createStore` | 659 | `export async function createStore(` |
| P042 | Contrato o método: create provisioning store | `createProvisioningStore` | 666 | `export function createProvisioningStore(databaseUrl: string): Promise<Store> {` |
| P043 | Contrato o método: open store | `openStore` | 670 | `async function openStore(` |
| P044 | Invariante, estado o configuración: commit | `COMMIT` | 707 | `const commit = await client.query("COMMIT");` |
| P045 | Invariante, estado o configuración: rollback | `ROLLBACK` | 708 | `if (commit.command === "ROLLBACK") {` |
| P046 | Invariante, estado o configuración: store transaction aborted | `STORE_TRANSACTION_ABORTED` | 709 | `throw withTransactionOutcome(Error("STORE_TRANSACTION_ABORTED"), "rolled_back");` |

## db-tenant.ts

Archivo: `apps/server/src/db-tenant.ts`. Blob: `6c22a5c7d2df5b3bcb584ef5ceaeee7d86865abe`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P047 | Contrato o método: tenant prefix | `tenantPrefix` | 10 | `function tenantPrefix(tenantId: string): string {` |
| P048 | Contrato o método: is system maintenance record | `isSystemMaintenanceRecord` | 17 | `function isSystemMaintenanceRecord(owner: string, kind: string, id: string): boolean {` |
| P049 | Almacenamiento aislado por empresa | `TenantScopedStore` | 23 | `export class TenantScopedStore {` |
| P050 | Contrato o método: tenant for | `tenantFor` | 30 | `private async tenantFor(owner: string): Promise<string> {` |
| P051 | Invariante, estado o configuración: tenant storage scope mismatch | `TENANT_STORAGE_SCOPE_MISMATCH` | 33 | `if (scope && tenantId !== scope.tenantId) throw Error("TENANT_STORAGE_SCOPE_MISMATCH");` |
| P052 | Contrato o método: for owner | `forOwner` | 39 | `private async forOwner<T>(owner: string, fn: (key: string) => Promise<T>): Promise<T> {` |
| P053 | Contrato o método: storage owner key | `storageOwnerKey` | 45 | `async storageOwnerKey(owner: string): Promise<string> {` |
| P054 | Contrato o método: get company schema | `getCompanySchema` | 55 | `async getCompanySchema<T>(tenantId: string): Promise<T ¦ null> {` |
| P055 | Contrato o método: put company schema | `putCompanySchema` | 62 | `async putCompanySchema<T extends { id: string; tenantId: string }>(tenantId: string, value: T): Promise<T> {` |
| P056 | Contrato o método: count | `count` | 90 | `async count(owner: string, kind: string): Promise<number> {` |
| P057 | Contrato o método: put | `put` | 94 | `async put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T> {` |
| P058 | Contrato o método: remove | `remove` | 101 | `async remove(owner: string, kind: string, id: string): Promise<void> {` |
| P059 | Contrato o método: compare and swap | `compareAndSwap` | 105 | `async compareAndSwap<T>(` |
| P060 | Contrato o método: compare and swap exact | `compareAndSwapExact` | 115 | `async compareAndSwapExact<T>(` |
| P061 | Contrato o método: insert if absent | `insertIfAbsent` | 122 | `async insertIfAbsent<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T ¦ null> {` |
| P062 | Secuencia durable | `nextSequence` | 131 | `async nextSequence(scope: string, kind: string): Promise<number> {` |
| P063 | Contrato o método: claim | `claim` | 136 | `async claim<T>(` |
| P064 | Contrato o método: take | `take` | 146 | `async take<T>(owner: string, kind: string, id: string): Promise<T ¦ null> {` |
| P065 | Contrato o método: update credential | `updateCredential` | 150 | `async updateCredential(owner: string, connectionId: string, secret: string): Promise<boolean> {` |
| P066 | Contrato o método: transaction | `transaction` | 154 | `async transaction<T>(fn: (tx: TenantScopedStore) => Promise<T>): Promise<T> {` |
| P067 | Contrato o método: scan by prefix | `scanByPrefix` | 177 | `async scanByPrefix<T>(` |
| P068 | Invariante, estado o configuración: tenant scan scope mismatch | `TENANT_SCAN_SCOPE_MISMATCH` | 187 | `if(rows.some(r=>!r.owner.startsWith(prefix)))throw Error("TENANT_SCAN_SCOPE_MISMATCH");` |
| P069 | Contrato o método: scan | `scan` | 191 | `async scan<T>(kind: string, limit = 1000): Promise<{ owner: string; value: T }[]> {` |
| P070 | Contrato o método: scan by status with tenant | `scanByStatusWithTenant` | 213 | `async scanByStatusWithTenant<T>(` |
| P071 | Contrato o método: scan with tenant | `scanWithTenant` | 239 | `async scanWithTenant<T>(kind: string, limit = 1000): Promise<{ tenantId: string ¦ null; owner: string; value: T }[]> {` |
| P072 | Contrato o método: scan with tenant cursor | `scanWithTenantCursor` | 256 | `async scanWithTenantCursor<T>(` |
| P073 | Invariante, estado o configuración: scan with tenant cursor system only | `SCAN_WITH_TENANT_CURSOR_SYSTEM_ONLY` | 263 | `if (currentTenantScope()) throw Error("SCAN_WITH_TENANT_CURSOR_SYSTEM_ONLY");` |
| P074 | Contrato o método: scan by status with tenant cursor | `scanByStatusWithTenantCursor` | 275 | `async scanByStatusWithTenantCursor<T>(` |
| P075 | Invariante, estado o configuración: incomplete physical cursor | `INCOMPLETE_PHYSICAL_CURSOR` | 281 | `if (count !== 0 && count !== 3) throw Error("INCOMPLETE_PHYSICAL_CURSOR");` |
| P076 | Contrato o método: scan partitions | `scanPartitions` | 290 | `private async scanPartitions<T>(` |
| P077 | Contrato o método: scoped status | `scopedStatus` | 311 | `private async scopedStatus<T>(kind:string,statuses:string[],limit:number,tenantId:string){` |
| P078 | Contrato o método: scan by status | `scanByStatus` | 317 | `async scanByStatus<T>(kind: string, statuses: string[], limit = 1000): Promise<{ owner: string; value: T }[]> {` |
| P079 | Contrato o método: scan by status with cursor | `scanByStatusWithCursor` | 331 | `async scanByStatusWithCursor<T>(` |
| P080 | Retención temporal | `purgeOlderThan` | 369 | `async purgeOlderThan(kind: string, days: number): Promise<number> {` |
| P081 | Recuperación de acciones interrumpidas | `recoverInterruptedActions` | 396 | `async recoverInterruptedActions(): Promise<void> {` |

## engine/dead-letter.ts

Archivo: `apps/server/src/engine/dead-letter.ts`. Blob: `bc11101bc5258bfb9612d79997fcfe6addbad05f`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P082 | Contrato o método: dead letter entry | `DeadLetterEntry` | 19 | `export interface DeadLetterEntry {` |
| P083 | Cola de fallos terminales | `DeadLetterQueue` | 33 | `export class DeadLetterQueue {` |
| P084 | Contrato o método: enqueue | `enqueue` | 38 | `async enqueue(task: AgentTask, error: string, owner: string): Promise<DeadLetterEntry> {` |
| P085 | Contrato o método: list | `list` | 58 | `async list(owner: string, limit = 100): Promise<DeadLetterEntry[]> {` |
| P086 | Contrato o método: resolve | `resolve` | 63 | `async resolve(owner: string, id: string, resolvedBy: string): Promise<DeadLetterEntry ¦ null> {` |
| P087 | Contrato o método: remove | `remove` | 75 | `async remove(owner: string, id: string): Promise<void> {` |
| P088 | Preparación de reencolado | `resetForRequeue` | 82 | `export function resetForRequeue(task: AgentTask): AgentTask {` |
| P089 | Invariante, estado o configuración: task reconciliation required | `TASK_RECONCILIATION_REQUIRED` | 85 | `if (task.state?.reconciliationRequired === true) throw new Error("TASK_RECONCILIATION_REQUIRED");` |

## engine/idempotency.ts

Archivo: `apps/server/src/engine/idempotency.ts`. Blob: `4f74cab7a5c0c02f65ae81d04b812e966c588692`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P090 | Contrato o método: idempotency scope | `IdempotencyScope` | 15 | `export type IdempotencyScope = "stripe" ¦ "gmail" ¦ "calendar" ¦ "whatsapp" ¦ "computer";` |
| P091 | Contrato o método: idempotency key | `IdempotencyKey` | 17 | `export interface IdempotencyKey {` |
| P092 | Contrato o método: canonicalize | `canonicalize` | 30 | `function canonicalize(value: unknown, legacy = false): unknown {` |
| P093 | Clave de idempotencia | `makeIdempotencyKey` | 39 | `export function makeIdempotencyKey(` |
| P094 | Contrato o método: legacy idempotency lookup key | `legacyIdempotencyLookupKey` | 48 | `export function legacyIdempotencyLookupKey(scope: IdempotencyScope, payload: unknown): string {` |
| P095 | Contrato o método: digest key | `digestKey` | 52 | `function digestKey(scope: IdempotencyScope, payload: unknown, legacy: boolean): string {` |
| P096 | Contrato o método: random idempotency key | `randomIdempotencyKey` | 61 | `export function randomIdempotencyKey(scope: IdempotencyScope): IdempotencyKey {` |

## engine/execution/sop-fence.ts

Archivo: `apps/server/src/engine/execution/sop-fence.ts`. Blob: `c5e6e2ba3cfa1514baf1cca450d14e7155ee1518`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P097 | Contrato o método: snapshot | `Snapshot` | 6 | `type Snapshot=Awaited<ReturnType<PatternCatalog["snapshot"]>>;` |
| P098 | Contrato o método: entry | `Entry` | 7 | `type Entry=Snapshot["entries"][number];` |
| P099 | Valla de revisión de capacidades | `sopCapabilityFence` | 8 | `export function sopCapabilityFence(sop:SOP,snapshot:Snapshot) {` |
| P100 | Invariante, estado o configuración: sop capability unavailable | `SOP_CAPABILITY_UNAVAILABLE` | 13 | `if(!c¦¦!c.sopCompatible¦¦!sop.allowedTools.includes(id))throw new AppError("SOP_CAPABILITY_UNAVAILABLE",409);` |
| P101 | Contrato o método: assert sop fence | `assertSopFence` | 18 | `export function assertSopFence(expected:ReturnType<typeof sopCapabilityFence>,actual:ReturnType<typeof sopCapabilityFence>) {` |
| P102 | Invariante, estado o configuración: sop capability revision changed | `SOP_CAPABILITY_REVISION_CHANGED` | 19 | `if(digest(expected)!==digest(actual))throw new AppError("SOP_CAPABILITY_REVISION_CHANGED",409);` |
| P103 | Contrato o método: assert pattern procedure | `assertPatternProcedure` | 21 | `export function assertPatternProcedure(publication:unknown,scope:{tenantId:string;owner:string;sopId:string},sop:SOP,` |
| P104 | Invariante, estado o configuración: sop pattern publication stale | `SOP_PATTERN_PUBLICATION_STALE` | 31 | `throw new AppError("SOP_PATTERN_PUBLICATION_STALE",409);` |
| P105 | Contrato o método: path entry | `PathEntry` | 41 | `type PathEntry={capabilityId:string;requiresApproval:boolean;idempotency:string;sideEffects:readonly {kind:string;target?:string}[]};` |
| P106 | Contrato o método: direct sop eligible | `directSopEligible` | 42 | `function directSopEligible(entry:PathEntry) {` |
| P107 | Contrato o método: assert direct sop step supported | `assertDirectSopStepSupported` | 46 | `export function assertDirectSopStepSupported(entry:PathEntry) {` |
| P108 | Invariante, estado o configuración: sop governed adapter required | `SOP_GOVERNED_ADAPTER_REQUIRED` | 47 | `if(!directSopEligible(entry))throw new AppError("SOP_GOVERNED_ADAPTER_REQUIRED",409);` |
| P109 | Contrato o método: is governed sop adapter | `isGovernedSopAdapter` | 54 | `export function isGovernedSopAdapter(entry:PathEntry) {` |
| P110 | Contrato o método: governed sop path | `governedSopPath` | 62 | `export function governedSopPath(entry:PathEntry):"runner"¦"direct"¦null {` |

## kernel/snapshot.ts

Archivo: `apps/server/src/kernel/snapshot.ts`. Blob: `d54a49f1541fb1568d93cd5e8c46d3c0e94e3a50`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P111 | Contrato o método: kernel snapshot version | `KERNEL_SNAPSHOT_VERSION` | 19 | `export const KERNEL_SNAPSHOT_VERSION = 2;` |
| P112 | Contrato o método: kernel snapshot max turns | `KERNEL_SNAPSHOT_MAX_TURNS` | 20 | `export const KERNEL_SNAPSHOT_MAX_TURNS = 200;` |
| P113 | Contrato o método: kernel snapshot | `KernelSnapshot` | 23 | `export interface KernelSnapshot {` |
| P114 | Huella del snapshot | `snapshotContentHash` | 45 | `export function snapshotContentHash(tenantId: string, turns: Turn[], thoughts: Thought[]): string {` |
| P115 | Exportación snapshot | `exportKernelSnapshot` | 49 | `export async function exportKernelSnapshot(` |
| P116 | Invariante, estado o configuración: kernel snapshot tenant required | `KERNEL_SNAPSHOT_TENANT_REQUIRED` | 54 | `if (!tenantId ¦¦ tenantId.includes(":")) throw new Error("KERNEL_SNAPSHOT_TENANT_REQUIRED");` |
| P117 | Invariante, estado o configuración: kernel snapshot scope mismatch | `KERNEL_SNAPSHOT_SCOPE_MISMATCH` | 60 | `if (listed.some(turn => turn.tenantId !== tenantId)) throw new Error("KERNEL_SNAPSHOT_SCOPE_MISMATCH");` |
| P118 | Invariante, estado o configuración: kernel snapshot thought limit | `KERNEL_SNAPSHOT_THOUGHT_LIMIT` | 77 | `if (thoughts.length > MAX_THOUGHTS) throw new Error("KERNEL_SNAPSHOT_THOUGHT_LIMIT");` |
| P119 | Contrato o método: import result | `ImportResult` | 84 | `export interface ImportResult extends SnapshotImportCounts {` |
| P120 | Contrato o método: snapshot import error | `SnapshotImportError` | 88 | `export class SnapshotImportError extends Error {` |
| P121 | Validación grafo snapshot | `validateSnapshotGraph` | 95 | `export function validateSnapshotGraph(snapshot: KernelSnapshot): void {` |
| P122 | Invariante, estado o configuración: snapshot graph invalid | `SNAPSHOT_GRAPH_INVALID` | 99 | `const fail = () => { throw new SnapshotImportError("SNAPSHOT_GRAPH_INVALID", 409); };` |
| P123 | Importación snapshot | `importKernelSnapshot` | 141 | `export async function importKernelSnapshot(` |
| P124 | Invariante, estado o configuración: snapshot invalid | `SNAPSHOT_INVALID` | 149 | `throw new SnapshotImportError(version === KERNEL_SNAPSHOT_VERSION ? "SNAPSHOT_INVALID" : "SNAPSHOT_VERSION_UNSUPPORTED", 400);` |
| P125 | Invariante, estado o configuración: snapshot version unsupported | `SNAPSHOT_VERSION_UNSUPPORTED` | 149 | `throw new SnapshotImportError(version === KERNEL_SNAPSHOT_VERSION ? "SNAPSHOT_INVALID" : "SNAPSHOT_VERSION_UNSUPPORTED", 400);` |
| P126 | Invariante, estado o configuración: snapshot tenant mismatch | `SNAPSHOT_TENANT_MISMATCH` | 152 | `if (snapshot.tenantId !== targetTenantId) throw new SnapshotImportError("SNAPSHOT_TENANT_MISMATCH", 409);` |
| P127 | Invariante, estado o configuración: snapshot hash mismatch | `SNAPSHOT_HASH_MISMATCH` | 154 | `throw new SnapshotImportError("SNAPSHOT_HASH_MISMATCH", 409);` |
| P128 | Invariante, estado o configuración: snapshot truncated | `SNAPSHOT_TRUNCATED` | 157 | `if (snapshot.truncated) throw new SnapshotImportError("SNAPSHOT_TRUNCATED", 409);` |
| P129 | Invariante, estado o configuración: snapshot import unsupported | `SNAPSHOT_IMPORT_UNSUPPORTED` | 159 | `if (!store.importSnapshot) throw new SnapshotImportError("SNAPSHOT_IMPORT_UNSUPPORTED", 501);` |

## tenant-scope.ts

Archivo: `apps/server/src/tenant-scope.ts`. Blob: `b95c533cc197badccd189e8463538912f1bc1417`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P130 | Contrato o método: tenant scope | `TenantScope` | 13 | `export interface TenantScope {` |
| P131 | Ejecución en ámbito de empresa | `runInTenantScope` | 21 | `export function runInTenantScope<T>(scope: TenantScope, fn: () => T): T {` |
| P132 | Ámbito de empresa actual | `currentTenantScope` | 28 | `export function currentTenantScope(): TenantScope ¦ undefined {` |

## actions.ts

Archivo: `apps/server/src/actions.ts`. Blob: `2c32b47377e70e7cfe1cd2ad8c60327e1ba35025`.

| ID | Concepto (título de búsqueda) | Léxico literal | Línea | Evidencia textual |
|---|---|---|---:|---|
| P133 | Contrato o método: action proposal | `ActionProposal` | 6 | `type ActionProposal,` |
| P134 | Contrato o método: calendar event | `CalendarEvent` | 7 | `type CalendarEvent,` |
| P135 | Contrato o método: proposal input | `ProposalInput` | 8 | `type ProposalInput,` |
| P136 | Contrato o método: inbound follow up message | `InboundFollowUpMessage` | 27 | `type InboundFollowUpMessage,` |
| P137 | Contrato o método: actions store | `ActionsStore` | 38 | `export interface ActionsStore {` |
| P138 | Contrato o método: action dispatch intent | `ActionDispatchIntent` | 85 | `export interface ActionDispatchIntent {` |
| P139 | Contrato o método: shared action review | `SharedActionReview` | 107 | `export interface SharedActionReview {` |
| P140 | Contrato o método: follow up meta | `FollowUpMeta` | 126 | `type FollowUpMeta = {` |
| P141 | Contrato o método: action with follow up | `ActionWithFollowUp` | 133 | `type ActionWithFollowUp = ActionProposal & { followUp?: FollowUpMeta };` |
| P142 | Contrato o método: action connection | `ActionConnection` | 135 | `type ActionConnection = { id: string; account: string; generation?: string };` |
| P143 | Contrato o método: options | `Options` | 137 | `interface Options {` |
| P144 | Contrato o método: action revision version | `ACTION_REVISION_VERSION` | 182 | `export const ACTION_REVISION_VERSION = 2;` |
| P145 | Contrato o método: action provider | `actionProvider` | 183 | `function actionProvider(input: ProposalInput) {` |
| P146 | Contrato o método: canonical json | `canonicalJson` | 187 | `function canonicalJson(value: unknown): string {` |
| P147 | Contrato o método: action revision digest | `actionRevisionDigest` | 194 | `export function actionRevisionDigest(input: ProposalInput, target?: unknown, targetVersion?: string): string {` |
| P148 | Contrato o método: action service | `ActionService` | 200 | `export class ActionService {` |
| P149 | Invariante, estado o configuración: effect authority port required | `EFFECT_AUTHORITY_PORT_REQUIRED` | 214 | `throw new AppError("EFFECT_AUTHORITY_PORT_REQUIRED", 500);` |
| P150 | Contrato o método: edit | `edit` | 226 | `async edit(` |
| P151 | Contrato o método: retry | `retry` | 272 | `async retry(owner: string, actionId: string): Promise<ActionProposal> {` |
| P152 | Contrato o método: get approval | `getApproval` | 314 | `async getApproval(owner: string, actionId: string): Promise<ActionProposal ¦ null> {` |
| P153 | Contrato o método: find in company | `findInCompany` | 327 | `async findInCompany(` |
| P154 | Contrato o método: pending in company | `pendingInCompany` | 338 | `async pendingInCompany(tenantId: string, limit = 100): Promise<SharedActionReview[]> {` |
| P155 | Contrato o método: propose | `propose` | 358 | `async propose(` |
| P156 | Contrato o método: decide | `decide` | 493 | `async decide(` |
| P157 | Invariante, estado o configuración: effect approver required | `EFFECT_APPROVER_REQUIRED` | 573 | `throw new AppError("EFFECT_APPROVER_REQUIRED", 403);` |
| P158 | Contrato o método: assert connection current | `assertConnectionCurrent` | 716 | `private async assertConnectionCurrent(` |
| P159 | Contrato o método: approval tenant | `approvalTenant` | 754 | `private async approvalTenant(owner: string, proposal: ActionProposal): Promise<string> {` |
| P160 | Invariante, estado o configuración: effect approval tenant mismatch | `EFFECT_APPROVAL_TENANT_MISMATCH` | 761 | `if (!key.endsWith(suffix)) throw new AppError("EFFECT_APPROVAL_TENANT_MISMATCH", 403);` |
| P161 | Contrato o método: verified approvers | `verifiedApprovers` | 773 | `private async verifiedApprovers(owner: string, proposal: ActionProposal, decidedBy?: string): Promise<string[]> {` |
| P162 | Invariante, estado o configuración: effect approval evidence required | `EFFECT_APPROVAL_EVIDENCE_REQUIRED` | 781 | `throw new AppError("EFFECT_APPROVAL_EVIDENCE_REQUIRED", 403);` |
| P163 | Invariante, estado o configuración: effect approver mismatch | `EFFECT_APPROVER_MISMATCH` | 783 | `if (approval.decidedBy !== decidedBy) throw new AppError("EFFECT_APPROVER_MISMATCH", 403);` |
| P164 | Invariante, estado o configuración: effect approval signers unverified | `EFFECT_APPROVAL_SIGNERS_UNVERIFIED` | 797 | `throw new AppError("EFFECT_APPROVAL_SIGNERS_UNVERIFIED", 403);` |
| P165 | Contrato o método: assert reviewed effect | `assertReviewedEffect` | 803 | `private async assertReviewedEffect(owner: string, proposal: ActionProposal): Promise<void> {` |
| P166 | Invariante, estado o configuración: effect approval revision mismatch | `EFFECT_APPROVAL_REVISION_MISMATCH` | 813 | `throw new AppError("EFFECT_APPROVAL_REVISION_MISMATCH", 409);` |
| P167 | Contrato o método: run | `run` | 820 | `private async run(` |
| P168 | Contrato o método: dispatch scheduled | `dispatchScheduled` | 1046 | `async dispatchScheduled(` |
| P169 | Contrato o método: follow up domain | `followUpDomain` | 1105 | `private async followUpDomain(): Promise<{ tenantId: string; service: LeadsService }> {` |
| P170 | Contrato o método: follow up meta | `followUpMeta` | 1114 | `private async followUpMeta(` |
| P171 | Contrato o método: assert follow up sendable | `assertFollowUpSendable` | 1153 | `private async assertFollowUpSendable(` |
| P172 | Contrato o método: deny follow up action | `denyFollowUpAction` | 1194 | `private async denyFollowUpAction(` |
| P173 | Contrato o método: mark follow up sent | `markFollowUpSent` | 1207 | `private async markFollowUpSent(owner: string, proposal: ActionProposal): Promise<void> {` |
| P174 | Contrato o método: reconcile dispatch intents | `reconcileDispatchIntents` | 1241 | `async reconcileDispatchIntents(limit = 50): Promise<number> {` |
| P175 | Contrato o método: audit | `audit` | 1314 | `private async audit(owner: string, action: ActionProposal, kind: string, detail: string, actorId?: string) {` |
| P176 | Contrato o método: audit in | `auditIn` | 1318 | `private async auditIn(` |
| P177 | Contrato o método: record | `record` | 1340 | `private async record(owner: string, action: ActionProposal, detail: string) {` |
| P178 | Contrato o método: record in | `recordIn` | 1344 | `private async recordIn(` |