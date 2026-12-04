// VERTICAL_SLICE_PROVISION_V1 - instalador reanudable del vertical slice.
//
// Por que existe: `bootstrapAgency` siembra perfil y SOPs, y `provision-agntia`
// crea el owner, pero no habia nadie que uniera las dos cosas con una clave de
// operacion. Sin esa clave, un fallo a mitad del alta dejaba un tenant a medias
// y reintentar duplicaba usuarios. Este modulo:
//
//   1. Reserva la instalacion ANTES de escribir datos de empresa: el registro
//      `system/vertical-slice-installations/<operationKey>` queda en
//      `incomplete` con su reservationId. Si la clave ya pertenece a otro
//      tenant, no se toca nada (nunca se reasigna una empresa a otra plantilla).
//   2. Aplica por pasos (`tenant` -> `actors` -> `complete`) y persiste cada
//      paso al terminar. Reanudar solo ejecuta lo que falta.
//   3. Crea el owner de la cuenta y una cuenta por persona del bundle: tres
//      actores por empresa, seis para A/B.
//   4. `check` emite el informe de estado y deja las credenciales Google como
//      consentimiento pendiente del operador: la conexion se referencia, no se
//      instala.
//
// Uso:
//   DATABASE_URL=... pnpm provision:slice plan  --bundle clientes/x/vertical-slice.json
//   DATABASE_URL=... pnpm provision:slice apply --bundle ... --owner owner@empresa.test
//   DATABASE_URL=... pnpm provision:slice check --bundle ...

import { z } from "zod";
import { agentPersonaSchema } from "../packages/domain/src/agent-persona.ts";
import { publishActorIdentity } from "./lib/viva-actor-publication.ts";
import { compileActor, canonical, sha256, type ReadComponent, type ReadActorSource } from "../packages/domain/src/actors/compiler.ts";
import { actorImportRequestSchema } from "../packages/domain/src/actors/manifest.ts";
import { randomBytes, randomUUID } from "node:crypto";
import { open } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Config } from "../apps/server/src/config.ts";
import { createStore, type Store } from "../apps/server/src/db.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { publishTenantDomain } from "./lib/viva-domain-publication.ts";
import { compileTenantDomain } from "./lib/viva-domain-plan.ts";
import { preflightExistingOwner } from "./lib/viva-owner-preflight.ts";
import { UserService } from "../apps/server/src/users.ts";
import type { SOP } from "../packages/domain/src/sop.ts";
import { bootstrapAgency } from "./lib/agency-bootstrap.ts";
import {
  bundleToAgencyProfile,
  normalizeCompanyName,
  parseVerticalSliceBundle,
  planVerticalSlice,
  type BundlePlan,
  type VerticalSliceBundle,
} from "./lib/vertical-slice-bundle.ts";

const actorActivationStateSchema=z.object({enabled:z.boolean(),owners:z.array(z.string().min(1)).max(100),sopIds:z.array(z.string().min(1)).max(100)}).strict();

export const PROVISION_COLLECTION = "vertical-slice-installations";

export const PROVISION_STEPS = ["tenant", "actors", "complete"] as const;
export type ProvisionStep = (typeof PROVISION_STEPS)[number];

export interface InstallationActor {
  personId: string;
  name: string;
  email: string;
  userId: string;
  role: "owner" | "admin" | "member";
}

export interface InstallationRecord {
  id: string;
  operationKey: string;
  templateId: string;
  slug: string;
  tenantId: string;
  displayName: string;
  version: number;
  zone: string;
  status: "incomplete" | "complete";
  bundleDigest?: string;
  domainPublication?: { version: number; digest: string };
  actorPublicationIds?: string[];
  /** Pasos terminados: es el diario que permite reanudar sin repetir. */
  steps: Partial<Record<ProvisionStep, boolean>>;
  actors: InstallationActor[];
  /** Se relee tras la reserva: si no coincide, otro proceso la gano. */
  reservationId: string;
  error?: string;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface ProvisionOptions {
  /** Usuario existente que sera owner de la empresa. */
  owner: string;
  existingOwnerEmail?: string;
  domainPublication?: { input: unknown; approvedDigest: string; ports: Parameters<typeof publishTenantDomain>[3] };
  actorPublications?: { approvals: Readonly<Record<string,string>>; assertApproved: Parameters<typeof publishActorIdentity>[2] };
  actorCandidates?: readonly { manifest: unknown; request: unknown; read: ReadComponent; readSource: ReadActorSource }[];
  personaAssignments?: Readonly<Record<string, readonly string[]>>;
  sops?: SOP[];
  /** Inyeccion de fallo para probar la reanudacion (no se usa en produccion). */
  failAt?: ProvisionStep;
  /** Operaciones que el operador edito a mano: el plan las salta. */
  customized?: string[];
}

export interface ProvisionResult {
  record: InstallationRecord;
  /** true si la instalacion ya existia y solo se completo lo que faltaba. */
  resumed: boolean;
  actorsCreated: number;
}

export interface ProvisionCheck {
  ok: boolean;
  operationKey: string;
  tenantId: string;
  status: InstallationRecord["status"] | "missing";
  version: number | null;
  actors: InstallationActor[];
  incompleteSteps: ProvisionStep[];
  pendingConsent: Array<{ id: string; provider: string }>;
  problems: string[];
}

function nowIso(): string {
  return new Date().toISOString();
}

/** `system` es el owner de los registros de plataforma (igual que el registry). */
export function readInstallation(db: Store, operationKey: string): Promise<InstallationRecord | null> {
  return db.get<InstallationRecord>("system", PROVISION_COLLECTION, operationKey);
}

function highestRole(roles: string[]): InstallationActor["role"] {
  if (roles.includes("owner")) return "owner";
  if (roles.includes("admin")) return "admin";
  return "member";
}

/** Template updates cannot implicitly change the installed human access roster. */
function assertInstalledRoster(bundle: VerticalSliceBundle, actors: InstallationActor[], owner: string): void {
  const owners = actors.filter(actor => actor.personId === "owner");
  if (owners.length !== 1 || owners[0]?.userId !== owner ||
      actors.length !== bundle.persons.length + 1 ||
      new Set(actors.map(actor => actor.personId)).size !== actors.length ||
      new Set(actors.map(actor => actor.userId)).size !== actors.length)
    throw Error("AGNTES_MEMBERSHIP_RECONCILIATION_REQUIRED");
  const byPerson = new Map(actors.map(actor => [actor.personId, actor]));
  for (const person of bundle.persons) {
    const installed = byPerson.get(person.id);
    const role = highestRole(bundle.memberships.filter(m => m.personId === person.id).map(m => m.role));
    if (!installed || !person.email?.trim() ||
        installed.email.trim().toLowerCase() !== person.email.trim().toLowerCase() ||
        installed.role !== role)
      throw Error("AGNTES_MEMBERSHIP_RECONCILIATION_REQUIRED");
  }
}

async function readClaimedNames(db: Store): Promise<Record<string, string>> {
  const installations = await db.list<InstallationRecord>("system", PROVISION_COLLECTION);
  const claimed: Record<string, string> = Object.create(null);
  for (const installation of installations) {
    if (!installation?.displayName) continue;
    const name = normalizeCompanyName(installation.displayName);
    if (Object.hasOwn(claimed, name) && claimed[name] !== installation.templateId)
      throw Error("VIVA_COMPANY_NAME_CLAIM_CONFLICT");
    claimed[name] = installation.templateId;
  }
  return claimed;
}

/**
 * VERTICAL_SLICE_PROVISION_PLAN_V1 - plan sin escrituras. Reutiliza el plan puro
 * de la campana 07 con la foto real del deployment (registry + instalaciones).
 */
export async function planProvision(
  db: Store,
  input: unknown,
  options: { customized?: string[] } = {},
): Promise<BundlePlan> {
  const parsed = parseVerticalSliceBundle(input);
  if (!parsed.ok) {
    throw new Error(`bundle invalido: ${parsed.errors.map((issue) => `${issue.code}: ${issue.message}`).join("; ")}`);
  }
  const bundle = parsed.bundle;
  const registry = await db
    .get<{ templateId?: string; bundleVersion?: number; displayName?: string; status?: string }>(
      "system",
      "tenant-membership",
      bundle.template.slug,
    )
    ;
  return planVerticalSlice(bundle, {
    ...(registry?.templateId ? { templateId: registry.templateId } : {}),
    ...(typeof registry?.bundleVersion === "number" ? { version: registry.bundleVersion } : {}),
    ...(registry?.displayName ? { displayName: registry.displayName } : {}),
    claimedNames: await readClaimedNames(db),
    ...(options.customized ? { customized: options.customized } : {}),
  });
}

/** Cuentas + memberships de las personas del bundle. Idempotente por email. */
async function ensureActors(
  db: Store,
  config: Config,
  bundle: VerticalSliceBundle,
  owner: string,
  previous: InstallationActor[],
  preservePrimary = false,
): Promise<{ actors: InstallationActor[]; created: number }> {
  const users = new UserService(db);
  const tenants = new TenantService(db, config);
  const tenantId = bundle.template.slug;
  const known = new Map(previous.map((actor) => [actor.personId, actor]));
  const actors: InstallationActor[] = [];
  let created = 0;

  // El owner de la cuenta es el primer actor de la empresa.
  const ownerUser = await db
    .get<{ id: string; data: { email?: string; name?: string; active?: boolean } }>("system", "users", owner)
    ;
  if (!ownerUser) throw new Error(`ACTOR_OWNER_AUSENTE: no existe el usuario ${owner}`);
  if (!preservePrimary) await tenants.setMembership(owner, tenantId);
  await tenants.addMembership(owner, tenantId, "owner");
  actors.push({
    personId: "owner",
    name: ownerUser.data?.name ?? ownerUser.data?.email ?? owner,
    email: ownerUser.data?.email ?? "",
    userId: owner,
    role: "owner",
  });

  const roleByPerson = new Map<string, string[]>();
  for (const membership of bundle.memberships) {
    roleByPerson.set(membership.personId, [...(roleByPerson.get(membership.personId) ?? []), membership.role]);
  }

  for (const person of [...bundle.persons].sort((a, b) => a.id.localeCompare(b.id))) {
    if (!person.email?.trim()) {
      throw new Error(`ACTOR_SIN_EMAIL: la persona ${person.id} necesita email para tener cuenta`);
    }
    const email = person.email.toLowerCase().trim();
    const role = highestRole(roleByPerson.get(person.id) ?? []);
    const cached = known.get(person.id);
    if (cached && cached.email.trim().toLowerCase() !== email) throw Error("VIVA_ACTOR_EMAIL_CHANGED");
    let user = cached ? await db.get<{ id: string; data?: { email?: string; active?: boolean } }>("system", "users", cached.userId) : null;
    if (cached && (!user || user.data?.email?.trim().toLowerCase() !== email || user.data?.active !== true)) throw Error("VIVA_ACTOR_IDENTITY_CHANGED");
    if (!user) user = await users.getByEmail(email);
    if (user?.id === owner) throw Error("VIVA_ACTOR_OWNER_COLLISION");
    if (!user) {
      user = await users.create({
        email,
        name: person.name,
        // Igual que el alta del owner: la identidad la da el proveedor social.
        password: randomBytes(32).toString("base64url"),
        role: preservePrimary ? "user" : role === "member" ? "user" : "admin",
        authProviderId: `vertical-slice:${email}`,
      });
      created++;
    }
    await tenants.addMembership(user.id, tenantId, role);
    if (role === "owner" && !preservePrimary) await tenants.setMembership(user.id, tenantId);
    actors.push({ personId: person.id, name: person.name, email, userId: user.id, role });
  }

  // Un usuario repetido en el bundle no debe aparecer dos veces como actor.
  const deduped = new Map<string, InstallationActor>();
  for (const actor of actors) deduped.set(actor.userId, actor);
  return { actors: [...deduped.values()], created };
}

/**
 * VERTICAL_SLICE_PROVISION_APPLY_V1 - reserva, aplica por pasos y deja diario.
 * Reanudable: un fallo a mitad no se arregla reescribiendo, se continua desde el
 * ultimo paso terminado.
 */
// PERSONA_OWNERS_V1 (campana 09) - la persona instalada solo inicia trabajo si
// detras hay un humano con membership en la empresa. El alta acaba de crear
// esas cuentas, asi que aqui se enlazan con la activacion ya escrita por el
// bootstrap. Reaplicar con los mismos actores no vuelve a escribir.
async function attachPersonaOwners(
  db: Store,
  tenantId: string,
  actors: InstallationActor[],
  assignments?: Readonly<Record<string, readonly string[]>>,
): Promise<void> {
  await db.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["actor-publication:" + tenantId]);
  const publications = await db.list<{instanceId: string; tenantId: string}>(tenantId, "actor-publications");
  const governed = new Set(publications.map(publication => {
    if (publication.tenantId !== tenantId || !publication.instanceId.startsWith(`${tenantId}:`)) throw Error("VIVA_ACTOR_PUBLICATION_SCOPE");
    return publication.instanceId;
  }));
  const rows = await db.list<{
    id: string;
    persona?: { metadata?: { identityId?: string } };
    activation?: { enabled?: boolean; sopIds?: string[]; owners?: string[] };
  }>("system", "persona-instances");
  const scoped = rows.filter(row => row.id.startsWith(`${tenantId}:`));
  const byPerson = new Map(actors.map(actor => [actor.personId, actor.userId]));
  if (assignments) {
    const ids = new Set(scoped.map(row => row.id.slice(tenantId.length + 1)));
    for (const [personaId, people] of Object.entries(assignments)) {
      if (!ids.has(personaId) || !Array.isArray(people) || people.some(id => !byPerson.has(id))) throw Error("VIVA_PERSONA_ASSIGNMENT_INVALID");
    }
  }
  for (const row of scoped) {
    const activation = row.activation ?? {};
    const personaId = row.id.slice(tenantId.length + 1);
    if (assignments && !Object.hasOwn(assignments, personaId)) continue;
    if (governed.has(row.id) || row.persona?.metadata?.identityId) {
      if (assignments && Object.hasOwn(assignments, personaId)) throw Error("VIVA_GOVERNED_ACTOR_ASSIGNMENT_REQUIRED");
      continue;
    }
    const assigned = assignments
      ? [...new Set(assignments[personaId]!.map((id) => byPerson.get(id)!))].sort()
      : actors.map((actor) => actor.userId);
    const enabled = (activation.enabled ?? true) && assigned.length > 0;
    const owners = enabled ? assigned : [];
    const sopIds = enabled ? activation.sopIds ?? [] : [];
    if (
      activation.enabled === enabled &&
      JSON.stringify(activation.owners) === JSON.stringify(owners) &&
      JSON.stringify(activation.sopIds) === JSON.stringify(sopIds)
    ) continue;
    await db.put("system", "persona-instances", {
      ...row,
      activation: { enabled, sopIds, owners },
    });
  }
}

export async function applyProvision(
  db: Store,
  config: Config,
  input: unknown,
  options: ProvisionOptions,
): Promise<ProvisionResult> {
  const parsed = parseVerticalSliceBundle(input);
  if (!parsed.ok) {
    throw new Error(`bundle invalido: ${parsed.errors.map((issue) => `${issue.code}: ${issue.message}`).join("; ")}`);
  }
  const bundle = parsed.bundle;
  return db.transaction(async tx => {
    await tx.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", ["vertical-slice:global"]);
    return applyProvisionLocked(tx, config, bundle, options);
  });
}

async function applyProvisionLocked(
  db: Store, config: Config, bundle: VerticalSliceBundle, options: ProvisionOptions,
): Promise<ProvisionResult> {
  if (!options.owner?.trim()) throw new Error("owner vacio: no hay usuario donde escribir la empresa");

  if (bundle.installationMode === "existing-owner" && !options.existingOwnerEmail) throw Error("VIVA_EXISTING_OWNER_REQUIRED");
  if (options.existingOwnerEmail) {
    if (bundle.persons.some(person => person.email?.trim().toLowerCase() === options.existingOwnerEmail!.trim().toLowerCase())) throw Error("VIVA_OWNER_DUPLICATED_IN_PERSONS");
    await preflightExistingOwner(db, { email: options.existingOwnerEmail, expectedUserId: options.owner, tenantId: bundle.template.slug });
    const registry = await db.get<{operationKey?: string; templateId?: string}>("system", "tenant-membership", bundle.template.slug);
    if (registry && (registry.operationKey !== bundle.operationKey || registry.templateId !== bundle.template.id)) throw Error("VIVA_TENANT_PROVENANCE_CONFLICT");
  }
  const competing = await db.rawQuery<{id:string}>("SELECT id FROM records WHERE owner=$1 AND kind=$2 AND data->>'tenantId'=$3 AND id<>$4 LIMIT 1", ["system", PROVISION_COLLECTION, bundle.template.slug, bundle.operationKey]);
  if (competing.length) throw Error("VIVA_TENANT_INSTALLATION_CONFLICT");
  const existing = await readInstallation(db, bundle.operationKey);
  if (existing && existing.slug !== bundle.template.slug) {
    throw new Error(
      `RESERVA_CONFLICTO: la clave ${bundle.operationKey} ya pertenece a ${existing.slug}, no a ${bundle.template.slug}`,
    );
  }
  if (existing && (existing.templateId !== bundle.template.id || existing.tenantId !== bundle.template.slug ||
      existing.actors.some(actor => actor.personId === "owner" && actor.userId !== options.owner)))
    throw Error("VIVA_INSTALLATION_IDENTITY_CONFLICT");
  if (existing && existing.version > bundle.version) {
    throw new Error(`BUNDLE_OBSOLETO: la instalacion esta en v${existing.version} y el bundle es v${bundle.version}`);
  }
  if (existing?.steps.actors || existing?.status === "complete") {
    assertInstalledRoster(bundle, existing.actors, options.owner);
  }
  const bundleDigest = sha256(canonical(JSON.parse(JSON.stringify(bundle))));
  if (existing?.bundleDigest && existing.version === bundle.version && existing.bundleDigest !== bundleDigest)
    throw Error("AGNTES_BUNDLE_VERSION_CONTENT_CONFLICT");
  // Nombre reclamado por otra plantilla: se rechaza, jamas se reasigna.
  const claimed = await readClaimedNames(db);
  const ownerOfName = claimed[normalizeCompanyName(bundle.profile.displayName)];
  if (ownerOfName && ownerOfName !== bundle.template.id) {
    throw new Error(`NOMBRE_DUPLICADO: ${bundle.profile.displayName} ya pertenece a la plantilla ${ownerOfName}`);
  }

  const tenantId = bundle.template.slug;
  const reservationId = existing?.reservationId ?? `res_${randomUUID()}`;
  // Una version nueva reabre los pasos que dependen del bundle (perfil y
  // cierre). Las cuentas ya creadas se conservan: no se recrean identidades.
  const versionChanged = Boolean(existing && existing.version !== bundle.version);
  const baseSteps: InstallationRecord["steps"] = versionChanged
    ? { ...(existing?.steps ?? {}), tenant: false, complete: false }
    : existing?.steps ?? {};
  let record: InstallationRecord =
    existing ??
    {
      id: bundle.operationKey,
      operationKey: bundle.operationKey,
      templateId: bundle.template.id,
      slug: tenantId,
      tenantId,
      displayName: bundle.profile.displayName,
      version: bundle.version,
      zone: bundle.zone,
      status: "incomplete",
      steps: baseSteps,
      actors: [],
      reservationId,
      startedAt: nowIso(),
      updatedAt: nowIso(),
    };

  if (versionChanged) record = { ...record, steps: baseSteps };

  const save = async (patch: Partial<InstallationRecord>) => {
    record = { ...record, ...patch, updatedAt: nowIso() };
    await db.put("system", PROVISION_COLLECTION, record);
  };

  // 1) Reserva: primero la clave, despues cualquier dato de empresa. Reaplicar
  //    una instalacion ya cerrada no la vuelve a dejar incompleta.
  if (!existing && !await db.insertIfAbsent("system", PROVISION_COLLECTION, record)) throw Error("RESERVA_CONFLICTO");
  await save({
    status: versionChanged || !existing || existing.status !== "complete" ? "incomplete" : "complete",
    reservationId,
    version: bundle.version,
    // Legacy records without a digest cannot prove historical content. Do not backfill on replay.
    ...(!existing || versionChanged ? { bundleDigest } : {}),
  });
  const reserved = await readInstallation(db, bundle.operationKey);
  if (!reserved || reserved.reservationId !== reservationId) {
    throw new Error(`RESERVA_PERDIDA: otro proceso se quedo con ${bundle.operationKey}`);
  }

  const maybeFail = async (step: ProvisionStep) => {
    if (options.failAt !== step) return;
    await save({ error: `fallo inyectado tras ${step}` });
    throw new Error(`FALLO_INYECTADO: ${step}`);
  };
  const markDone = async (step: ProvisionStep, patch: Partial<InstallationRecord> = {}) => {
    await save({ steps: { ...record.steps, [step]: true }, ...patch });
    await maybeFail(step);
  };

  // Un nombre ya renombrado a mano por el operador se conserva al reaplicar.
  const currentRegistry = await db
    .get<{ displayName?: string; createdAt?: string; templateId?: string; bundleVersion?: number }>(
      "system",
      "tenant-membership",
      tenantId,
    )
    ;
  const displayName = currentRegistry?.displayName?.trim() || bundle.profile.displayName;

  // 2) Tenant + perfil + SOPs (bootstrap idempotente, marcado incompleto).
  if (!record.steps.tenant) {
    const profile = { ...bundleToAgencyProfile(bundle), displayName };
    await bootstrapAgency(db, config, options.owner, profile, {
      preservePrimaryMembership: Boolean(options.existingOwnerEmail),
      ...(options.sops ? { sops: options.sops } : {}),
      bundle,
      status: "incomplete",
    });
    await markDone("tenant", { displayName });
  }

  // 3) Actores: owner de la cuenta + una cuenta por persona.
  let actorsCreated = 0;
  if (!record.steps.actors) {
    const ensured = await ensureActors(db, config, bundle, options.owner, record.actors, Boolean(options.existingOwnerEmail));
    actorsCreated = ensured.created;
    await markDone("actors", { actors: ensured.actors });
  }
  // PERSONA_OWNERS_V1 (campana 09): una persona instalada solo puede iniciar
  // trabajo si detras hay un humano de la empresa. El alta acaba de crearlos.
  await attachPersonaOwners(db, tenantId, record.actors, options.existingOwnerEmail ? options.personaAssignments ?? bundle.personaAssignments ?? {} : options.personaAssignments ?? bundle.personaAssignments);

  // Stage reviewed actor plans, never activate or overwrite installed personas.
  if (options.actorCandidates) {
    if (options.actorCandidates.length > 100) throw Error("VIVA_ACTOR_CANDIDATE_LIMIT");
    const identities = new Set<string>();
    const personas = new Set<string>();
    for (const candidate of options.actorCandidates) {
      const request = actorImportRequestSchema.parse(candidate.request);
      if (request.tenantId !== tenantId || identities.has(request.identityId) || personas.has(request.personaId))
        throw Error("VIVA_ACTOR_CANDIDATE_SCOPE_OR_DUPLICATE");
      identities.add(request.identityId);
      personas.add(request.personaId);
      const plan = await compileActor(candidate.manifest, request, candidate.read, candidate.readSource);
      const id = sha256(canonical([request.identityId, request.revision, request.digest, request.personaId]));
      const staged = { id, tenantId, operationKey: bundle.operationKey, plan };
      await db.insertIfAbsent(tenantId, "actor-import-plans", staged);
      const stored = await db.get<typeof staged>(tenantId, "actor-import-plans", id);
      if (!stored || canonical(stored) !== canonical(staged)) throw Error("VIVA_ACTOR_IMPORT_PLAN_CONFLICT");
    }
  }

  if (options.actorPublications) {
    if (!options.actorCandidates?.length) throw Error("VIVA_ACTOR_PUBLICATION_CANDIDATES_REQUIRED");
    const { approvals, assertApproved } = options.actorPublications;
    const requests = options.actorCandidates.map(candidate => actorImportRequestSchema.parse(candidate.request));
    const expected = new Set(requests.map(request => request.identityId));
    if (Object.keys(approvals).length !== expected.size ||
        Object.keys(approvals).some(key => !expected.has(key))) throw Error("VIVA_ACTOR_APPROVAL_SET_MISMATCH");
    const publicationIds: string[] = [];
    for (const candidate of options.actorCandidates) {
      const request = actorImportRequestSchema.parse(candidate.request);
      const approvalId = Object.hasOwn(approvals,request.identityId) ? approvals[request.identityId] : undefined;
      if (!approvalId?.trim()) throw Error("VIVA_ACTOR_APPROVAL_REQUIRED");
      const publication = await publishActorIdentity(db,{...candidate,approvalId,operationKey:bundle.operationKey},assertApproved);
      publicationIds.push(publication.id);
    }
    const merged = [...new Set([...(record.actorPublicationIds ?? []), ...publicationIds])].sort();
    await save({actorPublicationIds:merged});
  }
  // Serialize retained-state verification with activation, even on reinstall without candidates.
  await db.rawQuery("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", ["actor-publication:"+tenantId]);
  // Validate every retained publication, including when adding new candidates.
  const retainedIds=record.actorPublicationIds ?? [];
  if(new Set(retainedIds).size!==retainedIds.length || retainedIds.some(id=>!/^[a-f0-9]{64}$/.test(id)))
    throw Error("VIVA_ACTOR_PUBLICATION_INVALID");
  for (const id of record.actorPublicationIds ?? []) {
    const publication = await db.get<{id:string;tenantId:string;instanceId:string;manifestDigest:string;approvalId:string;approvalDigest:string;authority:string;state:string}>(tenantId,"actor-publications",id);
    if (!publication || publication.id!==id || publication.tenantId!==tenantId ||
        !publication.instanceId.startsWith(tenantId+":") || publication.authority!=="none" ||
        publication.state!=="disabled" || !publication.approvalId?.trim() ||
        !/^[a-f0-9]{64}$/.test(publication.approvalDigest) || !/^[a-f0-9]{64}$/.test(publication.manifestDigest))
      throw Error("VIVA_ACTOR_PUBLICATION_INVALID");
    const instance = await db.get<{id:string;tenantId:string;personaId:string;persona:unknown;activation:unknown}>("system","persona-instances",publication.instanceId);
    if (!instance || instance.tenantId!==tenantId || instance.id!==publication.instanceId ||
        instance.id!==tenantId+":"+instance.personaId) throw Error("VIVA_ACTOR_INSTANCE_MISSING");
    const persona=agentPersonaSchema.parse(instance.persona);
    const activation=actorActivationStateSchema.parse(instance.activation);
    if (persona.id!==instance.personaId || persona.metadata.digest!==publication.manifestDigest ||
        typeof persona.metadata.identityId!=="string" || typeof persona.metadata.revision!=="number" ||
        sha256(canonical([persona.metadata.identityId,persona.metadata.revision,publication.manifestDigest,persona.id]))!==id)
      throw Error("VIVA_ACTOR_IDENTITY_DRIFT");
    if ((activation.enabled ? !activation.owners.length : activation.owners.length>0||activation.sopIds.length>0) ||
        new Set(activation.owners).size!==activation.owners.length || new Set(activation.sopIds).size!==activation.sopIds.length)
      throw Error("VIVA_ACTOR_ACTIVATION_DRIFT");
    const head = await db.get<{ id: string; revision: number; stateDigest: string; receiptId?: string }>(
      tenantId, "actor-activation-heads", id,
    );
    if (head && (head.id !== id || !Number.isSafeInteger(head.revision) || head.revision < 1 ||
        head.stateDigest !== sha256(canonical(activation)))) throw Error("VIVA_ACTOR_ACTIVATION_HEAD_DRIFT");
    if ((!head && activation.enabled) || (head && (typeof head.receiptId!=="string" || !/^[a-f0-9]{64}$/.test(head.receiptId))))
      throw Error("VIVA_ACTOR_ACTIVATION_HEAD_DRIFT");
    if (head && head.receiptId !== undefined) {
      const receipt = await db.get<{
        id: string; tenantId: string; publicationId: string; personaId: string; manifestDigest: string;
        approvalId: string; approvalDigest: string; previousDigest: string; revision: number; activation: unknown;
      }>(tenantId, "actor-activation-receipts", head.receiptId);
      if (!receipt || receipt.id !== head.receiptId || receipt.tenantId !== tenantId ||
          receipt.publicationId !== id || receipt.personaId !== persona.id ||
          receipt.manifestDigest !== publication.manifestDigest || receipt.revision !== head.revision ||
          typeof receipt.approvalId !== "string" || !receipt.approvalId ||
          !/^[a-f0-9]{64}$/.test(receipt.previousDigest) ||
          receipt.id !== sha256(canonical(["actor-activation", tenantId, receipt.approvalId])) ||
          canonical(receipt.activation ?? null) !== canonical(activation) ||
          receipt.approvalDigest !== sha256(canonical({
            purpose: "actor-activation", publicationId: id, manifestDigest: receipt.manifestDigest,
            previousDigest: receipt.previousDigest, revision: head.revision - 1, activation,
          }))) throw Error("VIVA_ACTOR_ACTIVATION_RECEIPT_DRIFT");
    }
    const context=await db.get<{id:string;tenantId:string;personaId:string;identityId:string;revision:number;manifestDigest:string;publicationId:string;enabled:boolean}>(tenantId,"actor-professional-contexts",persona.id);
    if (!context || context.id!==persona.id || context.tenantId!==tenantId || context.personaId!==persona.id ||
        context.identityId!==persona.metadata.identityId || context.revision!==persona.metadata.revision ||
        context.manifestDigest!==publication.manifestDigest || context.publicationId!==id || context.enabled!==activation.enabled)
      throw Error("VIVA_ACTOR_CONTEXT_DRIFT");
  }

  // Domain publication is part of the same installation transaction.
  if (options.domainPublication) {
    const {input,approvedDigest,ports}=options.domainPublication;
    const plan=compileTenantDomain(input,await ports.registered());
    if(plan.tenantId!==tenantId || plan.ontology.version!==bundle.version || plan.digest!==approvedDigest)
      throw Error("VIVA_INSTALLATION_DOMAIN_MISMATCH");
    const published=await publishTenantDomain(db,input,approvedDigest,ports);
    await save({domainPublication:{version:published.version,digest:published.digest}});
  } else if (record.domainPublication || (bundle.installationMode==="existing-owner" && process.env.VIVA_DOMAIN_PUBLICATION_REQUIRED==="true")) {
    throw Error("VIVA_INSTALLATION_DOMAIN_REQUIRED");
  }

  // 4) Cierre: el registro del tenant y la instalacion dejan de estar incompletos.
  if (!record.steps.complete) {
    const registry = await db.get<Record<string, unknown>>("system", "tenant-membership", tenantId);
    if (registry) {
      await db.put("system", "tenant-membership", {
        ...registry,
        id: tenantId,
        status: "complete",
        bundleVersion: bundle.version,
        templateId: bundle.template.id,
        operationKey: bundle.operationKey,
        updatedAt: nowIso(),
      });
    }
    await markDone("complete", { status: "complete", version: bundle.version, completedAt: nowIso() });
  }

  // Un alta terminada no debe arrastrar el motivo de un fallo anterior.
  if (record.error) {
    const { error: _stale, ...rest } = record;
    record = { ...rest, updatedAt: nowIso() };
    await db.put("system", PROVISION_COLLECTION, record);
  }

  return {
    record,
    resumed: Boolean(existing?.status === "incomplete"),
    actorsCreated,
  };
}

/** VERTICAL_SLICE_PROVISION_CHECK_V1 - informe de estado, sin escribir nada. */
export async function checkProvision(
  db: Store,
  config: Config,
  input: unknown,
): Promise<ProvisionCheck> {
  const parsed = parseVerticalSliceBundle(input);
  if (!parsed.ok) {
    throw new Error(`bundle invalido: ${parsed.errors.map((issue) => `${issue.code}: ${issue.message}`).join("; ")}`);
  }
  const bundle = parsed.bundle;
  const tenantId = bundle.template.slug;
  const problems: string[] = [];
  const installation = await readInstallation(db, bundle.operationKey);
  const registry = await db
    .get<{ displayName?: string; status?: string; bundleVersion?: number; templateId?: string; operationKey?: string }>(
      "system",
      "tenant-membership",
      tenantId,
    )
    ;

  if (!installation) problems.push(`sin instalacion para ${bundle.operationKey}`);
  if (!registry) problems.push(`tenant ${tenantId} sin registrar`);
  if (installation && installation.slug !== tenantId) {
    problems.push(`la instalacion apunta a ${installation.slug}`);
  }
  if (installation && (installation.templateId !== bundle.template.id || installation.tenantId !== tenantId || installation.operationKey !== bundle.operationKey || installation.version !== bundle.version)) {
    problems.push("identidad o version de instalacion divergente");
  }
  if (registry && (registry.templateId !== bundle.template.id || registry.operationKey !== bundle.operationKey || registry.bundleVersion !== bundle.version)) {
    problems.push("procedencia del tenant divergente");
  }
  if (registry && registry.status !== "complete") {
    problems.push(`tenant en estado ${registry.status}`);
  }
  if (typeof registry?.bundleVersion === "number" && registry.bundleVersion !== bundle.version) {
    problems.push(`version del tenant v${registry.bundleVersion} != bundle v${bundle.version}`);
  }

  const actors = installation?.actors ?? [];
  const tenants = new TenantService(db, config);
  for (const actor of actors) {
    const memberships = await tenants.membershipsFor(actor.userId);
    const inTenant = memberships.find((membership) => membership.tenantId === tenantId);
    if (!inTenant) problems.push(`actor ${actor.email || actor.userId} sin membership en ${tenantId}`);
    else if (inTenant.role !== actor.role) {
      problems.push(`actor ${actor.email || actor.userId}: rol ${inTenant.role} != ${actor.role}`);
    }
  }
  if (actors.length !== bundle.persons.length + 1) {
    problems.push(`actores ${actors.length}, se esperan ${bundle.persons.length + 1} (owner + personas)`);
  }

  const incompleteSteps = PROVISION_STEPS.filter((step) => !installation?.steps?.[step]);
  if (installation?.status !== "complete" || incompleteSteps.length > 0) {
    problems.push(`instalacion ${installation?.status ?? "missing"}; faltan pasos: ${incompleteSteps.join(", ") || "-"}`);
  }

  return {
    ok: problems.length === 0,
    operationKey: bundle.operationKey,
    tenantId,
    status: installation?.status ?? "missing",
    version: typeof registry?.bundleVersion === "number" ? registry.bundleVersion : installation?.version ?? null,
    actors,
    incompleteSteps,
    pendingConsent: bundle.connections
      .filter((connection) => connection.kind === "oauth")
      .map((connection) => ({ id: connection.id, provider: connection.provider })),
    problems,
  };
}

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<void> {
  const command = process.argv[2];
  const bundlePath = arg("bundle");
  if (!command || !["plan", "apply", "check"].includes(command) || !bundlePath) {
    console.error(
      "Uso: provision-vertical-slice <plan|apply|check> --bundle clientes/<cliente>/vertical-slice.json [--owner email]",
    );
    process.exit(2);
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("Falta DATABASE_URL: el instalador escribe en la DB del deployment.");
    process.exit(2);
  }
  const file = await open(resolve(process.cwd(), bundlePath), "r");
  let input: unknown;
  try {
    const limit = 1024 * 1024;
    const buffer = Buffer.alloc(limit + 1);
    let bytes = 0;
    while (bytes < buffer.length) {
      const read = await file.read(buffer, bytes, buffer.length - bytes, null);
      if (read.bytesRead === 0) break;
      bytes += read.bytesRead;
    }
    if (bytes > limit) throw Error("Bundle exceeds 1 MiB limit");
    input = JSON.parse(buffer.subarray(0, bytes).toString("utf8"));
  } finally { await file.close(); }
  const db = await createStore({ databaseUrl });
  const config = {} as Config;
  try {
    if (command === "plan") {
      const plan = await planProvision(db, input);
      console.log(JSON.stringify(plan, null, 2));
      process.exit(plan.blocked ? 1 : 0);
      return;
    }
    const parsed = parseVerticalSliceBundle(input);
    if (!parsed.ok) {
      console.error(parsed.errors.map((issue) => `${issue.code}: ${issue.message}`).join("\n"));
      process.exit(1);
      return;
    }
    if (command === "check") {
      const report = await checkProvision(db, config, input);
      console.log(JSON.stringify(report, null, 2));
      process.exit(report.ok ? 0 : 1);
      return;
    }
    const ownerEmail = arg("owner");
    if (!ownerEmail) {
      console.error("Falta --owner: email del owner de la empresa.");
      process.exit(2);
    }
    const owner = await new UserService(db).getByEmail(ownerEmail);
    if (!owner) {
      console.error(`No existe el usuario ${ownerEmail}: crea el owner antes de aplicar.`);
      process.exit(1);
    }
    const expectedOwnerId = arg("existing-owner-id");
    if (expectedOwnerId !== undefined && expectedOwnerId !== owner.id) throw Error("VIVA_OWNER_IDENTITY_MISMATCH");
    const result = await applyProvision(db, config, input, { owner: owner.id,
      ...(expectedOwnerId ? { existingOwnerEmail: ownerEmail } : {}) });
    console.log(JSON.stringify({ ...result, record: { ...result.record, actors: result.record.actors } }, null, 2));
    console.log(
      `${result.resumed ? "Reanudada" : "Instalada"} ${result.record.slug} v${result.record.version}: ` +
        `${result.record.actors.length} actores.`,
    );
  } finally {
    await db.close();
  }
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (entry && import.meta.url === entry) {
  main().catch((error) => {
    console.error("Provision fallida:", error instanceof Error ? error.message : error);
    process.exit(1);
  });
}