// WITH_WRITE_V1 - wrapper de escritura con PDP + CAS (sin version, F4) + AuditTrail.
// Separa actor.id, owner del store y tenantId. No los sustituye.
import type { PolicyDecisionPoint, PolicyContext, PolicyTarget } from "./pdp.ts";
import type { Store } from "../../db.ts";
import type { StoreAuditStore } from "../../kernel/audit/store-store.ts";
import { AppError } from "../../errors.ts";
import { isDeepStrictEqual } from "node:util";
import { DEFAULT_CLASSIFICATION, type FieldClassification } from "../../../../../packages/domain/src/classification.ts";

// WITH_WRITE_HISTORY_V1 - historial de cambios (antes/despues) por recurso.
// Opcional: si no se inyecta, withWrite no escribe historial. El flag que lo
// habilita es Config.recordHistoryEnabled.
export interface RecordHistoryInput {
  tenantId: string;
  resource: string;
  resourceId: string;
  actorId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  timestamp: string;
}

export interface RecordHistoryStore {
  record(input: RecordHistoryInput): Promise<void>;
}

export interface WithWriteDeps {
  pdp: PolicyDecisionPoint;
  db: Store;
  audit?: StoreAuditStore;
  recordHistory?: RecordHistoryStore;
  recordHistoryEnabled?: boolean;
}

export async function withWrite<T extends Record<string, unknown>>(
  deps: WithWriteDeps,
  ctx: PolicyContext,
  kind: string,
  id: string,
  fn: (record: T | null) => Promise<T> | T,
  useCompareAndSwap = true,
): Promise<T> {
  const owner = `${ctx.tenantId}:${ctx.actor.id}`;
  const target: PolicyTarget = { ownerId: ctx.actor.id };
  const decision = await deps.pdp.can(ctx, "update", kind as never, undefined, target);
  if (decision === "deny") {
    if (deps.audit) {
      await deps.audit.append({
        tenantId: ctx.tenantId,
        owner,
        action: "write.denied",
        actor: { kind: ctx.actor.kind, id: ctx.actor.id },
        payload: {
          resource: kind,
          field: null,
          classification: null,
          allowed: false,
          timestamp: new Date().toISOString(),
        },
      });
    }
    throw new AppError("Forbidden", 403);
  }
  const current = await deps.db.get<T>(owner, kind, id);
  if (current && (current.id !== id || (current.tenantId !== undefined && current.tenantId !== ctx.tenantId)))
    throw new AppError("Record binding mismatch",403);
  const before = current === null ? null : structuredClone(current);
  const next = await fn(current === null ? null : structuredClone(current));
  if (!before && await deps.pdp.can(ctx,"create",kind as never,undefined,target) !== "allow")
    throw new AppError("Create denied",403);
  if (next.id !== id || (next.tenantId !== undefined && next.tenantId !== ctx.tenantId))
    throw new AppError("Record binding mismatch", 403);
  if (before && Object.keys(before).some(key => !Object.hasOwn(next, key)))
    throw new AppError("Field removal requires an explicit operation", 409);
  const classificationKey = ({task:"agentTask",role:"agentRole",memory:"agentMemory"} as Record<string,string>)[kind] ?? kind;
  const classifications = Object.hasOwn(DEFAULT_CLASSIFICATION,classificationKey) ? DEFAULT_CLASSIFICATION[classificationKey]! : {};
  const mutableSystemFields = new Set(["assignedTo","assignedBy","status","updatedAt","version"]);
  for (const field of Object.keys(next)) {
    if (before && isDeepStrictEqual(before[field], next[field])) continue;
    if (field === "id" && !before) continue;
    const level: FieldClassification | undefined = Object.hasOwn(classifications,field) ? classifications[field] : mutableSystemFields.has(field) ? "internal" : undefined;
    if (level !== "public" && level !== "internal") throw new AppError("Field is not writable", 403);
    if (await deps.pdp.can(ctx,before ? "update" : "create",kind as never,field,{...target,classification:level}) !== "allow")
      throw new AppError("Field update denied",403);
  }
  if (await deps.pdp.can(ctx,before ? "update" : "create",kind as never,undefined,target) !== "allow") throw new AppError("Forbidden",403);
  // No unconditional put: preserve the observed revision even for legacy callers.
  void useCompareAndSwap;
  if (before) {
    if (before.version !== undefined && (!Number.isSafeInteger(before.version) || Number(before.version) < 0 || Number(before.version) >= Number.MAX_SAFE_INTEGER))
      throw new AppError("Invalid record revision",409);
    const expected = before;
    const patch = typeof before.version === "number" ? {...next,version:before.version+1} : next;
    // B33_EXACT_AUTHORIZED_WRITE_V1: reject concurrent additive field changes too.
    const updated = await deps.db.compareAndSwapExact<T>(owner,kind,id,expected,patch);
    if (!updated) throw new AppError("Conflict",409);
    Object.assign(next,updated);
  } else {
    if (!await deps.db.insertIfAbsent(owner,kind,next as T & {id:string})) throw new AppError("Conflict",409);
  }
  // WITH_WRITE_RECORD_HISTORY_V1 — escribe RecordHistory si activity no cubre.
  if (deps.recordHistory && deps.recordHistoryEnabled) {
    await deps.recordHistory.record({
      tenantId: ctx.tenantId,
      resource: kind,
      resourceId: id,
      actorId: ctx.actor.id,
      before: before ?? {},
      after: next as Record<string, unknown>,
      timestamp: new Date().toISOString(),
    });
  }
  if (deps.audit) {
    await deps.audit.append({
      tenantId: ctx.tenantId,
      owner,
      action: "write.ok",
      actor: { kind: ctx.actor.kind, id: ctx.actor.id },
      payload: {
        resource: kind,
        allowed: true,
        timestamp: new Date().toISOString(),
      },
    });
  }
  return next;
}