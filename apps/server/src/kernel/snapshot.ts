// KERNEL_SNAPSHOT_V2 - export/import verificable del grafo cognitivo de un tenant.
//
// Usos: debug (reproducir un estado), recovery (restaurar un punto conocido)
// y migracion de tenant. No reemplaza el audit trail: si snapshot y audit
// discrepan, gana el audit. Importar NO reejecuta efectos: no toca bus,
// runtime ni proveedores; solo restaura turnos, thoughts e indices.
//
// V1 llamaba a kernelContextSchema sin actorId (siempre ZodError), filtraba
// por un owner ficticio (cero turnos) e importaba solo thoughts mediante
// append, que exige turno abierto. Campaign core-20, aspecto 01, PS-04.

import { createHash } from "node:crypto";
import { z } from "zod";
import type { Kernel } from "./kernel.ts";
import { thoughtSchema, type Thought } from "./graph/thought.ts";
import { turnSchema, type Turn } from "./graph/turn.ts";
import type { SnapshotImportCounts } from "./graph/store.ts";

export const KERNEL_SNAPSHOT_VERSION = 2;
export const KERNEL_SNAPSHOT_MAX_TURNS = 200;
const MAX_THOUGHTS = 20_000;

export interface KernelSnapshot {
  version: typeof KERNEL_SNAPSHOT_VERSION;
  tenantId: string;
  exportedAt: string;
  /** true si el tenant tiene mas turnos de los exportados (tope del store). */
  truncated: boolean;
  /** sha256 de {tenantId, turns, thoughts}; verifica integridad al importar. */
  contentHash: string;
  turns: Turn[];
  thoughts: Thought[];
}

const snapshotSchema = z.strictObject({
  version: z.literal(KERNEL_SNAPSHOT_VERSION),
  tenantId: z.string().min(1).max(100),
  exportedAt: z.string(),
  truncated: z.boolean(),
  contentHash: z.string().regex(/^[a-f0-9]{64}$/),
  turns: z.array(turnSchema).max(KERNEL_SNAPSHOT_MAX_TURNS),
  thoughts: z.array(thoughtSchema).max(MAX_THOUGHTS),
});

export function snapshotContentHash(tenantId: string, turns: Turn[], thoughts: Thought[]): string {
  return createHash("sha256").update(JSON.stringify({ tenantId, turns, thoughts })).digest("hex");
}

export async function exportKernelSnapshot(
  kernel: Kernel,
  tenantId: string,
  limit = KERNEL_SNAPSHOT_MAX_TURNS,
): Promise<KernelSnapshot> {
  if (!tenantId || tenantId.includes(":")) throw new Error("KERNEL_SNAPSHOT_TENANT_REQUIRED");
  const capped = Math.min(Math.max(1, limit), KERNEL_SNAPSHOT_MAX_TURNS);
  // Se lee el tenant entero por el store, no por kernel.listTurns, que filtra
  // por el owner del contexto.
  const read = async (): Promise<KernelSnapshot> => {
  const listed = await kernel.deps.store.listTurns(tenantId, capped + 1);
  if (listed.some(turn => turn.tenantId !== tenantId)) throw new Error("KERNEL_SNAPSHOT_SCOPE_MISMATCH");
  // Orden canonico (por id): el orden de listado del store no es estable
  // entre bases de datos y el contentHash debe sobrevivir a un roundtrip.
  const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const turns = listed.slice(0, capped).sort(byId);
  const thoughts: Thought[] = [];
  for (const turn of turns) thoughts.push(...(await kernel.deps.store.thoughtsOf(tenantId, turn.id)));
  thoughts.sort(byId);
  const snapshot: KernelSnapshot = {
    version: KERNEL_SNAPSHOT_VERSION,
    tenantId,
    exportedAt: new Date().toISOString(),
    truncated: listed.length > capped,
    contentHash: snapshotContentHash(tenantId, turns, thoughts),
    turns,
    thoughts,
  };
  if (thoughts.length > MAX_THOUGHTS) throw new Error("KERNEL_SNAPSHOT_THOUGHT_LIMIT");
  validateSnapshotGraph(snapshot);
  return snapshot;
  };
  return kernel.deps.transaction ? kernel.deps.transaction(read) : read();
}

export interface ImportResult extends SnapshotImportCounts {
  tenantId: string;
}

export class SnapshotImportError extends Error {
  constructor(readonly code: string, readonly status: 400 | 409 | 501) { super(code); }
}

/** Validate the closed structural graph before any store mutation.
 * Truncated exports may omit other turns, but cannot omit thoughts of included turns.
 */
export function validateSnapshotGraph(snapshot: KernelSnapshot): void {
  const { tenantId, turns, thoughts, truncated } = snapshot;
  const byTurn = new Map(turns.map(t => [t.id, t]));
  const byThought = new Map(thoughts.map(t => [t.id, t]));
  const fail = () => { throw new SnapshotImportError("SNAPSHOT_GRAPH_INVALID", 409); };
  if (byTurn.size !== turns.length || byThought.size !== thoughts.length) fail();
  for (const turn of turns) {
    if (turn.tenantId !== tenantId ||
        new Set(turn.thoughtIds).size !== turn.thoughtIds.length ||
        new Set(turn.childTurnIds).size !== turn.childTurnIds.length) fail();
    for (const id of turn.thoughtIds) {
      const thought = byThought.get(id);
      if (!thought || thought.turnId !== turn.id || thought.owner !== turn.owner) fail();
    }
    for (const id of turn.childTurnIds) {
      const child = byTurn.get(id);
      if (id === turn.id || (!child && !truncated) ||
          (child && (child.parentTurnId !== turn.id || child.owner !== turn.owner))) fail();
    }
    if (turn.parentTurnId !== undefined) {
      const parent = byTurn.get(turn.parentTurnId);
      if ((!parent && !truncated) ||
          (parent && (parent.owner !== turn.owner || !parent.childTurnIds.includes(turn.id)))) fail();
    }
    const seen = new Set<string>();
    let cursor: Turn | undefined = turn;
    while (cursor) {
      if (seen.has(cursor.id)) fail();
      seen.add(cursor.id);
      cursor = cursor.parentTurnId === undefined ? undefined : byTurn.get(cursor.parentTurnId);
    }
  }
  for (const thought of thoughts) {
    const turn = byTurn.get(thought.turnId);
    if (thought.tenantId !== tenantId || !turn || turn.owner !== thought.owner ||
        !turn.thoughtIds.includes(thought.id) ||
        (thought.attention.thoughtId !== undefined && thought.attention.thoughtId !== thought.id)) fail();
    const refs = [...thought.edges.map(e => e.toThoughtId), ...thought.context.priorThoughts];
    for (const id of refs) {
      const target = byThought.get(id);
      if (target && target.owner !== thought.owner) fail();
    }
  }
}

/** Importa en `targetTenantId`, que debe ser el tenant de la peticion autenticada. */
export async function importKernelSnapshot(
  kernel: Kernel,
  input: unknown,
  targetTenantId: string,
): Promise<ImportResult> {
  const parsed = snapshotSchema.safeParse(input);
  if (!parsed.success) {
    const version = (input as { version?: unknown } | null)?.version;
    throw new SnapshotImportError(version === KERNEL_SNAPSHOT_VERSION ? "SNAPSHOT_INVALID" : "SNAPSHOT_VERSION_UNSUPPORTED", 400);
  }
  const snapshot = parsed.data;
  if (snapshot.tenantId !== targetTenantId) throw new SnapshotImportError("SNAPSHOT_TENANT_MISMATCH", 409);
  if (snapshotContentHash(snapshot.tenantId, snapshot.turns, snapshot.thoughts) !== snapshot.contentHash)
    throw new SnapshotImportError("SNAPSHOT_HASH_MISMATCH", 409);
  validateSnapshotGraph(snapshot);
  // Partial exports are diagnostic only: omitted nodes cannot be safely restored.
  if (snapshot.truncated) throw new SnapshotImportError("SNAPSHOT_TRUNCATED", 409);
  const store = kernel.deps.store;
  if (!store.importSnapshot) throw new SnapshotImportError("SNAPSHOT_IMPORT_UNSUPPORTED", 501);
  const counts = await store.importSnapshot(snapshot.tenantId, snapshot.turns, snapshot.thoughts);
  return { tenantId: snapshot.tenantId, ...counts };
}
