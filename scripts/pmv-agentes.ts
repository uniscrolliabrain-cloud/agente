import { selectEnrollmentRoster } from "./lib/pmv-enrollment-roster.ts";
// PMV_AGENTES_V1 - los cinco profesionales digitales del founder sobre el runtime real.
//
// Uso:
//   pnpm pmv:agentes preparar            instala la empresa local y activa a los 5 (idempotente)
//   pnpm pmv:agentes chat [agente]       conversa por terminal (laia|marcos|pedro|antonio|juan|ana-publicista)
//   pnpm pmv:agentes probar              prueba automatica con modelo simulado (sin red)
//   Opcion --simulado en chat: responde un modelo local que describe lo que recibio.
//   pnpm pmv:agentes publicar --email <owner>[,<admin>...] --confirmo [--empresa=<slug>] [--tenant <tenant>]
//     publica y activa los 5 de la empresa en su tenant real (por defecto, el slug);
//     todos los emails quedan como owners de la activacion.
//   Opcion --empresa=<slug> (PMV_EMPRESA): agntia (por defecto) o cualquier carpeta de clientes/ con team.json.
//     Cada empresa tiene su tenant <slug>-pmv y su base local; el equipo sale de
//     clientes/<slug>/team.json (agntia usa founderDigitalPositions, como siempre).
//
// No es un runtime paralelo: usa el instalador (applyProvision), el compilador de
// actores, la publicacion VIVA, las rutas HTTP de aprobacion/activacion y
// CognitionV2Runtime.chat, igual que tests/viva-c10-positive-slice.test.ts.
// Las aprobaciones de publicacion son del operador local: ejecutar `preparar`
// es la decision del founder sobre su base de datos local. Nada de esto toca
// produccion ni concede permisos de ejecucion a los agentes.
import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { EventType, type BaseEvent, type Message, type RunAgentInput } from "@ag-ui/core";
import { createStore, type Store } from "../apps/server/src/db.ts";
import type { Config } from "../apps/server/src/config.ts";
import { UserService } from "../apps/server/src/users.ts";
import { TenantService } from "../apps/server/src/engine/tenant.ts";
import { runInTenantScope } from "../apps/server/src/tenant-scope.ts";
import { applyProvision } from "./provision-vertical-slice.ts";
import type { VerticalSliceBundle } from "./lib/vertical-slice-bundle.ts";
import { publishActorIdentity } from "./lib/viva-actor-publication.ts";
import { compileActor, canonical, sha256 } from "../packages/domain/src/actors/compiler.ts";
import { founderDigitalPositions } from "../packages/domain/src/actors/founder-organization.ts";
import { agentPersonaSchema, type AgentPersona } from "../packages/domain/src/agent-persona.ts";
import type { StreamingProvider as BaseStreamingProvider } from "../apps/server/src/engine/cognition/v2/provider.ts";
import type { SlowProvider } from "../apps/server/src/engine/cognition/v2/slow.ts";

type StreamingProvider = BaseStreamingProvider & Partial<SlowProvider>;

const ROOT = resolve(import.meta.dirname, "..");
// PMV_EMPRESAS_V1 - las tres empresas del founder pasan por el mismo arnes.
const EMPRESA = (process.argv.find(a => a.startsWith("--empresa="))?.slice(10) ?? process.env.PMV_EMPRESA ?? "agntia").trim();
/** Las empresas viven en clientes/; las de tests/empresas solo existen para probar que no se ven entre ellas. */
const companyDir = (slug: string) => existsSync(join(ROOT, "clientes", slug, "team.json")) ? `clientes/${slug}` : `tests/empresas/${slug}`;
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(EMPRESA) || !existsSync(join(ROOT, companyDir(EMPRESA), "team.json")))
  throw Error(`Empresa desconocida: ${EMPRESA} (no hay clientes/${EMPRESA}/team.json)`);
const FOUNDER = EMPRESA === "agntia";
const COMPANY_DIR = companyDir(EMPRESA);
const DATA = resolve(process.env.PMV_DATA_DIR ?? join(ROOT, ".agente", FOUNDER ? "pmv-agentes" : `pmv-agentes-${EMPRESA}`));
const STATE = join(DATA, "pmv.json");
const TENANT = process.env.PMV_TENANT ?? `${EMPRESA}-pmv`;
const OPERATION_KEY = FOUNDER ? "op_agntiapmvfounder01" : `op_${EMPRESA.replace(/-/g, "")}pmv01`;
const AGENCY = JSON.parse(readFileSync(join(ROOT, COMPANY_DIR, "agency.json"), "utf8")) as { displayName: string; offer: string; tone: string };

type Roster = { dir: string; folder: string; identityId: string; personaId: string; displayName: string };
const DISPLAY: Record<string, string> = { laia: "Laia", marcos: "Marcos", pedro: "Pedro", antonio: "Antonio", juan: "Juan", "ana-publicista": "Ana", carla: "Carla", lucas: "Gonzo" };
/** Equipo gobernado de una empresa. personaId = identityId, unico por empresa: nunca
 * "laia" o "marcos", que son las personas operativas de bootstrap:agency. */
export function rosterFor(empresa: string): Roster[] {
  const dir = companyDir(empresa);
  if (empresa === "agntia") return founderDigitalPositions.map(([, , identityId]) => {
    const folder = identityId === "agntia-juan-gestoria" ? "juan" : identityId.replace(/^agntia-/, "");
    return { dir, folder, identityId, personaId: identityId, displayName: DISPLAY[folder] ?? folder };
  });
  return (JSON.parse(readFileSync(join(ROOT, dir, "team.json"), "utf8")) as { personas: { id: string }[] }).personas.map(({ id }) => {
    const persona = JSON.parse(readFileSync(join(ROOT, dir, "personas", id, "persona.json"), "utf8")) as { displayName: string };
    return { dir, folder: id, identityId: `${empresa}-${id}`, personaId: `${empresa}-${id}`, displayName: persona.displayName };
  });
}
const roster = rosterFor(EMPRESA);
const LEAD = roster.find(r => r.folder === "laia") ?? roster[0]!;
const OUTSIDER = FOUNDER ? "agntia-ana" : `${EMPRESA}-intruso`;
const alias = (name: string) => roster.find(r => r.folder === name.toLowerCase() || r.personaId === name.toLowerCase());

interface PmvState {
  tenantId: string; email: string; password: string; ownerId: string; commit: string;
  agents: { folder: string; personaId: string; identityId: string; publicationId: string; activated: boolean }[];
}

function git(...args: string[]): Buffer {
  return execFileSync("git", args, { cwd: ROOT, maxBuffer: 4 * 1024 * 1024 });
}

function configFor(): Config {
  const port = Number(process.env.PMV_PORT ?? 8799);
  const publicUrl = `http://localhost:${port}`;
  return {
    mode: "sample", port, host: "127.0.0.1", publicUrl, dataDir: DATA, agentBackend: "sample",
    googleRedirectUri: `${publicUrl}/api/google/callback`, allowedOrigins: [], authProvider: "session",
    supabaseJwtAudience: "authenticated", authzEnabled: true, fieldClassificationEnabled: true,
    policyCacheTtlMs: 60_000, auditTrailEnabled: true, recordHistoryEnabled: false,
    whatsappMeta: { graphVersion: "v21.0" },
  } as Config;
}

function environment() {
  // Solo Cognition V2 para el tenant del PMV; sin workers, observer externo ni telemetria.
  Object.assign(process.env, {
    WORKSPACE_MODE: "sample", TASK_WORKER_ENABLED: "false", CAPABILITY_RUNNER_PROFILE: "governed_v2",
    COGNITION_V2_TENANTS: TENANT, OBSERVER_LLM_ENABLED: "false", AGENTE_OTEL_ENABLED: "false",
    AGENTE_SENTRY_ENABLED: "false", COPILOTKIT_TELEMETRY_DISABLED: "true",
  });
}

/** Fuente pinneada: el compilador exige bytes de un commit, no del arbol de trabajo. */
function pinnedSources(commit: string, r: Roster) {
  const base = `${r.dir}/personas/${r.folder}`;
  const paths = [`${base}/actor/identity.json`, `${base}/actor/professional.json`, `${base}/actor/cognition.json`];
  const dirty = execFileSync("git", ["status", "--porcelain", "--", ...paths], { cwd: ROOT }).toString().trim();
  if (dirty) throw Error(`Hay cambios sin commit en ${r.folder}: haz commit antes de preparar (la procedencia apunta a un commit).\n${dirty}`);
  const blobOf = (path: string) => git("rev-parse", `${commit}:${path}`).toString().trim();
  const bytesOf = (path: string) => git("cat-file", "blob", `${commit}:${path}`);
  return { base, paths, blobOf, bytesOf };
}

async function candidateFor(commit: string, r: Roster, tenantId = TENANT, operationKey = OPERATION_KEY) {
  const src = pinnedSources(commit, r);
  // Fuente propia del PMV: no se leen ni se tocan los persona.json operativos de la empresa.
  const files = new Map<string, Buffer>([
    ["identity.json", src.bytesOf(`${src.base}/actor/identity.json`)],
    ["professional.json", src.bytesOf(`${src.base}/actor/professional.json`)],
    ["cognition.json", src.bytesOf(`${src.base}/actor/cognition.json`)],
  ]);
  const manifest = {
    schemaVersion: "1.0", identityId: r.identityId, revision: 1, family: "agntia", status: "reviewed",
    displayName: r.displayName, aliases: [],
    provenance: src.paths.map(path => ({ path, commit, blob: src.blobOf(path) })),
    components: Object.fromEntries([...files].map(([path, bytes]) => [path.replace(".json", ""), { path, sha256: sha256(bytes) }])),
  };
  const request = { tenantId, identityId: r.identityId, personaId: r.personaId, revision: 1, digest: sha256(canonical(manifest)), assignments: [] };
  const read = async (path: string) => { const bytes = files.get(path); if (!bytes) throw Error("PMV_COMPONENT_MISSING"); return bytes; };
  const readSource = async (source: { path: string; commit: string }) => ({ blob: src.blobOf(source.path), bytes: git("cat-file", "blob", `${source.commit}:${source.path}`) });
  const plan = await compileActor(manifest, request, read, readSource);
  const publicationId = sha256(canonical([r.identityId, 1, request.digest, r.personaId]));
  const approvalId = `pmv-founder-publication:${r.personaId}`;
  const approvalDigest = sha256(canonical({ purpose: "actor-publication", operationKey, plan }));
  return { manifest, request, read, readSource, publicationId, approvalId, approvalDigest };
}

async function boot(db: Store, provider?: StreamingProvider) {
  const { createApp } = await import("../apps/server/src/app.ts");
  return createApp(db, configFor(), provider ? { cognitionProvider: provider } : {});
}

async function http(app: { request: (path: string, init: RequestInit) => Response | Promise<Response> }, token: string, path: string, method = "GET", body?: unknown) {
  const res = await app.request(path, { method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", "X-Tenant-Id": TENANT }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const json = await res.json().catch(() => ({}));
  if (res.status >= 400) throw Error(`${method} ${path} -> ${res.status} ${JSON.stringify(json).slice(0, 400)}`);
  return json as Record<string, any>;
}

async function login(app: Awaited<ReturnType<typeof boot>>["app"], state: PmvState) {
  const res = await app.request("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: state.email, password: state.password }) });
  if (res.status !== 200) throw Error("PMV_LOGIN_FAILED " + res.status);
  return ((await res.json()) as { token: string }).token;
}

async function loadState(): Promise<PmvState | null> {
  return existsSync(STATE) ? JSON.parse(await readFile(STATE, "utf8")) as PmvState : null;
}

export async function preparar(provider?: StreamingProvider) {
  environment();
  await mkdir(DATA, { recursive: true });
  const commit = git("rev-parse", "HEAD").toString().trim();
  const db = await createStore({ dataDir: join(DATA, "db") });
  let server: Awaited<ReturnType<typeof boot>> | undefined;
  try {
    let state = await loadState();
    const users = new UserService(db);
    if (!state) {
      const email = process.env.PMV_EMAIL ?? "founder@agntia.local";
      const password = randomBytes(18).toString("base64url");
      const owner = await users.create({ email, password, name: "Founder", role: "admin", authProviderId: "pmv-local:founder" });
      await new TenantService(db, configFor()).setMembership(owner.id, TENANT);
      state = { tenantId: TENANT, email, password, ownerId: owner.id, commit, agents: [] };
      await writeFile(STATE, JSON.stringify(state, null, 2), { mode: 0o600 });
    }
    if (state.agents.length && state.commit !== commit)
      console.log(`Aviso: los agentes se publicaron desde ${state.commit.slice(0, 8)}; HEAD es ${commit.slice(0, 8)}. Para republicar, borra ${DATA} y vuelve a preparar.`);
    const candidates = state.agents.length && state.commit !== commit ? null : await Promise.all(roster.map(r => candidateFor(commit, r)));
    if (candidates) {
      for (const c of candidates)
        await db.put("system", "pmv-founder-approvals", { id: c.approvalId, tenantId: TENANT, ownerId: state.ownerId, digest: c.approvalDigest, state: "approved", decidedAt: new Date().toISOString() });
      const verify = async (scope: { tenantId: string; approvalId: string; digest: string }) => {
        const row = await db.get<{ tenantId: string; ownerId: string; digest: string; state: string }>("system", "pmv-founder-approvals", scope.approvalId);
        if (!row || row.tenantId !== scope.tenantId || row.ownerId !== state!.ownerId || row.digest !== scope.digest || row.state !== "approved") throw Error("PMV_PUBLICATION_NOT_APPROVED");
      };
      const bundle: VerticalSliceBundle = {
        schema: "VERTICAL_SLICE_BUNDLE_V1", version: 1,
        template: { id: FOUNDER ? "tpl_agntiapmvfounder01" : `tpl_${EMPRESA.replace(/-/g, "")}pmv01`, slug: TENANT, name: `${AGENCY.displayName} (PMV)` },
        operationKey: OPERATION_KEY, zone: "eu-west",
        profile: { displayName: AGENCY.displayName, offer: AGENCY.offer.slice(0, 500), tone: AGENCY.tone.slice(0, 300) },
        installationMode: "existing-owner", persons: [], memberships: [], automations: [],
        connections: [{ id: `conn_${EMPRESA.replace(/-/g, "")}pmv_local`, provider: "postgres", kind: "dataset" }],
      };
      const installed = await applyProvision(db, configFor(), bundle, {
        owner: state.ownerId, existingOwnerEmail: state.email,
        actorCandidates: candidates.map(({ manifest, request, read, readSource }) => ({ manifest, request, read, readSource })),
        actorPublications: { approvals: Object.fromEntries(candidates.map(c => [c.request.identityId, c.approvalId])), assertApproved: verify },
      });
      console.log(`Instalacion ${installed.record.status}; publicaciones: ${installed.record.actorPublicationIds?.length ?? 0}`);
      state.commit = commit;
      state.agents = candidates.map(c => ({ folder: roster.find(r => r.personaId === c.request.personaId)!.folder, personaId: c.request.personaId,
        identityId: c.request.identityId, publicationId: c.publicationId,
        activated: state!.agents.find(a => a.personaId === c.request.personaId)?.activated ?? false }));
      await writeFile(STATE, JSON.stringify(state, null, 2), { mode: 0o600 });
    }
    server = await boot(db, provider ?? simulatedProvider());
    const token = await login(server.app, state);
    for (const agent of state.agents) {
      const instance = await db.get<{ activation: { enabled: boolean; owners: string[] } }>("system", "persona-instances", `${TENANT}:${agent.personaId}`);
      if (instance?.activation.enabled && instance.activation.owners.includes(state.ownerId)) { agent.activated = true; continue; }
      const activation = { publicationId: agent.publicationId, approvalId: `actor-activation:pmv-${agent.personaId}-${Date.now()}`, enabled: true, owners: [state.ownerId], sopIds: [] };
      const pending = await http(server.app, token, "/api/actor-activation/requests", "POST", { ...activation, reason: "Activacion PMV del founder" });
      await http(server.app, token, "/api/actor-activation/decisions", "POST", { owner: state.ownerId, approvalId: activation.approvalId, digest: pending.payload.digest, decision: "approve" });
      const applied = await http(server.app, token, "/api/actor-activation/apply", "POST", activation);
      agent.activated = Boolean(applied.receiptId);
      console.log(`Activado ${agent.personaId} (recibo ${String(applied.receiptId).slice(0, 12)})`);
    }
    await writeFile(STATE, JSON.stringify(state, null, 2), { mode: 0o600 });
    console.log(`Listo. Tenant ${TENANT}, founder ${state.email}. Agentes: ${state.agents.map(a => a.personaId).join(", ")}`);
    return state;
  } finally {
    try { await server?.agent.stop(); } finally { await db.close(); }
  }
}


/** Publica y activa los 5 de una empresa en un tenant existente (la empresa real) sin
 * instalador. Usa DATABASE_URL si existe; si no, la base local del PMV. Exige --confirmo:
 * es la aprobacion del primer email (owner o admin). Todos los emails quedan como owners
 * de la activacion y ven a los profesionales en el chat. Solo crea identidades
 * gobernadas (<empresa>-*); no toca las personas operativas (laia, marcos) ni sus SOPs. */
export async function publicar(tenantId: string, email: string | string[], provided?: Store, empresa = EMPRESA, only?: readonly string[]) {
  const emails = [...new Set((Array.isArray(email) ? email : email.split(",")).map(e => e.trim().toLowerCase()).filter(Boolean))];
  if (!emails.length) throw Error("Falta --email <owner>[,<admin>...]");
  const team = selectEnrollmentRoster(rosterFor(empresa), only);
  const commit = git("rev-parse", "HEAD").toString().trim();
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!provided && !databaseUrl) throw Error("PMV_PUBLICATION_DATABASE_URL_REQUIRED");
  const db = provided ?? await createStore({ databaseUrl: databaseUrl! });
  console.log(`Base: ${provided ? "proporcionada" : databaseUrl ? "DATABASE_URL" : "local " + DATA}; tenant ${tenantId}; commit ${commit.slice(0, 8)}`);
  try {
    const people = [];
    for (const address of emails) {
      const found = await new UserService(db).getByEmail(address);
      if (!found) throw Error(`No existe el usuario ${address}`);
      const membership = await new TenantService(db, configFor()).findMembership(found.id, tenantId);
      if (!membership || !["owner", "admin"].includes(membership.role)) throw Error(`${address} no es owner/admin de ${tenantId}`);
      people.push(found);
    }
    const user = people[0]!;
    const owners = people.map(p => p.id);
    const operationKey = `op_pmv_founder_${tenantId}`;
    const verify = async (scope: { tenantId: string; approvalId: string; digest: string }) => {
      const row = await db.get<{ tenantId: string; ownerId: string; digest: string; state: string }>("system", "pmv-founder-approvals", scope.approvalId);
      if (!row || row.tenantId !== scope.tenantId || row.ownerId !== user.id || row.digest !== scope.digest || row.state !== "approved") throw Error("PMV_PUBLICATION_NOT_APPROVED");
    };
    for (const r of team) {
      const installed = await db.get<{ activation: { enabled: boolean; owners: string[]; sopIds: string[] }; persona?: { metadata?: { identityId?: string; revision?: number; digest?: string } } }>("system", "persona-instances", `${tenantId}:${r.personaId}`);
      let publicationId: string;
      if (installed) {
        const metadata = installed.persona?.metadata;
        if (metadata?.identityId !== r.identityId) throw Error(`PMV_IDENTITY_CONFLICT: ${r.personaId}`);
        if (installed.activation.enabled) {
          console.log(`Ya instalado ${r.personaId}; sin cambios (revisión/activación separadas)`);
          continue;
        }
        // Only resume an explicit first enrollment, never a revoked actor.
        if (!only || installed.activation.owners.length || installed.activation.sopIds.length ||
            !Number.isSafeInteger(metadata.revision) || typeof metadata.digest !== "string" ||
            !/^[a-f0-9]{64}$/.test(metadata.digest)) throw Error(`PMV_ACTIVATION_REVIEW_REQUIRED: ${r.personaId}`);
        publicationId = sha256(canonical([r.identityId, metadata.revision, metadata.digest, r.personaId]));
        const head = await db.get(tenantId, "actor-activation-heads", publicationId);
        if (head) throw Error(`PMV_ACTIVATION_REVIEW_REQUIRED: ${r.personaId}`);
        const prior = await db.get<{id:string;tenantId:string;instanceId:string;manifestDigest:string;approvalId:string;approvalDigest:string}>(tenantId, "actor-publications", publicationId);
        if (!prior || prior.id !== publicationId || prior.tenantId !== tenantId || prior.instanceId !== `${tenantId}:${r.personaId}` || prior.manifestDigest !== metadata.digest) throw Error("PMV_PUBLICATION_SCOPE");
        await verify({tenantId, approvalId: prior.approvalId, digest: prior.approvalDigest});
        console.log(`Reanudando primera activación de ${r.personaId}`);
      } else {
        const c = await candidateFor(commit, r, tenantId, operationKey);
        publicationId = c.publicationId;
        const approvalId = `pmv-founder-publication:${tenantId}:${r.personaId}`;
        const existing = await db.get(tenantId, "actor-publications", publicationId);
        if (existing) throw Error("PMV_PUBLICATION_WITHOUT_INSTANCE");
        const plan = await compileActor(c.manifest, c.request, c.read, c.readSource);
        const staged = { id: publicationId, tenantId, operationKey, plan };
        const prior = await db.get<typeof staged>(tenantId, "actor-import-plans", publicationId);
        if (prior && canonical(prior) !== canonical(staged)) throw Error(`Plan previo distinto para ${r.personaId}`);
        if (!prior) await db.insertIfAbsent(tenantId, "actor-import-plans", staged);
        await db.put("system", "pmv-founder-approvals", { id: approvalId, tenantId, ownerId: user.id, digest: c.approvalDigest, state: "approved",
          decidedAt: new Date().toISOString(), via: "pnpm pmv:agentes publicar --confirmo" });
        await publishActorIdentity(db, { manifest: c.manifest, request: c.request, read: c.read, readSource: c.readSource, approvalId, operationKey }, verify);
        console.log(`Publicado ${r.personaId}`);
      }
      const { createScopedActorActivationService } = await import("../apps/server/src/engine/agents/personas/activation.ts");
      const receipt = await runInTenantScope({ tenantId, actorId: user.id }, async () => {
        const svc = createScopedActorActivationService(db);
        const activation = { publicationId, approvalId: `actor-activation:pmv-${r.personaId}-${Date.now()}`, enabled: true, owners, sopIds: [] };
        const pending = await svc.request(activation, "Activacion de profesionales digitales del founder (pmv:agentes)");
        if (pending.payload.revision !== 0) throw Error("PMV_ACTIVATION_REVIEW_REQUIRED");
        await svc.decide({ owner: user.id, approvalId: activation.approvalId, digest: (pending.payload as { digest: string }).digest, decision: "approve" });
        return svc.activate(activation);
      });
      console.log(`Activado ${r.personaId} (recibo ${String(receipt.receiptId).slice(0, 12)})`);
    }
    console.log(`Listo. Reinicia o despliega el servidor con COGNITION_V2_PERSONA_TENANTS=${tenantId} para que el chat los cargue.`);
  } finally { if (!provided) await db.close(); }
}

/** Modelo local sin red: no razona; describe exactamente que contexto le entrego el runtime. */
export function simulatedProvider(capture?: (prompt: string) => void): StreamingProvider {
  return {
    async stream(input, prompt, lane, signal, emit) {
      signal.throwIfAborted();
      capture?.(prompt);
      const profile = /Perfil: (\{.*?"authority":"none"\})/.exec(prompt)?.[1];
      const parsed = profile ? JSON.parse(profile) as { displayName: string; role: string } : null;
      const topics = /"topics":\[(.*?)\]/.exec(prompt)?.[1]?.split('","').length ?? 0;
      const user = [...input.messages].reverse().find(m => m.role === "user");
      const text = `[simulado/${lane}] Soy ${parsed?.displayName ?? "?"} (${parsed?.role ?? "sin perfil"}). ` +
        `Recibí ${Buffer.byteLength(prompt)} bytes de prompt, ${topics} temas profesionales y ${input.messages.length} mensajes. ` +
        `Último mensaje: «${String(user?.content ?? "").slice(0, 80)}».`;
      const messageId = randomUUID();
      emit({ type: EventType.TEXT_MESSAGE_START, messageId, role: "assistant" } as BaseEvent);
      emit({ type: EventType.TEXT_MESSAGE_CONTENT, messageId, delta: text } as BaseEvent);
      emit({ type: EventType.TEXT_MESSAGE_END, messageId } as BaseEvent);
      return text;
    },
    async infer() { throw Error("SLOW_SIMULADO_NO_DISPONIBLE"); },
  };
}

type Session = Awaited<ReturnType<typeof openSession>>;
export async function openSession(provider?: StreamingProvider) {
  environment();
  const state = await loadState();
  if (!state?.agents.every(a => a.activated)) throw Error("Primero ejecuta: pnpm pmv:agentes preparar");
  const db = await createStore({ dataDir: join(DATA, "db") });
  let lastPrompt = "";
  const wrapped: StreamingProvider | undefined = provider && {
    ...provider, stream: (input, prompt, lane, signal, emit) => { lastPrompt = prompt; return provider.stream(input, prompt, lane, signal, emit); },
  };
  let real: StreamingProvider | undefined;
  if (!wrapped) {
    const { CopilotInferenceProvider } = await import("../apps/server/src/engine/cognition/v2/provider.ts");
    const base = new CopilotInferenceProvider();
    real = { stream: (input, prompt, lane, signal, emit) => { lastPrompt = prompt; return base.stream(input, prompt, lane, signal, emit); },
      infer: (i: Parameters<NonNullable<typeof base.infer>>[0], s: AbortSignal) => base.infer(i, s) } as StreamingProvider;
  }
  const server = await boot(db, wrapped ?? real);
  const runtime = server.agent.cognitionV2;
  if (!runtime) throw Error("Cognition V2 no esta habilitado para " + TENANT);
  const scope = <T>(fn: () => T) => runInTenantScope({ tenantId: TENANT, actorId: state.ownerId }, fn);
  const threadsFile = join(DATA, "threads.json");
  const threads: Record<string, { threadId: string; messages: Message[] }> = existsSync(threadsFile) ? JSON.parse(await readFile(threadsFile, "utf8")) : {};
  const drain = async () => { for (let i = 0; i < 50; i++) if (!await runtime.projector.tick(TENANT)) return; };
  return {
    state, db, server, runtime, lastPrompt: () => lastPrompt,
    async say(personaId: string, text: string, onDelta: (d: string) => void = () => {}) {
      const thread = threads[personaId] ??= { threadId: `pmv-${personaId}-${randomUUID().slice(0, 8)}`, messages: [] };
      const user: Message = { id: randomUUID(), role: "user", content: text };
      const input: RunAgentInput = { threadId: thread.threadId, runId: randomUUID(), state: { personaId }, context: [], tools: [], forwardedProps: {},
        messages: [...thread.messages, user].slice(-40) };
      let reply = "", error = "";
      await new Promise<void>((done, fail) => scope(() => runtime.chat(state.ownerId, input)).subscribe({
        next: (e: BaseEvent) => {
          if (e.type === EventType.TEXT_MESSAGE_CONTENT && "delta" in e) { reply += String(e.delta); onDelta(String(e.delta)); }
          if (e.type === EventType.RUN_ERROR) error = String((e as { message?: string }).message ?? "RUN_ERROR");
        }, error: fail, complete: () => done(),
      }));
      if (error) return { ok: false as const, error };
      thread.messages.push(user, { id: randomUUID(), role: "assistant", content: reply });
      await writeFile(threadsFile, JSON.stringify(threads, null, 2));
      await drain();
      return { ok: true as const, reply };
    },
    async remember(text: string) {
      const identity = await runtime.identity(TENANT, state.ownerId, state.ownerId, "chat");
      const saved = await scope(() => runtime.memories.working(identity, text, 3_600_000));
      await drain();
      return saved;
    },
    async recall() {
      const identity = await runtime.identity(TENANT, state.ownerId, state.ownerId, "chat");
      const out: Record<string, number> = {};
      for (const kind of ["working", "episodic", "semantic", "procedural", "autobiographical"] as const)
        out[kind] = (await scope(() => runtime.memories.recall(identity, kind))).hits.length;
      return out;
    },
    reset(personaId: string) { delete threads[personaId]; return writeFile(threadsFile, JSON.stringify(threads, null, 2)); },
    async close() { try { await server.agent.stop(); } finally { await db.close(); } },
  };
}

async function chat(initial = "laia", simulated = false) {
  const session: Session = await openSession(simulated ? simulatedProvider() : undefined);
  let current = alias(initial)?.personaId ?? LEAD.personaId;
  const rl = createInterface({ input: stdin, output: stdout });
  console.log(`\n${AGENCY.displayName} PMV — hablas con ${current}. Comandos: /agente <${roster.map(r => r.folder).join("|")}>, /memoria <texto>, /recuerdos, /prompt, /nuevo, /salir\n`);
  const ask = () => stdout.write(`tú → ${current}> `);
  try {
    ask();
    for await (const raw of rl) {
      const line = raw.trim();
      if (!line) { ask(); continue; }
      if (line === "/salir") break;
      if (line.startsWith("/agente")) { const next = alias(line.split(/\s+/)[1] ?? ""); if (next) current = next.personaId; console.log(next ? `Ahora con ${current}.` : "Agente desconocido."); }
      else if (line.startsWith("/memoria ")) { const r = await session.remember(line.slice(9)); console.log(`Memoria de trabajo registrada (${r.id.slice(0, 8)}, 1 h).`); }
      else if (line === "/recuerdos") console.log(await session.recall());
      else if (line === "/prompt") console.log(session.lastPrompt() || "(aún no hay prompt)");
      else if (line === "/nuevo") { await session.reset(current); console.log("Hilo nuevo."); }
      else {
        if (!stdin.isTTY) console.log(line);
        stdout.write(`${current}: `);
        const r = await session.say(current, line, d => stdout.write(d));
        stdout.write(r.ok ? "\n\n" : `[error: ${r.error}. ¿Configuraste FAST_LLM_PROVIDER, FAST_LLM_MODEL y FAST_LLM_API_KEY?]\n\n`);
      }
      ask();
    }
  } finally { rl.close(); await session.close(); }
}

async function probar() {
  const prompts: string[] = [];
  const provider = simulatedProvider(p => prompts.push(p));
  await preparar(provider);
  const session = await openSession(provider);
  let failures = 0;
  const check = (ok: boolean, label: string) => { console.log(`${ok ? "OK  " : "FALLO"} ${label}`); if (!ok) failures++; };
  try {
    for (const r of roster) {
      const identity = JSON.parse(await readFile(join(ROOT, `${COMPANY_DIR}/personas/${r.folder}/actor/identity.json`), "utf8")) as { personality: AgentPersona["personality"] };
      const persona = { displayName: r.displayName, personality: agentPersonaSchema.shape.personality.parse(identity.personality) };
      const cognition = JSON.parse(await readFile(join(ROOT, `${COMPANY_DIR}/personas/${r.folder}/actor/cognition.json`), "utf8")) as { topics: string[] };
      const res = await session.say(r.personaId, `Hola ${persona.displayName}, ¿en qué me puedes ayudar?`);
      const prompt = session.lastPrompt();
      check(res.ok, `${r.personaId}: el chat atraviesa el runtime y devuelve recibo`);
      check(prompt.includes(persona.personality.tone), `${r.personaId}: el prompt lleva su tono`);
      check(persona.personality.quirks.every(q => prompt.includes(JSON.stringify(q).slice(1, -1))), `${r.personaId}: el prompt lleva sus ${persona.personality.quirks.length} pautas`);
      const included = cognition.topics.filter(t => prompt.includes(JSON.stringify(t).slice(1, -1))).length;
      check(included === cognition.topics.length, `${r.personaId}: conocimiento profesional ${included}/${cognition.topics.length} temas`);
      check(Buffer.byteLength(prompt) < 32000, `${r.personaId}: prompt dentro del presupuesto (${Buffer.byteLength(prompt)} bytes)`);
      const again = await session.say(r.personaId, "¿Recuerdas lo que te acabo de preguntar?");
      check(again.ok && /\d+ mensajes/.test(again.reply) && again.reply.includes(" 3 mensajes"), `${r.personaId}: continuidad del hilo (historial enviado)`);
    }
    // Secuencia transversal A/B/A: mismo founder, cada interlocutor recibe solo su propio patrimonio.
    const tones = new Map<string, string>();
    for (const r of roster) tones.set(r.personaId, (JSON.parse(await readFile(join(ROOT, `${COMPANY_DIR}/personas/${r.folder}/actor/identity.json`), "utf8")) as { personality: { tone: string } }).personality.tone);
    for (const id of ["agntia-laia", "agntia-marcos", "agntia-antonio", "agntia-laia"].filter(id => tones.has(id))) {
      const res = await session.say(id, "Te paso la palabra: resume tu función en una frase.");
      const prompt = session.lastPrompt();
      const leaked = [...tones].filter(([other, tone]) => other !== id && tone !== tones.get(id) && prompt.includes(tone)).map(([other]) => other);
      check(res.ok && prompt.includes(tones.get(id)!) && leaked.length === 0, `secuencia transversal: ${id} con su identidad y sin patrimonio ajeno${leaked.length ? ` (fuga: ${leaked.join(",")})` : ""}`);
    }
    await session.remember("Nota del founder: esta semana la prioridad es cerrar dos pilotos de clínicas dentales en Las Palmas.");
    const counts = await session.recall();
    check(counts.working >= 1, `memoria de trabajo registrada y recuperable (${JSON.stringify(counts)})`);
    const withMemory = await session.say(LEAD.personaId, "¿Cuál es la prioridad esta semana con las clínicas dentales?");
    check(withMemory.ok && session.lastPrompt().includes("clínicas dentales en Las Palmas"), `la memoria de trabajo llega al contexto de ${LEAD.personaId}`);
    const denied = await session.say(OUTSIDER, "hola");
    check(!denied.ok, `un agente no publicado ni activado (${OUTSIDER}) es rechazado por el runtime`);
  } finally { await session.close(); }
  console.log(failures ? `\n${failures} comprobaciones fallidas` : "\nTodas las comprobaciones pasan.");
  process.exitCode = failures ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("pmv-agentes.ts")) {
  const [cmd, ...rest] = process.argv.slice(2);
  const simulated = rest.includes("--simulado");
  const args = rest.filter((a, i) => !a.startsWith("--") && !["--tenant", "--email", "--solo"].includes(rest[i - 1] ?? ""));
  const flag = (name: string) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd === "publicar" && !rest.includes("--confirmo")) { console.error("Uso: pmv-agentes publicar --email <owner>[,<admin>...] --confirmo [--empresa=<slug>] [--tenant <tenant>] [--solo ana-publicista,carla]"); process.exit(1); }
  const run = cmd === "publicar" ? publicar(flag("--tenant") ?? EMPRESA, flag("--email") ?? "", undefined, EMPRESA, rest.includes("--solo") ? (flag("--solo") ?? "").split(",") : undefined) :
    cmd === "preparar" ? preparar().then(() => {}) : cmd === "chat" ? chat(args[0], simulated) : cmd === "probar" ? probar() : Promise.reject(Error("Uso: pmv-agentes preparar | chat [agente] [--simulado] | probar"));
  run.then(() => process.exit(process.exitCode ?? 0), (e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
}
