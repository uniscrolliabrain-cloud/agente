// TENANT_RECORDS_V1 - campaña 04 del vertical slice.
// Ver: docs/vertical-slice-actual/04-datos/CAMPAIGN.md
//
// Problema: el Store guarda todas las filas con una clave `owner` que mezcla
// conceptos. Una fila puede pertenecer a la plataforma (registro de empresas,
// estado del kill switch), a una empresa entera (schema de negocio, SOPs), a un
// actor (memoria privada, credenciales de Google) o a una ejecución (recibos).
// Sin esa distinción, dos owners con el mismo id se pisan o se leen de más.
//
// Este módulo fija el contrato: qué scope tiene cada kind, cómo se compone la
// clave y qué comprobación hace falta para tocarla. La migración de datos vive
// al lado (`planRecordMigration`) y sólo mueve lo que puede atribuir; lo dudoso
// va a revisión.

import { createHash } from "node:crypto";
import { currentTenantScope } from "../tenant-scope.ts";
import { AppError } from "../errors.ts";
import type { Store } from "../db.ts";

export type RecordScope = "platform" | "tenant" | "actor" | "connection" | "execution";

/** Prefijos de clave por scope. No contienen ":" salvo el separador. */
const SCOPE_MARK: Record<Exclude<RecordScope, "platform">, string> = {
  tenant: "t",
  actor: "u",
  connection: "c",
  execution: "e",
};

/**
 * TENANT_RECORD_KINDS_V1 - kinds que el slicer toca. Lo que no está aquí se
 * trata como `tenant` (comportamiento previo) y sale en el inventario como
 * "sin clasificar" para que alguien lo decida; no se migra a ciegas.
 */
export const RECORD_KINDS: Readonly<Record<string, RecordScope>> = {
  // Plataforma: su dueño es el despliegue, no una empresa.
  "tenant-membership": "platform",
  "tenant-state": "platform",
  users: "platform",
  sessions: "platform",
  "signup-tokens": "platform",
  "llm-usage": "platform",
  // Empresa: compartido por todos sus actores.
  sops: "tenant",
  "business-records": "tenant",
  "business-entities": "tenant",
  "business-relations": "tenant",
  "agent-roles": "tenant",
  "build-specs": "tenant",
  "sample-pages": "tenant",
  monitors: "tenant",
  notifications: "tenant",
  // Actor: privado de una persona.
  memories: "actor",
  files: "actor",
  "user-tenants": "actor",
  "meta-hints": "actor",
  "google-credentials": "actor",
  // Conexión: pertenece a la empresa pero se identifica por conexión.
  "rag-chunks": "connection",
  "rag-sources": "connection",
  // Ejecución: recibos y trazas de un trabajo concreto.
  actions: "execution",
  "action-receipts": "execution",
  tasks: "execution",
  threads: "execution",
};

export function scopeOfKind(kind: string): RecordScope {
  return isClassified(kind) ? RECORD_KINDS[kind]! : "tenant";
}

export function isClassified(kind: string): boolean {
  return Object.prototype.hasOwnProperty.call(RECORD_KINDS, kind);
}

export interface RecordOwnerInput {
  scope: RecordScope;
  tenantId?: string;
  actorId?: string;
  connectionId?: string;
  executionId?: string;
}

/**
 * TENANT_RECORD_OWNER_V1 - composición de la clave `owner` del Store.
 * Plataforma: "system". Empresa: `<tenant>:t`. Actor: `<tenant>:u:<actor>`.
 * Así dos empresas con el mismo `userId` no colisionan.
 */
function validOwnerSegment(value: string | undefined): value is string {
  return typeof value === "string" && value.length > 0 && !/[:\s\u0000-\u001f\u007f]/.test(value);
}
function validTenant(value: string | undefined): value is string {
  return validOwnerSegment(value) && value !== "system" && value !== "default";
}

export function recordOwner(input: RecordOwnerInput): string {
  if (input.scope === "platform") return "system";
  const tenantId = input.tenantId;
  if (!validTenant(tenantId)) throw new AppError("recordOwner: tenantId inválido", 422);
  const mark = SCOPE_MARK[input.scope as Exclude<RecordScope, "platform">];
  switch (input.scope) {
    case "tenant":
      return `${tenantId}:${mark}`;
    case "actor":
      if (!validOwnerSegment(input.actorId)) throw new AppError("recordOwner: actorId inválido", 422);
      return `${tenantId}:${mark}:${input.actorId}`;
    case "connection":
      if (!validOwnerSegment(input.connectionId)) throw new AppError("recordOwner: connectionId inválido", 422);
      return `${tenantId}:${mark}:${input.connectionId}`;
    case "execution":
      if (!validOwnerSegment(input.executionId)) throw new AppError("recordOwner: executionId inválido", 422);
      return `${tenantId}:${mark}:${input.executionId}`;
  }
}

export interface ParsedOwner {
  scope: RecordScope | "unclassified";
  tenantId?: string;
  actorId?: string;
  connectionId?: string;
  executionId?: string;
}

/**
 * TENANT_RECORD_OWNER_PARSE_V1 - lectura tolerante: entiende la clave nueva y
 * también la legacy (`<tenant>:<userId>`), que es lo que hay que migrar. No
 * adivina un actor: si no puede atribuir la fila, lo dice.
 */
export function parseRecordOwner(owner: string, kind?: string): ParsedOwner {
  if (owner === "system") return { scope: "platform" };
  const parts = owner.split(":");
  const [tenantId, mark, id] = parts;
  if (!validTenant(tenantId) || !validOwnerSegment(mark)) return { scope: "unclassified" };
  // TENANT_OWNER_MARKER_FIRST_V1 - el marcador manda sobre la heurística legacy:
  // `<tenant>:t` es de empresa, no un owner llamado "t".
  if (parts.length === 2 && mark === "t") return { scope: "tenant", tenantId };
  if (parts.length === 2 && mark) {
    // Legacy `<tenant>:<userId>`: el scope depende del kind.
    const declared = kind ? scopeOfKind(kind) : "actor";
    if (declared === "tenant") return { scope: "tenant", tenantId };
    if (declared === "connection") return { scope: "connection", tenantId, connectionId: mark };
    if (declared === "execution") return { scope: "execution", tenantId, executionId: mark };
    return { scope: "actor", tenantId, actorId: mark };
  }
  if (parts.length === 3 && validOwnerSegment(id)) {
    if (mark === "u") return { scope: "actor", tenantId, actorId: id };
    if (mark === "c") return { scope: "connection", tenantId, connectionId: id };
    if (mark === "e") return { scope: "execution", tenantId, executionId: id };
  }
  return { scope: "unclassified" };
}

export interface RecordAccessInput {
  kind: string;
  owner: string;
  tenantId: string;
  actorId?: string;
  connectionId?: string;
  executionId?: string;
  isPlatformAdmin?: boolean;
}

/**
 * TENANT_RECORD_ACCESS_V1 - fail-closed. Plataforma: sólo admin de plataforma.
 * El resto: el tenant de la clave tiene que ser el del principal, y en los
 * scopes ligados a actor/conexión/ejecución también su identificador.
 */
export function assertRecordAccess(input: RecordAccessInput): void {
  const parsed = parseRecordOwner(input.owner, input.kind);
  if (!isClassified(input.kind) || parsed.scope !== scopeOfKind(input.kind))
    throw new AppError("Kind o scope no autorizado", 403, { code: "RECORD_SCOPE_DENIED" });
  if (parsed.scope === "platform") {
    if (!input.isPlatformAdmin) {
      throw new AppError("Registro de plataforma", 403, { code: "RECORD_SCOPE_DENIED" });
    }
    return;
  }
  if (parsed.scope === "unclassified") {
    throw new AppError("Registro no atribuible", 403, { code: "RECORD_UNATTRIBUTED" });
  }
  if (parsed.tenantId !== input.tenantId) {
    throw new AppError("tenant mismatch", 403, { code: "TENANT_MISMATCH" });
  }
  if ((parsed.scope === "actor" && (!validOwnerSegment(input.actorId) || parsed.actorId !== input.actorId)) ||
      (parsed.scope === "connection" && (!validOwnerSegment(input.connectionId) || parsed.connectionId !== input.connectionId)) ||
      (parsed.scope === "execution" && (!validOwnerSegment(input.executionId) || parsed.executionId !== input.executionId))) {
    throw new AppError("Propietario no autorizado", 403, { code: "RECORD_SCOPE_DENIED" });
  }
}

export interface MigrationRow {
  owner: string;
  kind: string;
  id: string;
  value: unknown;
  revision?: string;
  digest?: string;
}

export interface MigrationPlan {
  total: number;
  byScope: Record<RecordScope | "unclassified", number>;
  byKind: Record<string, number>;
  /** Filas con tenantId ausente o distinto del que declara la clave. */
  toUpdate: Array<{ kind: string; id: string; owner: string; tenantId: string; revision?: string; digest?: string }>;
  /** Filas que no se pueden atribuir: no se tocan. */
  review: Array<{ kind: string; id: string; owner: string; reason: string }>;
}

/**
 * TENANT_RECORD_MIGRATION_PLAN_V1 - inventario sin escrituras. Deduplica por
 * (owner, kind, id) para no proponer dos veces la misma fila y manda a revisión lo que
 * no tiene tenant atribuible, en vez de inventarlo.
 */
export function planRecordMigration(rows: MigrationRow[]): MigrationPlan {
  const byScope: MigrationPlan["byScope"] = {
    platform: 0,
    tenant: 0,
    actor: 0,
    connection: 0,
    execution: 0,
    unclassified: 0,
  };
  const byKind: Record<string, number> = Object.create(null);
  const toUpdate: MigrationPlan["toUpdate"] = [];
  const review: MigrationPlan["review"] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    const parsed = parseRecordOwner(row.owner, row.kind);
    byScope[parsed.scope] += 1;
    byKind[row.kind] = (byKind[row.kind] ?? 0) + 1;

    if (!row.value || typeof row.value !== "object" || Array.isArray(row.value)) {
      review.push({ kind: row.kind, id: row.id, owner: row.owner, reason: "JSON no es objeto" });
      continue;
    }
    const value = row.value as Record<string, unknown>;
    if (parsed.scope === "platform" && isClassified(row.kind) && scopeOfKind(row.kind) === "platform") continue;
    if (parsed.scope === "unclassified" || !parsed.tenantId) {
      review.push({ kind: row.kind, id: row.id, owner: row.owner, reason: "sin tenant atribuible" });
      continue;
    }
    if (!isClassified(row.kind) || scopeOfKind(row.kind) !== parsed.scope || value.id !== row.id || !row.id) {
      review.push({ kind: row.kind, id: row.id, owner: row.owner, reason: "kind, scope o identidad física no reconciliados" });
      continue;
    }
    const dedupeKey = JSON.stringify([row.owner, row.kind, row.id]);
    if (seen.has(dedupeKey)) {
      review.push({ kind: row.kind, id: row.id, owner: row.owner, reason: "duplicado en el mismo tenant" });
      continue;
    }
    seen.add(dedupeKey);

    const declared = value.tenantId;
    if ((declared !== undefined && declared !== null && declared !== parsed.tenantId) ||
        (row.owner.split(":").length === 2 && (parsed.scope === "connection" || parsed.scope === "execution"))) {
      review.push({ kind: row.kind, id: row.id, owner: row.owner, reason: "propietario o tenant contradictorio; requiere revisión" });
      continue;
    }
    if (declared !== parsed.tenantId) {
      toUpdate.push({ kind: row.kind, id: row.id, owner: row.owner, tenantId: parsed.tenantId, revision: row.revision, digest: row.digest });
    }
  }

  return { total: rows.length, byScope, byKind, toUpdate, review };
}

export interface ApplyOptions {
  /** Exportación opcional posterior al commit. El recibo durable vive en el Store. */
  journal?: (entry: Record<string, unknown>) => Promise<void>;
  limit?: number;
}

/**
 * TENANT_RECORD_MIGRATION_APPLY_V1 - aplica sólo el `tenantId` que la clave ya
 * declara. No reescribe owners ni mueve filas entre tenants: eso exige una
 * decisión humana y queda en `review`.
 */
export async function applyRecordMigration(
  db: Store,
  plan: MigrationPlan,
  options: ApplyOptions = {},
): Promise<{ updated: number; skipped: number; deferred: number; conflicts: number; unchanged: number }> {
  if (currentTenantScope()) throw Error("RECORD_MIGRATION_SYSTEM_ONLY");
  if (db.inTransaction) throw Error("RECORD_MIGRATION_REQUIRES_OWN_TRANSACTION");
  // Shared RLS cannot inventory or repair unattributed rows using runtime authority.
  if (db.recordsRls) throw Error("RECORD_MIGRATION_SHARED_REQUIRES_EXPLICIT_MAINTENANCE");
  if (options.limit !== undefined && (!Number.isSafeInteger(options.limit) || options.limit < 1))
    throw Error("RECORD_MIGRATION_INVALID_LIMIT");
  const pending = plan.toUpdate.slice(0, options.limit ?? plan.toUpdate.length);
  let updated = 0, conflicts = 0, unchanged = 0;
  for (const row of pending) {
    const parsed = parseRecordOwner(row.owner, row.kind);
    if (!isClassified(row.kind) || parsed.scope === "platform" || parsed.scope !== scopeOfKind(row.kind) ||
        parsed.tenantId !== row.tenantId || !row.id) throw Error("RECORD_MIGRATION_INVALID_PLAN");
    if (!row.revision || !row.digest) throw Error("RECORD_MIGRATION_INVENTORY_REVISION_REQUIRED");
    if (row.owner.split(":").length === 2 && (parsed.scope === "connection" || parsed.scope === "execution"))
      throw Error("RECORD_MIGRATION_AMBIGUOUS_OWNER");
    const receiptId = createHash("sha256").update(JSON.stringify([row.owner,row.kind,row.id,row.tenantId,row.revision,row.digest])).digest("hex");
    const { entry, replay } = await db.transaction(async tx => {
      const [current] = await tx.select<{ value: Record<string, unknown>; revision: string; digest: string }>(
        "SELECT data AS value, xmin::text || ':' || ctid::text || ':' || updated_at::text AS revision, md5(data::text) AS digest FROM records WHERE owner=$1 AND kind=$2 AND id=$3 FOR UPDATE",
        [row.owner,row.kind,row.id]);
      const prior = await tx.get<Record<string, unknown>>(row.owner, "record-migration-journal", receiptId);
      if (prior) return { entry: prior, replay: true };
      let event: "missing" | "identity-mismatch" | "unchanged" | "conflict" | "tenant-id";
      if (!current) event = "missing";
      else if (!current.value || current.value.id !== row.id) event = "identity-mismatch";
      else if (current.revision !== row.revision || current.digest !== row.digest) event = "conflict";
      else if (current.value.tenantId === row.tenantId) event = "unchanged";
      else if (current.value.tenantId !== undefined && current.value.tenantId !== null) event = "conflict";
      else {
        const changed = await tx.rawQuery(
          "UPDATE records SET data=data || jsonb_build_object('tenantId',$5::text),updated_at=now() WHERE owner=$1 AND kind=$2 AND id=$3 AND data=$4::jsonb RETURNING id",
          [row.owner, row.kind, row.id, JSON.stringify(current.value), row.tenantId],
        );
        event = changed.length === 1 ? "tenant-id" : "conflict";
      }
      const result = { ...row, event, recordId: row.id, id: receiptId, at: new Date().toISOString() };
      if (!await tx.insertIfAbsent(row.owner, "record-migration-journal", result)) {
        // A missing physical row cannot be locked. Resolve a concurrent receipt
        // without repeating a mutation or inventing a second receipt.
        const winner = await tx.get<Record<string, unknown>>(row.owner, "record-migration-journal", receiptId);
        if (event === "tenant-id" || !winner) throw Error("RECORD_MIGRATION_RECEIPT_CONFLICT");
        return { entry: winner, replay: true };
      }
      return { entry: result, replay: false };
    });
    if (replay || entry.event === "unchanged") unchanged++;
    else if (entry.event === "tenant-id") updated++;
    else conflicts++;
    // External export is not the source of truth and cannot undo a committed row.
    await options.journal?.({ ...entry, receiptId: entry.id, id: entry.recordId });
  }
  const deferred = plan.toUpdate.length - pending.length;
  return { updated, skipped: deferred + conflicts + unchanged, deferred, conflicts, unchanged };
}
