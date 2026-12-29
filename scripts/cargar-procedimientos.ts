// PROCEDIMENTOS_V2_V1 - carga procedimientos v2 gobernados desde JSON para que
// Slow pueda proponerlos como SOP (la puerta sigue exigiendo version y digest).
//
//   DATABASE_URL=… pnpm exec tsx scripts/cargar-procedimientos.ts --tenant <empresa> --file procedimiento.json        (solo plan)
//   … --confirmo                                                                                                      (lo escribe)
//
// No sustituye un procedimiento por una version menor o distinta sin --confirmo.
// Solo valida forma y que las capacidades esten en el bundle; no ejecuta nada.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantScopedStore } from "../apps/server/src/db-tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { procedureSchema, type Procedure } from "../packages/domain/src/kernel-contracts.ts";
import { KERNEL_OWNER } from "../apps/server/src/engine/authority/gate.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

export function parseProcedures(raw: unknown): Procedure[] {
  const list = Array.isArray(raw) ? raw : [raw];
  if (!list.length || list.length > 100) throw Error("PROCEDURES_BATCH_SIZE");
  return list.map((item) => procedureSchema.parse(item));
}

export async function cargarProcedimientos(db: Store, tenantId: string, procedures: readonly Procedure[],
  options: { confirmo?: boolean; actorId?: string } = {}, say: (line: string) => void = console.log) {
  if (!tenantId.trim()) throw Error("TENANT_REQUIRED");
  const scoped = new TenantScopedStore(db, async () => tenantId);
  const actorId = options.actorId ?? "operator";
  const inside = <T>(fn: () => Promise<T>) => runInTenantScope({ tenantId, actorId }, fn);
  const bundle = await db.get<{ capabilityIds: string[] }>(tenantId, "capability-bundles", "active");
  if (!bundle) throw Error("CAPABILITY_BUNDLE_REQUIRED");
  const allowed = new Set(bundle.capabilityIds);
  const changes: string[] = [];
  for (const procedure of procedures) {
    const missing = [...new Set(procedure.steps.map((step) => step.capabilityId).filter((id) => !allowed.has(id)))];
    if (missing.length) throw Error(`CAPABILITY_NOT_IN_BUNDLE: ${missing.join(", ")}`);
    const kept = await inside(() => scoped.get<Procedure>(KERNEL_OWNER, "procedures", procedure.id));
    if (kept && digest(kept) === digest(procedure)) continue;
    if (kept && procedure.version <= (kept.version ?? 0))
      throw Error(`PROCEDURE_VERSION_CONFLICT: ${procedure.id} v${kept.version} -> v${procedure.version}`);
    changes.push(`${kept ? "Actualizar" : "Crear"} procedimiento v2 «${procedure.name}» (${procedure.id} v${procedure.version})`);
    if (options.confirmo) await inside(async () => {
      if (kept) {
        const saved = await scoped.compareAndSwap<Procedure>(KERNEL_OWNER, "procedures", procedure.id,
          { id: kept.id, version: kept.version }, procedure);
        if (!saved) throw Error("PROCEDURE_CHANGED_RETRY");
      } else {
        const saved = await scoped.insertIfAbsent(KERNEL_OWNER, "procedures", procedure);
        if (!saved) throw Error("PROCEDURE_CHANGED_RETRY");
      }
    });
  }
  for (const line of changes) say(`${options.confirmo ? "✓" : "·"} ${line}`);
  say(changes.length ? (options.confirmo ? "Listo. Slow vera los procedimientos en su proximo catalogo." : "Esto es solo el plan: no se ha cambiado nada.") : "Ya estaba todo asi.");
  return changes;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const value = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  const tenant = value("--tenant"), file = value("--file"), url = process.env.DATABASE_URL?.trim();
  if (!tenant || !file || !url) throw Error("Falta --tenant, --file o DATABASE_URL");
  const procedures = parseProcedures(JSON.parse(readFileSync(resolve(file), "utf8")));
  const db = await createStore({ databaseUrl: url });
  try { await cargarProcedimientos(db, tenant, procedures, { confirmo: process.argv.includes("--confirmo"), actorId: value("--actor") }); }
  finally { await db.close(); }
}
