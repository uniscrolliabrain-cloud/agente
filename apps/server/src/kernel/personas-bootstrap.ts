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

function registerInstalledPersona(registry: PersonaRegistry, row: InstalledPersonaRecord): string | undefined {
  const persona = agentPersonaSchema.safeParse(row.persona);
  if (!persona.success) return `${row.id}: ${persona.error.issues[0]?.message ?? "persona invalida"}`;
  if (!row.tenantId || row.personaId !== persona.data.id || row.id !== row.tenantId + ":" + row.personaId) {
    return "PERSONA_INSTANCE_SCOPE_INVALID";
  }
  const activation = activationSchema.safeParse(row.activation);
  if (!activation.success || (activation.data.enabled ? !activation.data.owners.length : activation.data.owners.length > 0 || activation.data.sopIds.length > 0) || new Set(activation.data.owners).size !== activation.data.owners.length || new Set(activation.data.sopIds).size !== activation.data.sopIds.length) {
    return "PERSONA_ACTIVATION_INVALID";
  }
  const stats = agentStatsSchema.safeParse(row.stats);
  registry.register(
    row.tenantId,
    persona.data,
    registry.get(row.tenantId, row.personaId)?.stats ??
      (stats.success ? stats.data : agentStatsSchema.parse({ archetype: "assistant", status: "idle" })),
    activation.data,
  );

}

export async function refreshInstalledPersona(
  registry: PersonaRegistry,
  db: Store,
  tenantId: string,
  personaId: string,
): Promise<void> {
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
/** Reconcile from the shared journal before serving a tenant's persona views. */
export function createPersonaActivationReconciler(
  registry: PersonaRegistry,
  db: Store,
  bus: Pick<import("../engine/events/bus.ts").EventBus, "replayTenant">,
): (tenantId: string) => Promise<void> {
  const cursors = new Map<string, string>();
  const running = new Map<string, Promise<void>>();
  return async (tenantId) => {
    const existing = running.get(tenantId);
    if (existing) return existing;
    const replay = async () => {
      const limit = 200;
      while (true) {
        const sinceId = cursors.get(tenantId);
        let count: number;
        try {
          count = await bus.replayTenant(tenantId, {
            type: "actor.activation.changed", limit, ...(sinceId ? { sinceId } : {}),
          }, async (event) => {
            await refreshInstalledPersona(registry, db, tenantId, event.source.id);
            cursors.set(tenantId, event.id);
          });
        } catch (error) {
          if (!sinceId || !(error instanceof Error) || error.message !== `EVENT_CURSOR_NOT_FOUND: ${sinceId}`) {
            throw error;
          }
          cursors.delete(tenantId);
          continue;
        }
        if (count < limit) return;
      }
    };
    const pending = replay().finally(() => running.delete(tenantId));
    running.set(tenantId, pending);
    return pending;
  };
}
