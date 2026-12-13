// KERNEL_PERSONAS_BOOTSTRAP_REGISTRY_V1
import { z } from "zod";
import { join } from "node:path";
import { PersonaRegistry, type PersonaActivation } from "../engine/agents/personas/registry.ts";
import { bootstrapAllPersonas } from "../engine/agents/personas/bootstrap.ts";
import {
  agentPersonaSchema,
  agentStatsSchema,
  type AgentStats,
} from "../../../../packages/domain/src/agent-persona.ts";
import type { Store } from "../db.ts";
import { currentTenantScope } from "../tenant-scope.ts";

export interface PersonaBootstrapReport {
  tenants: string[];
  loaded: number;
  failed: number;
  errors: string[];
}

export async function wirePersonaBootstrap(
  registry: PersonaRegistry,
  tenants: string[],
  clientsDir: string,
): Promise<PersonaBootstrapReport> {
  const reports = await bootstrapAllPersonas(registry, tenants, clientsDir);
  const loaded = reports.reduce((n, r) => n + r.loaded, 0);
  const failed = reports.reduce((n, r) => n + r.failed, 0);
  const errors = reports.flatMap((r) => r.errors);
  // PERSONAS_BOOTSTRAP_WARN_EMPTY_V1 - fail-loud por tenant si loaded === 0.
  if (loaded === 0) {
    console.warn(
      `[kernel/personas] 0 personas cargadas para tenants=${tenants.join(",")} ` +
        `(failed=${failed}, errors=${errors.length}). Revisa clientes/<tenant>/personas/*.json`,
    );
  }
  return { tenants, loaded, failed, errors };
}

// PERSONA_INSTANCES_LOAD_V1 - las empresas instaladas no tienen carpeta en
// `clientes/`: su compilacion de personas vive en el store. Se cargan en la
// MISMA registry que consume el chat, con la activacion que fijo el alta.
export interface InstalledPersonaRecord {
  id: string;
  tenantId: string;
  personaId: string;
  persona: unknown;
  stats?: unknown;
  activation?: Partial<PersonaActivation>;
}

export interface InstalledPersonaReport {
  loaded: number;
  skipped: number;
  errors: string[];
}

export async function loadInstalledPersonas(
  registry: PersonaRegistry,
  db: Store,
  tenants?: string[],
): Promise<InstalledPersonaReport> {
  const rows = await db.list<InstalledPersonaRecord>("system", "persona-instances");
  const report: InstalledPersonaReport = { loaded: 0, skipped: 0, errors: [] };
  for (const row of rows) {
    if (tenants && !tenants.includes(row.tenantId)) {
      report.skipped += 1;
      continue;
    }
    const error = registerInstalledPersona(registry, row);
    if (error) {
      registry.remove(row.tenantId, row.personaId);
      report.errors.push(error);
    }
    else report.loaded += 1;
  }
  return report;
}

const activationSchema = z.object({
  enabled: z.boolean(),
  owners: z.array(z.string().min(1).max(200)).max(1000),
  sopIds: z.array(z.string().min(1).max(200)).max(1000),
}).strict();

// Membership of the local installed cache is process-local, not a durable
// consumer cursor. Static legacy personas are not removed by snapshot replay.
const installedByRegistry = new WeakMap<PersonaRegistry, Map<string, Set<string>>>();
function installedIds(registry: PersonaRegistry, tenantId: string): Set<string> {
  let tenants = installedByRegistry.get(registry);
  if (!tenants) { tenants = new Map(); installedByRegistry.set(registry, tenants); }
  let ids = tenants.get(tenantId);
  if (!ids) { ids = new Set(); tenants.set(tenantId, ids); }
  return ids;
}
function hasGovernedMetadata(metadata: Record<string, unknown>): boolean {
  return ["identityId", "revision", "digest"].some(key => Object.hasOwn(metadata, key));
}
function evictInstalled(registry: PersonaRegistry, tenantId: string): void {
  const ids = installedIds(registry, tenantId);
  // Governed metadata must never fall back to a disk profile after loss of
  // its installed instance. Also evict installed legacy rows we observed.
  for (const entry of registry.list(tenantId)) {
    if (ids.has(entry.persona.id) || hasGovernedMetadata(entry.persona.metadata))
      registry.remove(tenantId, entry.persona.id);
  }
}
function parseInstalledPersona(row: InstalledPersonaRecord) {
  const persona = agentPersonaSchema.safeParse(row.persona);
  if (!persona.success) throw Error("PERSONA_INSTANCE_SCHEMA_INVALID");
  if (!row.tenantId || row.personaId !== persona.data.id || row.id !== row.tenantId + ":" + row.personaId)
    throw Error("PERSONA_INSTANCE_SCOPE_INVALID");
  const activation = activationSchema.safeParse(row.activation);
  if (!activation.success || (activation.data.enabled ? !activation.data.owners.length : activation.data.owners.length > 0 || activation.data.sopIds.length > 0) ||
      new Set(activation.data.owners).size !== activation.data.owners.length || new Set(activation.data.sopIds).size !== activation.data.sopIds.length)
    throw Error("PERSONA_ACTIVATION_INVALID");
  const stats = agentStatsSchema.safeParse(row.stats);
  return { persona: persona.data, activation: activation.data, stats: stats.success ? stats.data : agentStatsSchema.parse({ archetype: "assistant", status: "idle" }) };
}
function registerInstalledPersona(registry: PersonaRegistry, row: InstalledPersonaRecord): string | undefined {
  try {
    const parsed = parseInstalledPersona(row);
    installedIds(registry, row.tenantId).add(row.personaId);
    registry.register(row.tenantId, parsed.persona, registry.get(row.tenantId, row.personaId)?.stats ?? parsed.stats, parsed.activation);
    return undefined;
  } catch (error) { return error instanceof Error ? error.message : "PERSONA_INSTANCE_INVALID"; }
}

export async function refreshInstalledPersona(
  registry: PersonaRegistry,
  db: Store,
  tenantId: string,
  personaId: string,
): Promise<void> {
  const scope = currentTenantScope();
  if (!tenantId || (scope && scope.tenantId !== tenantId)) throw Error("PERSONA_INSTANCE_SCOPE_INVALID");
  installedIds(registry, tenantId).add(personaId);
  try {
  await db.transaction(async (tx) => {
    // Serialize refreshes with activation and publication for this tenant.
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["actor-publication:" + tenantId]);
    const id = tenantId + ":" + personaId;
    const row = await tx.get<InstalledPersonaRecord>("system", "persona-instances", id);
    if (!row || row.id !== id || row.tenantId !== tenantId || row.personaId !== personaId) {
      throw new Error("PERSONA_INSTANCE_SCOPE_INVALID");
    }
    const error = registerInstalledPersona(registry, row);
    if (error) throw new Error(error);
  });
  } catch (error) {
    registry.remove(tenantId, personaId);
    throw error;
  }
}

export function clientsDirFrom(dataDir: string): string {
  // CLIENTS_DIR_ENV_HONORED_V1 - app.ts ya lee AGENTE_CLIENTS_DIR, pero este
  // helper lo ignoraba: en produccion el bootstrap del kernel seguia buscando
  // /clientes (raiz de la imagen, inexistente) aunque la variable estuviera
  // puesta. Sin la variable se mantiene el layout de desarrollo
  // (DATA_DIR=.agente -> <repo>/clientes).
  return process.env.AGENTE_CLIENTS_DIR ?? join(dataDir, "..", "clientes");
}
/**
 * Reconcile a process-local projection from the authoritative installed rows.
 * Events are notifications, not permission or a complete snapshot: publication
 * may precede activation, and retention can remove a previously seen event.
 * Keep the bus argument for existing composition; no second journal/cursor.
 */
export function createPersonaActivationReconciler(
  registry: PersonaRegistry,
  db: Store,
  _bus: Pick<import("../engine/events/bus.ts").EventBus, "replayTenant">,
): (tenantId: string) => Promise<void> {
  const running = new Map<string, Promise<void>>();
  return async (tenantId) => {
    const scope = currentTenantScope();
    if (!tenantId || (scope && scope.tenantId !== tenantId)) throw Error("PERSONA_INSTANCE_SCOPE_INVALID");
    const existing = running.get(tenantId);
    const reconcile = async () => {
      try {
        await db.transaction(async (tx) => {
          // Same lock as publication, activation and direct refresh. Read
          // only this tenant; check physical id as well as the JSON binding.
          await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["actor-publication:" + tenantId]);
          const limit = 1000;
          const rows = await tx.select<{ id: string; data: InstalledPersonaRecord }>(
            `SELECT id,data FROM records WHERE owner='system' AND kind='persona-instances'
              AND (data->>'tenantId'=$1 OR left(id,length($1::text)+1)=$1||':')
              ORDER BY id LIMIT $2`, [tenantId, limit + 1]);
          if (rows.length > limit) throw Error("PERSONA_SNAPSHOT_LIMIT");
          const next = new Set<string>();
          const parsed = rows.map(({id, data}) => {
            if (!data || data.tenantId !== tenantId || data.id !== id || next.has(data.personaId))
              throw Error("PERSONA_INSTANCE_SCOPE_INVALID");
            const value = parseInstalledPersona(data);
            next.add(data.personaId);
            return value;
          });
          // Validate the entire bounded snapshot before mutating the cache.
          const previous = installedIds(registry, tenantId);
          for (const entry of registry.list(tenantId)) {
            if (!next.has(entry.persona.id) &&
                (previous.has(entry.persona.id) || hasGovernedMetadata(entry.persona.metadata)))
              registry.remove(tenantId, entry.persona.id);
          }
          for (const value of parsed) {
            previous.add(value.persona.id);
            registry.register(tenantId, value.persona,
              registry.get(tenantId, value.persona.id)?.stats ?? value.stats, value.activation);
          }
          // Track the present snapshot; removed entries are already evicted.
          installedByRegistry.get(registry)!.set(tenantId, next);
        });
      } catch (error) {
        // Unknown/failed read or commit must not preserve enabled stale cache.
        evictInstalled(registry, tenantId);
        throw error;
      }
    };
    // A transaction can already hold actor-publication's SQL lock from a
    // previous check. Waiting on another connection here would keep that
    // connection and the current transaction waiting for each other.
    if (db.inTransaction) return reconcile();
    // A later request must read again, not inherit a snapshot taken before
    // that request was admitted. Serialize only within this registry/tenant.
    const pending: Promise<void> = (existing ? existing.catch(() => {}).then(reconcile) : reconcile())
      .finally(() => { if (running.get(tenantId) === pending) running.delete(tenantId); });
    running.set(tenantId, pending);
    return pending;
  };
}
