// PROCEDIMIENTOS_CON_HISTORIA_V1 - la envoltura de los procedimientos v2. El procedimiento no cambia de forma: lo vigente sigue en
// `procedures`. Al lado se guarda cada versión, que nadie pisa; quién publicó o retiró cada una; y cuál vale ahora.
// Los que ya estaban sin envoltura siguen valiendo.
import { procedureSchema, type Procedure } from "../../../../../packages/domain/src/kernel-contracts.ts";
import { AppError } from "../../errors.ts";
import { digest } from "../cognition/v2/storage.ts";
import { KERNEL_OWNER } from "./gate.ts";

const LIVE = "procedures", VERSIONS = "procedure-versions", STATE = "procedure-publications", ACTS = "procedure-acts";
/** Los que se leen de una vez. Si hay más, se avisa. */
export const PROCEDURE_LIMIT = 500;
export interface ProcedureStore {
  get<T>(owner: string, kind: string, id: string): Promise<T | null>;
  list<T>(owner: string, kind: string, options?: { limit?: number }): Promise<T[]>;
  put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T>;
  insertIfAbsent<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T | null>;
  compareAndSwap<T>(owner: string, kind: string, id: string, expected: Record<string, unknown>, patch: Record<string, unknown>): Promise<T | null>;
  transaction<T>(work: () => Promise<T>): Promise<T>;
}
interface State { id: string; tenantId: string; state: "published" | "retired"; version: number; digest: string; act: number; by: string; at: string }
interface Version { id: string; tenantId: string; procedureId: string; version: number; digest: string; procedure: Procedure; by: string | null; at: string | null }
interface Act { id: string; tenantId: string; procedureId: string; act: "publish" | "retire"; version: number; digest: string; by: string; at: string }

function current(row: unknown, state: State | null | undefined, tenantId: string): Procedure | null {
  const parsed = procedureSchema.safeParse(row);
  if (!parsed.success) return null;
  if (!state) return parsed.data;
  return state.state === "published" && state.tenantId === tenantId && state.version === parsed.data.version && state.digest === digest(parsed.data) ? parsed.data : null;
}
/** El vigente, o null si no hay, se retiró, es de otra empresa o no es el que se publicó. */
export async function publishedProcedure(db: Pick<ProcedureStore, "get">, tenantId: string, id: string): Promise<Procedure | null> {
  const [row, state] = await Promise.all([db.get(KERNEL_OWNER, LIVE, id), db.get<State>(KERNEL_OWNER, STATE, id)]);
  return row ? current(row, state, tenantId) : null;
}
export async function publishedProcedures(db: Pick<ProcedureStore, "list">, tenantId: string): Promise<{ procedures: Procedure[]; more: boolean }> {
  const [rows, states] = await Promise.all([db.list<{ id: string }>(KERNEL_OWNER, LIVE, { limit: PROCEDURE_LIMIT }), db.list<State>(KERNEL_OWNER, STATE, { limit: PROCEDURE_LIMIT })]);
  const byId = new Map(states.map((s) => [s.id, s]));
  // Con la lista de estados cortada no se sabe cuáles se retiraron: esos no se enseñan.
  const known = states.length < PROCEDURE_LIMIT;
  return { more: rows.length === PROCEDURE_LIMIT || !known,
    procedures: rows.flatMap((row) => { const p = known || byId.has(row.id) ? current(row, byId.get(row.id), tenantId) : null; return p ? [p] : []; }) };
}

const clash = (code: string) => new AppError(code, 409);
async function act(db: ProcedureStore, tenantId: string, procedure: Procedure, kind: Act["act"], by: string, at: string): Promise<State> {
  const prior = await db.get<State>(KERNEL_OWNER, STATE, procedure.id), n = (prior?.act ?? 0) + 1;
  const next: State = { id: procedure.id, tenantId, state: kind === "publish" ? "published" : "retired", version: procedure.version, digest: digest(procedure), act: n, by, at };
  const saved = prior ? await db.compareAndSwap<State>(KERNEL_OWNER, STATE, procedure.id, { act: prior.act }, { ...next }) : await db.insertIfAbsent(KERNEL_OWNER, STATE, next);
  if (!saved || !await db.insertIfAbsent<Act>(KERNEL_OWNER, ACTS, { id: `${procedure.id}#${n}`, tenantId, procedureId: procedure.id, act: kind, version: procedure.version, digest: next.digest, by, at }))
    throw clash("PROCEDURE_CHANGED_RETRY");
  return next;
}
async function keep(db: ProcedureStore, tenantId: string, procedure: Procedure, by: string | null, at: string | null): Promise<void> {
  const row: Version = { id: `${procedure.id}@${procedure.version}`, tenantId, procedureId: procedure.id, version: procedure.version, digest: digest(procedure), procedure, by, at };
  if (await db.insertIfAbsent(KERNEL_OWNER, VERSIONS, row)) return;
  if ((await db.get<Version>(KERNEL_OWNER, VERSIONS, row.id))?.digest !== row.digest) throw clash("PROCEDURE_VERSION_CONFLICT");
}

/** Publicar guarda la versión y la pone vigente en la misma operación. Volver a una anterior es publicarla otra vez. */
export function publishProcedure(db: ProcedureStore, tenantId: string, procedure: Procedure, by: string, at: string): Promise<State> {
  return db.transaction(async () => {
    const before = procedureSchema.safeParse(await db.get(KERNEL_OWNER, LIVE, procedure.id));
    if (before.success) await keep(db, tenantId, before.data, null, null);
    if (before.success && procedure.version < before.data.version && !await db.get(KERNEL_OWNER, VERSIONS, `${procedure.id}@${procedure.version}`))
      throw clash("PROCEDURE_VERSION_CONFLICT");
    await keep(db, tenantId, procedure, by, at);
    await db.put(KERNEL_OWNER, LIVE, procedure);
    return act(db, tenantId, procedure, "publish", by, at);
  });
}
export function retireProcedure(db: ProcedureStore, tenantId: string, id: string, by: string, at: string): Promise<State> {
  return db.transaction(async () => {
    const live = procedureSchema.safeParse(await db.get(KERNEL_OWNER, LIVE, id));
    if (!live.success) throw new AppError("PROCEDURE_NOT_FOUND", 404);
    await keep(db, tenantId, live.data, null, null);
    return act(db, tenantId, live.data, "retire", by, at);
  });
}
/** Todo lo que se sabe de cada uno: qué vale, qué versiones hubo y quién hizo cada cosa. */
export async function procedureHistory(db: ProcedureStore) {
  const at = { limit: PROCEDURE_LIMIT };
  const [rows, states, versions, acts] = await Promise.all([db.list<{ id: string; version?: number; name?: string }>(KERNEL_OWNER, LIVE, at), db.list<State>(KERNEL_OWNER, STATE, at),
    db.list<Version>(KERNEL_OWNER, VERSIONS, at), db.list<Act>(KERNEL_OWNER, ACTS, at)]);
  return rows.map((row) => { const state = states.find((s) => s.id === row.id); return { id: row.id, name: row.name, version: row.version, state: state?.state ?? "published", by: state?.by ?? null, at: state?.at ?? null,
    versions: versions.filter((v) => v.procedureId === row.id).map(({ version, digest: d, by, at: when }) => ({ version, digest: d, by, at: when })).sort((a, b) => b.version - a.version),
    acts: acts.filter((x) => x.procedureId === row.id).sort((a, b) => Number(b.id.split("#").at(-1)) - Number(a.id.split("#").at(-1))).map(({ act: what, version, by, at: when }) => ({ act: what, version, by, at: when })) }; });
}
