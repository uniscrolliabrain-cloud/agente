// PERSONAS_REGISTRY_V1 - registro en memoria de personas por tenant.
//
// Estructura:
//   Map<tenantId, Map<personaId, { persona, stats }>>
//
// Es un cache de lectura. Se carga al arrancar el server desde disco
// (bootstrap.ts). Si el owner edita una persona, se recarga (endpoint
// en Macro D).

import type {
  AgentPersona,
  AgentStats,
} from "../../../../../../packages/domain/src/agent-persona.ts";
import type {
  Flow,
  FlowRelation,
} from "../../../../../../packages/domain/src/flow.ts";

import { withWorkName } from "./work-name.ts";

interface RegisteredPersona {
  persona: AgentPersona;
  stats: AgentStats;
  flow?: import("../../../../../../packages/domain/src/flow.ts").Flow;
  activation: PersonaActivation;
}

// PERSONAS_INSTANCES_V1 - una persona cargada para una empresa concreta no es
// solo su JSON: lleva la activacion que el owner decidio y los humanos y SOPs
// que la pueden poner a trabajar (campana 09).
export interface PersonaActivation {
  /** El owner puede apagar una persona sin borrar su definicion. */
  enabled: boolean;
  /** SOPs asignadas a la empresa donde esta persona puede intervenir. */
  sopIds: string[];
  /** User ids humanos con membership en la empresa. Vacio = no puede trabajar. */
  owners: string[];
}

export type PersonaWorkBlock =
  | "persona_desconocida"
  | "persona_deshabilitada"
  | "sin_humano"
  | "sin_sop";

export interface PersonaWorkDecision {
  allowed: boolean;
  reason?: PersonaWorkBlock;
}

export class PersonaRegistry {
  private readonly byTenant = new Map<string, Map<string, RegisteredPersona>>();
  constructor(private readonly actors?: import("../../actors/service.ts").ActorService) {}

  register(
    tenantId: string,
    persona: AgentPersona,
    stats: AgentStats,
    activation?: Partial<PersonaActivation>,
  ): void {
    let tenantMap = this.byTenant.get(tenantId);
    if (!tenantMap) {
      tenantMap = new Map();
      this.byTenant.set(tenantId, tenantMap);
    }
    const peers: FlowRelation[] = persona.peers.map((p) => ({
      actorId: p,
      personaId: p,
      kind: "agent",
      role: "agent",
      tenantId,
    }));
    const flow: Flow | undefined = peers.length > 0 ? { peers } : undefined;
    // PERSONA_ACTIVATION_V1 - sin activacion explicita manda el propio JSON
    // (`metadata.enabled`); una persona sin humanos asignados no trabaja igual.
    const resolved: PersonaActivation = {
      enabled: activation?.enabled ?? persona.metadata.enabled !== false,
      sopIds: [...(activation?.sopIds ?? [])],
      owners: [...(activation?.owners ?? [])],
    };
    tenantMap.set(persona.id, structuredClone({ persona: withWorkName(persona), stats, activation: resolved, ...(flow ? { flow } : {}) }));
  }

  /** Enumerate only the metadata needed to evict stale installed entries. */
  installedCandidates(tenantId: string): {id:string; governed:boolean}[] {
    return Array.from(this.byTenant.get(tenantId)?.values() ?? [], entry => ({
      id: entry.persona.id,
      governed: ["identityId", "revision", "digest"].some(key => Object.hasOwn(entry.persona.metadata,key)),
    }));
  }

  /** Exact installed identity binding; display names and legacy aliases are not evidence. */
  resolveIdentity(tenantId: string, identityId: string, expected?: { revision: number; digest: string }): RegisteredPersona | undefined {
    // Inspect private entries without cloning every unrelated profile.
    let entry: RegisteredPersona | undefined;
    for (const candidate of this.byTenant.get(tenantId)?.values() ?? []) {
      if (candidate.persona.metadata.identityId !== identityId) continue;
      if (entry) throw new Error("ACTOR_IDENTITY_AMBIGUOUS");
      entry = candidate;
    }
    if (!entry) return undefined;
    const { revision, digest } = entry.persona.metadata;
    if (typeof revision !== "number" || !Number.isSafeInteger(revision) || revision < 1 ||
        typeof digest !== "string" || !/^[a-f0-9]{64}$/.test(digest)) {
      throw new Error("ACTOR_IDENTITY_PROVENANCE_INVALID");
    }
    if (expected && (revision !== expected.revision || digest !== expected.digest)) throw new Error("ACTOR_IDENTITY_REVISION_MISMATCH");
    return structuredClone(entry);
  }

  /** Descriptive instance reference only; cache presence is not durable publication
   * or permission evidence. Consumers must revalidate through native governed reads.
   */
  describeIdentityInstance(tenantId: string, identityId: string, expected: { revision: number; digest: string }) {
    if (!tenantId || tenantId === "system" || tenantId.includes(":")) throw Error("ACTOR_INSTANCE_SCOPE");
    const entry = this.resolveIdentity(tenantId, identityId, expected);
    if (!entry) return undefined;
    return Object.freeze({
      tenantId, identityId, personaId: entry.persona.id,
      revision: expected.revision, manifestDigest: expected.digest,
      cachedEnabled: entry.activation.enabled,
      authority: "none" as const, evidence: "registry-cache" as const,
    });
  }

  activation(tenantId: string, personaId: string): PersonaActivation | undefined {
    const activation = this.byTenant.get(tenantId)?.get(personaId)?.activation;
    return activation && structuredClone(activation);
  }

  // PERSONAS_CAN_START_WORK_V1 - interseccion humano/agente/SOP/tenant:
  // la persona existe en ESTA empresa, esta encendida, hay un humano de la
  // empresa detras y la SOP esta asignada al tenant.
  canStartWork(
    tenantId: string,
    personaId: string,
    work: { owner: string; sopId?: string },
  ): PersonaWorkDecision {
    const entry = this.byTenant.get(tenantId)?.get(personaId);
    if (!entry) return { allowed: false, reason: "persona_desconocida" };
    if (!entry.activation.enabled) return { allowed: false, reason: "persona_deshabilitada" };
    // A direct personaId lookup must not bypass an ambiguous governed identity.
    // Legacy personas without identity metadata keep their existing path.
    if (Object.hasOwn(entry.persona.metadata, "identityId")) {
      const { identityId } = entry.persona.metadata;
      try {
        if (typeof identityId !== "string" || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(identityId) ||
            this.resolveIdentity(tenantId, identityId)?.persona.id !== entry.persona.id)
          return { allowed: false, reason: "persona_deshabilitada" };
      } catch {
        return { allowed: false, reason: "persona_deshabilitada" };
      }
    }
    if (!entry.activation.owners.includes(work.owner)) return { allowed: false, reason: "sin_humano" };
    if (work.sopId && !entry.activation.sopIds.includes(work.sopId)) {
      return { allowed: false, reason: "sin_sop" };
    }
    return { allowed: true };
  }

  get(tenantId: string, personaId: string): RegisteredPersona | undefined {
    const entry = this.byTenant.get(tenantId)?.get(personaId);
    return entry && structuredClone(entry);
  }

  // PERSONAS_REGISTRY_TENANT_INDEX_V1
  list(tenantId: string): RegisteredPersona[] {
    const tenantMap = this.byTenant.get(tenantId);
    if (!tenantMap) return [];
    return [...tenantMap.values()].map(entry => structuredClone(entry));
  }

  has(tenantId: string, personaId: string): boolean {
    return this.byTenant.get(tenantId)?.has(personaId) ?? false;
  }

  updateStats(tenantId: string, personaId: string, stats: AgentStats): boolean {
    const entry = this.byTenant.get(tenantId)?.get(personaId);
    if (!entry) return false;
    entry.stats = structuredClone(stats);
    return true;
  }

  /** Evict a stale installed identity without affecting other tenant personas. */
  remove(tenantId: string, personaId: string): void {
    this.byTenant.get(tenantId)?.delete(personaId);
  }

  clear(): void {
    this.byTenant.clear();
  }

  clearTenant(tenantId: string): void {
    this.byTenant.delete(tenantId);
  }
}