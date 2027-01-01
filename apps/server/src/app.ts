// Compone el servidor HTTP y sus servicios autorizados.
import { configuredBrowserPush } from "./browser-push.ts";
import { androidAssetLinks, installationWebRoutes } from "./installation-web.ts";
import { contratoEnFichas, ejecutoresDeFichas } from "./fichas-capacidades.ts";
import { capacidadesDePatrimonio, hazPatrimonio, listaDeOperaciones, patrimonioRoutes, patrimonioToolset } from "./patrimonio/index.ts";
import { Neo4j, neo4jDelEntorno } from "./patrimonio/neo4j.ts";
import { capacidadesDeRender, Motor, Render, renderRoutes, renderToolset } from "./render/index.ts";
import { installCapabilityBatch, type InstalledCapabilityEvidence } from "./capability-installations.ts";
// EVENTBUS_APP_WIRE_V1
import { randomUUID, timingSafeEqual } from "node:crypto";
import { getConnInfo } from "@hono/node-server/conninfo";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MessageSchema } from "@ag-ui/core";
import { serveStatic } from "@hono/node-server/serve-static";
import { webComercial } from "./web-comercial.ts";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { z } from "zod";
// KERNEL_GRAPH_NODE_REF_V1 - refs canonicos compartidos con atencion.
import { parseNodeRef } from "../../../packages/domain/src/node-ref.ts";
import { emailDraftSchema, proposalSchema } from "../../../packages/domain/src/index.ts";
import { ActionService } from "./actions.ts";
import { createResendWorkspace } from "./resend-workspace.ts";
import { resendDeliveryRoutes } from "./resend-delivery.ts";
import { agentConfigured, makeRuntime, chatAgent } from "./agent.ts";
import { CANONICAL_TENANT_ID, isCanonicalOwnerEmail } from "./canonical-owner.ts";
import { abiertoEnJuego, esJuego, JUEGO_TENANT, juegoRoutes, puertaDelJuego, type PuertaCode } from "./juego.ts";
import { MARCO_CSP, MARCO_HTML, montaCodeJuego } from "./juego-code.ts";
import { agenteDelChat } from "./juego-casa.ts";
import { imagenesDeMaya } from "./juego-imagen.ts";
import { readCompanyBrand } from "./company-brand.ts";
import { createAuth } from "./auth.ts";
// APP_TENANT_DB_V1 - envuelve el store con aislamiento por tenant.
import { TenantScopedStore } from "./db-tenant.ts";
// TENANT_SCOPE_V1 - tenant activo de la peticion (AsyncLocalStorage).
import { currentTenantScope, runInTenantScope } from "./tenant-scope.ts";
import { resolveTenantPrincipal } from "./tenant-principal.ts";
// APPROVAL_TENANT_PERMISSION_V1 - la ruta de aprobacion usa la matriz de empresa.
import { tenantAccess } from "./engine/authz/tenant-permissions.ts";
import { BrowserService } from "./browser.ts";
import { ComputerService, type DockerRunner } from "./computer.ts";
import { computerRoutes } from "./computer-routes.ts";
import type { Config } from "./config.ts";
import type { Actor } from "../../../packages/domain/src/actor.ts";
import type { PolicyContext } from "./engine/authz/pdp.ts";
import type { Store } from "./db.ts";
import { agentRoutes } from "./engine/routes.ts";
import { agentOfProcedure, encargoToolset } from "./engine/encargo-tools.ts";
import { Olvido, privacidadRoutes } from "./olvido.ts";
import { enElTope } from "./engine/observation/provider-usage.ts";
import { loHizo } from "./lo-hizo.ts";
import { hojasToolset } from "./hojas-tools.ts";
import { agendaToolset } from "./agenda-tools.ts";
import { Semanal } from "./semanal.ts";
import { skillsRoutes } from "./skills/routes.ts";
import { sopRoutes } from "./skills/sop-routes.ts";
import { AgentService } from "./engine/service.ts";
import {capabilityScopeMode,capabilityRunnerProfile} from "./engine/capabilities/registry.ts";
import { EventBus } from "./engine/events/index.ts";
import { eventsRoutes } from "./events-routes.ts";
import { AppError } from "./errors.ts";
import { RateLimiter } from "./rate-limit.ts";
import { requestLogger } from "./middleware/request-logger.ts";
import { openRouterLaneKey } from "./modelos.ts";
import { type CreaConIa, montaEstudio } from "./estudio-app.ts";
import { clipsRoutes, MAX_CLIP } from "./clips.ts";
import { hayLimpieza, limpia } from "./clips-limpia.ts";
import { montaMusica } from "./musica-ia.ts";
import { creacionesDe, crearToolset, lleva } from "./crear-tools.ts";
import { creaGasto } from "./motores-gasto.ts";
import { apuntaCoste } from "./engine/observation/provider-usage.ts";
import { MediaSession, authorizeMedia, cookieSecure, readCookie } from "./code/video-media-session.ts";
import { logContext } from "./log.ts";
import { Files, MEDIA_MAX_BYTES } from "./files.ts";
import { transferCodeAttachments } from "./code/attachment-transfer.ts";
import { GoogleAuth } from "./google-auth.ts";
import { GitHubService } from "./github.ts";
import { chatSight } from "./engine/chat-images.ts";
import { professionalReadings } from "./engine/reading-tools.ts";
import { sucesos, workToolset } from "./engine/work-tools.ts";
import { teamToolset } from "./engine/agents/personas/team-tool.ts";
import { voiceModelRoutes } from "./asistente-modelos.ts";
import { callsRoutes } from "./calls.ts";
import { modelVoice } from "./voz-modelos.ts";
import { vozDirectaKey, vozDirectaRoutes } from "./voz-directa.ts";
import { giftEntryRoutes, giftRoutes } from "./gift.ts";
import { worldRoutes } from "./worlds.ts";
import { createElia, eliaRoutes } from "./elia.ts";
import { modelosChatRoutes } from "./modelos-chat.ts";
import { talkIdOf } from "./engine/agents/personas/professional-brief.ts";
import { antesalaRoutes, interruptor } from "./antesala.ts";
import { DE_FUERA } from "./elia-motor.ts";
import { esGratis, Motores, motoresRoutes, perfilDe, pregunta } from "./motores.ts";
import { Despertador, enAlarma } from "./despertador.ts";
import { UserPresence, asksForWork, pauseAfterMs } from "./engine/user-presence.ts";
import { backgroundFailure } from "./log.ts";
import { ComposioClient } from "../../../packages/integrations/src/composio.ts";
import { ComposioPersonalClient, isPersonalKey } from "../../../packages/integrations/src/composio-personal.ts";
import { WorkspaceService } from "./workspace.ts";
import { UserService } from "./users.ts";
import { authRoutes } from "./auth-routes.ts";
import { RagService } from "./engine/rag.ts";
import { ragRoutes } from "./rag-routes.ts";
import { searchRoutes } from "./search-routes.ts";
import { byteRange, mediaRoutes } from "./media-routes.ts";
import { chatViewsRoutes } from "./routes/chat-views.ts";
import { viewToolset, type AuthorizeRead } from "./engine/views/chat-views.ts";
import { waitingOrder } from "./engine/views/waiting-cards.ts";
import { professionalRoutes } from "./professional-routes.ts";
import { agendaRoutes, founderBoard } from "./agenda-routes.ts";
import { completeWithModel, mailToolset } from "./mail/agent.ts";
import { MAIL_ENTRY, mailEntryRoutes, mailRoutes } from "./mail/routes.ts";
import { MailService } from "./mail/service.ts";
import { sheetRoutes } from "./hojas-routes.ts";
import { LibroDeAgntia, visible } from "./libro.ts";
import { proyectosPreparados } from "./patrimonio/preparados.ts";
import { libroRoutes } from "./libro-routes.ts";
import { libroToolset } from "./libro-tools.ts";
import { estadoInteligencia } from "./engine/cognition/v2/estado.ts";
import { MODULO_IDS } from "../../../packages/domain/src/fichas.ts";
import { fichasDe, mencionadas, pintaFichas, todoDeToolset } from "./fichas-contexto.ts";
import { recallToolset, searchChats } from "./engine/cognition/v2/recall-tools.ts";
import { gestoriaDelEntorno, gestoriaRoutes } from "./gestoria-fichas.ts";
import { Fichas, fichasRoutes, fichasToolset, portalRoutes, type QuienEs } from "./fichas.ts";
import { accountDomain, accountEntryRoutes, accountRoutes, Accounts, PUBLIC_ACCOUNT_PATHS } from "./espacio/cuenta.ts";
import { Drive } from "./espacio/drive.ts";
import { DamaskDrive } from "./espacio/damask-drive.ts";
import { redPrivada, resolveDamaskHostPortsFromEnv } from "./engine/capabilities/damask-package.ts";
import { readScanText } from "./engine/scan-reading.ts";
import { driveToolset } from "./espacio/herramientas.ts";
import { archivosRoutes } from "./espacio/rutas-archivos.ts";
import { Profiles } from "./espacio/perfil.ts";
import { driveRoutes, profileRoutes, SIGNED_SPACE_PATHS } from "./espacio/rutas.ts";
import { ResendClient } from "../../../packages/integrations/src/resend.ts";
import { threadRoutes } from "./threads-routes.ts";
import { AutomationThreads } from "./engine/automation-thread.ts";
import { projectRoutes } from "./projects-routes.ts";
import { PersonaRegistry } from "./engine/agents/personas/index.ts";
import { createPersonaActivationReconciler, loadInstalledPersonas, refreshInstalledPersona } from "./kernel/personas-bootstrap.ts";
// WS_ENGINE_WIRE_V1 - import del catalogo de workspaces y del engine de workspaces.
import { ALL_WORKSPACES } from "../../../packages/workspaces/src/index.ts";
import { WorkspaceModuleRegistry, bridgeWorkspaceCapabilities, WorkspaceDispatcher } from "./engine/workspaces/index.ts";
import { personasRoutes } from "./engine/agents/personas/routes.ts";
import { authorityRoutes } from "./engine/authority/routes.ts";
import { setCapabilitySource } from "./engine/observation/capabilities.ts";
import { observationRoutes } from "./engine/observation/routes.ts";
import { AuthorityGate, digest as authorityDigest } from "./engine/authority/gate.ts";
import { knowledgeRecordingCapability } from "./engine/knowledge-recording-runtime.ts";
import { MAX_RECORDING_BYTES } from "./engine/knowledge-recording.ts";
import { captureTrigger, setCapture } from "./engine/knowledge-capture.ts";
import { createGatePorts, createProcedureAdmin } from "./engine/authority/adapters.ts";
import { outcomeEffect } from "./engine/authority/effects.ts";
import { notificationsListener, retrySetAside } from "./engine/events/consumers/notifications.ts";
import { reactionsListener } from "./engine/reactions/engine.ts";
import { proposeFromSlow, readSlowExecutorBindings } from "./engine/authority/slow-proposals.ts";
import type { OperationProposal } from "../../../packages/domain/src/operation-proposal.ts";
import {
  Kernel,
  EnvTenantConfigResolver,
  StoreTurnStore,
  StoreAuditStore,
  // SERVICE_TENANT_RESOLVER_WIRE_V1 - adapter que delega en TenantService.
  ServiceTenantResolver,
} from "./kernel/index.ts";
// REFACTOR_REMOVE_DEFAULT_RESOLVER_V1 - DefaultTenantResolver ya no se usa aqui.
// ENGINE_TENANT_V1 - punto unico de resolucion de tenant.
import { TenantService } from "./engine/tenant.ts";

  // APP_TENANT_REQUEST_VALIDATE_BODY_V1 | 2026-10-21 | applied
  async function validateTenantInBody(
    owner: string,
    body: unknown,
    where: string,
    tenantService: { tenantIdFor: (o: string) => Promise<string> },
  ): Promise<void> {
    if (!body || typeof body !== "object") return;
    const b = body as { tenantId?: unknown };
    if (typeof b.tenantId !== "string") return;
    const expected = await tenantService.tenantIdFor(owner).catch(() => undefined);
    if (!expected) return;
    if (b.tenantId !== expected) {
      const crossMsg = "TENANT_MISMATCH " + where + ": owner=" + owner + " expected=" + expected + " received=" + b.tenantId;
      void import("./log.ts").then(({ logWarn }) => {
        logWarn("http.cross_tenant_attempt", { where, owner, expectedTenant: expected, receivedTenant: b.tenantId });
      }).catch(() => {});
      throw new AppError(crossMsg, 403);
    }
  }
  // KERNEL_STORE_TURN_PERSISTENT_TOGGLE_V1
// Fixed private Fly address of the Computer bridge, not a user-selected upstream.
const CODE_BRIDGE_FLY = "http://8e422ec7167558.vm.agente-eb4t4a.internal:8789";
/** CODE_BRIDGE_URL solo la fija el operador y solo admite este mismo servidor (127.0.0.1). */
export function codeBridgeBase(value = process.env.CODE_BRIDGE_URL): string {
  const url = value?.trim();
  if (!url) return CODE_BRIDGE_FLY;
  if (!/^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(url)) throw Error("CODE_BRIDGE_URL_INVALID");
  return url;
}

export async function createApp(
  db: Store,
  config: Config,
  options: { docker?: DockerRunner;
    // Trusted bootstrap policy; never populated from an HTTP body or model.
    jevEgressPolicies?: ReadonlyMap<string, import("./engine/cognition/v2/jev-egress.ts").JevEgressPolicy>;
    jevTransport?: typeof fetch;
    capabilityInstallations?: readonly import("./capability-installations.ts").CapabilityInstallation[];
    // Only the trusted host may supply child composition dependencies.
    childCapabilityPorts?: import("./capability-installations.ts").ChildCapabilityPorts;
    professionalProjectionSource?: import("./engine/capabilities/professional-projection.ts").ProfessionalProjectionSource;
    // Trusted in-process provider injection for deterministic integration tests.
    /** Transporte de Composio para pruebas. */
    composioFetch?: typeof fetch;
    callsFetch?: typeof fetch;
    worldsFetch?: typeof fetch;
    /** AGNTIA_RENDER_V1 - para las pruebas: el motor 3D y cada cuánto se le pregunta. */
    renderFetch?: typeof fetch; renderCadaMs?: number;
    eliaFetch?: typeof fetch;
    modelosFetch?: typeof fetch;
    /** CORREO_V1 - envío y modelo de prueba. */
    mailSend?: ConstructorParameters<typeof MailService>[0]["send"];
    mailComplete?: import("./mail/agent.ts").Complete;
    /** Espacio mínimo libre en disco para Drive; las pruebas lo ponen a cero. */
    driveKeepFree?: number;
    cognitionProvider?: import("./engine/cognition/v2/provider.ts").StreamingProvider & Partial<import("./engine/cognition/v2/slow.ts").SlowProvider>;
  } = {},
) {
  // Validate strict profile before creating providers or bootstrapping stores.
  const compositionMode=capabilityScopeMode();
  const runnerProfile = capabilityRunnerProfile(compositionMode);
  if (options.capabilityInstallations?.length && compositionMode === "legacy") {
    throw Error("CHILD_TENANT_CAPABILITY_SCOPE_REQUIRED");
  }
  const slowExecutorRole = readSlowExecutorBindings(process.env.COGNITION_V2_SLOW_EXECUTORS);
  const configuredTenants=(process.env.COGNITION_V2_TENANTS??"").split(",").map(t=>t.trim()).filter(Boolean);
  if(configuredTenants.length>100||new Set(configuredTenants).size!==configuredTenants.length||
     configuredTenants.some(t=>t.length>100||t.includes(":")||/[\u0000-\u001f\u007f]/.test(t)))throw Error("VIVA_TENANT_CONFIG_INVALID");
  if((compositionMode==="published"||process.env.OBSERVER_LLM_ENABLED==="true")&&!configuredTenants.length)
    throw Error("VIVA_REQUIRED_COGNITION_TENANTS");
  if(configuredTenants.length&&process.env.MULTI_TENANT_SHARED==="true")throw Error("COGNITION_V2_SHARED_RLS_NOT_CERTIFIED");
  // COGNITION_V2_PERSONA_TENANTS_V1 - tenants hibridos: V1 sigue sirviendo su
  // chat y solo las conversaciones con una persona gobernada (publicada y
  // activada por VIVA) pasan por Cognition V2. Las comprobaciones de tenant
  // V2 completo (dominio publicado) siguen aplicando solo a COGNITION_V2_TENANTS.
  let personaTenants=(process.env.COGNITION_V2_PERSONA_TENANTS??"").split(",").map(t=>t.trim()).filter(t=>t&&!configuredTenants.includes(t));
  if(personaTenants.length>100||new Set(personaTenants).size!==personaTenants.length||
     personaTenants.some(t=>t.length>100||t.includes(":")||t==="system"||/[\u0000-\u001f\u007f]/.test(t)))throw Error("VIVA_TENANT_CONFIG_INVALID");
  if(personaTenants.length&&process.env.MULTI_TENANT_SHARED==="true"){
    // Fail-safe: sin RLS certificada no se activa V2; el chat V1 sigue intacto.
    console.warn("[cognition-v2] COGNITION_V2_PERSONA_TENANTS ignorado: MULTI_TENANT_SHARED=true sin RLS certificada");
    personaTenants=[];
  }
  // SERVICE_TENANT_DB_V2
// resto de servicios con tdb. Antes se constru
// Files/Rag/Workspace escrib
// con clave `tenantId:owner`. Los artifacts no aparec
  // Ver: docs/KNOWN_ISSUES.md FASE0_DEBT_FILES_TDB_V1 y
  // docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
  const tenantService = new TenantService(db, config);
  if ([...configuredTenants, ...personaTenants].some(tenantId => !tenantService.allowsTenant(tenantId))) {
    throw new Error("La cognición debe pertenecer a la empresa de la instalación autónoma.");
  }
  // TENANT_SCOPE_RESOLVER_V1 - si la peticion trae un tenant fijado por el JWT
  // (runInTenantScope), ese manda: el usuario puede estar en varias empresas y
  // la membership unica no alcanza para decidir donde escribir. Sin scope
  // (modo session) se resuelve como antes.
  const tdb = new TenantScopedStore(
    db,
    async (owner) => {
      const scope = currentTenantScope();
      const tenantId = scope?.tenantId ?? await tenantService.tenantIdFor(owner);
      const platformJournal = owner === "system" && scope?.tenantId === "system" && scope.actorId === "system";
      if (!platformJournal && !tenantService.allowsTenant(tenantId)) {
        throw new AppError("Empresa fuera de la instalación.", 403);
      }
      return tenantId;
    },
  );
  const auth = await createAuth(db, config),
    files = new Files(tdb, config, auth),
    // GOOGLE_TENANT_CREDENTIALS_V1 - credenciales por empresa; el state de
    // OAuth sigue en el store raiz porque el callback no trae sesion.
    google = new GoogleAuth(tdb, config, db, {
      // GOOGLE_MEMBERSHIP_RECHECK_WIRE_V1 (campana 11) - lectura fresca de
      // membership: un autorizante expulsado no completa el callback ni
      // refresca el token de la empresa.
      membership: async (actorId, tenantId) =>
        Boolean(await tenantService.findMembership(actorId, tenantId)),
    }),
    users = new UserService(db),
    github = new GitHubService(tdb, config.composioApiKey
      ? new (isPersonalKey(config.composioApiKey) ? ComposioPersonalClient : ComposioClient)({ apiKey: config.composioApiKey, ...(options.composioFetch ? { fetch: options.composioFetch } : {}) }) : undefined,
      // La clave personal es de quien instalo la aplicacion.
      async (owner) => {
        const mine = (config.personalSession?.email ?? process.env.ADMIN_EMAIL)?.trim().toLowerCase();
        return Boolean(mine) && (await users.getById(owner))?.email.toLowerCase() === mine;
      }),
    // APP_RAG_TENANT_EMBEDDINGS_V1 - pasa tenantService + resolver para embeddings por tenant.
    rag = new RagService(tdb, tenantService, new EnvTenantConfigResolver()),
    workspace = new WorkspaceService(tdb, config, files, google, rag);
  // Personas are explicitly installed per tenant; no implicit base/default catalog.
  const personaRegistry = new PersonaRegistry();
  // PERSONA_INSTANCES_WIRE_V1 (campana 09) - las empresas instaladas no tienen
  // carpeta en `clientes/`: su compilacion de personas vive en el store. Se
  // carga en la misma registry que consume el chat, con su activacion.
  await loadInstalledPersonas(personaRegistry, db)
    .then((report) => {
      if (report.loaded > 0 || report.errors.length > 0) {
        console.log(
          `[personas] instaladas: ${report.loaded} cargadas, ${report.errors.length} errores`,
        );
      }
    })
    .catch((error) => backgroundFailure("cargar los agentes", error));
  // BUSINESS_OS_FIXED_V1
  // EVENTBUS_TENANT_RESOLVER_V1 - fuera de una peticion no hay scope; el bus
  // resuelve el tenant real del owner en vez de usar owner como tenant.
  const cognitionV2Tenants = new Set(configuredTenants);
  const cognitionV2RuntimeTenants = new Set([...configuredTenants, ...personaTenants]);
  const cognitionV2 = cognitionV2RuntimeTenants.size
    ? await (await import("./engine/cognition/v2/runtime.ts")).CognitionV2Runtime.create(db, tdb, cognitionV2RuntimeTenants, tenantService, rag,
      options.jevEgressPolicies ? (await import("./engine/cognition/v2/jev-composition.ts")).openRouterJevFactory(options.jevEgressPolicies, process.env, options.jevTransport) : undefined, options.cognitionProvider)
    : undefined;
  if (cognitionV2) cognitionV2.fullTenants = cognitionV2Tenants;
  const browserPush = config.mode === "live" && config.authProvider === "session"
    ? configuredBrowserPush(db, async (owner, tenantId) => {
        if (!tenantService.allowsTenant(tenantId)) return false;
        const member = await db.withRecordsTenant("system", async () => {
          await auth.assertActiveAccount(owner);
          return tenantService.findMembership(owner, tenantId);
        });
        return Boolean(member) && !(await tenantService.tenantState(tenantId)).suspended;
      })
    : undefined;
  const bus = new EventBus(tdb, cognitionV2?.sink, undefined, {
    tenantForOwner: (owner) => tenantService.tenantForEvent(owner),
    ...(browserPush ? { browserNotice: browserPush.schedule } : {}),
  });
  const reconcilePersonaActivation = createPersonaActivationReconciler(personaRegistry, db, bus);
  // POLICY_EARLY_V1
  const { PolicyEngine: PolicyEngineEarly } = await import("./engine/policy/engine.ts");
  const policy = new PolicyEngineEarly(bus);
  // ACTIONS_TENANT_SCOPE_V1 - antes las acciones se guardaban con el owner
  // crudo (db) mientras el worker, el maintenance y las rutas de aprobacion
  // las leian con tdb ("tenant:owner"): aprobar una accion por HTTP no la
  // encontraba nunca. Se unifica en tdb, que es la zona del resto del engine.
  const actions = new ActionService(tdb, {
    execute: (owner, input, connectionId, targetVersion) =>
      workspace.executeEffect(owner, input, connectionId, targetVersion),
    resend: createResendWorkspace({
      config,
      grants: process.env.RESEND_BUSINESS_SENDERS,
      files,
      deliveryStore: tdb,
      canPrepare: async (tenantId, principal) => {
        const user = await users.getById(principal);
        if (user?.active !== true) return false;
        return tenantAccess({
          membership: await tenantService.findMembership(principal, tenantId),
          state: await tenantService.tenantState(tenantId),
          permission: "actions.prepare",
        }).ok;
      },
    }),
    requireTypedEffect: true,
    requireExplicitApprover: tenantService.strict || compositionMode !== "legacy" || (config.mode !== "sample" && config.authProvider !== "session"),
    expectedEffectMode: config.mode,
    prepare: (owner, input, connectionId) => workspace.prepare(owner, input, connectionId),
    connected: (owner) => workspace.connected(owner),
    connection: (owner) => workspace.connection(owner),
    // EFFECT_AUTHORITY_RECHECK_V1 - antes de cada efecto (inmediato o diferido)
    // se relee la autoridad de quien aprobo con la misma matriz que la ruta de
    // decision: membership fresca, empresa no suspendida, actions.approve y
    // usuario activo. Una revocacion posterior a la decision corta el envio.
    authorizeEffect: async (_owner, proposal, approvers) => {
      const tenantId = (proposal as { tenantId?: string }).tenantId ?? currentTenantScope()?.tenantId;
      // EFFECT_APPROVER_IDENTITY_V1 (B01, CORE01 R01): membership is
      // not identity evidence. Only explicit legacy composition without
      // durable memberships may use the historical session/sample fallback.
      const legacySingleTenant = !tenantService.strict && compositionMode === "legacy" &&
        (config.mode === "sample" || config.authProvider === "session");
      if (!tenantId) {
        if (legacySingleTenant) return;
        throw new AppError("EFFECT_AUTHORITY_UNSCOPED", 403);
      }
      for (const approver of approvers) {
        const user = await users.getById(approver).catch(() => {
          throw new AppError("EFFECT_AUTHORITY_UNVERIFIED", 403);
        });
        if (user?.active === false) throw new AppError("EFFECT_AUTHORITY_REVOKED", 403);
        const membership = await tenantService.findMembership(approver, tenantId);
        if (membership) {
          if (user?.active !== true) throw new AppError("EFFECT_AUTHORITY_UNVERIFIED", 403);
          const access = tenantAccess({ membership, state: await tenantService.tenantState(tenantId), permission: "actions.approve" });
          if (!access.ok) throw new AppError("EFFECT_AUTHORITY_REVOKED", 403);
          continue;
        }
        if (!legacySingleTenant || await tenantService.hasDurableMemberships(tenantId).catch(() => true))
          throw new AppError("EFFECT_AUTHORITY_REVOKED", 403);
      }
    },
  }, bus, policy);
  // TENANT_LIMITER_ORDER_V1 — tenantLimiterShared se crea ANTES de browser y
  // computer para no mover el tenantLimiter original (que ya usa rag/threads).
  const tenantLimiterShared = new RateLimiter(100, 60 * 60 * 1000);
  // TENANT_LIMITER_WIRE_BROWSER_COMPUTER_V1 — browser recibe limiter + tenantService.
  const browser = new BrowserService(db, config, auth, files, tenantLimiterShared, tenantService);
  const { BusinessGraph } = await import("./engine/business/graph.ts");
  const { BusinessTruth } = await import("./engine/business/truth.ts");
  const { PolicyEngine } = await import("./engine/policy/engine.ts");
  const { StateMachineEngine } = await import("./engine/policy/state-machine.ts");
  const { ContextEngine } = await import("./engine/context/engine.ts");
  const { AgentRuntimeManager } = await import("./engine/agents/runtime.ts");
  const { AgentGovernance } = await import("./engine/agents/governance.ts");
  const { WorkspaceRegistry } = await import("./engine/workspace/registry.ts");
  const { SkillMarketplace } = await import("./engine/skills/marketplace.ts");
  const { MemoryService } = await import("./engine/memory.ts");
  const { StateMachineRegistry } = await import("./engine/state-machines.ts");
  const graph = new BusinessGraph(db, bus);
  // KERNEL_GRAPH_PORT_WIRE_V1 - adapta BusinessGraph al puerto tipado. timeline
  // devuelve [] de forma honesta: el grafo de negocio aun no guarda historial.
  const kernelGraph: import("./kernel/graph/port.ts").GraphPort = {
    resolveNode: async (tenantId, ref) => {
      const node = parseNodeRef(typeof ref === "string" ? ref : `${ref.kind}:${ref.id}`);
      if (node.kind !== "entity" && node.kind !== "unknown") {
        return { id: node.id, kind: node.kind };
      }
      const entity = await graph.getEntity(tenantId, node.id).catch(() => null);
      return entity ? { id: entity.id, kind: "entity", label: entity.name } : undefined;
    },
    neighbors: async (tenantId, ref, depth = 1) => {
      const node = parseNodeRef(typeof ref === "string" ? ref : `${ref.kind}:${ref.id}`);
      const hood = await graph.neighborhood(tenantId, node.id, depth).catch(() => undefined);
      return (hood?.entities ?? []).map((entity) => ({
        id: entity.id,
        kind: entity.type,
        label: entity.name,
      }));
    },
    timeline: async () => [],
  };
  const truth = new BusinessTruth(graph);
  // policy ya se creo arriba (POLICY_EARLY_V1).
  const stateMachine = new StateMachineEngine(bus, {
    getStatus: async (owner, entityId) => (await graph.getEntity(owner, entityId))?.status,
  });
  const agentRuntime = new AgentRuntimeManager(bus, db);
  // RUNTIME_SWEEP_WIRE_V1 - cablea AgentRuntimeManager.sweep (RUNTIME_SWEEP_V1):
  // cada 60s cierra runtimes activos con mas de 5 min sin completarse.
  const runtimeSweepTimer = setInterval(() => {
    void agentRuntime.sweep().catch(() => {});
  }, 60_000);
  runtimeSweepTimer.unref?.();
  const workspaceRegistry = new WorkspaceRegistry();
  const marketplace = new SkillMarketplace(db);
  // Una sola memoria para toda la app, sobre el almacén separado por empresa.
  const memory = new MemoryService(tdb, rag);
  const context = new ContextEngine(tdb, graph, memory, bus);
  // COGNITION_CARD_APP_WIRE_V1 - store persistente de tarjetas del slow.
  const { CognitionCardStore } = await import("./kernel/cognition/card-store.ts");
  const cognitionCards = new CognitionCardStore(db);
  const stateMachines = new StateMachineRegistry(db, stateMachine, bus);
  // TENANT_LIMITER_WIRE_BROWSER_COMPUTER_V1 — computer recibe tenantService + limiter.
  const computer = new ComputerService(db, config, options.docker, tenantService, tenantLimiterShared);
  // KERNEL_WIRE_B_V1 - kernel cognitivo.
  //
  // KERNEL_STORE_ALWAYS_V1 - antes el kernel usaba InMemoryTurnStore cuando
  // no habia DATABASE_URL. Eso hacia que en dev/test/sample todo el trabajo
  // del kernel (turnos, thoughts, audit) se perdiera al reiniciar, y que la
  // vision de "kernel persistente" fuera falsa. Ahora SIEMPRE StoreTurnStore
  // apoyado en el mismo Store que el resto del sistema. InMemoryTurnStore
  // queda solo para tests que lo instancian a mano.
  const persistentStorePort = {
    lockKey: async (tenantId: string, key: string) => {
      await db.insertIfAbsent(tenantId, "kernel-operation-lock", { id: key });
      await db.rawQuery("SELECT id FROM records WHERE owner=$1 AND kind='kernel-operation-lock' AND id=$2 FOR UPDATE", [tenantId, key]);
    },
    put: async (tenantId: string, kind: string, _id: string, data: unknown) => {
      await db.put(tenantId, kind, data as { id: string });
    },
    get: async (tenantId: string, kind: string, id: string) => db.get(tenantId, kind, id),
    list: async (tenantId: string, kind: string, limit: number) => {
      const rows = await db.listPaged<unknown>(tenantId, kind, { limit });
      return rows.map((row) => ({ id: (row.data as { id: string }).id, data: row.data }));
    },
    transaction: async <T>(fn: (tx: never) => Promise<T>): Promise<T> =>
      db.transaction(() => fn(persistentStorePort as never)),
  };
  const kernel = new Kernel({
    // APP_KERNEL_BUSINESS_GRAPH_V1 - Views puede consultar el grafo real.
    // APP_KERNEL_GRAPH_ADAPTER_V1 - el kernel consulta (tenantId, params) y
    // BusinessGraph expone neighborhood(owner, entityId, depth). Se adapta aqui:
    // entities/timeline aun no existen en el grafo, y el puerto los declara
    // opcionales, asi que Views cae a su placeholder honesto.
    businessGraph: {
      neighborhood: (tenantId: string, params: Record<string, unknown>) =>
        graph.neighborhood(
          tenantId,
          String(params.entityId ?? params.id ?? ""),
          Number(params.depth ?? 1),
        ),
    },
    // KERNEL_GRAPH_PORT_WIRE_V1
    graph: kernelGraph,
    store: new StoreTurnStore(persistentStorePort),
    // KERNEL_ATOMIC_EVIDENCE_V1 - store del kernel y audit comparten `db`;
    // Store.transaction es reentrante, asi ambos escriben en la misma tx.
    transaction: (fn) => db.transaction(() => fn()),
    lock: (tenantId, key) => persistentStorePort.lockKey(tenantId, key),
    // SERVICE_TENANT_RESOLVER_WIRE_V1 - en vez de DefaultTenantResolver, usamos
    // ServiceTenantResolver que delega en TenantService. Sin esto, el kernel
    // ignoraba el tenantId del contexto y escribia todo en "default".
    tenants: new ServiceTenantResolver(tenantService),
    // AUDIT_STORE_ALWAYS_V1 - mismo razonamiento que KERNEL_STORE_ALWAYS_V1:
    // StoreAuditStore siempre. La cadena de hash se persiste.
    audit: new StoreAuditStore(db),
    // KERNEL_TENANT_CONFIG_SOURCE_V1 - la configuracion del kernel sale del
    // entorno para TODAS las empresas. DatabaseTenantConfigResolver existe pero
    // la tabla tenant_configs no; /api/health-deep publica el origen efectivo
    // (kernelConfigSource) en vez de sugerir configuracion por empresa.
    // Campaign core-20, 01 PS-09.
    config: new EnvTenantConfigResolver(),
  });
  // APP_KERNEL_INIT_V1 - verifica el kernel al arrancar (fail-soft: warning, no aborta).
  void (async () => {
    try {
      const { initKernel } = await import("./kernel/lifecycle.ts");
      const report = await initKernel(kernel, { auditTenants: configuredTenants });
      if (report.health !== "healthy") {
        console.warn("[kernel] init health=" + report.health + " notes=" + report.notes.join("; "));
      }
    } catch (error) {
      console.warn("[kernel] init fallo:", error instanceof Error ? error.message : error);
    }
  })();
  // APP_KERNEL_BUS_EMITTER_V1 - emite kernel.turn.opened + kernel.thought.* al bus.
  {
    const { KernelBusEmitter } = await import("./kernel/subscribers/bus-emitter.ts");
    const kernelBusEmitter = new KernelBusEmitter(kernel, bus);
    kernelBusEmitter.attach();
  }
  // WS_ENGINE_WIRE_V1 - cablea el catalogo de workspaces al engine.
  const workspaceModuleRegistry = new WorkspaceModuleRegistry();
  workspaceModuleRegistry.registerAll(ALL_WORKSPACES);
  const workspaceCapabilityRegistry = new (await import("./engine/capabilities/registry.ts")).CapabilityRegistry();
  const workspaceCapabilitiesCount = bridgeWorkspaceCapabilities(workspaceCapabilityRegistry, workspaceModuleRegistry.list(),
    (id, modules) => console.warn(`[capabilities] ${id} declarado por ${modules.join(", ")}: no se registra en el catalogo plano`));
  // Private self-read is distinct from record-level shared projections.
  const authorizeWorkspaceRead:import("./engine/workspaces/dispatcher.ts").WorkspaceReadPort=async ({tenantId,owner,actorId})=>{
    if(owner!==actorId)return false;
    const membership=await tenantService.findMembership(actorId,tenantId);
    const state=await tenantService.tenantState(tenantId);
    const user=await db.get<{data:{active:boolean}}>("system","users",actorId);
    return tenantAccess({membership,state,permission:"records.read"}).ok&&user?.data?.active===true;
  };
  // log roto eliminado
  // APP_AUTHZ_WIRE_V2 - PDP instanciado desde policies.ts. authzMiddleware no es la unica defensa.
  const { PolicyDecisionPoint: PDPCtor } = await import("./engine/authz/pdp.ts");
  const { authzMiddleware } = await import("./engine/authz/pep.ts");
  // APP_AUTHZ_POLICIES_V3 - el PDP carga solo las politicas por defecto; los
  // humanos se autorizan con tenantAccess y los agentes por los permisos
  // explicitos de su rol (requireExplicitAgentPermission).
  const { defaultPolicies: defaultPols } = await import("./engine/authz/policies.ts");
  const authzPolicies = [...defaultPols()];
  // B33_IDENTITY_WIRING_V1: use the same live membership resolver for the PDP.
  const { createHumanRoleResolver } = await import("./engine/authz/human-authority.ts");
  const resolveHumanRoles = createHumanRoleResolver({ users, tenants: tenantService,
    legacyFallbackAllowed: !tenantService.strict && compositionMode === "legacy" && (config.mode === "sample" || config.authProvider === "session"),
  });
  const pdp = new PDPCtor(authzPolicies, { engine: policy, requireExplicitAgentPermission:true, resolveHumanRoles, requireFreshHuman: true, getAgentRole: async (tenantId: string, roleId: string) => {
    // PUESTO_CONCEDIDO_V1 - el puesto se lee donde lo guarda la empresa. Sin permiso escrito para esa capacidad, se deniega:
    // antes, en el modo de una sola empresa, se denegaba también lo concedido y ningún trabajo aceptado por la puerta se hacía.
    if(currentTenantScope()?.tenantId===tenantId)return tdb.get(tenantId,"agent-roles",roleId);
    return compositionMode==="legacy"?db.get(tenantId,"agent-roles",roleId):null;
  } });
  // APP_GOVERNANCE_PDP_V2 - governance con pdp inyectado (antes se construia sin pdp).
  const governance = new AgentGovernance(policy, bus, pdp,compositionMode!=="legacy");
  // APP_FIELD_FILTER_WIRE_V1 - instancia FieldFilter y lo pasa a handlers.
  const { FieldFilter } = await import("./engine/authz/field-filter.ts");
  const fieldFilter = new FieldFilter(pdp);
  const { createWorkspaceSharedProjectionReader } = await import("./engine/workspaces/shared-projection.ts");
  // WORKSPACE_GOVERNED_COMMAND_WIRE_V1 - el puerto de comandos queda montado:
  // un comando sin vinculo en el mapa cerrado se rechaza con un motivo estable
  // y auditado (WORKSPACE_COMMAND_NOT_GOVERNED). El mapa esta vacio y no hay
  // ejecutores ws-* en tool-executors, asi que un vinculo futuro sin adaptador
  // de runtime se rechaza en vez de llamar a module.handle. Campaign core-20, 01 PS-06.
  const { createGovernedCommandPort } = await import("./engine/workspaces/governed-command-port.ts");
  const executeGovernedCommand = createGovernedCommandPort({
    authorize: async (context) => {
      const membership = await tenantService.findMembership(context.actorId, context.tenantId);
      const user = await users.getById(context.actorId).catch(() => null);
      return Boolean(membership) && user?.active === true &&
        tenantAccess({ membership, state: await tenantService.tenantState(context.tenantId), permission: "actions.approve" }).ok;
    },
    execute: async () => ({ status: "rejected", reason: "WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING" }),
    audit: async (entry) => {
      await kernel.deps.audit.append({ tenantId: entry.tenantId, owner: entry.owner, action: entry.action,
        actor: { kind: "user", id: entry.actorId }, payload: entry.payload });
    },
  });
  const workspaceDispatcher = new WorkspaceDispatcher({ db: tdb, bus },{
    workspaceIds:()=>workspaceModuleRegistry.list().map(m=>m.manifest.id),
    authorizeRead:authorizeWorkspaceRead,
    readSharedProjection:createWorkspaceSharedProjectionReader({db:tdb,pdp,fieldFilter,authorizeRead:authorizeWorkspaceRead}),
    executeGovernedCommand,
  });
  if (cognitionV2) {
    const { createAuthorizedWorkspaceReferenceResolver } = await import("./engine/views/authorized-reference.ts");
    cognitionV2.resolveWorkspaceReference = createAuthorizedWorkspaceReferenceResolver(workspaceModuleRegistry, workspaceDispatcher);
  }

    const agent = new AgentService(
    tdb,
    config,
    workspace,
    files,
    actions,
    browser,
    computer,
    rag,
    undefined,
    bus,
    { graph, truth, policy, stateMachine, stateMachineRegistry: stateMachines, context, memory, runtime: agentRuntime, governance, workspaceRegistry, marketplace, kernel, tenantService, cards: cognitionCards, workspaceModuleRegistry, workspaceDispatcher }, // APP_RUNTIME_WIRE_V1
    // WS_ENGINE_DISPATCH_V1
  );
  if (browserPush) agent.browserNotice = browserPush.schedule;
  const slowProposalCurrent = async (proposal: OperationProposal): Promise<boolean> => {
    const { proposer, tenantId, executorRoleId } = proposal;
    return Boolean(cognitionV2 && proposer.kind === "slow" && executorRoleId &&
      slowExecutorRole(tenantId, proposer.actorId) === executorRoleId &&
      await cognitionV2.slow.verifiesPublishedProposal(proposal));
  };
  const authorityGate = new AuthorityGate({ ...createGatePorts({ service: agent, tenants: tenantService, users }), slowProposalCurrent });
  agent.slowProposalCurrent = slowProposalCurrent;
  agent.reconcileOperation = (...args) => authorityGate.reconcile(...args);
  agent.operationEffect = async (tenantId, receiptId) => outcomeEffect(await runInTenantScope({ tenantId, actorId: "kernel" }, () => authorityGate.provenStage(receiptId, tenantId)));
  if (cognitionV2) cognitionV2.slow.operationCatalog = async ({ tenantId, actorId }) => {
    const roleId = slowExecutorRole(tenantId, actorId);
    if (!roleId) return [];
    // SOP_SLOW_CATALOG_V1 - Slow recibe el catalogo tipado completo: capacidades
    // y procedimientos publicados, con su version. La puerta sigue decidiendo.
    const catalog = await runInTenantScope({ tenantId, actorId }, () => authorityGate.slowCatalog(tenantId, actorId, roleId));
    const out: import("./engine/cognition/v2/slow.ts").SlowCatalogTarget[] = [];
    for (const target of catalog) {
      if (target.kind === "capability") {
        out.push({ kind: "capability", id: target.id, contractDigest: target.contractDigest });
      } else if (target.version !== undefined) {
        out.push({ kind: "sop", id: target.id, version: target.version, contractDigest: target.contractDigest,
          ...(target.name ? { name: target.name } : {}) });
      }
    }
    return out;
  };
  // APP_WORKSPACE_CAPABILITIES_WIRE_V1 - registra las capabilities de workspaces en agent.capabilities.
  // Antes se construia workspaceCapabilityRegistry pero no se usaba en el runner.
  // CAPACIDADES_VIVAS_V1 - solo las que algo ejecuta. Las demás se quedan en la descripción de su espacio.
  const deFichas = ejecutoresDeFichas(() => fichas, () => quienEs);
  for (const cap of await workspaceCapabilityRegistry.list()) {
    const real = contratoEnFichas(cap.id), run = deFichas.get(cap.id);
    if (!real || !run) continue;
    agent.capabilities.register({ ...cap, ...real });
    agent.toolExecutors.set(cap.id, run);
  }
  // PATRIMONIO_V1 - lo que un procedimiento puede hacer con los archivos y el patrimonio, con los permisos del agente que lo lleva.
  for (const { contrato, ejecuta } of capacidadesDePatrimonio(() => patrimonio, (owner) => loHizo(bus, owner), listaDeOperaciones())) { agent.capabilities.register(contrato); agent.toolExecutors.set(contrato.id, ejecuta); }
  // AGNTIA_RENDER_V1 - el estudio 3D, con el permiso que cada persona haya dado al agente que lleva el procedimiento.
  for (const { contrato, ejecuta } of capacidadesDeRender(() => render, (owner) => loHizo(bus, owner))) { agent.capabilities.register(contrato); agent.toolExecutors.set(contrato.id, ejecuta); }
  const installedCapabilityEvidence: InstalledCapabilityEvidence[] = [];
  // MT4 LEE_ESCANEOS_V1 - el paquete Damask lee escaneos con el perfil de lectura que ya tenga la empresa.
  const damaskBase = options.childCapabilityPorts?.damask ?? (() => { try { return resolveDamaskHostPortsFromEnv(process.env); } catch { return undefined; } })();
  const damaskPorts = damaskBase ? { ...damaskBase, scan: {
    async read(tenantId: string, bytes: Uint8Array, mimeType: string, signal: AbortSignal) {
      const profile = (await agent.tenantConfigForTenant(tenantId))?.knowledgeRecording;
      if (!profile?.apiKey || profile.provider !== "google") throw Error("SCAN_READER_PROFILE_REQUIRED");
      if (profile.baseUrl && profile.baseUrl.replace(/\/+$/, "") !== "https://generativelanguage.googleapis.com/v1beta") throw Error("SCAN_READER_PROFILE_REQUIRED");
      return readScanText(mimeType, bytes, { model: profile.model, apiKey: profile.apiKey }, signal);
    },
  } } : undefined;
  await installCapabilityBatch({ ...options.childCapabilityPorts, ...(damaskPorts ? { damask: damaskPorts } : {}), registry: agent.capabilities, executors: agent.toolExecutors },
    options.capabilityInstallations ?? [], { mode: config.mode, capabilityMode: compositionMode, google, authorizeWorkspaceRead, webstudioSource: tdb }, installedCapabilityEvidence);
  const professionalProjectionSource = options.professionalProjectionSource;
  if (cognitionV2 && professionalProjectionSource) {
    const installations = Object.freeze(installedCapabilityEvidence.map(({ packageName, nativeId, version, contractDigest, state }) =>
      Object.freeze({ packageName, nativeId, version, contractDigest, state })));
    cognitionV2.professionalProjectionPorts = {
      async read(identity, subject) {
        const snapshot = await professionalProjectionSource.read(identity, subject);
        return snapshot ? { ...snapshot, installations } : null;
      },
      assertAuthorized: (identity, subject) => professionalProjectionSource.assertAuthorized(identity, subject),
      canDisclose: (identity, row, subject) => professionalProjectionSource.canDisclose(identity, row, subject),
      authority: { slowCatalog: (tenantId, actorId, roleId) =>
        runInTenantScope({ tenantId, actorId }, () => authorityGate.slowCatalog(tenantId, actorId, roleId)) },
    };
  }
  // Required published bundles must resolve through the same registry used at dispatch.
  if(agent.capabilityMode!==compositionMode)throw Error("VIVA_COMPOSITION_PROFILE_CHANGED");
  if(agent.capabilityMode==="published"){
    if(!cognitionV2||!cognitionV2Tenants.size)throw Error("VIVA_REQUIRED_COGNITION_TENANTS");
    if(!bus.usesTransactionStore(db))throw Error("VIVA_REQUIRED_SHARED_TRANSACTION_STORE");
    for(const tenantId of cognitionV2Tenants){
      if((await tenantService.tenantState(tenantId)).suspended)throw Error("VIVA_REQUIRED_TENANT_SUSPENDED");
      const bundle=await agent.tenantCapabilities.resolveBundle(tenantId,true);
      if(!bundle.publicationDigest)throw Error("VIVA_REQUIRED_DOMAIN_PUBLICATION");
      await reconcilePersonaActivation(tenantId);
    }
  }
  // ONTOLOGY_VALIDATE_WIRE_V1 - valida el vocabulario del tenant contra el
  // metamodelo. Fail-soft: si falla, se loguea y se sigue.
  try {
    const { validateAgainstMetamodel } = await import("../../../packages/domain/src/ontology.ts");
    const { BASE_VOCABULARY } = await import("../../../packages/domain/src/ontology-seed.ts");
    const caps = await agent.capabilities.list();
    validateAgainstMetamodel({
      entityKinds: [],
      relationKinds: [],
      capabilityKinds: caps.map((c) => c.id),
      tenantScope: "default",
      baseVocabulary: BASE_VOCABULARY,
    });
    console.log(`[ontology] validado: ${caps.length} capabilities`);
  } catch (error) {
    console.warn("[ontology] validacion fallida:", error instanceof Error ? error.message : error);
  }

  // ONTOLOGY_BUNDLE_LOAD_V1 - bundle del tenant cargado al arrancar.
  try {
    const { readFile: readOntologyFile } = await import("node:fs/promises");
    const { join: joinOntology } = await import("node:path");
    // ONTOLOGY_BUNDLE_CLIENTSDIR_FIX_V1 - clientsDir vive en otro bloque; se recalcula aqui.
    const ontologyPath = joinOntology(process.env.AGENTE_CLIENTS_DIR ?? "clientes", "default", "ontology.json");
    const raw = await readOntologyFile(ontologyPath, "utf8").catch(() => null);
    if (raw) {
      const parsed = JSON.parse(raw);
      const { ontologyBundleSchema } = await import("../../../packages/domain/src/ontology.ts");
      ontologyBundleSchema.parse(parsed);
      console.log(`[ontology] bundle cargado: ${parsed.entities?.length ?? 0} entidades`);
    }
  } catch (error) {
    console.warn("[ontology] bundle no cargado:", error instanceof Error ? error.message : error);
  }

  const automationThreads = new AutomationThreads(db);
  const runtime = makeRuntime(config, agent, auth, automationThreads);
  // APP_CTX_VARIABLES_V1 - app.ts pone `ctx` y `actor` como variables, pero solo
  // `owner` estaba declarado, asi que c.set("ctx", ...) no tenia overload valido.
  // AppCtx = ctx que consumen authz (PolicyContext) + los campos planos que ya
  // usaban las rutas (owner, actorId).
  type AppCtx = PolicyContext & { owner: string; actorId: string };
  const app = new Hono<{
    Variables: { owner: string; actor?: Actor; ctx: AppCtx };
  }>();
  const origins = new Set([...config.allowedOrigins, new URL(config.publicUrl).origin]);
  /**
   * Prepara el workspace de un usuario ya autenticado. El sembrado de ejemplo vivia solo en
   * POST /api/session con el owner "local-user", asi que quien entraba por /api/auth/login
   * (owner = user.id) veia correo, calendario y acciones vacios. Es idempotente y memoizado
   * por owner dentro de WorkspaceService, asi que se puede llamar en cada login y en cada
   * carga del workspace sin coste repetido.
   */
  const ensureOwnerWorkspace = async (owner: string) => {
    await workspace.ensureSample(owner, actions);
    await agent.ensure(owner);
    if (config.mode === "sample") await agent.refreshIdeas(owner);
  };
  // REQUEST_LOGGER_WIRE_V1
  // Ver docs/audits/02-observabilidad/miniaudit.md ("Sin traceId").
  // FOUNDER_STATUS_GATE_V1 (A21 PS1): diagnostics and Code share the same
  // canonical owner check, including the live registry and membership.
  const isFounderIdentity = async (userId: string, company: string) => {
    if (config.mode === "sample" || company !== CANONICAL_TENANT_ID) return false;
    const [me, membership, registry] = await Promise.all([
      users.getById(userId),
      tenantService.findMembership(userId, CANONICAL_TENANT_ID),
      db.get<{ adminUserId?: string }>("system", "tenant-membership", CANONICAL_TENANT_ID),
    ]);
    return Boolean(me?.active && isCanonicalOwnerEmail(me.email) && membership?.role === "owner" && registry?.adminUserId === me.id);
  };
  const isFounder = async (principal: AppCtx) =>
    principal.actor.kind === "human" && principal.actor.userId === principal.owner && isFounderIdentity(principal.owner, principal.tenantId);
  // CODE_JUEGO_V1 - qué puente de Agntia Code le toca: el del fundador en Agntia y el suyo en el espacio de juegos.
  const codeDoorFor = async (userId: string, company: string): Promise<PuertaCode> => {
    if (await isFounderIdentity(userId, company)) {
      const llave = process.env.CODE_BRIDGE_TOKEN;
      return llave ? { base: codeBridgeBase(), llave } : "sin_puente";
    }
    if (config.mode === "sample" || !await esJuego(db, company)) return "cerrada";
    const [me, membership] = await Promise.all([users.getById(userId), tenantService.findMembership(userId, company)]);
    return me?.active && membership ? puertaDelJuego() : "cerrada";
  };
  const codeDoor = async (principal: AppCtx): Promise<PuertaCode> =>
    principal.actor.kind === "human" && principal.actor.userId === principal.owner ? codeDoorFor(principal.owner, principal.tenantId) : "cerrada";

  // CODE_VIDEO_V1 - material ligero (copia, onda, tira) para <video>/<audio> del panel.
  // Va antes del auth Bearer: el reproductor no puede mandar cabeceras. La cookie es
  // corta, HttpOnly, SameSite=Strict y de esta ruta; cada peticion vuelve a mirar isFounder.
  const videoMedia = new MediaSession();
  app.get("/api/code/video/media/:project/:kind/:asset", async (c) => {
    const cookieHeader = c.req.header("cookie");
    const path = new URL(c.req.url).pathname;
    const allowed = authorizeMedia(videoMedia, cookieHeader, path);
    if (!allowed.ok) return c.json({ error: "media_forbidden" }, 403);
    const door = await codeDoorFor(allowed.claim.person, allowed.claim.company);
    if (door === "cerrada") return c.json({ error: "media_forbidden" }, 403);
    if (door === "sin_puente" || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    const range = c.req.header("range");
    if (range && !/^bytes=(?:\d{1,15}-(?:\d{1,15})?|-\d{1,15})$/.test(range)) return c.json({ error: "invalid_range" }, 416);
    try {
      const response = await fetch(`${door.base}/video/projects/${allowed.parts.project}/assets/${allowed.parts.asset}/preview/${allowed.parts.kind}`, {
        headers: { authorization: "Bearer " + door.llave, ...(range ? { range } : {}) }, redirect: "error", signal: c.req.raw.signal,
      });
      if (!response.ok) return c.json({ error: response.status === 404 ? "media_not_ready" : "code_unavailable" }, response.status === 404 ? 404 : 503);
      const headers = new Headers({ "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff" });
      for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) { const value = response.headers.get(name); if (value) headers.set(name, value); }
      return new Response(response.body, { status: response.status, headers });
    } catch { return c.json({ error: "code_unavailable" }, 503); }
  });
  app.use("*", requestLogger());
  const here = dirname(fileURLToPath(import.meta.url));
  const webDist = [
    join(here, "../../../apps/web/dist"),
    join(here, "../../../../apps/web/dist"),
  ].find((dir) => existsSync(dir));
  // WEB_COMERCIAL_V1 - el dominio comercial se atiende antes que nada de la aplicación.
  app.use("*", webComercial(webDist));
  app.use("*", async (c, next) => {
    const origin = c.req.header("origin");
    if (origin && !origins.has(origin)) return c.json({ error: "Origin is not allowed" }, 403);
    c.header("X-Content-Type-Options", "nosniff");
    c.header("Referrer-Policy", "no-referrer");
    c.header("Cache-Control", "no-store");
    await next();
  });
  app.use(
    "*",
    cors({
      origin: (origin) => (origins.has(origin) ? origin : undefined),
      allowHeaders: ["Content-Type", "Authorization", "X-Tenant-Id"],
      exposeHeaders: ["X-Tenant-Id"],
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      credentials: true,
    }),
  );
  // MEDIATECA_V1 - la subida de la mediateca lleva su propio límite (vídeos).
  const generalBodyLimit = bodyLimit({
      maxSize: 12 * 1024 * 1024,
      onError: (c) => c.json({ error: "Request is too large; PDFs must be 10 MB or smaller" }, 413),
    });
  const mediaBodyLimit = bodyLimit({
    maxSize: MEDIA_MAX_BYTES + 1024 * 1024,
    onError: (c) => c.json({ error: `El archivo supera el máximo de ${Math.round(MEDIA_MAX_BYTES / 1048576)} MB` }, 413),
  });
  const clipBodyLimit = bodyLimit({ maxSize: MAX_CLIP + 1024 * 1024, onError: (c) => c.json({ error: "Cada clip puede pesar hasta 60 MB" }, 413) });
  app.use("*", (c, next) =>
    c.req.method === "POST" && c.req.path === "/api/mediateca" ? mediaBodyLimit(c, next)
      : c.req.method === "POST" && c.req.path === "/api/clips" ? clipBodyLimit(c, next)
      : c.req.method === "POST" && c.req.path === MAIL_ENTRY ? next() : generalBodyLimit(c, next)); // CORREO_V1: su ruta pone su límite.
  app.onError((error, c) => {
    if (error instanceof z.ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of error.issues) {
        const path = issue.path.map((p) => String(p)).join(".");
        if (path) {
          if (!fields[path]) fields[path] = issue.message;
        } else if (!fields._error) {
          fields._error = issue.message;
        }
      }
      return c.json({ error: "Revisa los campos marcados", fields }, 422);
    }
    if (error instanceof AppError)
      return c.json(
        { error: error.message, ...(error.fields ? { fields: error.fields } : {}) },
        error.status,
      );
    if (error.name === "PdfError" || error.name === "RecurringEventError")
      return c.json({ error: error.message }, 422);
    if (error instanceof SyntaxError) return c.json({ error: "Invalid request data" }, 400);
    console.error(`[Laia] ${error.name}`);
    return c.json(
      {
        error:
          error.name === "GoogleApiError"
            ? error.message
            : "Request failed. Check the server setup and try again.",
      },
      502,
    );
  });
  app.route("/api/resend", resendDeliveryRoutes(tdb, process.env.RESEND_WEBHOOK_SECRET));
  // CORREO_V1 - buzones con dominio propio. Apagado sin MAIL_DOMAIN; sin clave de Resend se lee y prepara, pero no se envía.
  const mailTenant = process.env.MAIL_TENANT?.trim() || CANONICAL_TENANT_ID, resendKey = config.resendApiKey;
  const mail = process.env.MAIL_DOMAIN?.trim() ? new MailService({ db: tdb, tenantId: mailTenant, domain: process.env.MAIL_DOMAIN.trim().toLowerCase(), dataDir: config.dataDir,
    ...(options.mailSend ? { send: options.mailSend } : config.mode === "live" && resendKey ? { send: (message: Parameters<ResendClient["send"]>[0]) => new ResendClient({ apiKey: resendKey, from: message.from }).send(message) } : {}),
    isOwner: async (id) => (await tenantService.findMembership(id, mailTenant))?.role === "owner",
    isMember: async (id) => Boolean(await tenantService.findMembership(id, mailTenant)) && (await users.getById(id))?.active !== false,
    nameOf: async (id) => (await users.getById(id))?.name ?? "",
    // CORREO_EN_EL_DIARIO_V1 - evento para el diario y aviso a quien puede leer ese buzón. No llama a ningún modelo.
    happened: async (news, box) => {
      const owners = box.kind === "persona" ? [] : (await Promise.all((await users.list()).map(async (u) => (await tenantService.findMembership(u.id, mailTenant))?.role === "owner" ? [u.id] : []))).flat();
      for (const id of new Set([...box.members, ...owners])) {
        if (news.what !== "no_salio") await bus.emit(id, news.what === "recibido" ? "email.received" : "email.sent", { kind: "system", id: "correo" },
          { entityId: news.messageId, threadId: news.threadId, workspaceId: "correo", importante: news.important, ...(box.agent ? { agente: box.agent } : {}) }, { tenantId: mailTenant, dedupeKey: `correo:${id}:${news.what}:${news.messageId}` });
        if (news.what === "no_salio") await agent.notify(id, "Un correo no ha salido", `Desde el buzón de ${box.name}. Ábrelo para ver por qué y volver a enviarlo.`, undefined, `correo:${id}:${news.messageId}:${new Date().toISOString().slice(0, 13)}`);
        else if (news.what === "recibido" && news.important) await agent.notify(id, "Correo nuevo", `En el buzón de ${box.name}.`, undefined, `correo:${id}:${news.messageId}`);
      }
    } }) : null;
  agent.mail = mail;
  // CUENTA_AGNTIA_V1 y ESPACIO_V1 - la cuenta de cada persona, su Drive y su perfil, dentro de la empresa de la sesión.
  const inTenant = () => { const scope = currentTenantScope(); if (!scope) throw new AppError("Falta la empresa", 403); return scope.tenantId; };
  const memberOf = async (id: string, tenantId: string) => Boolean(await tenantService.findMembership(id, tenantId)) && (await users.getById(id))?.active !== false;
  const accounts = new Accounts({ db, users, tenants: tenantService, config, domain: accountDomain(config.publicUrl), afterLogin: ensureOwnerWorkspace, familia: (tenantId) => esJuego(db, tenantId),
    mailbox: async (ownerId, tenantId, local, user) => { if (mail && tenantId === mail.options.tenantId) await mail.createBox(await mail.viewer(ownerId), { direccion: local, name: user.name, kind: "persona", members: [user.id] }); } });
  // JUEGO_V1 - solo en el espacio de juegos: quien dirige ve, sin poder cambiarlo, lo que guarda quien no dirige. Lo de otra persona que dirige, no.
  const aCargoDe = async (quien: string): Promise<string[]> => {
    const tenantId = inTenant();
    if (!await esJuego(db, tenantId) || (await tenantService.findMembership(quien, tenantId))?.role !== "owner") return [];
    const ids = (await accounts.all(tenantId)).map((a) => a.userId), papeles = await Promise.all(ids.map((id) => tenantService.findMembership(id, tenantId)));
    return ids.filter((id, i) => id !== quien && papeles[i]?.role === "member");
  };
  // MT3 DAMASK_DRIVE_V2 - los archivos elegidos guardan versiones en Damask; Drive sigue mandando.
  const damaskDriveRef: { actual?: DamaskDrive } = {};
  const drive = new Drive({ db: tdb, dataDir: config.dataDir, tenantId: inTenant, ...(options.driveKeepFree !== undefined ? { keepFree: options.driveKeepFree } : {}), isMember: (id) => memberOf(id, inTenant()), documentos: rag, aCargoDe,
    versiones: {
      admite: async (owner, id, size) => damaskDriveRef.actual?.admite(owner, id, size),
      cambiado: async (owner, node, antes, apunta) => await damaskDriveRef.actual?.cambiado(owner, node, antes, apunta) ?? false,
      borrado: async (owner, id) => damaskDriveRef.actual?.borrado(owner, id),
    } });
  const damaskDrive = new DamaskDrive({ db: tdb, drive, ...(options.childCapabilityPorts?.damask ? { ports: options.childCapabilityPorts.damask } : {}) });
  damaskDriveRef.actual = damaskDrive;
  const profiles = new Profiles(tdb, { owner: async (id) => (await tenantService.findMembership(id, inTenant()))?.role === "owner" });
  app.route(MAIL_ENTRY, mailEntryRoutes(mail, process.env.MAIL_INBOUND_SECRET));
  // APP_WHATSAPP_WEBHOOK_MOUNT_V1 - el webhook de Meta/Evolution se monta AQUI, antes de
  // authzMiddleware: lo llama el proveedor, que no manda un Bearer, asi que detras
  // del middleware de auth recibiria 401 y el canal quedaria muerto en produccion.
  // Meta usa HMAC; Evolution usa un secreto dedicado por instancia. Ambas
  // entradas pasan por el mismo binding e inbox durable, nunca por system.
  {
    const { whatsappWebhookRoutes } = await import("./whatsapp-routes.ts");
    app.route("/api/whatsapp", whatsappWebhookRoutes(agent));
    // BILLING_WEBHOOK_MOUNT_V1 - igual que Meta: Stripe firma, no inicia sesion.
    const { billingWebhookRoutes } = await import("./billing-routes.ts");
    app.route("/api/billing", billingWebhookRoutes(db));
  }
  // Dependency checks are separate from process liveness.
  const deepHealth = async (c: Context) => {
    // HEALTH_DEEP_V2
    const checks: Record<string, unknown> = { ok: true, backend: db.backend, time: new Date().toISOString() };
    // KERNEL_LIFECYCLE_WIRE_V1 - consulta el ciclo de vida del kernel.
    try {
      const { checkKernelHealth } = await import("./kernel/lifecycle.ts");
      const report = await checkKernelHealth(kernel, { auditTenants: configuredTenants });
      checks.kernelHealth = report;
      checks.kernelConfigSource = "env";
      if (report.health === "unavailable") checks.ok = false;
    } catch (error) {
      checks.kernelHealth = { health: "unknown", error: error instanceof Error ? error.message : "unknown" };
    }
    try { checks.kernel = (kernel.deps.store as { constructor?: { name?: string } }).constructor?.name ?? "unknown"; } catch { checks.kernel = "error"; }
    try {
      await db.rawQuery("SELECT 1");
      checks.db = "ok";
    } catch {
      checks.db = "unavailable";
      checks.ok = false;
    }
    // HEALTH_DEEP_V2 - checks adicionales.
    try {
      checks.worker = (await agent.workerStatus()).running;
      checks.tenantService = Boolean(agent.tenantService);
      checks.kernel = Boolean(agent.kernel);
      checks.capabilities = (await agent.capabilities.list()).length;
      checks.guardrails = Boolean(agent.guardrails);
      checks.metrics = Boolean(agent.metrics);
      // HEALTH_METRICS_V1 - conteo por tenant del worker.
      checks.tenants = typeof (agent as unknown as { tenantService?: unknown }).tenantService === "object" ? "wired" : "absent";
    } catch (e: unknown) {
      checks.internal = e instanceof Error ? e.message : "error";
      checks.ok = false;
    }
    if (cognitionV2) {
      // COGNITION_V2_PERSONA_TENANTS_V1 - solo los tenants V2 completos condicionan
      // el health; en los hibridos un fallo de proyeccion no tumba el chat V1.
      const required = cognitionV2.fullTenants ?? cognitionV2.tenants;
      try {
        const { cognitionWorkerReady } = await import("./engine/cognition/v2/workers.ts");
        checks.cognitionV2Worker = await cognitionWorkerReady(db, cognitionV2.tenants);
      } catch { checks.cognitionV2Worker = false; }
      if (!checks.cognitionV2Worker && required.size) checks.ok = false;
    }
    return c.json(checks, checks.ok ? 200 : 503);
  };
  app.get("/api/health-deep", deepHealth);
  app.get("/api/health/deep", deepHealth);
  const releaseFile = new URL("./.release-sha", import.meta.url);
  const revision = existsSync(releaseFile) ? readFileSync(releaseFile, "utf8").trim() : "";
  app.get("/api/health", (c) => c.json({
    ok: true,
    ...(revision ? { revision } : {}),
    mode: config.mode,
    checks: {
      agentConfigured: agentConfigured(config),
      browserConfigured: Boolean(config.workerUrl && config.workerToken),
    },
  }, 200, { "Cache-Control": "no-store" }));
  const antesala = interruptor(config.dataDir);
  app.get("/api/antesala", (c) => c.json(antesala.lee(), 200, { "Cache-Control": "no-store" }));
  const publicCompanyBrand = async () => {
    const tenantId = config.autonomousTenant;
    if (!tenantId || (await tenantService.tenantState(tenantId)).suspended) return null;
    return readCompanyBrand(db, tenantId);
  };
  app.get("/api/app-brand", async c =>
    c.json(await publicCompanyBrand(), 200, { "Cache-Control": "no-store" }));
  app.route("/", installationWebRoutes(publicCompanyBrand, () => androidAssetLinks(process.env.ANDROID_ASSET_LINKS_SHA256)));
  // SESSION_RATE_LIMIT
  const sessionLimiter = new RateLimiter(30, 60000);
  const sessionAddress = (c: Context) => {
    const fwd = c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
    if (fwd) return fwd;
    try { return getConnInfo(c as unknown as Context).remote.address ?? "local"; }
    catch { return "local"; }
  };
  app.post("/api/session", async (c) => {
    const verdict = sessionLimiter.take(sessionAddress(c));
    if (!verdict.allowed) {
      c.header("Retry-After", String(Math.max(1, Math.ceil(verdict.retryAfterMs / 1000))));
      throw new AppError("Too many sign-in attempts. Try again in a minute.", 429);
    }
    const body = z.object({ accessKey: z.string().optional() }).parse(await c.req.json());
    const session = await auth.session(body.accessKey);
    await ensureOwnerWorkspace("local-user");
    return c.json(session);
  });
  app.get("/api/google/callback", async (c) => {
    if (c.req.query("error"))
      return c.html("<h1>Google connection cancelled</h1><p>You can return to Laia.</p>", 400);
    const state = c.req.query("state"),
      code = c.req.query("code");
    if (!state || !code) throw new AppError("Google callback is incomplete");
    await google.callback(state, code);
    return c.html(
      "<h1>Google is connected</h1><p>Return to Laia and refresh your workspace.</p>",
    );
  });
  // APP_JWT_WIRE_V1 - verifyJwtMiddleware antes que auth.owner. Coexisten.
  // Solo se monta si config.authProvider === "supabase". En "session" no cambia nada.
  if (config.authProvider === "supabase") {
    const { verifyJwtMiddleware } = await import("./engine/auth/jwt.ts");
    // B33_IDENTITY_WIRING_V1: authentication never creates membership.
    const { JwtMembershipActorResolver } = await import("./engine/auth/jwt-principal.ts");
    const actorService = new JwtMembershipActorResolver({ users, tenants: tenantService });
    // JWT_VERIFY_WIRE_V1 - la firma se valida de verdad: HS256 con el secreto
    // del proyecto o RS256/ES256 con la JWKS de Supabase.
    app.use(
      "/api/*",
      verifyJwtMiddleware({
        actorService,
        ...(config.supabaseJwtSecret ? { secret: config.supabaseJwtSecret } : {}),
        ...(config.supabaseUrl
          ? { jwksUrl: `${config.supabaseUrl}/auth/v1/.well-known/jwks.json` }
          : {}),
        audience: config.supabaseJwtAudience,
        ...(config.supabaseUrl ? { issuer: `${config.supabaseUrl}/auth/v1` } : {}),
      }),
    );
  }
  // OAUTH_LOGIN_PUBLIC_V1 - el login social ocurre antes de tener sesion: el
  // start redirige al proveedor y el callback vuelve con un code. Si pasan por
  // `auth.owner` responden 401 y el flujo nunca arranca.
  const isPublicAuthPath = (path: string) =>
    path === "/api/auth/login" ||
    (config.personalSession !== undefined && path === "/api/auth/personal") ||
    path === "/api/auth/logout" ||
    (config.personalSession === undefined && PUBLIC_ACCOUNT_PATHS.test(path)) ||
    path === "/api/auth/semanal/baja" || // el enlace del correo semanal: su firma es el permiso
    path === "/api/portal" || // la página de un cliente: su llave es el permiso
    path === "/api/auth/regalo/abrir" ||
    path === "/api/auth/regalo/crear" ||
    /^\/api\/auth\/oauth\/[^/]+\/(?:start|callback)$/.test(path);
  // TENANT_SWITCH_PRINCIPAL_V1 - elegir empresa exige identidad, no una empresa
  // ya resuelta: un usuario con varias memberships y sin primaria no podia ni
  // llegar al endpoint ("Selecciona una empresa autorizada"). La ruta decide con
  // el mismo resolver (previewTenantSwitch) que aplicara la peticion siguiente.
  const isTenantSelectionPath = (path: string) => path === "/api/auth/switch-tenant";
  const personalTenant = config.personalSession?.tenantId;
  const fixedTenant = personalTenant ?? config.autonomousTenant;
  const principalMemberships = async (owner: string) => {
    if (!personalTenant) return tenantService.membershipsFor(owner);
    const membership = await tenantService.findMembership(owner, personalTenant);
    return membership?.role === "owner" ? [membership] : [];
  };
  const legacyFallbackAllowed = () =>
    !tenantService.strict && compositionMode === "legacy" && (config.mode === "sample" || config.authProvider === "session");
  app.use("/api/*", async (c, next) => {
    if (isPublicAuthPath(c.req.path)) {
      await next();
      return;
    }
    const signedRoute =
      /^\/api\/files\/[^/]+\/content$|^\/api\/browsers\/[^/]+\/(?:preview|console)$/.test(
        c.req.path,
      ) || SIGNED_SPACE_PATHS.test(c.req.path);
    // APP_CTX_WIRE_V1 - ctx con actorId + sessionId + tenantId + owner.
    // OWNER_FROM_ACTOR_V1 - en modo supabase el bearer es un JWT del proveedor,
    // no una sesion local: auth.owner lo rechazaria ("Session expired") y toda
    // la API quedaria inaccesible. Con actor verificado, el owner es su userId.
    const jwtActorForTenant = c.get("actor") as Actor | undefined;
    // SIGNED_LINK_TENANT_V2 - un enlace v2 fija la empresa: el resolver la exige
    // con membership vigente y empresa activa; no vale la primaria del usuario.
    const signedLink = signedRoute && c.req.query("signature") ? auth.verifySigned(new URL(c.req.url)) : undefined;
    if (signedLink && !signedLink.tenantId && (fixedTenant || !legacyFallbackAllowed()))
      return c.json({ error: "Document link expired; refresh the workspace", code: "SIGNED_LINK_TENANT_REQUIRED" }, 401);
    const owner =
      signedLink
        ? signedLink.owner
        : jwtActorForTenant
          ? jwtActorForTenant.kind === "human"
            ? jwtActorForTenant.userId
            : jwtActorForTenant.id
          : await auth.owner(c.req.header("authorization"));
    if (signedLink) await auth.assertActiveAccount(owner);
    c.set("owner", owner);
    // USER_ACTIVE_GUARD_V1 - desactivar un usuario corta tambien las sesiones y
    // enlaces ya emitidos; antes solo impedia el siguiente login (T06). Un fallo
    // del store es 503, nunca acceso.
    if (personalTenant || !jwtActorForTenant || jwtActorForTenant.kind === "human") {
      let account: Awaited<ReturnType<typeof users.getById>>;
      try { account = await users.getById(owner); }
      catch { return c.json({ error: "No se pudo comprobar el usuario", code: "DB_UNAVAILABLE" }, 503); }
      if (account && account.active === false)
        return c.json({ error: "Usuario desactivado", code: "USER_INACTIVE", fields: { code: "USER_INACTIVE" } }, 403);
      if (personalTenant && account?.email !== config.personalSession?.email)
        return c.json({ error: "Cuenta ajena al perfil personal" }, 403);
    }
    if (fixedTenant && (c.req.path === "/api/admin" || c.req.path.startsWith("/api/admin/"))) {
      return c.json({ error: "Administración de plataforma fuera de esta instalación" }, 403);
    }
    if (isTenantSelectionPath(c.req.path)) {
      if (fixedTenant) return c.json({ error: "La empresa de la instalación es fija" }, 403);
      await next();
      return;
    }
    // SESSION_TENANT_CHOICE_V1 - orden: JWT (si lo hay), tenant elegido en la
    // sesion y, por ultimo, la membership. El tenant de la sesion solo vale si
    // el usuario sigue siendo miembro: si le revocaron el acceso, cae a su
    // membership en vez de seguir escribiendo en la empresa que dejo.
    // TENANT_PRINCIPAL_V1 - resolucion unica de tenant, actor, membership y
    // requestId. Antes un throw de la DB caia a "default" (FALLBACK_TENANT_V1)
    // y la peticion escribia en el tenant equivocado; ahora se distingue "no es
    // miembro" (403) de "la DB no responde" (503), y el fallback a default solo
    // sobrevive en modo sample.
    const queryTenant=c.req.query("tenantId"),headerTenant=c.req.header("x-tenant-id");
    if(queryTenant!==undefined&&headerTenant!==undefined&&queryTenant!==headerTenant)
      return c.json({error:"Tenant mismatch",code:"TENANT_MISMATCH"},403);
    if(signedLink?.tenantId&&((queryTenant!==undefined&&queryTenant!==signedLink.tenantId)||(headerTenant!==undefined&&headerTenant!==signedLink.tenantId)))
      return c.json({error:"Tenant mismatch",code:"TENANT_MISMATCH"},403);
    const explicitTenant = signedLink?.tenantId ?? queryTenant ?? headerTenant;
    if (explicitTenant && fixedTenant && explicitTenant !== fixedTenant)
      return c.json({error:"Tenant mismatch",code:"TENANT_MISMATCH"},403);
    const requestedTenant = explicitTenant ?? fixedTenant;
    if(requestedTenant!==undefined&&(!requestedTenant||requestedTenant.trim()!==requestedTenant||
      requestedTenant.length>100||requestedTenant.includes(":")))
      return c.json({error:"Tenant mismatch",code:"TENANT_MISMATCH"},403);
    const principalResolution = await resolveTenantPrincipal({
      // TENANT_LEGACY_FALLBACK_ALLOWED_V1 - el fallback a "default" sólo
      // sobrevive donde el modo single-tenant existe: sample o session.
      legacyFallbackAllowed: !fixedTenant && legacyFallbackAllowed(),
      owner,
      ...(jwtActorForTenant ? { jwtActor: jwtActorForTenant } : {}),
      sessionTenant: fixedTenant || signedLink?.tenantId
        ? async () => fixedTenant ?? signedLink?.tenantId
        : () => auth.sessionTenant(c.req.header("authorization")).catch(() => undefined),
      membershipTenant: (o) => tenantService.resolveStrict(o),
      membershipsFor: principalMemberships,
      hasDurableMemberships: (id) => tenantService.hasDurableMemberships(id),
      // TENANT_SUSPENSION_GUARD_V1 - el kill switch se comprueba en cada
      // petición; antes sólo lo leía el panel de admin.
      tenantState: (id) => tenantService.tenantState(id),
      ...(requestedTenant ? { requestedTenant } : {}),
      requestId: c.req.header("x-request-id") ?? "req-" + Date.now(),
    });
    if (!principalResolution.ok) {
      return c.json(
        { error: principalResolution.message, code: principalResolution.code, fields: { code: principalResolution.code } },
        principalResolution.status,
      );
    }
    const resolvedTenant = principalResolution.principal.tenantId;
    const _tenantIdForCtx = resolvedTenant;
    // APP_CTX_ACTOR_V3 - el ctx lleva el Actor completo: authz (PolicyContext)
    // lee ctx.actor.id, no un actorId plano. Si verifyJwtMiddleware no puso
    // actor, se sintetiza un actor humano del owner.
    const jwtActor = jwtActorForTenant;
    const ctxActor: Actor =
      jwtActor ??
      ({
        kind: "human",
        id: owner,
        tenantId: _tenantIdForCtx,
        userId: owner,
        roles: ["employee"],
        profile: { name: owner, language: "es" },
        active: true,
      } as Actor);
    c.set("ctx", {
      tenantId: _tenantIdForCtx,
      actor: ctxActor,
      actorId: ctxActor.id,
      sessionId: undefined,
      owner,
      requestId: c.req.header("x-request-id") ?? "req-" + Date.now(),
    });
    // OWNER_LOG_CONTEXT_V1
    const current = logContext.getStore();
    if (current) {
      logContext.enterWith({ ...current, owner });
    }
    // RESPONSE_TENANT_HEADER_V1 | 2026-10-21 | applied
    try {
      // TENANT_HEADER_FROM_CTX_V1 - la cabecera debe decir el tenant con el que
      // se ha atendido (el del JWT si lo hay), no el de membership: si no,
      // cliente y servidor discrepan sobre donde se escribio.
      const tId = resolvedTenant;
      c.header("X-Tenant-Id", tId);
      const cur2 = logContext.getStore();
      if (cur2 && !cur2.tenantId) {
        logContext.enterWith({ ...cur2, tenantId: tId });
      }
    } catch { }
    // TENANT_SCOPE_WIRE_V1 - todo lo que ocurre dentro del handler (incluido el
    // servicio de ficheros, el engine y el workspace) ve el tenant de esta
    // peticion a traves del AsyncLocalStorage. Es el punto donde multitenant
    // deja de depender de que cada servicio recuerde pasar el tenantId.
    return runInTenantScope({ tenantId: resolvedTenant, actorId: ctxActor.id }, () => next());
  });
  // APP_AUTHZ_MOUNT_V3 - el PEP va DESPUES del middleware de principal: asi
  // recibe el ctx resuelto en vez de null. Solo las rutas publicas de auth
  // llegan sin principal; cualquier otra sin ctx se rechaza (fail closed).
  app.use("/api/*", authzMiddleware(pdp, { isPublicPath: (path) => isPublicAuthPath(path) || isTenantSelectionPath(path) }));
  // JUEGO_V1 - en el espacio de juegos solo se abre lo suyo, lo pida la pantalla o no.
  app.use("/api/*", async (c, next) => {
    const ctx = c.get("ctx");
    if (ctx && !isTenantSelectionPath(c.req.path) && await esJuego(db, ctx.tenantId) &&
        !abiertoEnJuego(c.req.method, c.req.path, (await tenantService.findMembership(ctx.owner, ctx.tenantId))?.role === "owner"))
      return c.json({ error: "Esto no está en tu espacio de juegos", code: "NOT_IN_THIS_SPACE" }, 403);
    await next();
  });
  // USER_PRESENCE_V1 - quien pide trabajo despierta el de fondo de su empresa.
  const configuredPause = process.env.AGENT_PAUSE_AFTER_MINUTES;
  const userPresence = new UserPresence(db, pauseAfterMs(configuredPause ?? "10"));
  agent.modelPresence = userPresence;
  if (configuredPause !== undefined) agent.userPresence = userPresence;
  app.use("/api/*", async (c, next) => {
    const ctx = c.get("ctx");
    if (ctx && ctx.actor.kind === "human" && asksForWork(c.req.method, c.req.path))
      await userPresence.mark(ctx.tenantId).catch((error: unknown) => backgroundFailure("user presence", error));
    await next();
  });
  let observerStatus: { mode: "semantic" | "metadata"; capacity: number; dailyLimit: number } | undefined;
  if (cognitionV2) {
    const { cognitionV2Routes } = await import("./cognition-v2-routes.ts");
    cognitionV2.personaRegistry = personaRegistry;
    if (process.env.AGNTIA_PROFESSIONAL_CORPUS === "true" && !db.recordsRls) {
      const { createProfessionalRagBindingReader } = await import("./engine/cognition/v2/professional-rag-bindings.ts");
      cognitionV2.readProfessionalRagBindings = createProfessionalRagBindingReader(db);
    }
    cognitionV2.userPresence = userPresence;
    cognitionV2.reconcilePersonaActivation = reconcilePersonaActivation;
    const { KnowledgePreparation } = await import("./engine/cognition/v2/knowledge.ts");
    // 700 ms: lo que tarda en hacerse un vector, con margen. Si no llega, se busca por palabras como siempre.
    cognitionV2.context.documentMeaning = (identity, query) => runInTenantScope({ tenantId: identity.tenantId, actorId: identity.actorId }, () => rag.meaning(identity.owner, query, 12, 700));
    cognitionV2.knowledge = new KnowledgePreparation(cognitionV2, tdb, personaRegistry, rag,
      { indexPending: async (owner, tenantId) => await files.indexPending(owner, tenantId) || await drive.indexPending(owner) || drive.fichas.indexPending(owner, rag), stamp: (owner) => drive.stamp(owner) });
    cognitionV2.slow.waiting = waitingOrder(tdb);
    // TRANSVERSAL_V3 - comunicación natural entre interlocutores. Apagada por defecto.
    const { transversalTenants, installTransversal, TransversalRuntime } = await import("./engine/transversal/compose.ts");
    const transversal = new Set([...transversalTenants(process.env)].filter(tenant => cognitionV2.tenants.has(tenant)));
    if (transversal.size) {
      await installTransversal(db);
      cognitionV2.transversal = new TransversalRuntime({ db, tenants: transversal, cognition: cognitionV2, registry: personaRegistry,
        reconcile: reconcilePersonaActivation, users, memberships: tenantService, bus });
      const { transversalRoutes } = await import("./transversal-routes.ts");
      app.route("/api/transversal", transversalRoutes(cognitionV2));
    }
    const submitDrafts: NonNullable<Parameters<typeof cognitionV2Routes>[1]> = async (identity, origin, jobId) => {
      const { tenantId, actorId } = identity;
      const executorRoleId = slowExecutorRole(tenantId, actorId);
      if (!executorRoleId) throw new AppError("SLOW_AUTHORITY_PORT_UNAVAILABLE", 503);
      const batches = await cognitionV2.slow.readOperationDrafts(identity, origin)
        .catch(() => { throw new AppError("SLOW_PROVENANCE_DENIED", 409); });
      const job = batches.find(batch => batch.jobId === jobId);
      if (!job) throw new AppError("SLOW_DRAFTS_NOT_AVAILABLE", 404);
      return runInTenantScope({ tenantId, actorId }, () => proposeFromSlow(authorityGate,
        { tenantId, actorId, jobId, executorRoleId, origin: origin.inputEventId ? origin : undefined }, job.drafts, { authorizedEvidence: job.authorizedEvidence }));
    };
    app.route("/api/cognition-v2", cognitionV2Routes(cognitionV2, submitDrafts));
    // SLOW_AL_KERNEL_V1 - el worker usa esta misma puerta. Sin rol configurado, los borradores esperan.
    cognitionV2.slow.submitDrafts = async (identity, origin, jobId) => slowExecutorRole(identity.tenantId, identity.actorId)
      ? runInTenantScope({ tenantId: identity.tenantId, actorId: identity.actorId }, () => submitDrafts(identity, origin, jobId)) : null;
    if (process.env.OBSERVER_LLM_ENABLED === "true") {
      const { bindObserver } = await import("./engine/observer/runtime-binding.ts");
      const { observerRoutes } = await import("./routes/observer.ts");
      const capacity = Number(process.env.OBSERVER_LLM_CAPACITY ?? "1");
      const dailyLimit = Number(process.env.OBSERVER_LLM_DAILY_LIMIT ?? "50");
      if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 4 ||
          !Number.isSafeInteger(dailyLimit) || dailyLimit < 1 || dailyLimit > 1000)
        throw Error("OBSERVER_LIMITS_INVALID");
      const observer = bindObserver(cognitionV2, { capacity, dailyLimit });
      app.route("/api/observer", observerRoutes(observer));
      observerStatus = {
        mode: process.env.OBSERVER_SEMANTIC_ENABLED === "true" ? "semantic" : "metadata",
        capacity,
        dailyLimit,
      };
    }
    cognitionV2.slow.capture = (identity, input) => kernel.captureAsyncResult({
      tenantId: identity.tenantId, owner: identity.owner, actorId: identity.actorId, role: "system", requestId: input.operationId, ...(input.correlationId ? { correlationId: input.correlationId } : {}),
    }, input);
    agent.cognitionV2 = cognitionV2;
  }
  agent.github = github;
  // MOTORES_V1 - quien está en pausa no ayuda. Con el correo no se usan los gratis: el de Google puede aprender de lo que lee.
  const motores = new Motores(db);
  agent.motores = motores;
  const completa: typeof completeWithModel = async (input) => {
    const { enPausa, perfiles } = await motores.de(input.tenantId, input.agent), chosen = perfiles?.[0];
    if (enPausa) throw new AppError(enPausa, 409);
    return (options.mailComplete ?? completeWithModel)({ ...input, ...(chosen?.provider === "openrouter" && !esGratis(chosen.model) ? { elegido: chosen.model } : {}) });
  };
  // VISTAS_CHAT_V1 - el mismo permiso de lectura que las vistas de siempre.
  const readViews: AuthorizeRead = ({ tenantId, owner }) => workspaceDispatcher.authorizeRead({ tenantId, owner, actorId: owner });
  agent.authorizeViews = readViews;
  // FICHAS_V1 - lo que guarda la empresa. Quién dirige lo dice la pertenencia viva.
  const fichas = new Fichas(tdb, async (q, cambio) => {
    const tenantId = currentTenantScope()?.tenantId;
    if (!tenantId) return;
    // JUNTOS_V1 - va dentro de la misma operación que la ficha: si el aviso no se guarda, la ficha tampoco, y se dice.
    const said = await bus.emit(q.id, "ficha.changed", { kind: "system", id: "fichas" }, { ...cambio, ...(q.agente ? { agente: q.agente } : {}) }, { tenantId });
    if (!said.persisted && !said.pendingCommit && !said.duplicate) throw new AppError("No se ha podido guardar. Prueba otra vez.", 503);
  });
  const quienEs: QuienEs = async (userId, tenantId) => {
    const [membership, user] = await Promise.all([tenantService.findMembership(userId, tenantId), users.getById(userId).catch(() => null)]);
    return membership && user?.active ? { id: userId, nombre: user.name, dirige: membership.role === "owner" } : null;
  };
  // PATRIMONIO_V1 - archivos, ideas, decisiones y sus uniones. PostgreSQL manda; Neo4j, si está puesto, es una copia.
  const conNeo4j = neo4jDelEntorno(process.env, redPrivada);
  const patrimonio = hazPatrimonio({ db: tdb, drive, conocimiento: { files }, rag, fichas: () => fichas, quienEs: () => quienEs, complete: completa, neo4j: conNeo4j ? new Neo4j(conNeo4j) : undefined,
    lector: async (tenantId) => { const x = (await agent.tenantConfigForTenant(tenantId))?.knowledgeRecording; return x?.apiKey && x.provider === "google" && (!x.baseUrl || x.baseUrl.replace(/\/+$/, "") === "https://generativelanguage.googleapis.com/v1beta") ? { model: x.model, apiKey: x.apiKey } : null; },
    lleno: (tenantId) => enElTope(db, tenantId), coste: (tenantId, model, usd) => apuntaCoste(db, tenantId, { persona: null, model, usd }), capacidades: () => agent.capabilities.list(), chats: (owner, texto) => searchChats(tdb, owner, { texto }),
    avisa: (owner, titulo, texto, clave) => agent.notify(owner, titulo, texto, undefined, clave),
    // PROYECTOS_V1 - lo del libro que ve cada persona, y los proyectos ya escritos en clientes/<empresa>/proyectos.
    paginas: async (q, ids) => { const a = await libro.abre(), ve = visible(await isFounderIdentity(q.owner, q.tenantId)); return new Map(ids.flatMap((id) => { const p = a?.porId.get(id); return p && ve(p) ? [[id, { titulo: p.titulo, resumen: p.resumen }] as const] : []; })); },
    preparados: (tenantId) => proyectosPreparados(tenantId, [process.env.AGENTE_CLIENTS_DIR ?? "clientes", join(dirname(fileURLToPath(import.meta.url)), "../../../clientes")]) });
  // AGNTIA_RENDER_V1 - proyectos 3D; Blender corre en su propio servicio y las piezas van al Drive de cada persona.
  const render = new Render({ db: tdb, drive, motor: new Motor(config.ownRender, options.renderFetch), quienEs: () => quienEs, avisa: (owner, titulo, texto, clave) => agent.notify(owner, titulo, texto, undefined, clave), ...(options.renderCadaMs ? { cadaMs: options.renderCadaMs } : {}),
    personas: async (tenantId) => (await Promise.all((await users.list()).filter((u) => u.active).map(async (u) => (await tenantService.findMembership(u.id, tenantId)) ? [{ id: u.id, nombre: u.name }] : []))).flat() });
  // EMPRESA_EN_LA_CABEZA_V1 - lo que dicen hoy las fichas y las herramientas para abrirlas: iguales para todos los agentes.
  const libro = new LibroDeAgntia(); // EL_LIBRO_V1
  const companyTools: NonNullable<typeof agent.companyTools> = async (scope, owner, signal, personaId) => (await Promise.all([
    teamToolset(tdb, personaRegistry, scope, owner, signal, personaId), fichasToolset(fichas, quienEs, scope, owner, signal, personaId), driveToolset(drive, scope, owner, signal, personaId, loHizo(bus, owner), { files }), patrimonioToolset(patrimonio, scope, owner, signal, personaId, loHizo(bus, owner)), renderToolset(render, scope, owner, signal, personaId, loHizo(bus, owner)), agendaToolset(tdb, scope, owner, signal, loHizo(bus, owner), personaId), hojasToolset(tdb, scope, owner, signal, loHizo(bus, owner), personaId), libroToolset(libro, signal, async () => scope.actorId === owner && isFounderIdentity(owner, scope.tenantId)),
    todoDeToolset(fichas, quienEs, {
      notas: async (texto) => cognitionV2?.tenants.has(scope.tenantId) ? (await cognitionV2.context.nearest(await cognitionV2.identity(scope.tenantId, scope.actorId, owner, "chat"), texto, 8))
        .map((r) => ({ titulo: r.title, dice: r.body.slice(0, 500), cuando: r.createdAt.slice(0, 10) })) : [],
      documentos: async (texto) => (await rag.search(owner, texto, 4)).map((h) => ({ documento: h.sourceName, dice: h.text.slice(0, 600) })),
      chats: (texto) => searchChats(tdb, owner, { texto }),
    }, scope, owner, signal)])).filter((set) => set !== null);
  agent.companyTools = companyTools;
  // CUIDADO_JUEGO_V1 - se avisa a quien dirige sin copiar lo escrito: lo de Maya y Gonzo lo lee en los chats.
  const avisaDeCuidado = async (tenantId: string, owner: string, peligro: boolean, a: { quien: string; clave: string; chat?: string; /** Lo de Agntia Code es de cada uno: no se enseña ni se copia. */ privado?: boolean; /** DIARIO_JUEGO_V1 - lo ha contado en su diario. */ diario?: true }) => {
    // Lo que escribe quien dirige es suyo: no se le cuenta a nadie.
    if ((await tenantService.findMembership(owner, tenantId))?.role === "owner") return;
    const cuentas = (await accounts.all(tenantId)).filter((a) => a.userId !== owner), nombre = (await users.getById(owner))?.name ?? "Alguien";
    const titulo = a.chat ? peligro ? "Mira este chat cuanto antes" : "Mira este chat" : peligro ? "Habla con esta persona cuanto antes" : "Aviso del juego";
    const texto = a.chat ? `${nombre} ha escrito a ${a.quien} algo que conviene que leas. Está en sus chats.` : a.diario ? `${nombre} ha contado en su diario algo que preocupa. El diario es suyo y no se copia: pregúntale cómo está.` : a.privado ? `${nombre} ha escrito algo delicado en ${a.quien}. Lo que escribe ahí es privado y no se copia: pregúntale cómo está.` : `${nombre} le ha dicho algo delicado a ${a.quien}, un personaje del juego. Esas charlas no se guardan: pregúntale cómo está.`;
    for (const c of cuentas) if ((await tenantService.findMembership(c.userId, tenantId))?.role === "owner")
      await agent.notify(c.userId, titulo, texto, undefined, a.clave, { persona: owner, ...(a.chat ? { chat: a.chat } : {}) });
  };
  agent.ownAgent = async (tenantId, owner = "", threadId, dicho) => await esJuego(db, tenantId) ? runInTenantScope({ tenantId, actorId: owner || "juego" }, () => agenteDelChat(tdb, owner, threadId, (que, quien, mensaje) =>
    avisaDeCuidado(tenantId, owner, que.aviso === "peligro", { quien: quien === "maya" ? "Maya" : "Gonzo", clave: `cuidado:${owner}:${threadId}:${mensaje}`, ...(threadId ? { chat: threadId } : {}) }),
    // MAYA_IMAGEN_V1 - con su tope por persona y día, y nunca en una alarma.
    creaConIa && !enAlarma() ? async (hilo, mensaje, signal) => creaConIa ? imagenesDeMaya({ db: tdb, files, drive }, creaConIa, { tenantId, actorId: owner }, owner, { threadId: hilo, messageId: mensaje }, signal, loHizo(bus, owner), (c) => apuntaCoste(db, tenantId, c)) : null : undefined, typeof puertaDelJuego() !== "string", dicho)) : null;
  agent.agentOfProcedure = (tenantId, sopId) => agentOfProcedure(personaRegistry, tenantId, sopId);
  agent.nameOfRecord = ({ tenantId, owner }, modulo, id) => runInTenantScope({ tenantId, actorId: owner }, async () => {
    const person = await quienEs(owner, tenantId), known = MODULO_IDS.find((m) => m === modulo);
    return person && known ? (await fichas.una(known, id, person).catch(() => null))?.nombre : undefined;
  });
  if (cognitionV2) cognitionV2.companyFacts = async ({ tenantId, actorId }, question) => runInTenantScope({ tenantId, actorId }, async () => {
    const person = await quienEs(actorId, tenantId);
    if (!person) return { versions: [], mentioned: "" };
    const found = await fichasDe(fichas, person, question);
    // SUCESOS_V1 - además de las fichas: lo hecho, lo que falló, lo que espera su aprobación y el correo que esa persona puede leer.
    if (found.dia) {
      const [hecho, buzones] = await Promise.all([sucesos(tdb, actorId).catch(() => null), mail ? mail.viewer(actorId).then((who) => mail.overview(who)).then((o) => o.boxes).catch(() => []) : []]);
      const suma = (k: "sinLeer" | "importantes" | "porAprobar") => buzones.reduce((n, b) => n + b.counts[k], 0);
      Object.assign(found.dia, hecho ?? {}, buzones.length && (suma("sinLeer") || suma("porAprobar")) ? { correo: { sin_leer: suma("sinLeer"), importantes_sin_leer: suma("importantes"), por_aprobar: suma("porAprobar") } } : {});
    }
    return { versions: pintaFichas(found), mentioned: mencionadas(found) };
  });
  // RECUERDO_COMPARTIDO_V1 - las mismas dos herramientas para LAIA y para los demás.
  if (cognitionV2) agent.recallTools = (scope, owner, threadId, signal, messageId) => recallToolset(cognitionV2, tdb, scope, owner, threadId, signal, messageId);
  // CHAT_FOTOS_V1 - ver las fotos del chat, igual para LAIA y para los demás.
  agent.chatImages = (scope, owner, messages, onlyNow) => chatSight(files, scope, owner, messages, onlyNow);
  if (cognitionV2) cognitionV2.chatImages = agent.chatImages;
  // CREAR_EN_EL_CHAT_V1 - imágenes y vídeos cuestan dinero: solo el fundador, y nunca en una alarma. Guardar archivos, cualquiera los suyos.
  let creaConIa: CreaConIa | undefined;
  const crear = async (scope: { tenantId: string; actorId: string }, owner: string, signal: AbortSignal, turn: { threadId: string; messageId?: string | undefined; personaId?: string | undefined }) =>
    crearToolset({ db: tdb, files, drive }, creaConIa && !enAlarma() && scope.actorId === owner && await isFounderIdentity(owner, scope.tenantId) ? creaConIa : undefined, scope, owner, turn, signal, loHizo(bus, owner), (c) => apuntaCoste(db, scope.tenantId, c));
  agent.crear = crear;
  if (cognitionV2) cognitionV2.chatTools = async (scope, owner, signal, threadId, personaId, messageId) => {
    const sets = (await Promise.all([recallToolset(cognitionV2, tdb, scope, owner, threadId, signal, messageId), professionalReadings(agent, scope, owner, threadId, signal), workToolset(agent, scope, owner, signal), encargoToolset(agent, tdb, personaRegistry, scope, owner, signal, { threadId, messageId, personaId }), github.toolset(scope, owner, signal), mailToolset(mail, scope, owner, signal, personaId),
      viewToolset(tdb, { tenantId: scope.tenantId, owner }, readViews, { threadId, messageId: messageId ?? "", ...(personaId ? { personaId } : {}) }, signal), crear(scope, owner, signal, { threadId, messageId, personaId })])).filter((set) => set !== null).concat(await companyTools(scope, owner, signal, personaId));
    return sets.length ? { tools: sets.flatMap((set) => set.tools), instructions: sets.map((set) => set.instructions).join("") } : null;
  };
  // CODE_RUN_GOVERNED_V1 - el mismo bridge privado del Computer, como puerto del
  // runtime para la capacidad gobernada code_run. Apagado salvo CODE_RUN_ENABLED=1.
  if (process.env.CODE_RUN_ENABLED === "1" && process.env.CODE_BRIDGE_TOKEN) {
    const { HttpCodeBridge } = await import("./engine/execution/code-run.ts");
    agent.codeBridge = new HttpCodeBridge(codeBridgeBase(), process.env.CODE_BRIDGE_TOKEN);
  }
  // ESTADO_INTELIGENCIA_V1 - qué pieza funciona, cuál no y por qué. Sin claves ni contenido.
  app.get("/api/observer/inteligencia", async (c) => {
    const principal = c.get("ctx");
    if (!await isFounder(principal)) return c.json({ error: "observer_status_forbidden" }, 403);
    c.header("Cache-Control", "no-store");
    return c.json({ piezas: await estadoInteligencia(db, cognitionV2 ?? null, principal.tenantId, process.env, slowExecutorRole(principal.tenantId, principal.actorId) !== undefined), at: new Date().toISOString() });
  });
  app.get("/api/observer/status", async (c) => {
    const principal = c.get("ctx");
    if (!await isFounder(principal)) return c.json({ error: "observer_status_forbidden" }, 403);
    c.header("Cache-Control", "no-store");
    return c.json({
      observer: observerStatus ? { mounted: true, ...observerStatus } : { mounted: false },
      cognition: {
        mode: cognitionV2?.enabledForRequest() ? "full" : personaTenants.includes(principal.tenantId) ? "persona" : "legacy",
        embeddedWorkerConfigured: Boolean(cognitionV2 && process.env.COGNITION_V2_EMBEDDED_WORKER === "true"),
      },
      capabilities: { scope: compositionMode, runnerProfile },
      code: {
        proxyConfigured: Boolean(process.env.CODE_BRIDGE_TOKEN && process.env.CODE_PROXY_ENABLED === "1"),
        runBridgeMounted: Boolean(agent.codeBridge),
        executionCertified: process.env.CODE_EXECUTION_CERTIFIED === "1",
      },
    });
  });
  // CODE_JUEGO_V2 - va antes que lo del fundador: en el espacio de juegos nada de /api/code llega a sus rutas.
  const enElJuego = async (principal: AppCtx) => {
    if (principal.tenantId !== JUEGO_TENANT || config.mode === "sample" || !await esJuego(db, principal.tenantId)) return null;
    if (principal.actor.kind !== "human" || principal.actor.userId !== principal.owner) return "cerrada" as const;
    const [me, membership] = await Promise.all([users.getById(principal.owner), tenantService.findMembership(principal.owner, JUEGO_TENANT)]);
    return me?.active && membership ? { id: principal.owner, dirige: membership.role === "owner" } : "cerrada" as const;
  };
  montaCodeJuego(app as never, { quien: (c) => enElJuego(c.get("ctx") as AppCtx), puerta: () => puertaDelJuego(), db: tdb, completa,
    sigue: async (c) => { const [quien, owner] = await Promise.all([enElJuego(c.get("ctx") as AppCtx), auth.owner(c.req.header("authorization"))]); return Boolean(quien && quien !== "cerrada" && quien.dirige && owner === c.get("owner")); },
    nombre: async (id) => { const [membership, user] = await Promise.all([tenantService.findMembership(id, JUEGO_TENANT), users.getById(id).catch(() => null)]); return membership && user?.active ? user.name : null; },
    avisa: (id, peligro) => runInTenantScope({ tenantId: JUEGO_TENANT, actorId: id }, () => avisaDeCuidado(JUEGO_TENANT, id, peligro, { quien: "Agntia Code", clave: `cuidado:${id}:code:${peligro}:${new Date().toISOString().slice(0, 13)}`, privado: true })) });
  // CODE_VIDEO_V1 - cookie de 15 min para el material ligero del panel. Solo fundador.
  app.post("/api/code/video/media-session", async (c) => {
    const principal = c.get("ctx");
    if (await codeDoor(principal) === "cerrada") return c.json({ error: "code_forbidden" }, 403);
    const secure = cookieSecure(c.req.url, c.req.header("host"), c.req.header("x-forwarded-proto"));
    const value = videoMedia.sign(principal.owner, principal.tenantId);
    return c.json({ expires_in: 900, media: "/api/code/video/media" }, 200, { "set-cookie": videoMedia.cookie(value, secure), "cache-control": "no-store" });
  });
  // CODE_VIDEO_V1 - trozos de un video del movil hacia el editor. Mismo fundador, mas cuerpo.
  app.put("/api/code/video/projects/:project/uploads/:upload/:offset", bodyLimit({
    maxSize: 8 * 1024 * 1024, onError: (c) => c.json({ error: "body_too_large" }, 413),
  }), async (c) => {
    const door = await codeDoor(c.get("ctx"));
    if (door === "cerrada") return c.json({ error: "code_forbidden" }, 403);
    const { project, upload, offset } = c.req.param();
    if (door === "sin_puente" || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    if (!/^[a-f0-9]{32}$/.test(project) || !/^[a-f0-9]{32}$/.test(upload) || !/^\d{1,12}$/.test(offset)) return c.json({ error: "code_route_denied" }, 404);
    try {
      const response = await fetch(`${door.base}/video/projects/${project}/uploads/${upload}/${offset}`, {
        method: "PUT", headers: { authorization: "Bearer " + door.llave, "content-type": "application/octet-stream" },
        body: await c.req.arrayBuffer(), redirect: "error", signal: AbortSignal.timeout(120_000),
      });
      return new Response(response.body, { status: response.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    } catch { return c.json({ error: "code_unavailable" }, 503); }
  });
  // CODE_VIDEO_V1 - un cambio hecho con el dedo. Ruta aparte: un montaje con muchos subtítulos no cabe en el límite general.
  app.patch("/api/code/video/projects/:project", bodyLimit({
    maxSize: 2_000_000,
    onError: (c) => c.json({ error: "body_too_large" }, 413),
  }), async (c) => {
    const door = await codeDoor(c.get("ctx"));
    if (door === "cerrada") return c.json({ error: "code_forbidden" }, 403);
    const project = c.req.param("project");
    if (door === "sin_puente" || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    if (!/^[a-f0-9]{32}$/.test(project)) return c.json({ error: "code_route_denied" }, 404);
    try {
      const response = await fetch(`${door.base}/video/projects/${project}`, {
        method: "PATCH", headers: { authorization: "Bearer " + door.llave, "content-type": "application/json" }, body: await c.req.text(), redirect: "error", signal: AbortSignal.timeout(20_000),
      });
      return new Response(response.body, { status: response.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    } catch { return c.json({ error: "code_unavailable" }, 503); }
  });
  // ESTUDIO_V1 - el Estudio Creativo, antes del paso general: aquí entran archivos grandes.
  // Vale con guion bajo en medio o sin él: es fácil escribirla de las dos formas.
  const llaveNano = process.env.NANOGPT_API_KEY?.trim() || process.env.NANO_GPT_API_KEY?.trim();
  const estudioIa = creaConIa = montaEstudio(app as never, {
    lleva: async (c, que, donde, nombre) => { const scope = c.get("ctx") as { tenantId: string }, n = await lleva({ db: tdb, files, drive }, { tenantId: scope.tenantId, actorId: c.get("owner") as string }, que, donde, { nombre }); return `Guardado en ${donde === "drive" ? "Drive" : "la mediateca"}: ${n.nombre}`; },
    puerta: (c) => codeDoor(c.get("ctx")), ...(config.ownVoice ? { voz: config.ownVoice } : {}),
    gasto: { lee: async () => { const g = await db.get<{ id: string; dia: string; usd: number }>("system", "estudio-gasto", "hoy"); return g ? { dia: g.dia, usd: g.usd } : null; }, guarda: (g) => db.put("system", "estudio-gasto", { id: "hoy", ...g }) },
    ia: process.env.ESTUDIO_IA === "1" && openRouterLaneKey() ? { llave: openRouterLaneKey()! } : undefined,
    nano: llaveNano ? { llave: llaveNano } : undefined });
  // MUSICA_IA_V1 - canciones con IA para la mesa de DJ. Cuestan dinero: solo el fundador, y con el tope del día del Estudio.
  montaMusica(app as never, { ...(estudioIa ? { compone: estudioIa.compone } : {}), puede: (c) => isFounder(c.get("ctx") as AppCtx), quien: (c) => c.get("owner") as string });
  // Founder-only CODE PMV proxy. Browser credentials never reach Computer.
  app.all("/api/code/*", bodyLimit({
    maxSize: 160000,
    onError: (c) => c.json({ error: "body_too_large" }, 413),
  }), async (c) => {
    const principal = c.get("ctx");
    const door = await codeDoor(principal);
    if (door === "cerrada") return c.json({ error: "code_forbidden" }, 403);
    // Fixed private address, not a user-selected upstream.
    if (door === "sin_puente" || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    const { base, llave: token } = door;
    const path = c.req.path.slice("/api/code".length);
    const terminalStream = /^\/terminals\/t-[a-f0-9]{8}\/stream$/;
    const videoFile = /^\/video\/projects\/[a-f0-9]{32}\/(?:assets\/[a-f0-9]{32}\/frames\/\d{1,5}(?:\.\d)?|covers\/[0-2]\.png|renders\/[a-f0-9]{32}\/(?:podcast|clip-\d{2})\.(?:mp4|srt|ass))$/;
    const videoDelete = /^\/video\/projects\/[a-f0-9]{32}$/;
    const videoBrandPut = /^\/video\/brand$/;
    const get = /^(?:\/(?:health|model-catalog|open-models|chats|tools|controls|loop|terminals|video)|\/video\/(?:brand|styles)|\/video\/projects\/[a-f0-9]{32}(?:\/uploads\/[a-f0-9]{32}|\/changes|\/texts|\/shorts|\/covers|\/vision)?|\/terminals\/t-[a-f0-9]{8}\/(?:stream|events)|\/sessions\/[a-zA-Z0-9_-]{1,80}\/(?:messages|events|native|notices|output\/[a-f0-9-]{36}))$/;
    const post = /^(?:\/(?:runs|controls|tools\/policy|tools\/decision|terminals|video\/projects)|\/video\/projects\/[a-f0-9]{32}\/(?:uploads|render|undo|remove-silences|captions|cancel|polish|clean-speech|shorts|see|auto-zoom|changes\/[a-zA-Z0-9_-]{1,80}\/(?:undo|apply))|\/terminals\/t-[a-f0-9]{8}\/(?:input|paste|say|resize|close|photo)|\/sessions\/[a-zA-Z0-9_-]{1,80}\/(?:cancel|loop\/stop))$/;
    const method = c.req.method;
    if (!(method === "DELETE" && videoDelete.test(path) || method === "PUT" && videoBrandPut.test(path) || (method === "GET" ? get.test(path) || videoFile.test(path) : method === "POST" && post.test(path)))) {
      return c.json({ error: "code_route_denied" }, 404);
    }
    // Execution remains disabled until effective isolation is deployed.
    if (path === "/runs" && process.env.CODE_EXECUTION_CERTIFIED !== "1") return c.json({error:"code_isolation_pending"},503);
    // CODE_TERMINALS_V1 - la pantalla del terminal en directo. Dura lo que dure la app abierta,
    // y cada minuto se vuelve a comprobar que sigue pudiendo.
    if (terminalStream.test(path)) {
      const cut = new AbortController();
      const recheck = setInterval(() => {
        void Promise.all([codeDoor(principal), auth.owner(c.req.header("authorization"))])
          .then(([now, owner]) => { if (typeof now === "string" || now.base !== base || owner !== principal.owner) cut.abort(); }, () => cut.abort());
      }, 60_000);
      recheck.unref();
      cut.signal.addEventListener("abort", () => clearInterval(recheck), { once: true });
      c.req.raw.signal.addEventListener("abort", () => cut.abort(), { once: true });
      try {
        const response = await fetch(base + path, { headers: { authorization: "Bearer " + token }, redirect: "error", signal: cut.signal });
        if (!response.ok || !response.body) {
          cut.abort();
          return c.json({ error: response.status === 404 ? "terminal_closed" : response.status === 403 ? "terminal_disabled" : "code_unavailable" }, response.status === 404 ? 404 : response.status === 403 ? 403 : 503);
        }
        return new Response(response.body.pipeThrough(new TransformStream({ flush: () => cut.abort() })), {
          headers: { "content-type": "text/event-stream", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" },
        });
      } catch { cut.abort(); return c.json({ error: "code_unavailable" }, 503); }
    }
    // FOTO_AL_TERMINAL_V1 - la foto ya está subida: aquí solo llega su id, y se la lleva el terminal que está delante.
    if (method === "POST" && /^\/terminals\/t-[a-f0-9]{8}\/photo$/.test(path)) {
      const { archivo } = z.strictObject({ archivo: z.uuid() }).parse(await c.req.json().catch(() => null));
      const file = await files.get(principal.owner, archivo), bytes = await files.bytes(principal.owner, archivo, principal.tenantId);
      try {
        const response = await fetch(base + path, { method: "POST", redirect: "error", signal: AbortSignal.timeout(30_000), headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: JSON.stringify({ name: file.name, data: bytes.toString("base64") }) });
        return new Response(response.body, { status: response.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
      } catch { return c.json({ error: "code_unavailable" }, 503); }
    }
    // CODE_VIDEO_V1 - fotogramas y videos ya montados, sin pasar por la memoria del servidor.
    if (videoFile.test(path)) {
      try {
        const range = c.req.header("range");
        const response = await fetch(base + path, { headers: { authorization: "Bearer " + token, ...(range ? { range } : {}) }, redirect: "error", signal: c.req.raw.signal });
        const headers = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" });
        for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) { const value = response.headers.get(name); if (value) headers.set(name, value); }
        return new Response(response.body, { status: response.status, headers });
      } catch { return c.json({ error: "code_unavailable" }, 503); }
    }
    const safeCodeRunId = (value: unknown) =>
      typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value) ? value : undefined;
    let codeRunId: string | undefined;
    try {
      const after = c.req.query("after");
      const query = after !== undefined && /\/output\/|\/events$|\/video\/projects\/[a-f0-9]{32}\/changes$/.test(path) && /^\d{1,12}$/.test(after) ? "?after=" + after : "";
      let body = method === "POST" || (method === "PUT" && videoBrandPut.test(path)) ? await c.req.text() : undefined;
      if (body !== undefined && Buffer.byteLength(body) > 160000) return c.json({error:"body_too_large"},413);
      if (path === "/runs" && body !== undefined) {
        try { codeRunId = safeCodeRunId(JSON.parse(body)?.requestId); }
        catch { /* The bridge validates the request body. */ }
      }
      if(path==="/runs" && body!==undefined){
        let parsed: any;
        try { parsed=JSON.parse(body); } catch { return c.json({error:"invalid_json"},400); }
        if(parsed?.attachments!==undefined){
          if(process.env.CODE_ATTACHMENT_EXECUTION_ENABLED!=="1"||process.env.CODE_ATTACHMENT_TRANSFER_ENABLED!=="1")return c.json({error:"code_attachments_unavailable"},503);
          const refs=z.array(z.strictObject({id:z.string().uuid()})).min(1).max(5).refine(items=>new Set(items.map(item=>item.id)).size===items.length).safeParse(parsed.attachments);
          if(!refs.success||!codeRunId||typeof parsed.sessionId!=="string"||!/^[a-zA-Z0-9_-]{1,80}$/.test(parsed.sessionId)||parsed.loop||parsed.sprint)return c.json({error:"invalid_code_attachments"},400);
          if(refs.data.length>1&&process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED!=="1")return c.json({error:"code_multiple_attachments_pending"},409);
          const receipts=await transferCodeAttachments({files,owner:principal.owner,tenantId:principal.tenantId,sessionId:parsed.sessionId,runId:codeRunId.toLowerCase(),artifactIds:refs.data.map(ref=>ref.id),base,token});
          body=JSON.stringify({...parsed,attachments:receipts.map(({id,sha256,name,mimeType,size})=>({id,sha256,metadata:{name,mimeType,size}}))});
        }
      }
      const response = await fetch(base + path + query, {
        method, headers: { authorization: "Bearer " + token, "content-type": "application/json" },
        ...(body !== undefined ? {body} : {}), redirect: "error", signal: AbortSignal.timeout(15000)
      });
      if(path==="/runs"){
        const runId=safeCodeRunId(response.headers.get("X-Code-Run-Id"))??codeRunId;
        if(runId)console.info(JSON.stringify({event:"code_proxy_run",runId,status:response.status}));
      }
      if (response.status === 401) return c.json({error:"code_upstream_auth_failed"},502);
      if(path==="/health"&&method==="GET"&&response.ok){
        const health=await response.json();
        const attachmentsEnabled=health.attachmentsEnabled===true&&process.env.CODE_ATTACHMENT_EXECUTION_ENABLED==="1"&&process.env.CODE_ATTACHMENT_TRANSFER_ENABLED==="1"&&process.env.CODE_EXECUTION_CERTIFIED==="1";
        return c.json({...health,attachmentsEnabled,multipleAttachmentsEnabled:attachmentsEnabled&&health.multipleAttachmentsEnabled===true&&process.env.CODE_MULTIPLE_ATTACHMENTS_ENABLED==="1"},200,{"cache-control":"no-store"});
      }
      return new Response(response.body,{status:response.status,headers:{"content-type":"application/json","cache-control":"no-store"}});
    } catch {
      if(codeRunId)console.warn(JSON.stringify({event:"code_proxy_run_unconfirmed",runId:codeRunId}));
      return c.json({error:"code_unavailable"},503);
    }
  });
  app.get("/api/workspace", async (c) => {
    const owner = c.get("owner");
    const snapshot = await workspace.snapshot(owner, c.req.query("q"));
    snapshot.browsers = snapshot.browsers.map((s) => browser.decorate(owner, s));
    return c.json(snapshot);
  });
  // BILLING_AFTER_AUTH
app.post("/api/billing/customer", async (c) => {
    const body = z.object({ email: z.email(), name: z.string().min(1).max(200) }).parse(await c.req.json());
    const { StripeClient } = await import("../../../packages/integrations/src/stubs/stripe.ts");
    const client = new StripeClient({ apiKey: config.stripeApiKey });
    return c.json(await client.createCustomer(body.email, body.name));
  });
  app.post("/api/billing/payment-link", async (c) => {
    const body = z
      .object({
        amountCents: z.number().int().positive().max(100_000_000),
        currency: z.string().regex(/^[a-z]{3}$/),
        description: z.string().min(1).max(200),
      })
      .parse(await c.req.json());
    const { StripeClient } = await import("../../../packages/integrations/src/stubs/stripe.ts");
    const client = new StripeClient({ apiKey: config.stripeApiKey });
    return c.json(await client.createPaymentLink(body.amountCents, body.currency, body.description));
  });
  app.get("/api/billing/invoices", async (c) => {
    const customerId = z.string().regex(/^cus_[A-Za-z0-9]+$/).parse(c.req.query("customerId"));
    const { StripeClient } = await import("../../../packages/integrations/src/stubs/stripe.ts");
    const client = new StripeClient({ apiKey: config.stripeApiKey });
    return c.json(await client.listInvoices(customerId));
  });

  app.use("/api/agent/*", async (c, next) => {
    if (c.req.method === "GET" || c.req.method === "HEAD" || c.req.method === "OPTIONS") { await next(); return; }
    const body = await c.req.raw.clone().json().catch(() => null);
    await validateTenantInBody(c.get("owner"), body, "/api/agent" + new URL(c.req.url).pathname, tenantService);
    await next();
  });
  app.route("/api/agent", agentRoutes(agent, { pdp, fieldFilter }));
  app.route("/api/events", eventsRoutes(bus));
  // SOP_SKILLS_TENANT_WIRE_V1 - skills y SOPs viven bajo `tenantId:owner`.
  // Montadas con el store crudo, el panel de un tenant provisionado listaba 0.
  app.route("/api/skills", skillsRoutes(tdb));
  const { chatSopCatalogRoutes } = await import("./chat-sop-catalog-routes.ts");
  app.route("/api/chat-sop-catalog", chatSopCatalogRoutes(tdb, { pdp, fieldFilter }, authorizeWorkspaceRead));
  if (process.env.AGNTIA_LEARNING_REVIEW === "true") {
    const { learningReviewRoutes } = await import("./skills/learning-review-routes.ts");
    app.route("/api/sops/learning", learningReviewRoutes(tdb, agent));
  }
  app.route("/api/sops", sopRoutes(tdb, agent));
  // TENANT_SWITCH_PRINCIPAL_V1 - misma decision que el middleware con la empresa
  // destino como eleccion de sesion: membership vigente, compat legacy,
  // suspension y 403/503 coinciden con la peticion siguiente.
  const previewTenantSwitch = (owner: string, tenantId: string) => resolveTenantPrincipal({
    legacyFallbackAllowed: !fixedTenant && legacyFallbackAllowed(),
    owner,
    sessionTenant: async () => tenantId,
    membershipTenant: (o) => tenantService.resolveStrict(o),
    membershipsFor: principalMemberships,
    hasDurableMemberships: (id) => tenantService.hasDurableMemberships(id),
    tenantState: (id) => tenantService.tenantState(id),
    requestedTenant: tenantId,
    requestId: "switch-" + Date.now(),
  });
  // USER_COMPANIES_V1 - empresas del selector: mismas reglas que el resolver.
  app.route("/api/auth", authRoutes(db, users, {
    config,
    ...(!fixedTenant ? { afterLogin: ensureOwnerWorkspace } : {}),
    previewTenantSwitch,
    listCompanies: (owner) => tenantService.companiesFor(owner, fixedTenant),
  }, bus));
  // OAUTH_LOGIN_V1 - login con Google y GitHub. Se monta aparte de authRoutes
  // porque sus endpoints son redirects completos del navegador, no JSON.
  {
    const { oauthLoginRoutes } = await import("./oauth-login.ts");
    // ACME_OWNER_BINDING_V1 - el login de GitHub recibe el TenantService vivo
    // para atar al owner del demo acme sin construir una cache paralela.
    app.route("/api/auth/oauth", oauthLoginRoutes(db, users, config, tenantService));
  }
  // APP_SIGNUP_ROUTES_V1 - endpoints publicos de signup y verify.
  if (!config.autonomousTenant) {
    const { signupRoutes } = await import("./auth-signup.ts");
    app.route("/api/auth", signupRoutes({ db, config, users, tenantService }));
  }
    // TENANT_RATE_LIMITER_WIRE_V1 - limite en memoria para RAG y threads.
  const tenantLimiter = new RateLimiter(100, 60 * 60 * 1000);
  // TENANT_RATE_LIMITER_WIRE_ROUTES_V1 - RAG y threads comparten tenantLimiter
  // con chat: un tenant no puede saturar solo RAG ni solo threads sin consumir
  // su cuota global.
  // TENANT_LIMITER_WIRE_ROUTES_V1 — rag recibe tenantService para rate limit real.
  app.route("/api/rag", ragRoutes(rag, db, files, tenantLimiter, tenantService, { pdp, fieldFilter }));
  // BUSCADOR_V1 - patrimonio de información (repos y chats), índice local del rastreador.
  app.route("/api/buscador", searchRoutes());
  // MEDIATECA_V1 - vídeos, reels, fotos, marca, audio y documentos de Conocimiento.
  // CAPTURA_CONOCIMIENTO_V1 - una grabación enviada por el propietario la lee Gemini si él lo ha encendido; la puerta decide y el runtime ejecuta.
  const captureProfile = async (tenantId: string) => {
    const profile = (await agent.tenantConfigForTenant(tenantId))?.knowledgeRecording;
    return profile?.apiKey && profile.provider === "google" ? profile : null;
  };
  app.route("/api/mediateca", mediaRoutes(tdb, files, {
    async state(ctx, owner) {
      const can = ctx.actor.kind === "human" && ctx.actor.id === owner && (await tenantService.findMembership(owner, ctx.tenantId))?.role === "owner";
      return { available: await captureProfile(ctx.tenantId) !== null, can, active: can && await captureTrigger(tdb, knowledgeRecordingCapability, ctx.tenantId, owner) !== null };
    },
    set: (ctx, owner, active) => setCapture(tdb, knowledgeRecordingCapability, ctx.tenantId, owner, active),
    async submit(ctx, owner, artifact) {
      if (ctx.actor.kind !== "human" || ctx.actor.id !== owner || ctx.actor.tenantId !== ctx.tenantId || !artifact.contentSha256) return { status: "not_configured" };
      const trigger = await captureTrigger(tdb, knowledgeRecordingCapability, ctx.tenantId, owner);
      if (!trigger || !await captureProfile(ctx.tenantId)) return { status: "not_configured" };
      if (artifact.size > MAX_RECORDING_BYTES) return { status: "too_long" };
      const key = authorityDigest(["knowledge-recording", artifact.id, artifact.contentSha256]);
      return authorityGate.authorize({ schemaVersion: 2, id: key, tenantId: ctx.tenantId,
        proposer: { kind: "system", triggerId: trigger.id, source: { kind: "event", ref: artifact.id } },
        target: trigger.target, input: { fileId: artifact.id, sha256: artifact.contentSha256 },
        rationale: "Leer la grabación que el propietario ha enviado a Conocimiento.", evidence: [],
        executorRoleId: trigger.executorRoleId!, idempotencyKey: key, authority: "none", createdAt: new Date().toISOString(),
      }, ctx);
    },
  }));
  app.route("/api/correo", mailRoutes(mail, completa));
  app.route("/api/hojas", sheetRoutes(tdb, aCargoDe)); // HOJAS_V1
  app.route("/api/libro", libroRoutes(libro, (c) => isFounder(c.get("ctx" as never) as AppCtx))); // EL_LIBRO_V1
  app.route("/api/fichas", fichasRoutes(fichas, quienEs)); // FICHAS_V1
  app.route("/api/gestoria", gestoriaRoutes(fichas, quienEs, gestoriaDelEntorno()));
  app.route("/api/portal", portalRoutes(fichas, (tenantId) => tenantService.publicName(tenantId)));
  // Los correos que manda la propia app: el de los chats de la semana y el del espacio de juegos.
  const semanalFrom = config.emailFrom, semanalSend = options.mailSend ?? (config.mode === "live" && resendKey && semanalFrom ? (message: Parameters<ResendClient["send"]>[0]) => new ResendClient({ apiKey: resendKey, from: semanalFrom }).send(message) : undefined);
  let informeJuego: { start(): void; stop(): void; tick(): Promise<number> } | undefined;
  {
    const space = { drive, profiles, auth, users, complete: completa, isMember: memberOf, address: async (id: string, tenantId: string) => (await accounts.byUser(id, tenantId))?.id ?? null, damask: damaskDrive };
    app.route("/api/drive", driveRoutes(space));
    app.route("/api/archivos", archivosRoutes({ drive, conocimiento: { files }, rag, complete: completa, nombre: async (id) => (await users.getById(id))?.name ?? "Alguien" })); // ARCHIVOS_V1
    app.route("/api/patrimonio", patrimonioRoutes(patrimonio)); // PATRIMONIO_V1
    app.route("/api/render", renderRoutes(render)); // AGNTIA_RENDER_V1
    app.route("/api/perfil", profileRoutes(space));
    if (config.personalSession === undefined) {
      if (!config.autonomousTenant) app.route("/api/auth/agntia", accountEntryRoutes(accounts));
      app.route("/api/cuenta", accountRoutes(accounts));
      if (!config.autonomousTenant) { const juego = juegoRoutes({ db, records: tdb, users, tenants: tenantService, accounts, isFounder: (ctx) => isFounder(ctx as AppCtx),
        completa, avisa: (owner, que, quien, donde) => runInTenantScope({ tenantId: JUEGO_TENANT, actorId: owner }, () => avisaDeCuidado(JUEGO_TENANT, owner, que.aviso === "peligro", { quien: quien === "maya" ? "Maya" : "Gonzo", ...(donde ? { diario: true as const } : {}), clave: `cuidado:${owner}:${donde ?? "llamada"}:${quien}:${que.aviso}:${new Date().toISOString().slice(0, 13)}` })),
        dibujos: (userId, hilo) => creacionesDe({ db: tdb, files }, { tenantId: JUEGO_TENANT, actorId: userId }, hilo),
        foto: async (viewer, id) => { const f = (await profiles.get(id)).foto; if (!f) return null; const u = new URL(auth.sign(viewer, `/api/perfil/imagen/${f}`)); return u.pathname + u.search; },
        ...(semanalSend ? { envia: (m) => semanalSend({ ...m, from: semanalFrom ?? "chats@localhost.test" }) } : {}) }); app.route("/api/juego", juego.app); informeJuego = juego.informe; }
    }
  }
  // AGENDA_V1 - lo previsto para cada profesional; no ejecuta nada.
  // MUNDO_3D_V1 - mundos y piezas de Gaming.
  app.route("/api/mundos", worldRoutes({ db, ...(options.worldsFetch ? { fetch: options.worldsFetch } : {}),
    ...(config.ownVoice ? { ownVoice: config.ownVoice } : {}),
    // Un aviso por personaje, persona y hora: insistir no llena la campana.
    avisa: async ({ tenantId, owner }, peligro, personaje) => { if (await esJuego(db, tenantId)) await runInTenantScope({ tenantId, actorId: owner }, () => avisaDeCuidado(tenantId, owner, peligro, { quien: personaje, clave: `cuidado:${owner}:mundo:${personaje}:${peligro}:${new Date().toISOString().slice(0, 13)}` })); },
    // Los personajes contestan con el modelo gratis de NVIDIA, que tarda un segundo. Si no está o falla, con el de siempre.
    complete: async (input) => {
      const rapido = options.mailComplete ? undefined : perfilDe(DE_FUERA);
      if (rapido) try { const dicho = await pregunta(rapido, [{ role: "system", content: input.system }, { role: "user", content: input.user }], 220, { signal: AbortSignal.any([AbortSignal.timeout(6_000), ...(input.signal ? [input.signal] : [])]) }); if (dicho.trim()) return dicho; } catch { /* sigue el de siempre */ }
      return (options.mailComplete ?? completeWithModel)({ tenantId: input.tenantId, agent: "laia", system: input.system, user: input.user, ...(input.signal ? { signal: input.signal } : {}) });
    } }));
  // ELIA_V1 - la charla con Elia; su modelo corre en esta máquina.
  const dirige = async (owner: string, tenantId: string) => (await quienEs(owner, tenantId))?.dirige ?? false;
  app.route("/api/antesala", antesalaRoutes(antesala, ({ tenantId, owner, persona }) => persona ? isFounderIdentity(owner, tenantId) : Promise.resolve(false)));
  app.route("/api/motores", motoresRoutes(motores, dirige, (tenantId, owner, person) => talkIdOf(personaRegistry, tenantId, person, owner) !== null, creaGasto(db)));
  app.route("/api/elia", eliaRoutes(createElia({ db: tdb, memory, dirige, motores, nameOf: async (owner) => (await users.getById(owner))?.name.trim().split(/\s+/)[0], ...(options.eliaFetch ? { fetch: options.eliaFetch } : {}) })));
  // MODELOS_CHAT_V1 - charla directa con cada modelo, sin herramientas ni datos de la empresa.
  app.route("/api/modelos", modelosChatRoutes({ db: tdb, files, dirige, apunta: (tenantId, model, usd) => apuntaCoste(db, tenantId, { persona: "modelos", model, usd }), ...(options.modelosFetch ? { fetch: options.modelosFetch } : {}) }));
  // DESPERTADOR_V1 - las alarmas de la agenda. El reloj solo lo arranca index.ts; aquí se monta.
  const despertador = new Despertador(tdb, {
    chat: (owner) => chatAgent(config, agent, owner, automationThreads),
    identidad: (tenantId, person, owner) => talkIdOf(personaRegistry, tenantId, person, owner),
    impide: async (tenantId, owner, person) => config.agentBackend === "agui" || (!agentConfigured(config) && !cognitionV2?.enabledForRequest()) ? "No hay un modelo configurado."
      : (await tenantService.tenantState(tenantId)).suspended ? "La empresa está suspendida."
        : !await memberOf(owner, tenantId) ? "Quien puso la alarma ya no tiene acceso."
        // Solas, las alarmas no pueden dejar sin uso a la persona: como mucho, la mitad del día.
        : await enElTope(db, tenantId, 0.5) ? "Hoy ya se ha usado mucho la inteligencia y las alarmas se han parado hasta mañana." : (await motores.de(tenantId, person)).enPausa ?? null,
    avisa: (owner, titulo, texto, clave) => agent.notify(owner, titulo, texto, undefined, clave),
    hizo: (owner, hecho) => loHizo(bus, owner)(hecho),
  });
  app.route("/api/agenda", agendaRoutes(tdb, personaRegistry, async ({ tenantId, owner }) =>
    (await tenantService.findMembership(owner, tenantId))?.role === "owner"
      ? founderBoard(tenantId, [process.env.AGENTE_CLIENTS_DIR ?? "clientes", join(dirname(fileURLToPath(import.meta.url)), "../../../clientes")]) : null, despertador));
  // FICHA_PROFESIONAL_V1 - su historia, sus procedimientos y su trabajo registrado.
  app.route("/api/profesionales", professionalRoutes(tdb, personaRegistry, async (scope) => cognitionV2?.knowledge?.company(scope) ?? null));
  app.route("/api/chat-views", chatViewsRoutes(tdb, readViews, (scope, threadId) => creacionesDe({ db: tdb, files }, scope, threadId)));
  // TENANT_LIMITER_WIRE_ROUTES_V1 — threads recibe tenantService para rate limit real.
  const olvido = new Olvido(tdb, db, cognitionV2 ? cognitionV2.context : null);
  // CHATS_SEMANALES_V1 - solo lo arranca index.ts, y solo con CHATS_SEMANALES=1.
  const personas = async () => (await Promise.all((await users.list()).filter((u) => u.active !== false && u.email).map(async (u) =>
    (await tenantService.membershipsFor(u.id)).map((m) => ({ id: u.id, tenantId: m.tenantId, nombre: u.name, correo: u.email, dirige: m.role === "owner" }))))).flat();
  const semanal = new Semanal({ db: tdb, url: config.publicUrl.replace(/\/$/, ""), quienes: personas, firma: (m) => auth.seal(m), vale: (m, f) => auth.sealed(m, f),
    ...(semanalSend ? { envia: (m) => semanalSend({ ...m, from: semanalFrom ?? "chats@localhost.test" }) } : {}) });
  app.route("/api/auth/semanal", semanal.bajaRoutes());
  app.route("/api/privacidad", privacidadRoutes(tdb, olvido));
  app.route("/api/threads", threadRoutes(tdb, tenantLimiter, automationThreads, { pdp, fieldFilter },
    async (threadId, agent) => {
      const scope = currentTenantScope();
      if (!scope || !cognitionV2?.transversal?.enabledFor(scope.tenantId)) return null;
      return cognitionV2.transversal.snapshot(await cognitionV2.identity(scope.tenantId, scope.actorId, scope.actorId, "chat"), threadId, agent);
    }, (tenantId, owner, threadId) => olvido.chat(tenantId, owner, threadId)));
  const { portfolioRoutes } = await import("./portfolio-routes.ts");
  app.route("/api/portfolio", portfolioRoutes(tdb, { pdp, fieldFilter }, authorizeWorkspaceRead));
  // PROJECTS_TENANT_STORE_V1 (integracion conexion-20): con el store crudo los
  // proyectos se guardaban bajo el usuario y no bajo la empresa: el mismo
  // proyecto aparecia en todas sus empresas y Cartera (que lee por empresa) no
  // lo veia. Con tdb la clave es empresa+usuario, como skills, SOPs y tareas.
  app.route("/api/projects", projectRoutes(tdb, { pdp, fieldFilter }));
  const { createScopedActorActivationService } = await import("./engine/agents/personas/activation.ts");
  const actorActivation = createScopedActorActivationService(db,undefined,bus);
  // REGALO_V1 - el hijo del fundador entra en el equipo humano y habla con los profesionales de siempre.
  app.route("/api/auth/regalo", giftEntryRoutes({ db }));
  app.route("/api/regalo", giftRoutes({ db, records: tdb, tenants: tenantService, isFounder: (ctx) => isFounder(ctx as AppCtx), activation: actorActivation, reconcile: reconcilePersonaActivation }));
  const activationApprovalId = z.string().min(1).max(100);
  const activationInput = z.object({
    publicationId: z.string().regex(/^[a-f0-9]{64}$/),
    approvalId: activationApprovalId,
    enabled: z.boolean(),
    owners: z.array(z.string().min(1)).max(100),
    sopIds: z.array(z.string().min(1)).max(100),
  }).strict();
  const activationRequest = activationInput.extend({
    approvalId: z.string().regex(/^actor-activation:[a-zA-Z0-9_-]{1,80}$/),
    reason: z.string().trim().min(1).max(2000),
  });
  const activationDecision = z.object({
    owner: z.string().min(1),
    approvalId: activationApprovalId,
    digest: z.string().regex(/^[a-f0-9]{64}$/),
    decision: z.enum(["approve", "reject"]),
  }).strict();
  const requireActivationPrincipal = (ctx: AppCtx) => {
    if (ctx.actor.kind !== "human" || ctx.actor.userId !== ctx.owner || ctx.actorId !== ctx.owner) {
      throw new AppError("Human session required", 403);
    }
  };
  const runActorActivation = async <T,>(operation: () => Promise<T>): Promise<T> => {
    try {
      return await operation();
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      switch (error.message) {
        case "ACTOR_AUTHENTICATED_SCOPE_REQUIRED":
        case "ACTOR_OWNER_NOT_AUTHORIZED":
        case "ACTOR_TENANT_SUSPENDED":
        case "ACTOR_APPROVAL_DECISION_FORBIDDEN":
        case "ACTOR_ACTIVATION_APPROVAL_DENIED":
        case "ACTOR_ACTIVATION_APPROVER_REVOKED":
          throw new AppError("Actor activation forbidden", 403);
        case "ACTOR_PUBLICATION_SCOPE":
          throw new AppError("Actor publication not found", 404);
        case "ACTOR_ACTIVATION_ASSIGNMENTS":
        case "ACTOR_SOP_INACTIVE_OR_MISSING":
        case "ACTOR_SOP_CAPABILITY_DENIED":
          throw new AppError("Invalid actor activation assignments", 422);
        case "ACTOR_APPROVAL_REQUEST_CONFLICT":
        case "ACTOR_APPROVAL_REQUEST_RACE":
        case "ACTOR_APPROVAL_DECISION_CONFLICT":
        case "ACTOR_APPROVAL_DECISION_RACE":
        case "ACTOR_ACTIVATION_REPLAY_CONFLICT":
        case "ACTOR_ACTIVATION_RECEIPT_CONFLICT":
          throw new AppError("Actor activation conflict", 409);
        default:
          throw error;
      }
    }
  };
  app.post("/api/actor-activation/requests", async (c) => {
    requireActivationPrincipal(c.get("ctx"));
    const { reason, ...input } = activationRequest.parse(await c.req.json());
    return c.json(await runActorActivation(() => actorActivation.request(input, reason)));
  });
  app.post("/api/actor-activation/decisions", async (c) => {
    requireActivationPrincipal(c.get("ctx"));
    const input = activationDecision.parse(await c.req.json());
    return c.json(await runActorActivation(() => actorActivation.decide(input)));
  });
  app.post("/api/actor-activation/apply", async (c) => {
    requireActivationPrincipal(c.get("ctx"));
    const input = activationInput.parse(await c.req.json());
    const result = await runActorActivation(() => actorActivation.activate(input));
    await refreshInstalledPersona(personaRegistry, db, c.get("ctx").tenantId, result.personaId);
    return c.json(result);
  });

  // PERSONAS_WIRE_V1 - endpoints de personas del tenant.
  // APP_PERSONAS_KERNEL_V1 - pasa el kernel a personasRoutes.
  app.use("/api/agent-personas/*", async (c, next) => {
    await reconcilePersonaActivation(c.get("ctx").tenantId);
    await next();
  });
  // KERNEL_AUTHORITY_GATE_V1 - montaje de la puerta del kernel (logica en engine/authority).
  // OBSERVATION_ROUTES_V1 - informes de observacion (solo lectura, empresa de la sesion).
  // OBSERVATION_CAPABILITIES_V1 - la observacion lee el registro C8 y los ejecutores de este proceso.
  // One installation receipt feeds cognition and observation; the census reports the
  // package version (pin), not the contract version, and never invents a missing pin.
  const observedInstallations = Object.freeze(installedCapabilityEvidence.map(entry => ({ ...entry,
    version: entry.pin?.version ?? "NO_DATA", state: entry.pin ? "registered_with_pin" : "registered_unpinned" })));
  setCapabilitySource({ list: () => agent.capabilities.list(), executors: () => [...agent.toolExecutors.keys()], installed: () => observedInstallations });
  app.route("/api/observation", observationRoutes({ db, tenants: tenantService, isFounder,
    async retrySetAside(tenantId, id, eventId) {
      const listener = [notificationsListener(tdb), reactionsListener(agent.reactions)].find((l) => l.id === id);
      return listener ? retrySetAside(tdb, tenantId, listener, eventId) : false;
    }, ...(cognitionV2 ? { cognition: cognitionV2 } : {}) }));
  app.route("/api/operations", authorityRoutes(authorityGate, createProcedureAdmin({ service: agent, tenants: tenantService })));
  app.route("/api/agent-personas", personasRoutes({
    registry: personaRegistry,
    db,
    automationThreads,
    kernel,
    ...(tenantService ? { tenantService } : {}),
    authz: { pdp, fieldFilter },
  }));
  // COMPANY_ROUTES_V1 - espacio "Hoy": estado de la empresa y alta de personas
  // por parte de su owner (rol de empresa, no rol de plataforma).
  {
    const { companyRoutes } = await import("./company-routes.ts");
    app.route("/api/company", companyRoutes(agent, users, db, config));
  }
  // APP_ASSIGNMENT_WIRE_V1 - rutas de delegacion controlada (F3).
  {
    const { AssignmentService: AssignSvc } = await import("./engine/assignments/service.ts");
    const { defaultAssignmentRegistry: defaultAssignReg } = await import("./engine/assignments/registry.ts");
    const { assignmentsRoutes: assignRoutes } = await import("./engine/assignments/routes.ts");
    const assignmentService = new AssignSvc({ pdp, db, registry: defaultAssignReg() });
    app.route("/api/assignments", assignRoutes({ service: assignmentService }));
  }
  // COMPUTER_ROUTES_WIRE_V1 — pasa tenantService para que computerRoutes
// resuelva el tenantId real al importar PDFs.
app.route("/api/computer", computerRoutes(computer, files, tenantService));
  // ADMIN_ROUTES_WIRE_V1 - endpoints de admin.
  {
    const { adminRoutes } = await import("./admin-routes.ts");
    app.route("/api/admin", adminRoutes(agent, users));
  }
  // APP_ADMIN_CLIENTS_V1 - panel maestro de clientes.
  {
    const { adminClientsRoutes } = await import("./admin-clients.ts");
    app.route("/api/admin/clients", adminClientsRoutes(agent, users));
  }
  // APP_METRICS_V1 - endpoint Prometheus.
  {
    const { metricsRoutes } = await import("./metrics-exporter.ts");
    app.route("/metrics", metricsRoutes(agent, users));
  }
  // APP_ADMIN_TENANTS_V1 - panel admin de tenants.
  {
    const { adminTenantsRoutes } = await import("./admin-tenants.ts");
    app.route("/api/admin/tenants", adminTenantsRoutes(agent, users, db));
  }
  // APP_NOTIF_STREAM_V1 - SSE de notificaciones.
  {
    const { notificationsStreamRoutes } = await import("./notifications-stream.ts");
    // TENANT_WIRE_NOTIFICATIONS_V1 — pasa tenantService para filtrar SSE por tenant.
    // SSE_PRINCIPAL_REVALIDATE_V1 - misma decision que el middleware en cada tick.
    const stillAuthorized = async (owner: string, tenantId: string) => {
      const account = await users.getById(owner);
      if (account && account.active === false) return false;
      const decision = await resolveTenantPrincipal({
        legacyFallbackAllowed: legacyFallbackAllowed(), owner,
        sessionTenant: async () => tenantId,
        membershipTenant: (o) => tenantService.resolveStrict(o),
        membershipsFor: (id) => tenantService.membershipsFor(id),
        hasDurableMemberships: (id) => tenantService.hasDurableMemberships(id),
        tenantState: (id) => tenantService.tenantState(id),
        requestedTenant: tenantId, requestId: "sse-revalidate",
      });
      return decision.ok;
    };
    app.route("/api/notifications", notificationsStreamRoutes(agent, tenantService, undefined, stillAuthorized));
  }
  // APP_NOTIF_PREFS_V1 - preferencias de notificaciones.
  {
    const { notificationPrefsRoutes } = await import("./notification-prefs.ts");
    // TENANT_WIRE_NOTIFICATIONS_V1 — pasa tenantService para resolver tenantId de prefs.
    app.route("/api/notifications", notificationPrefsRoutes(db, tenantService, undefined, browserPush));
  }
  // APP_FORM_ROUTES_V1 - formularios asistidos.
  {
    const { formRoutes } = await import("./form-routes.ts");
    app.route("/api/forms", formRoutes(agent));
  }
  // APP_INTEGRATIONS_V1 - WhatsApp, Stripe, GMB, Social.
  {
    const { whatsappRoutes } = await import("./whatsapp-routes.ts");
    app.route("/api/whatsapp", whatsappRoutes(agent));
    const { billingRoutes } = await import("./billing-routes.ts");
    app.route("/api/billing", billingRoutes(db));
    const { gmbRoutes } = await import("./gmb-routes.ts");
    app.route("/api/gmb", gmbRoutes(agent));
    const { socialRoutes } = await import("./social-routes.ts");
    app.route("/api/social", socialRoutes(agent));
    // APP_VOICE_WIRE_V1 - agente de telefono (Vapi) con scope de empresa.
    const { voiceRoutes } = await import("./voice-routes.ts");
    app.route("/api/voice", voiceRoutes(agent));
    // APP_LEADS_WIRE_V1 - descubrimiento de leads (Google Places) por empresa.
    const { leadsRoutes } = await import("./leads-routes.ts");
    app.route("/api/leads", leadsRoutes(agent));
    // ANALYTICS_OVERVIEW_WIRE_V1 (E19) - el panel lee del tenant, no de fixtures.
    const { analyticsRoutes } = await import("./routes/analytics.ts");
    app.route("/api/analytics", analyticsRoutes({ db: tdb }));
  }
  // COGNITION_ROUTES_WIRE_V1 - tarjetas del slow por owner y tenant.
  {
    const { cognitionRoutes } = await import("./cognition-routes.ts");
    app.route("/api/cognition", cognitionRoutes(cognitionCards));
  }
  // KERNEL_ROUTES_WIRE_V1 - endpoints de debug del kernel.
  {
    const { kernelRoutes } = await import("./kernel-routes.ts");
    // KERNEL_ROUTES_ADMIN_WIRE_V1
    // Ver: docs/audits/09-kernel-cognitivo/miniaudit.md.
    app.route("/api/kernel", kernelRoutes(kernel, users, tenantService));
  }
  // APP_VIEWS_WIRE_V1 - endpoint publico de resolucion de vistas. Antes solo
  // estaba bajo /api/admin/views/resolve (requireAdmin) y el frontend llamaba
  // a /api/views/resolve, que no existia. Ahora el endpoint publico esta
  // cableado y usa la instancia del resolver del proceso.
  {
    const { viewsRoutes } = await import("./routes/views.ts");
    app.route("/api/views", viewsRoutes(workspaceModuleRegistry, workspaceDispatcher));
  // WS_ROUTES_WIRE_V1 - endpoints del catalogo de workspaces.
  {
    const { workspacesRoutes } = await import("./routes/workspaces.ts");
    app.route("/api/workspaces", workspacesRoutes(workspaceModuleRegistry, workspaceDispatcher));
  }
  }
  // BUSINESS_ROUTES_WIRE_V1
  const { businessRoutes } = await import("./business-routes.ts");
  app.route("/api/business", businessRoutes(graph, truth, workspaceRegistry, stateMachines));
  app.get("/api/calendars", async (c) => c.json(await workspace.calendars(c.get("owner"))));
  app.get("/api/calendar/events", async (c) => {
    const query = z
      .object({
        calendarId: z.string().min(1).max(1024).optional(),
        timeMin: z.iso.datetime({ offset: true }).optional(),
        timeMax: z.iso.datetime({ offset: true }).optional(),
      })
      .parse(c.req.query());
    if (
      query.timeMin &&
      query.timeMax &&
      (Date.parse(query.timeMax) <= Date.parse(query.timeMin) ||
        Date.parse(query.timeMax) - Date.parse(query.timeMin) > 366 * 86400000)
    )
      throw new AppError("Choose a calendar range between one moment and 366 days", 422);
    return c.json(await workspace.events(c.get("owner"), query));
  });
  app.get("/api/drive/files", async (c) => {
    const query = z.object({ q: z.string().trim().max(500).optional() }).parse(c.req.query());
    return c.json(await workspace.driveFiles(c.get("owner"), query.q));
  });
  app.get("/api/drive/files/:id/content", async (c) =>
    c.json(await workspace.readDriveFile(c.get("owner"), c.req.param("id"))),
  );
  // DRIVE_EXPLICIT_INDEX_ROUTE_V1 - seleccionar un archivo para indexarlo es
  // una mutacion autenticada separada de la lectura; no indexar al hacer GET.
  app.post("/api/drive/files/:id/index", async (c) =>
    c.json(await workspace.indexDriveFile(c.get("owner"), c.req.param("id"))),
  );
  app.get("/api/mail/threads/:id", async (c) =>
    c.json(await workspace.thread(c.get("owner"), c.req.param("id"))),
  );
  /**
   * C05_SHARED_ACTION_ACCESS_V1 - permiso del actor dentro de la empresa de la
   * peticion. Relee la membership fresca: el cache enruta, no autoriza. Sin alta
   * de rol se conserva el comportamiento single-tenant (`sample`/`session`), que
   * no tiene matriz que aplicar; en multiempresa la respuesta es 403.
   */
  const requireCompanyAccess = async (
    ctx: AppCtx,
    permission: "actions.approve" | "records.read",
  ): Promise<void> => {
    const actorUserId = ctx.actor.kind === "human" ? ctx.actor.userId : ctx.actor.id;
    const membership = await tenantService.findMembership(actorUserId, ctx.tenantId);
    if (membership) {
      const access = tenantAccess({
        membership,
        state: await tenantService.tenantState(ctx.tenantId),
        permission,
      });
      if (!access.ok) throw access.error;
      return;
    }
    if (config.mode !== "sample" && config.authProvider !== "session") {
      throw new AppError("No eres miembro de esta empresa", 403, { code: "NO_MEMBERSHIP" });
    }
    // C05_REVOCATION_STRICT_V1 - el camino de compatibilidad single-tenant solo
    // vale en una empresa sin matriz de roles. Si la empresa ya tiene
    // memberships durables, no tener fila significa "sin rol" (revocado), no
    // "cuenta antigua": revocar corta la aprobación en la petición siguiente.
    if (await tenantService.hasDurableMemberships(ctx.tenantId).catch(() => true)) {
      throw new AppError("No eres miembro de esta empresa", 403, { code: "NO_MEMBERSHIP" });
    }
  };
  app.post("/api/actions", async (c) => {
    const input = proposalSchema.parse(await c.req.json());
    if (input.kind === "email.send")
      for (const id of input.data.attachmentIds) await files.get(c.get("owner"), id);
    return c.json(await actions.propose(c.get("owner"), input), 201);
  });
  // C05_SHARED_ACTION_INBOX_V1 - el aprobador ve lo que preparo otro actor de
  // su empresa. Listado minimo (sin payload) y acotado al tenant de la peticion.
  app.get("/api/actions/pending", async (c) => {
    const ctx = c.get("ctx");
    await requireCompanyAccess(ctx, "records.read");
    return c.json(await actions.pendingInCompany(ctx.tenantId, 100));
  });
  app.post("/api/actions/:id/decide", async (c) => {
    const body = z
      .object({ hash: z.string(), decision: z.enum(["approve", "deny"]) })
      .parse(await c.req.json());
    // APPROVAL_TENANT_PERMISSION_V1 - preparar no es aprobar. Antes esta ruta
    // solo comprobaba el owner: un `member` de la empresa aprobaba su propia
    // propuesta sin que la matriz se consultara. Ahora, si el actor tiene rol
    // de empresa, se relee la membership fresca y se exige `actions.approve`.
    // Denegar sigue libre: no produce efecto externo y el actor debe poder
    // retirar lo que preparo. Sin alta de rol se conserva el comportamiento
    // single-tenant (cuenta legacy), que no tiene matriz que aplicar.
    const ctx = c.get("ctx");
    const actorUserId = ctx.actor.kind === "human" ? ctx.actor.userId : ctx.actor.id;
    const owner = c.get("owner");
    const id = c.req.param("id");
    // C05_SHARED_APPROVAL_V1 - aprobar una propuesta ajena de la misma empresa.
    // La propuesta vive en la zona de quien la preparo (ahi esta su conexion y
    // su revision), asi que se resuelve dentro del tenant ya resuelto y se
    // decide con ese owner. Fuera de la empresa no se encuentra: 404, sin efecto.
    let target = owner;
    if (body.decision === "approve") {
      await requireCompanyAccess(ctx, "actions.approve");
      if (!(await actions.getApproval(owner, id))) {
        const shared = await actions.findInCompany(ctx.tenantId, id);
        if (!shared) throw new AppError("Action not found", 404);
        target = shared.owner;
      }
    }
    return c.json(await actions.decide(target, id, body.hash, body.decision, actorUserId));
  });
  app.get("/api/drafts", async (c) => c.json(await db.list(c.get("owner"), "drafts")));
  app.post("/api/drafts", async (c) => {
    const body = emailDraftSchema.extend({ id: z.string().optional() }).parse(await c.req.json());
    const existing = body.id
      ? await db.get<{ createdAt: string }>(c.get("owner"), "drafts", body.id)
      : null;
    if (body.id && !existing) throw new AppError("Draft not found", 404);
    return c.json(
      await db.put(c.get("owner"), "drafts", {
        ...body,
        id: body.id ?? randomUUID(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      }),
      201,
    );
  });
  const ensureMainThreadId = async (owner: string) => {
    // MAIN_CONVERSATION_TENANT_V1 (A19 PS1): the main pointer and its messages
    // must use the same session-scoped store as the other conversation routes.
    await tdb.insertIfAbsent(owner, "conversation-settings", { id: "main", threadId: randomUUID(), existing: false });
    const main = await tdb.get<{ threadId: string }>(owner, "conversation-settings", "main");
    if (!main) throw new AppError("Main conversation could not be loaded", 503);
    return main.threadId;
  };
  app.get("/api/main-thread", async (c) => {
    const owner = c.get("owner");
    const threadId = await ensureMainThreadId(owner);
    const created = await tdb.insertIfAbsent(owner, "conversations", {
      id: threadId,
      messages: [],
      createdAt: new Date().toISOString(),
    });
    return c.json({ threadId, existing: !created });
  });
  app.get("/api/conversation", async (c) => {
    const owner = c.get("owner");
    const threadId = await ensureMainThreadId(owner);
    return c.json((await tdb.get(owner, "conversations", threadId)) ?? { id: threadId, messages: [] });
  });
  app.put("/api/conversation", async (c) => {
    const owner = c.get("owner");
    const threadId = await ensureMainThreadId(owner);
    const body = await c.req.json();
    const messages = z.array(z.unknown()).max(1000).parse(body.messages);
    for (const message of messages) MessageSchema.parse(message);
    await tdb.put(owner, "conversations", { id: threadId, messages });
    return c.json({ ok: true });
  });
  const { documentReadRoutes } = await import("./document-read-routes.ts");
  app.route("/api/documents", documentReadRoutes(tdb, { pdp, fieldFilter }, authorizeWorkspaceRead, files));
  const { PapeleraArchivos, papeleraRoutes } = await import("./papelera-archivos.ts");
  const papeleraArchivos = new PapeleraArchivos({ db: tdb, files, rag });
  app.route("/api/papelera", papeleraRoutes(papeleraArchivos));
  // CLIPS_V1 - los clips de sonido de cada persona. Con El Mundo solo comparte el fundador, y allí dentro quien dirige.
  app.route("/api/clips", clipsRoutes({ db: tdb, files, papelera: () => papeleraArchivos, limpia, hayLimpieza,
    comparte: async (c) => { const ctx = c.get("ctx") as unknown as AppCtx, dentro = await enElJuego(ctx); return dentro ? dentro !== "cerrada" && dentro.dirige : await esJuego(db, JUEGO_TENANT) && await isFounderIdentity(ctx.owner, ctx.tenantId); } }) as never);
  app.post("/api/files", async (c) => {
    const data = await c.req.parseBody();
    const file = data.file;
    if (!(file instanceof File)) throw new AppError("Choose a PDF file");
    return c.json(
      await files.import(
        c.get("owner"),
        file.name,
        new Uint8Array(await file.arrayBuffer()),
        "Uploaded by you",
        "default", // FALLBACK_TENANT_V1
      ),
      201,
    );
  });
  app.get("/api/files/:id/content", async (c) => {
    const file = await files.get(c.get("owner"), c.req.param("id"));
    c.header("Content-Type", file.mimeType);
    // MEDIATECA_V1 - vídeo y audio se reproducen en la página y admiten saltos (Range).
    const playable = /^(video|audio)\//.test(file.mimeType);
    const disposition = file.mimeType.startsWith("image/") || file.mimeType === "application/pdf" || playable
      ? "inline"
      : "attachment";
    c.header("Content-Disposition", `${disposition}; filename*=UTF-8'${encodeURIComponent(file.name)}`);
    const bytes = await files.bytes(c.get("owner"), file.id);
    if (playable) {
      c.header("Accept-Ranges", "bytes");
      const range = byteRange(c.req.header("Range"), bytes.length);
      if (range === "invalid") {
        c.header("Content-Range", `bytes */${bytes.length}`);
        return c.body(null, 416);
      }
      if (range) {
        c.header("Content-Range", `bytes ${range.start}-${range.end}/${bytes.length}`);
        return c.body(bytes.subarray(range.start, range.end + 1), 206);
      }
    }
    return c.body(bytes);
  });
  app.post("/api/files/:id/fill", async (c) => {
    const body = z
      .object({ fields: z.record(z.string(), z.union([z.string(), z.boolean()])) })
      .parse(await c.req.json());
    return c.json(await files.fill(c.get("owner"), c.req.param("id"), body.fields), 201);
  });
  app.post("/api/mail/import-attachment", async (c) => {
    const body = z.object({ reference: z.string() }).parse(await c.req.json());
    return c.json(await workspace.importAttachment(c.get("owner"), body.reference), 201);
  });
  app.post("/api/google/connect", async (c) => {
    const body = z.object({ capability: z.enum(["read", "write"]) }).parse(await c.req.json());
    if (config.mode === "sample") {
      // GOOGLE_SAMPLE_SETTINGS_TENANT_V1 - workspace.connected/connection leen
      // `settings/google` con tdb ("tenant:owner"). Escribirlo con el Store crudo
      // hacia que desconectar no desconectara nada: la accion preparada se
      // aprobaba igual porque la lectura seguia viendo el seed enabled:true.
      await tdb.put(c.get("owner"), "settings", {
        id: "google",
        enabled: true,
        connectionId: randomUUID(),
      });
      return c.json({ url: null, connected: true });
    }
    return c.json(await google.connect(c.get("owner"), body.capability === "write"));
  });
  app.post("/api/google/disconnect", async (c) => {
    if (config.mode === "sample")
      await tdb.put(c.get("owner"), "settings", { id: "google", enabled: false });
    else await google.disconnect(c.get("owner"));
    return c.json({ ok: true });
  });
  app.get("/api/google/status", async (c) => {
    const owner = c.get("owner");
    const connection = await workspace.connection(owner);
    // GOOGLE_STATUS_SCOPES_V1 (campana 11) - el panel necesita ver la cuenta y
    // los scopes concedidos, no solo "conectado": un consentimiento de solo
    // lectura no puede aprobar envios.
    const live = config.mode === "sample" ? null : await google.connection(owner);
    return c.json({
      connected: Boolean(connection),
      account: connection?.account ?? null,
      provider: "google" as const,
      scopes: live?.scopes ?? [],
      write: live ? live.write : Boolean(connection),
      sample: config.mode === "sample",
      configured: config.mode === "sample" ? true : google.configured(),
    });
  });
  // CALLS_V1 - voz y cara de cada profesional en las llamadas del chat.
  const paidVoice = modelVoice();
  app.route("/api/calls", callsRoutes({ db: tdb, registry: personaRegistry, casa: (tenantId) => esJuego(db, tenantId),
    ...(config.elevenLabsApiKey ? { elevenLabsApiKey: config.elevenLabsApiKey } : {}),
    ...(config.ownVoice ? { ownVoice: config.ownVoice } : {}), ...(config.ownEar ? { ownEar: config.ownEar } : {}),
    ...(paidVoice ? { modelVoice: paidVoice } : {}),
    ...(config.anamApiKey ? { anamApiKey: config.anamApiKey } : {}),
    ...(config.simliApiKey ? { simliApiKey: config.simliApiKey } : {}),
    ...(config.simliFaceId ? { simliFaceId: config.simliFaceId } : {}),
    ...(config.anamAvatarId ? { anamAvatarId: config.anamAvatarId } : {}),
    ...(cognitionV2 ? { hearing: async ({ tenantId, owner }: { tenantId: string; owner: string }, threadId: string, text: string, agent?: string) => {
      if (!cognitionV2.tenants.has(tenantId)) return;
      await cognitionV2.hearing(await cognitionV2.identity(tenantId, owner, owner, "chat"), threadId, text, agent);
    },
    ahead: async ({ tenantId, owner }: { tenantId: string; owner: string }, input: { threadId: string; words: string; agent?: string; state: Record<string, unknown> }) => {
      if (!cognitionV2.tenants.has(tenantId)) return null;
      const identity = await cognitionV2.identity(tenantId, owner, owner, "chat");
      if (input.words) return cognitionV2.anticipate(identity, input);
      await cognitionV2.warm(identity, input);
      return null;
    } } : {}),
    // ASISTENTE_VOZ_V1 - Claude y Codex solo contestan a quien puede abrir Agntia Code.
    canUseCode: async (ctx) => process.env.CODE_PROXY_ENABLED === "1" && await isFounder(ctx as AppCtx),
    brief: (ctx, system, user, signal) => completa({ tenantId: ctx.tenantId, agent: "laia", system, user, signal }),
    ...(options.callsFetch ? { fetch: options.callsFetch } : {}) }));
  // VOZ_DIRECTA_V1 - probar voces que conversan solas. Solo el fundador; cada petición vuelve a comprobarlo.
  app.route("/api/voz-directa", vozDirectaRoutes({ key: vozDirectaKey(), allowed: (ctx) => isFounder(ctx as AppCtx),
    notes: async ({ tenantId, owner }, input) => cognitionV2?.tenants.has(tenantId) ? cognitionV2.voiceNotes(await cognitionV2.identity(tenantId, owner, owner, "chat"), input) : null }));
  // GITHUB_CHAT_V1 - la cuenta la conecta la persona; el token se queda en Composio.
  app.get("/api/github/status", async (c) => c.json(await github.status(c.get("owner"))));
  app.post("/api/github/connect", async (c) => {
    // Vuelve a la misma pantalla desde la que se pidio, solo si es un origen propio.
    const origin = c.req.header("origin");
    const home = origin && (origin === new URL(config.publicUrl).origin || config.allowedOrigins.includes(origin)) ? origin : config.publicUrl;
    const tenantId = currentTenantScope()?.tenantId ?? (await tenantService.tenantIdFor(c.get("owner")));
    return c.json(await github.connect(tenantId, c.get("owner"), new URL("/", home).href));
  });
  app.post("/api/github/disconnect", async (c) => {
    await github.disconnect(c.get("owner"));
    return c.json({ ok: true });
  });
  app.post("/api/browsers", async (c) => {
    const body = z.object({ url: z.url().max(4096) }).parse(await c.req.json());
    return c.json(await browser.create(c.get("owner"), body.url), 201);
  });
  app.get("/api/browsers/:id", async (c) => {
    const owner = c.get("owner");
    return c.json(browser.decorate(owner, await browser.get(owner, c.req.param("id"))));
  });
  app.post("/api/browsers/:id/navigate", async (c) => {
    const body = z.object({ url: z.url().max(4096) }).parse(await c.req.json());
    return c.json(await browser.navigate(c.get("owner"), c.req.param("id"), body.url));
  });
  app.post("/api/browsers/:id/close", async (c) =>
    c.json(await browser.close(c.get("owner"), c.req.param("id"))),
  );
  app.get("/api/browsers/:id/read", async (c) =>
    c.json(await browser.read(c.get("owner"), c.req.param("id"))),
  );
  app.post("/api/browsers/:id/reopen", async (c) => {
    const raw = await c.req.text();
    const body = z.object({ url: z.url().max(4096).optional() }).parse(raw ? JSON.parse(raw) : {});
    return c.json(await browser.reopen(c.get("owner"), c.req.param("id"), body.url));
  });
  app.post("/api/browsers/:id/import-downloads", async (c) =>
    c.json(await browser.imports(c.get("owner"), c.req.param("id"))),
  );
  app.get("/api/browsers/:id/preview", async (c) => {
    const response = await browser.preview(c.get("owner"), c.req.param("id"));
    c.header("Content-Type", "image/png");
    return c.body(await response.arrayBuffer());
  });
  app.get("/api/browsers/:id/console", async (c) => {
    await browser.get(c.get("owner"), c.req.param("id"));
    c.header(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' blob:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'",
    );
    return c.html(browser.console(c.get("owner"), c.req.param("id")));
  });
  app.post("/api/browsers/:id/console", async (c) => {
    await browser.input(c.get("owner"), c.req.param("id"), await c.req.json());
    return c.json({ ok: true });
  });
  app.all("/api/copilotkit/*", async (c) => {
    if (!agentConfigured(config) && !cognitionV2?.enabledForRequest())
      throw new AppError(
        "Configure a model and provider API key, or a valid AG-UI endpoint, to start chat",
        503,
      );
    const target = new URL(c.req.url);
    if (target.pathname.replace(/\/$/, "") === "/api/copilotkit/run")
      target.pathname = "/api/copilotkit/agent/default/run";
    const request = target.href === c.req.url ? c.req.raw : new Request(target, c.req.raw);
    const response = await runtime.fetch(request);
    const encoder = new TextEncoder();
    const body = response.body?.pipeThrough(
      new TransformStream({
        transform(chunk, controller) {
          controller.enqueue(typeof chunk === "string" ? encoder.encode(chunk) : chunk);
        },
      }),
    );
    return new Response(body, { status: response.status, headers: response.headers });
  });
  // Van aparte de /api: son archivos públicos, como los de la web, y los pide el navegador por su cuenta.
  app.route("/modelos-voz", voiceModelRoutes({ dir: join(config.dataDir, "modelos-voz") }));
  // JUEGOS_MIOS_V1 - la hoja donde corre un juego hecho por una persona, encerrado.
  app.get("/juego-marco", (c) => c.html(MARCO_HTML, 200, { "content-security-policy": MARCO_CSP, "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cache-control": "no-cache" }));
  if (webDist) {
    if (config.autonomousTenant) {
      app.get("/", c => {
        c.header("Cache-Control", "no-store");
        return c.html(readFileSync(join(webDist, "index.html"), "utf8")
          .replace("</head>", '<meta name="agntia-autonomous" content="true"></head>'));
      });
    }
    app.use("/*", serveStatic({ root: webDist }));
    // PUBLIC_ROUTE_LEGAL_V1 - /legal es una ruta pública del cliente; sin este
    // fallback el servidor devolvería 404 al recargar o abrir un enlace directo.
    app.get("/portal", serveStatic({ root: webDist, path: "index.html" })); // la página de un cliente
    app.get("/legal", serveStatic({ root: webDist, path: "index.html" }));
    app.get("/legal/", serveStatic({ root: webDist, path: "index.html" }));
    // Desde la app y la antesala la web comercial se puede ver en /sitio/.
    app.get("/sitio", (c) => c.redirect("/sitio/"));
    app.get("/sitio/legal", serveStatic({ root: webDist, path: "sitio/index.html" }));
    app.get("/sitio/legal/", serveStatic({ root: webDist, path: "sitio/index.html" }));
  }
  app.get("/", (c) =>
    c.json({ name: "Laia", app: "http://localhost:8081", health: "/api/health" }),
  );
  const adminEmail = process.env.ADMIN_EMAIL?.trim();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminName = process.env.ADMIN_NAME?.trim() || "Admin";
  if (adminEmail && adminPassword) {
    await users.ensureAdmin(adminEmail, adminPassword, adminName);
  } else if ((await users.list()).length === 0) {
    console.warn(
      "[Laia] No hay usuarios en la DB y faltan ADMIN_EMAIL/ADMIN_PASSWORD: POST /api/auth/login devolvera 401. Rellena ADMIN_EMAIL, ADMIN_PASSWORD y ADMIN_NAME en .env, o ejecuta `pnpm admin:create -- --email tu@empresa.com --password \"...\"`.",
    );
  }
  if (config.databaseUrl && !process.env.BUSINESS_DATABASE_URL?.trim())
    console.warn(
      "[Laia] BUSINESS_DATABASE_URL no esta definido: los SOPs con la tool query_business ejecutan su SQL contra DATABASE_URL, que es la misma base de datos donde viven los datos de todos los owners. Apunta BUSINESS_DATABASE_URL a un rol de solo lectura (GRANT SELECT) en otra base de datos.",
    );

  // APP_EXPOSE_BROWSER_V1 - el browser es la frontera de red para monitors y
  // browse_web. Los tests la sustituyen para probar backoff/reintentos sin
  // depender de un browser worker real, en vez de inventar un modo de fallo
  // en el producto.
  return { app, despertador, semanal, informeJuego, personas, auth, files, actions, workspace, agent, computer, users, bus, browser, installedCapabilityEvidence: Object.freeze(installedCapabilityEvidence.map(entry => Object.freeze(entry))) };
}
// IMPORTS_BACKEND_FIXED
