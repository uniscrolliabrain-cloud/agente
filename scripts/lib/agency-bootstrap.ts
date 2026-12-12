// AGENCY_BOOTSTRAP_V1 - alta idempotente del tenant de la agencia (fase 1).
//
// El dogfooding necesita que el tenant `agntia` exista con datos reales de la
// empresa: quien es, que vende, a quien, a que precio, con que tono y con que
// limites. Eso son memorias del tenant (las lee el kernel en cada turno) mas un
// schema de negocio para las consultas de las SOPs.
//
// Reglas que este modulo respeta:
//   - Todo se escribe con el prefijo de tenant (`<tenantId>:<owner>`), igual que
//     una peticion HTTP. Nunca en "default": el bug que estamos cerrando es
//     precisamente datos de empresa cayendo en el tenant por defecto.
//   - Idempotente: los ids de memoria son estables y se saltan si ya existen;
//     el registry conserva el createdAt original.
//   - No crea usuarios. El owner tiene que existir ya (admin:create o primer
//     login con Supabase). Sin owner no hay donde escribir.

import type { Store } from "../../apps/server/src/db.ts";
import { normalizeCompanySchema } from "../../apps/server/src/engine/business/company-schema-normalization.ts";
import { readCompanySchema } from "../../apps/server/src/engine/business/company-schema-store.ts";
import { withTenantRls } from "../../apps/server/src/db-rls.ts";
import { TenantScopedStore } from "../../apps/server/src/db-tenant.ts";
import { TenantService } from "../../apps/server/src/engine/tenant.ts";
import type { Config } from "../../apps/server/src/config.ts";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { SOP } from "../../packages/domain/src/sop.ts";
import {
  agentPersonaSchema,
  agentStatsSchema,
  type AgentPersona,
} from "../../packages/domain/src/agent-persona.ts";
import type { PersonaActivation } from "../../apps/server/src/engine/agents/personas/registry.ts";
import { publishProfileFact } from "../../apps/server/src/engine/memory.ts";
import { parseVerticalSliceBundle, type VerticalSliceBundle } from "./vertical-slice-bundle.ts";

export interface AgencyPricingTier {
  name: string;
  price: string;
  includes?: string;
}

export interface AgencyProfile {
  tenantId: string;
  displayName: string;
  domain?: string;
  offer?: string;
  icp?: string;
  pricing?: AgencyPricingTier[];
  tone?: string;
  boundaries?: string[];
  /**
   * BUSINESS_SCHEMA_PER_COMPANY_V1 - entidades y relaciones propias de la
   * empresa (una academia no tiene leads ni discovery calls). Sin esto se usa
   * el schema de agencia.
   */
  businessSchema?: {
    entities: Array<{ type: string; label: string; icon?: string; fields: Array<Record<string, unknown>> }>;
    relations?: Array<Record<string, unknown>>;
  };
  /** Filas de business-records opcionales (pipeline real del dogfooding). */
  pipeline?: Array<Record<string, unknown> & { id: string; type?: string }>;
}

export interface BootstrapAction {
  kind:
    | "tenant-registry"
    | "membership"
    | "memory"
    | "business-schema"
    | "business-record"
    | "sop"
    | "persona";
  id: string;
  action: "created" | "updated" | "skipped";
}

export interface BootstrapOptions {
  preservePrimaryMembership?: boolean;
  /** SOPs de la agencia. Sin esto el tenant queda con perfil pero sin operativa. */
  sops?: SOP[];
  /** Reescribe las SOPs existentes (por defecto se saltan: pueden estar editadas a mano). */
  overwriteSops?: boolean;
  /** BUNDLE_BOOTSTRAP_V1 - bundle versionado del que sale el alta (campaña 07). */
  bundle?: VerticalSliceBundle;
  /**
   * BOOTSTRAP_PERSONAS_V1 - profesionales de la empresa sin bundle: cada uno con
   * sus SOPs y el owner como unica persona a la que sirve. Si ya existe una
   * activacion editada, se conserva.
   */
  personas?: Array<{ persona: AgentPersona; sopIds: string[] }>;
  /**
   * BOOTSTRAP_MEMBERS_V1 - el resto de humanos de la empresa. Solo se les pone
   * esta empresa por defecto si todavia no tienen ninguna.
   */
  members?: Array<{ userId: string; role: "admin" | "member" }>;
  /** Email del owner: queda en el registro como adminEmail. */
  ownerEmail?: string;
  /**
   * PROVISION_INCOMPLETE_V1 - estado visible del tenant durante un alta por
   * pasos (campaña 08): el instalador lo deja `incomplete` mientras aplica y lo
   * cierra a `complete`. Sin esto, un alta a medias parece terminada.
   */
  status?: "incomplete" | "complete";
}

export interface BootstrapResult {
  tenantId: string;
  owner: string;
  actions: BootstrapAction[];
}

function companySchema(profile: AgencyProfile) {
  if (!profile.businessSchema) return agencySchema(profile.tenantId);
  return {
    id: "default",
    tenantId: profile.tenantId,
    entities: profile.businessSchema.entities,
    relations: profile.businessSchema.relations ?? [],
    updatedAt: new Date().toISOString(),
  };
}

/** Schema de negocio de una agencia: lo que las SOPs consultan con query_business. */
function agencySchema(tenantId: string) {
  const now = new Date().toISOString();
  return {
    id: "default",
    tenantId,
    entities: [
      {
        type: "lead",
        label: "Lead",
        fields: [
          { name: "name", label: "Negocio", type: "string", required: true },
          { name: "sector", label: "Sector", type: "string", required: false },
          { name: "city", label: "Ciudad", type: "string", required: false },
          { name: "domain", label: "Web", type: "string", required: false },
          { name: "email", label: "Email", type: "string", required: false },
          { name: "phone", label: "Telefono", type: "string", required: false },
          { name: "source", label: "Origen", type: "string", required: false },
          // DOGFOODING_PIPELINE_STATES_V1 - estados de la estrategia comercial:
          // identificado, evidencia, contacto-permitido, diagnostico, propuesta,
          // aceptado, implementacion, validacion, seguimiento, cerrado, descartado.
          { name: "status", label: "Estado", type: "string", required: false },
          { name: "finding", label: "Hallazgo principal", type: "string", required: false },
          { name: "service_id", label: "Intervencion recomendada", type: "string", required: false },
          { name: "contact_basis", label: "Base legal del contacto", type: "string", required: false },
          { name: "next_action", label: "Siguiente paso", type: "string", required: false },
          { name: "value", label: "Valor estimado", type: "number", required: false },
        ],
      },
      {
        type: "client",
        label: "Cliente",
        fields: [
          { name: "name", label: "Negocio", type: "string", required: true },
          { name: "email", label: "Email", type: "string", required: false },
          { name: "status", label: "Estado", type: "string", required: false },
          { name: "monthly_fee", label: "Importe contratado", type: "number", required: false },
          { name: "since", label: "Cliente desde", type: "string", required: false },
        ],
      },
      {
        type: "invoice",
        label: "Factura",
        fields: [
          { name: "client_id", label: "Cliente", type: "string", required: true },
          { name: "amount", label: "Importe", type: "number", required: true },
          { name: "status", label: "Estado", type: "string", required: false },
          { name: "month", label: "Mes", type: "string", required: false },
        ],
      },
      {
        type: "call",
        label: "Discovery call",
        fields: [
          { name: "lead_id", label: "Lead", type: "string", required: true },
          { name: "scheduled_at", label: "Fecha", type: "string", required: true },
          { name: "outcome", label: "Resultado", type: "string", required: false },
        ],
      },
    ],
    relations: [
      { type: "has_invoice", label: "Tiene factura", fromType: "client", toType: "invoice", cardinality: "one-to-many" },
      { type: "converted_to", label: "Convertido en", fromType: "lead", toType: "client", cardinality: "one-to-one" },
      { type: "booked_call", label: "Cita agendada", fromType: "lead", toType: "call", cardinality: "one-to-many" },
    ],
    updatedAt: now,
  };
}

/** Memorias del perfil. Ids estables: volver a ejecutar no duplica nada. */
function profileMemories(profile: AgencyProfile): Array<{ id: string; text: string }> {
  const rows: Array<{ id: string; text: string }> = [];
  if (profile.offer) rows.push({ id: "agencia-oferta", text: `Que vendemos: ${profile.offer}` });
  if (profile.icp) rows.push({ id: "agencia-icp", text: `A quien vendemos: ${profile.icp}` });
  if (profile.pricing?.length) {
    const tiers = profile.pricing
      .map((tier) => `${tier.name} ${tier.price}${tier.includes ? ` (${tier.includes})` : ""}`)
      .join("; ");
    rows.push({ id: "agencia-precios", text: `Precios y paquetes: ${tiers}` });
  }
  if (profile.tone) rows.push({ id: "agencia-tono", text: `Tono de comunicacion: ${profile.tone}` });
  if (profile.boundaries?.length) {
    rows.push({ id: "agencia-limites", text: `Limites: ${profile.boundaries.join(" ")}` });
  }
  if (profile.domain) rows.push({ id: "agencia-dominio", text: `Dominio publico: ${profile.domain}` });
  return rows;
}

export async function bootstrapAgency(
  db: Store,
  config: Config,
  owner: string,
  profile: AgencyProfile,
  options: BootstrapOptions = {},
): Promise<BootstrapResult> {
  return db.transaction(tx => bootstrapAgencyLocked(tx, config, owner, profile, options));
}

async function bootstrapAgencyLocked(db: Store, config: Config, owner: string, profile: AgencyProfile, options: BootstrapOptions): Promise<BootstrapResult> {
  if (!/^[a-z0-9-]{1,64}$/.test(profile.tenantId)) {
    throw new Error(`tenantId invalido: ${profile.tenantId}`);
  }
  if (!owner.trim()) throw new Error("owner vacio: no hay usuario donde escribir el tenant");

  // BUNDLE_BOOTSTRAP_V1 - si viene bundle, se valida antes de escribir nada y
  // el registro del tenant deja constancia de plantilla y versión.
  let bundleMeta: { templateId: string; bundleVersion: number; operationKey: string } | undefined;
  if (options.bundle) {
    const parsed = parseVerticalSliceBundle(options.bundle);
    if (!parsed.ok) {
      throw new Error(
        `bundle invalido: ${parsed.errors.map((issue) => `${issue.code}: ${issue.message}`).join("; ")}`,
      );
    }
    if (parsed.bundle.template.slug !== profile.tenantId) {
      throw new Error(
        `BUNDLE_TENANT_DIVERGENTE: el bundle es ${parsed.bundle.template.slug} y el alta es ${profile.tenantId}`,
      );
    }
    bundleMeta = {
      templateId: parsed.bundle.template.id,
      bundleVersion: parsed.bundle.version,
      operationKey: parsed.bundle.operationKey,
    };
  }

  const actions: BootstrapAction[] = [];
  const tenantId = profile.tenantId;
  const scoped = new TenantScopedStore(db, async () => tenantId);
  const tenants = new TenantService(db, config);

  // A20 PS3: never silently adopt or overwrite an existing legacy schema.
  const currentSchema = await readCompanySchema(db, tenantId);
  // COMPANY_SCHEMA_BOOTSTRAP_NORMALIZATION_V1: validate before materializing any records.
  const proposedSchema = currentSchema ? normalizeCompanySchema(currentSchema, tenantId) : normalizeCompanySchema(companySchema(profile), tenantId);
  if (!currentSchema) {
    const legacyOwner = await scoped.get(owner, "business-schemas", "default");
    const legacyTenant = await withTenantRls(db, tenantId, () => db.get(tenantId, "business-schemas", "default"));
    if (legacyOwner || legacyTenant) throw Error("COMPANY_SCHEMA_LEGACY_ADOPTION_REQUIRED");
  }

  // 1) Registro de tenants (el que lista /api/admin/tenants).
  const registryId = tenantId;
  const registry = await db.get<{ createdAt?: string; adminUserId?: string; adminEmail?: string }>(
    "system",
    "tenant-membership",
    registryId,
  );
  // BOOTSTRAP_REGISTRY_OWNER_V1 - el login canonico y Agntia Code exigen que el
  // registro nombre a su owner. Un owner ya registrado no se reasigna.
  if (registry?.adminUserId && registry.adminUserId !== owner) {
    throw new Error(`TENANT_OWNER_CONFLICT: ${tenantId} ya pertenece a otro owner`);
  }
  // BOOTSTRAP_REGISTRY_PRESERVE_V1 (core-12 PS-01, I30): do not discard operator-owned metadata.
  await db.put("system", "tenant-membership", {
    ...registry,
    id: registryId,
    tenantId,
    displayName: profile.displayName,
    adminUserId: owner,
    ...(options.ownerEmail ?? registry?.adminEmail
      ? { adminEmail: (options.ownerEmail ?? registry?.adminEmail)!.toLowerCase() }
      : {}),
    ...(profile.domain ? { domain: profile.domain } : {}),
    createdAt: registry?.createdAt ?? new Date().toISOString(),
    ...(bundleMeta ?? {}),
    ...(options.status ? { status: options.status } : {}),
    createdBy: "bootstrap-agency",
  });
  actions.push({ kind: "tenant-registry", id: registryId, action: registry ? "updated" : "created" });

  // 2) Membership del owner: la unica (id="default") y la lista de empresas.
  if (!options.preservePrimaryMembership) await tenants.setMembership(owner, tenantId);
  await tenants.addMembership(owner, tenantId, "owner");
  actions.push({ kind: "membership", id: `${tenantId}:${owner}`, action: "updated" });
  for (const member of options.members ?? []) {
    if (member.userId === owner) continue;
    await tenants.addMembership(member.userId, tenantId, member.role);
    const primary = await db.get<{ tenantId?: string }>(member.userId, "tenant-membership", "default");
    if (!primary?.tenantId) await tenants.setMembership(member.userId, tenantId);
    actions.push({ kind: "membership", id: `${tenantId}:${member.userId}`, action: "updated" });
  }

  // 3) Perfil como memorias del tenant.
  const now = new Date().toISOString();
  for (const memory of profileMemories(profile)) {
    const existing = await scoped.get(owner, "memories", memory.id);
    if (existing) {
      actions.push({ kind: "memory", id: memory.id, action: "skipped" });
      continue;
    }
    await scoped.put(owner, "memories", {
      id: memory.id,
      text: memory.text,
      source: "bootstrap-agency",
      category: "empresa",
      tags: ["perfil", "empresa"],
      createdAt: now,
    });
    actions.push({ kind: "memory", id: memory.id, action: "created" });
  }

  // 3b) MEMORY_PROFILE_FACTS_V1 (campana 10) - el perfil tambien se publica
  // como hechos versionados con su origen. Se siembran en el scope de cada
  // humano de la empresa (el instalador completa los demas): asi dos personas
  // de A comparten el hecho y B no lo ve.
  if (options.bundle) {
    await seedProfileFacts({
      db,
      tenantId,
      owners: [owner],
      profile,
      version: options.bundle.version,
      origin: options.bundle.template.id,
    });
  }

  // 4) A20 PS3: one company-wide schema; rebootstrap preserves reviewed data.
  const insertedSchema = currentSchema ? null : await withTenantRls(db, tenantId, () =>
    db.insertIfAbsent(tenantId + ":" + tenantId, "business-schemas", proposedSchema));
  actions.push({ kind: "business-schema", id: "default", action: insertedSchema ? "created" : "skipped" });

  // 5) Pipeline real, solo si el perfil lo trae (vacio en fase 1).
  for (const row of profile.pipeline ?? []) {
    if (!row.id) throw new Error("pipeline: cada fila necesita id");
    const existing = await scoped.get(owner, "business-records", row.id);
    // BOOTSTRAP_PIPELINE_SEED_ONLY_V1 (core-12 PS-02, I39): never overwrite live records.
    const inserted = existing ? null : await scoped.insertIfAbsent(owner, "business-records", row);
    actions.push({ kind: "business-record", id: row.id, action: inserted ? "created" : "skipped" });
  }

  // 6) SOPs. Se saltan si ya existen: una SOP editada desde el panel no debe
  // volver al borrador del repo por relanzar el bootstrap.
  for (const sop of options.sops ?? []) {
    const existing = await scoped.get(owner, "sops", sop.id);
    if (existing && !options.overwriteSops) {
      actions.push({ kind: "sop", id: sop.id, action: "skipped" });
      continue;
    }
    await scoped.put(owner, "sops", {
      ...sop,
      createdAt: (existing as { createdAt?: string } | null)?.createdAt ?? sop.createdAt ?? now,
      updatedAt: now,
    });
    actions.push({ kind: "sop", id: sop.id, action: existing ? "updated" : "created" });
  }

  // 7) PERSONA_INSTANCES_V1 (campana 09): la compilacion de personas de la
  // plantilla queda ligada a ESTA empresa, con las SOPs que trae el bundle.
  // Legacy provisioning can bind the owner it just installed. Existing-owner
  // provisioning leaves new personas disabled until a separate activation.
  // BOOTSTRAP_GOVERNED_PERSONA_GUARD_V1 (core-12 PS-03, I41): both seed paths respect publication ownership.
  if (options.bundle || options.personas?.length) await db.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["actor-publication:" + tenantId]);
  const governed = async (instanceId: string, existing: { persona?: { metadata?: { identityId?: string } } } | null) => {
    if (existing?.persona?.metadata?.identityId) return true;
    const rows = await db.rawQuery<{ id: string }>("SELECT id FROM records WHERE owner=$1 AND kind=$2 AND data->>'instanceId'=$3 LIMIT 1", [tenantId, "actor-publications", instanceId]);
    return rows.length > 0;
  };
  if (options.bundle) {
    const templatePersonas = await loadTemplatePersonas();
    const sopIds = [...new Set(options.bundle.automations.map((automation) => automation.sopId))];
    for (const persona of templatePersonas) {
      const instanceId = `${tenantId}:${persona.id}`;
      const existing = await db.get<{ createdAt?: string; activation?: PersonaActivation; persona?: { metadata?: { identityId?: string } } }>(
        "system",
        "persona-instances",
        instanceId,
      );
      if (await governed(instanceId, existing)) {
        actions.push({ kind: "persona", id: instanceId, action: "skipped" });
        continue;
      }
      const owners = existing?.activation?.owners ?? (options.preservePrimaryMembership ? [] : [owner]);
      const enabled = (existing?.activation?.enabled ?? persona.metadata.enabled !== false) && owners.length > 0;
      await db.put("system", "persona-instances", {
        id: instanceId,
        tenantId,
        personaId: persona.id,
        persona,
        stats: agentStatsSchema.parse({ archetype: "assistant", status: "idle" }),
        activation: {
          enabled,
          sopIds: enabled ? sopIds : [],
          owners: enabled ? owners : [],
        } satisfies PersonaActivation,
        ...(bundleMeta ?? {}),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      });
      actions.push({ kind: "persona", id: instanceId, action: existing ? "updated" : "created" });
    }
  }

  for (const { persona: raw, sopIds } of options.personas ?? []) {
    const persona = agentPersonaSchema.parse(raw);
    const instanceId = `${tenantId}:${persona.id}`;
    const existing = await db.get<{ createdAt?: string; activation?: PersonaActivation; persona?: { metadata?: { identityId?: string } } }>(
      "system",
      "persona-instances",
      instanceId,
    );
    if (await governed(instanceId, existing)) {
      actions.push({ kind: "persona", id: instanceId, action: "skipped" });
      continue;
    }
    const activation: PersonaActivation = existing?.activation ?? { enabled: true, sopIds, owners: [owner] };
    await db.put("system", "persona-instances", {
      id: instanceId,
      tenantId,
      personaId: persona.id,
      persona,
      stats: agentStatsSchema.parse({ archetype: "assistant", status: "idle" }),
      activation,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    actions.push({ kind: "persona", id: instanceId, action: existing ? "updated" : "created" });
  }

  return { tenantId, owner, actions };
}

// SEED_PROFILE_FACTS_V1 (campana 10) - publica el perfil como hechos
// versionados en el scope de cada humano indicado. Se puede repetir: la misma
// version con el mismo valor no escribe nada.
export async function seedProfileFacts(seed: {
  db: Store;
  tenantId: string;
  owners: string[];
  profile: AgencyProfile;
  version: number;
  origin: string;
}): Promise<number> {
  const facts: Array<{ key: string; value: string }> = [
    { key: "nombre", value: seed.profile.displayName },
    ...(seed.profile.offer ? [{ key: "oferta", value: seed.profile.offer }] : []),
    ...(seed.profile.tone ? [{ key: "tono", value: seed.profile.tone }] : []),
    ...(seed.profile.icp ? [{ key: "icp", value: seed.profile.icp }] : []),
  ];
  let published = 0;
  for (const human of seed.owners) {
    for (const fact of facts) {
      await publishProfileFact(seed.db, `${seed.tenantId}:${human}`, {
        key: fact.key,
        value: fact.value,
        version: seed.version,
        origin: seed.origin,
        source: `${seed.tenantId}/${seed.origin}`,
      });
      published += 1;
    }
  }
  return published;
}

// PERSONA_TEMPLATE_COMPILE_V1 - la plantilla es la fuente de las personas; si
// un JSON no valida el alta falla en claro en vez de instalar media empresa.
async function loadTemplatePersonas(): Promise<AgentPersona[]> {
  const dir = fileURLToPath(new URL("../../clientes/_template/personas/", import.meta.url));
  const entries = await readdir(dir).catch(() => [] as string[]);
  const personas: AgentPersona[] = [];
  for (const entry of entries.sort()) {
    const raw = await readFile(`${dir}/${entry}/persona.json`, "utf8").catch(() => null);
    if (!raw) continue;
    const parsed = agentPersonaSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      throw new Error(
        `persona de plantilla invalida (${entry}): ${parsed.error.issues[0]?.message ?? "unknown"}`,
      );
    }
    personas.push(parsed.data);
  }
  return personas;
}
