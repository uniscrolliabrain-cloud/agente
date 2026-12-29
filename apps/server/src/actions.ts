// BUG05_ACTIONS_DEFERRED_V2 - integrar DeferredActions en decide().
// C3_ACTIONS_DEFERRED_V1 - integrar DeferredActions en decide() cuando este listo.
// EVENTBUS_ACTION_EMIT_V1
import { createHash, randomUUID } from "node:crypto";
import {
  type ActionProposal,
  type CalendarEvent,
  type ProposalInput,
  proposalSchema,
} from "../../../packages/domain/src/index.ts";
import type { Store } from "./db.ts";
import type { EventBus } from "./engine/events/index.ts";
import type { DeferredActions } from "./actions-deferred.ts";
import type { PolicyEngine } from "./engine/policy/engine.ts";
import { LIVE_TASK_STATUSES, type AgentRole, type TaskStatus } from "../../../packages/domain/src/agent.ts";
import { AppError } from "./errors.ts";
import type {
  ApprovalRequest,
  ApprovalStatus,
} from "../../../packages/domain/src/messaging.ts";
import { currentTenantScope, runInTenantScope } from "./tenant-scope.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import {
  LeadsService,
  detectFollowUpReply,
  looksLikeOptOut,
  type InboundFollowUpMessage,
} from "./engine/leads.ts";
import type { GoogleMapsClient } from "../../../packages/integrations/src/google-maps.ts";
import { workspaceExecutionEffectSchema, type WorkspaceExecutionEffect } from "../../../packages/domain/src/execution-context.ts";
import { classifyAdapterFailure } from "./engine/execution/outcome.ts";

// ACTIONS_STORE_CONTRACT_V1 - ActionService solo usa estas cinco operaciones.
// Declararlas aparte (en vez de pedir el Store completo) permite inyectar el
// TenantScopedStore, que no implementa select/rawQuery/close. Y hace explicito
// el contrato que importa aqui: la accion se guarda con la misma clave de
// tenant que leen el worker y las rutas de aprobacion.
export interface ActionsStore {
  transaction<T>(fn: (tx: Pick<ActionsStore, "claim" | "get" | "put">) => Promise<T>): Promise<T>;
  get<T = Record<string, unknown>>(owner: string, kind: string, id: string): Promise<T | null>;
  put<T extends { id: string }>(owner: string, kind: string, value: T): Promise<T>;
  insertIfAbsent<T extends { id: string }>(
    owner: string,
    kind: string,
    value: T,
  ): Promise<T | null>;
  compareAndSwap<T>(
    owner: string,
    kind: string,
    id: string,
    expected: Record<string, unknown>,
    patch: Record<string, unknown>,
  ): Promise<T | null>;
  // APPROVAL_HASH_CLAIM_V1 - el quinto argumento ata la reclamacion a la
  // revision revisada. Sin el, editar entre la lectura y el claim aprobaba
  // un contenido que el usuario nunca vio.
  claim<T>(
    owner: string,
    id: string,
    status: string,
    now: string,
    expectedHash?: string,
  ): Promise<T | null>;
  // LEAD_FOLLOW_UP_V1 - la guarda del seguimiento necesita releer el hilo cuando
  // el store lo permite; el resto de acciones no depende de esta lectura.
  list?<T = Record<string, unknown>>(owner: string, kind: string): Promise<T[]>;
  // C05_SHARED_ACTIONS_V1 - lectura acotada al tenant resuelto por la peticion.
  // Opcional: con un store crudo (tests de servicio) la aprobacion sigue siendo
  // owner-scoped y las rutas que la necesitan responden 404, no adivinan.
  scanByPrefix?<T>(kind: string, tenantId: string, limit?: number): Promise<{ owner: string; value: T }[]>;
  /** Actual partition key, provided by TenantScopedStore. */
  storageOwnerKey?(owner: string): Promise<string>;
  // ACTION_DISPATCH_RECOVERY_V1 - el barrido de intenciones de despacho usa el
  // scan por estado que el store ya expone; es opcional para stores de test.
  scanByStatus?<T>(kind: string, statuses: string[], limit?: number): Promise<{ owner: string; value: T }[]>;
  scanByStatusWithTenant?<T>(kind: string, statuses: string[], limit?: number): Promise<{ tenantId: string | null; owner: string; value: T }[]>;
}

/**
 * ACTION_DISPATCH_INTENT_V1 - intencion durable escrita en la MISMA
 * transaccion que el claim. Si el proceso cae despues del commit y antes de
 * auditar, emitir o persistir el receipt, esta fila es la evidencia de que la
 * decision existio y de que el efecto pudo haberse despachado.
 */
export interface ActionDispatchIntent {
  id: string;
  actionId: string;
  tenantId?: string | null;
  status: "pending" | "settled" | "reconciled" | "orphaned";
  hash?: string;
  decidedBy?: string;
  decidedAt?: string;
  settledAt?: string;
  reconciledAt?: string;
  actionStatus?: string;
  workerId?: string;
  /** ACTION_DISPATCH_ATTEMPT_FENCE_V1: unique for each admitted dispatch. */
  attemptId?: string;
  leaseExpiresAt?: string;
}

/**
 * C05_SHARED_ACTIONS_V1 - revision minima de una propuesta ajena. No se expone
 * el payload (`data`): quien la aprueba despacha la revision ya preparada por su
 * autor, no una copia editable por un tercero.
 */
export interface SharedActionReview {
  id: string;
  title: string;
  kind: ActionProposal["kind"];
  status: ActionProposal["status"];
  hash: string;
  createdAt: string;
  expiresAt: string;
  /** Actor que preparo la propuesta (owner del registro). */
  requestedBy: string;
  taskId?: string;
}

const NO_PLACES = {
  searchLeads: async () => {
    throw new Error("El seguimiento no busca en Places");
  },
} as unknown as GoogleMapsClient;

type FollowUpMeta = {
  ref: string;
  step: number;
  threadId: string;
  to: string;
  baseline: string;
};
type ActionWithFollowUp = ActionProposal & { followUp?: FollowUpMeta };

type ActionConnection = { id: string; account: string; generation?: string };

interface Options {
  // TYPE_FIX_DEFERRED_V1 - campo deferred.
  deferred?: import("./actions-deferred.ts").DeferredActions;
  execute: (
    owner: string,
    input: ProposalInput,
    connectionId?: string,
    targetVersion?: string,
  ) => Promise<string | WorkspaceExecutionEffect>;
  /** Production composition requires the typed producer receipt. */
  requireTypedEffect?: boolean;
  expectedEffectMode?: "sample" | "live";
  prepare?: (
    owner: string,
    input: ProposalInput,
    connectionId?: string,
  ) => Promise<{
    input: ProposalInput;
    target?: CalendarEvent;
    targetVersion?: string;
  }>;
  connected: (owner: string) => Promise<boolean>;
  // APPROVAL_CONNECTION_GENERATION_V1 (campana 14) - la generacion de la
  // credencial viaja con la propuesta: si rota, la revision vieja no despacha.
  connection?: (
    owner: string,
  ) => Promise<ActionConnection | null>;
  resend?: {
    connection: (tenantId: string, principal: string) => Promise<ActionConnection | null>;
    prepare: (input: Extract<ProposalInput, { kind: "email.send" }>) => void;
    execute: (owner: string, draft: Extract<ProposalInput, { kind: "email.send" }>["data"], from: string, dispatch: { id: string; hash: string; key: string }) => Promise<WorkspaceExecutionEffect>;
  };
  now?: () => number;
  // EFFECT_AUTHORITY_RECHECK_V1 - autoridad vigente de quien aprobo, comprobada
  // inmediatamente antes del efecto (directo o diferido). Si lanza, la accion
  // queda fallida sin llamar al proveedor. Campaign core-20, 01 PS-05.
  authorizeEffect?: (owner: string, proposal: ActionProposal, approvers: string[]) => Promise<void>;
  /** Governed composition must supply an authority port and an explicit signer. */
  requireExplicitApprover?: boolean;
}

// APPROVAL_REVISION_DIGEST_V2 - una sola formula para la revision revisada:
// propose y edit la calculan igual y decide la recomprueba sobre los datos
// almacenados. JSON canonico (claves ordenadas): jsonb reordena claves y un
// JSON.stringify sobre lo persistido no reproduciria el digest original.
export const ACTION_REVISION_VERSION = 2;
function actionProvider(input: ProposalInput) {
  return input.kind === "email.send" && input.data.provider === "resend" ? "resend" : "google";
}

function canonicalJson(value: unknown): string {
  if (value === undefined) return "null";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}
export function actionRevisionDigest(input: ProposalInput, target?: unknown, targetVersion?: string): string {
  return createHash("sha256").update(canonicalJson({ input, target, targetVersion })).digest("hex");
}
// APPROVAL_REQUEST_PRIMITIVE_V1 - la propuesta actual es un ApprovalRequest
// informal. En la proxima fase se envuelve como primitiva formal con
// runtimeId + capabilityId + risk, sin cambiar la firma.
export class ActionService {
  private readonly workerId = randomUUID();
  private readonly dispatchLeaseMs = 300000;
  private readonly now: () => number;
  private readonly bus?: EventBus;
  private readonly policy?: PolicyEngine;
  constructor(
    private readonly db: ActionsStore,
    private readonly options: Options,
    bus?: EventBus,
    policy?: PolicyEngine,
    private readonly assignments?: import("./engine/assignments/service.ts").AssignmentService,
  ) {
    if (options.requireExplicitApprover && !options.authorizeEffect)
      throw new AppError("EFFECT_AUTHORITY_PORT_REQUIRED", 500);
    this.bus = bus;
    this.policy = policy;
    this.now = options.now ?? Date.now;
  }
  /**
   * ACTIONS_RETRY_V1 Ã¢â‚¬â€ reintenta una acciÃƒÂ³n que fallÃƒÂ³ con error determinista.
   * Solo permitido si el status es "failed" y el error no es outcome_unknown.
   * Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
   */
  // ACTION_EDIT_V1 - editar propuesta antes de aprobar. Cambia el hash.
  // ACTION_SERVICE_EDIT_HASH_V1
  async edit(
    owner: string,
    actionId: string,
    newData: Record<string, unknown>,
    expectedHash: string,
  ): Promise<ActionProposal> {
    // ACTION_SERVICE_EDIT_ENDPOINT_MARK_V1
    const action = await this.db.get<ActionProposal>(owner, "actions", actionId);
    if (!action) throw new AppError("Action not found", 404);
    if (action.status !== "awaiting_review") {
      throw new AppError("Only awaiting_review actions can be edited", 409);
    }
    if (action.hash !== expectedHash) {
      throw new AppError("Action changed. Reload and retry.", 409);
    }
    // APPROVAL_EDIT_REVISION_V1 - el contenido editado se valida con el mismo
    // contrato que al proponer y la revision se recalcula: lo aprobado es lo
    // que se revisa, no la version anterior.
    const parsedEdit = proposalSchema.safeParse({ kind: action.kind, data: newData });
    if (!parsedEdit.success) throw new AppError("Edited action is not valid for its kind", 400);
    if (actionProvider(parsedEdit.data) !== (action.provider ?? "google"))
      throw new AppError("Prepare a new action to change the email provider", 409);
    if (action.provider === "resend" && parsedEdit.data.kind === "email.send")
      this.options.resend?.prepare(parsedEdit.data);
    const nextHash = createHash("sha256")
      .update(JSON.stringify({ data: parsedEdit.data.data, connectionId: action.connectionId }))
      .digest("hex");
    const updated = await this.db.compareAndSwap<ActionProposal>(
      owner,
      "actions",
      actionId,
      { status: "awaiting_review", hash: action.hash },
      {
        data: parsedEdit.data.data as ActionProposal["data"],
        hash: nextHash,
        revision: actionRevisionDigest(parsedEdit.data, action.target, action.targetVersion),
        revisionVersion: ACTION_REVISION_VERSION,
        editedAt: new Date(this.now()).toISOString(),
      },
    );
    if (!updated) throw new AppError("Action changed. Reload and retry.", 409);
    await this.audit(owner, updated, "edited", "Edited by user");
    return updated;
  }

  // ACTION_SERVICE_RETRY_GUARD_V1
  async retry(owner: string, actionId: string): Promise<ActionProposal> {
    const action = await this.db.get<ActionProposal>(owner, "actions", actionId);
    if (!action) throw new AppError("Action not found", 404);
    // APPROVAL_RETRY_AMBIGUOUS_V1 - un resultado incierto no se reintenta: se
    // concilia. Va antes del filtro de estados para no confundirlo con un fallo.
    if (
      action.status === "outcome_unknown" ||
      (action as { errorKind?: string }).errorKind === "outcome_unknown"
    ) {
      throw new AppError(
        "Cannot retry an action with uncertain outcome. Reconcile it first.",
        409,
      );
    }
    // RETRY_DENIED_V1 - permite reintentar failed y denied.
    if (action.status !== "failed" && action.status !== "denied") {
      throw new AppError(
        `Only failed or denied actions can be retried (current: ${action.status})`,
        409,
      );
    }
    // APPROVAL_RETRY_TEXT_V1 - el texto legacy sigue bloqueando el reintento.
    if (action.error && /outcome_unknown|uncertain/i.test(action.error)) {
      throw new AppError(
        "Cannot retry an action with uncertain outcome. Reconcile it first.",
        409,
      );
    }
    // Reset a awaiting_review para que el usuario vuelva a aprobar.
    const reset = await this.db.compareAndSwap<ActionProposal>(
      owner,
      "actions",
      actionId,
      { status: action.status, hash: action.hash },
      { status: "awaiting_review", error: null, result: null },
    );
    if (!reset) throw new AppError("Action changed; refresh and retry", 409);
    await this.audit(owner, reset, "retried", "Retried by user");
    return reset;
  }

  // ACTION_GET_APPROVAL_V1 - lectura de aprobacion para validacion real en CapabilityRunner.
  async getApproval(owner: string, actionId: string): Promise<ActionProposal | null> {
    return this.db.get<ActionProposal>(owner, "actions", actionId);
  }

  // C05_SHARED_ACTIONS_V1 - propuestas de la empresa.
  //
  // Cada accion se guarda en la zona de quien la preparo, porque es ese actor
  // quien tiene la conexion de Google con la que se reviso y con la que se
  // despacharia. Correcto para ejecutar, pero dejaba la propuesta invisible al
  // resto de la empresa: un `admin` con `actions.approve` no podia aprobar lo
  // que preparo un `member`. Estas dos lecturas la resuelven dentro del tenant
  // que la peticion ya resolvio; nunca recorren otro prefijo, asi que dos
  // empresas con el mismo userId siguen sin verse.
  async findInCompany(
    tenantId: string,
    actionId: string,
  ): Promise<{ owner: string; proposal: ActionProposal } | null> {
    if (typeof this.db.scanByPrefix !== "function") return null;
    const rows = await this.db.scanByPrefix<ActionProposal>("actions", tenantId, 2000);
    const found = rows.find((row) => row.value?.id === actionId);
    return found ? { owner: found.owner, proposal: found.value } : null;
  }

  /** Revisiones pendientes de toda la empresa, la mas reciente primero. */
  async pendingInCompany(tenantId: string, limit = 100): Promise<SharedActionReview[]> {
    if (typeof this.db.scanByPrefix !== "function") return [];
    const rows = await this.db.scanByPrefix<ActionProposal>("actions", tenantId, 2000);
    return rows
      .filter((row) => row.value?.status === "awaiting_review")
      .sort((a, b) => (b.value.createdAt ?? "").localeCompare(a.value.createdAt ?? ""))
      .slice(0, Math.max(1, limit))
      .map(({ owner, value }) => ({
        id: value.id,
        title: value.title,
        kind: value.kind,
        status: value.status,
        hash: value.hash,
        createdAt: value.createdAt,
        expiresAt: value.expiresAt,
        requestedBy: (value as { principal?: string }).principal ?? owner,
        ...(value.taskId ? { taskId: value.taskId } : {}),
      }));
  }

  async propose(
    owner: string,
    raw: unknown,
    idempotencyKey?: string,
    taskId?: string,
    ctx?: import("./engine/authz/pdp.ts").PolicyContext,
  ): Promise<ActionProposal> {
    const id =
      idempotencyKey === undefined
        ? randomUUID()
        : createHash("sha256").update(idempotencyKey).digest("hex");
    const parsed = proposalSchema.parse(raw);
    const provider = actionProvider(parsed);
    const scope = currentTenantScope();
    const principal = provider === "resend" ? scope?.actorId : ctx?.actor ?? owner;
    if (provider === "resend" && (!scope || principal !== owner || !this.options.authorizeEffect))
      throw new AppError("Resend requires an authorized company sender", 403);
    // ACTION_PROPOSAL_REQUEST_BINDING_V1: the key identifies the original
    // normalized request, not the mutable reviewed payload or provider result.
    // Bind both the early replay and the losing insert race. Never mint a new
    // action for a historical key whose original request cannot be proven.
    const requestDigest = idempotencyKey === undefined ? undefined : createHash("sha256")
      .update(canonicalJson({
        version: 1, input: parsed, owner, taskId,
        tenantId: currentTenantScope()?.tenantId ?? ctx?.tenantId,
        actor: ctx ? { kind: ctx.actor.kind, id: ctx.actor.id, tenantId: ctx.actor.tenantId } : undefined,
      })).digest("hex");
    const verifyReplay = (existing: ActionProposal & { requestDigest?: string }): ActionProposal => {
      if (!requestDigest || existing.requestDigest !== requestDigest)
        throw new AppError("Action idempotency conflict or unbound historical request", 409);
      return existing;
    };
    if (requestDigest !== undefined) {
      const existing = await this.db.get<ActionProposal & { requestDigest?: string }>(owner, "actions", id);
      if (existing) return verifyReplay(existing);
    }
    let connection: ActionConnection | null | undefined;
    let prepared: Awaited<ReturnType<NonNullable<Options["prepare"]>>> | undefined;
    if (provider === "resend" && parsed.kind === "email.send") {
      if (!this.options.resend || !scope || !principal || principal !== owner)
        throw new AppError("Resend requires an authorized company sender", 403);
      connection = await this.options.resend.connection(scope.tenantId, principal);
      if (!connection) throw new AppError("Resend requires an authorized company sender", 403);
      this.options.resend.prepare(parsed);
      prepared = await this.options.prepare?.(owner, parsed);
    } else {
      connection = await this.options.connection?.(owner);
      if (this.options.connection && !connection)
        throw new AppError("Connect Google before preparing an action", 409);
      prepared = await this.options.prepare?.(owner, parsed, connection?.id);
    }
    const input = proposalSchema.parse(prepared?.input ?? parsed);
    // ACTION_TITLES_UTF8_V1 (A20 PS1, B-01-05): preserve readable review titles.
    const title =
      input.kind === "email.send"
        ? `Send “${input.data.subject}”`
        : input.kind === "calendar.delete"
          ? `Delete ${input.data.title}`
          : input.kind === "drive.trash"
            ? `Move “${input.data.name}” to trash`
            : input.kind === "drive.rename"
              ? `Rename file to “${input.data.name}”`
              : `${input.kind === "calendar.create" ? "Create" : "Update"} ${input.data.title}`;
    const createdAt = new Date(this.now()).toISOString();
    // APPROVAL_PRINCIPAL_REVISION_V1 (campana 14) - la propuesta queda atada al
    // principal que la pidio, al proveedor y a la revision exacta del payload
    // (sin la conexion, que tiene su propio campo) y a la generacion de la
    // credencial con la que se reviso.
    const revision = actionRevisionDigest(input, prepared?.target, prepared?.targetVersion);
    const proposal = {
      id,
      taskId,
      ...(requestDigest !== undefined ? { requestDigest } : {}),
      title,
      kind: input.kind,
      // APPROVAL_CAPABILITY_BINDING_V1 - la aprobacion declara que capability
      // autoriza, con la misma convencion que el recibo formal
      // (`action:<kind>`). El runner exige ese vinculo en vez de omitirlo si
      // falta, asi que la propuesta lo escribe al nacer.
      capabilityId: `action:${input.kind}`,
      data: input.data,
      account: connection?.account,
      connectionId: connection?.id,
      target: prepared?.target,
      targetVersion: prepared?.targetVersion,
      status: "awaiting_review",
      hash: createHash("sha256")
        .update(
          JSON.stringify({
            input,
            connection,
            target: prepared?.target,
            targetVersion: prepared?.targetVersion,
          }),
        )
        .digest("hex"),
      createdAt,
      // ACTION_EXPIRES_V1 - configurable por env.
      expiresAt: new Date(
        this.now() + (Number(process.env.ACTION_EXPIRES_MS ?? "1800000") || 1800000),
      ).toISOString(),
      principal,
      // APPROVAL_TENANT_BINDING_V1 - el tenant autorizado viaja con la
      // propuesta. Sin scope explicito no se inventa uno: el binding del
      // runner exige tenant en la ruta gobernada.
      ...(currentTenantScope()?.tenantId ? { tenantId: currentTenantScope()!.tenantId } : {}),
      provider,
      revision,
      revisionVersion: ACTION_REVISION_VERSION,
      ...(connection?.generation ? { connectionGeneration: connection.generation } : {}),
    } as ActionProposal;
    // LEAD_FOLLOW_UP_V1 - la clave del seguimiento ata el borrador al paso y al
    // hilo; la aprobacion revalida ese vinculo antes de tocar el proveedor.
    const followUpMeta = await this.followUpMeta(owner, idempotencyKey, input, id);
    if (followUpMeta) (proposal as ActionWithFollowUp).followUp = followUpMeta;
    const proposed = (action: ActionProposal) => ({ actionId: action.id, title: action.title.slice(0, 300), kind: action.kind });
    const save = async () => {
      const row =
        idempotencyKey === undefined
          ? await this.db.put(owner, "actions", proposal)
          : await this.db.insertIfAbsent(owner, "actions", proposal);
      if (row) await this.announce("inside", owner, "action.proposed", row, proposed(row));
      return row;
    };
    const saved = await (this.joined ? this.db.transaction(save) : save());
    if (!saved) {
      const existing = await this.db.get<ActionProposal & { requestDigest?: string }>(owner, "actions", id);
      if (!existing) throw new AppError("Prepared action could not be loaded", 409);
      return verifyReplay(existing);
    }
    await this.record(owner, saved, "Ready for your review");
    await this.audit(owner, saved, "proposed", `Ready for review: ${saved.title}`);
    // ACTION_SERVICE_PROPOSE_EMIT_V1
    await this.announce("after", owner, "action.proposed", saved, proposed(saved));
    return saved;
  }
  private get joined(): boolean { return this.bus?.usesTransactionStore?.(this.db as never) === true; }
  /**
   * JUNTOS_V1 - lo hecho y su aviso se guardan en la misma operación: un corte no deja uno sin el otro. Si el bus guarda en
   * otro sitio no puede ser y se avisa después, como antes. `mustRecord`: sin aviso no se guarda tampoco lo hecho; no se usa
   * al cerrar un efecto que ya salió, porque eso hay que apuntarlo siempre.
   */
  private async announce(when: "inside" | "after", owner: string, type: "action.proposed" | "action.denied" | "action.approved" | "action.executed" | "action.outcome_unknown" | "action.failed",
    action: ActionProposal, payload: Record<string, unknown>, mustRecord = true): Promise<void> {
    if (!this.bus) return;
    const joined = this.joined;
    if ((when === "inside") !== joined) return;
    const result = await this.bus.emit(owner, type, { kind: "action", id: action.id }, payload);
    if (joined && mustRecord && !result.persisted && !result.pendingCommit && !result.duplicate)
      throw new AppError("No se ha podido guardar. Prueba otra vez.", 503, { code: "EVENT_NOT_RECORDED" });
  }
  // USER_ID_REAL_V1 - userId opcional para doble firma real.
  async decide(
    owner: string,
    id: string,
    hash: string,
    decision: "approve" | "deny",
    userId?: string,
    ctx?: import("./engine/authz/pdp.ts").PolicyContext,
  ): Promise<ActionProposal> {
    // Actor governance has its own decision path and reserved approval namespace.
    if (id.startsWith("actor-activation:")) throw new AppError("Reserved actor approval", 403);
    // ACTION_SERVICE_DECIDE_USER_ID_V1
    const proposal = await this.db.get<ActionProposal>(owner, "actions", id);
    if (!proposal) throw new AppError("Action not found", 404);
    if (proposal.hash !== hash)
      throw new AppError("This proposal changed. Open its latest review before deciding.", 409);
    // APPROVAL_DECIDE_IDEMPOTENT_V1 - decidir sobre una propuesta que ya no
    // esta `awaiting_review` devuelve el estado actual, no un error: cancelar
    // una tarea deniega su accion y la UI necesita leer ese `denied`
    // (tests/workflows.test.ts:127). Un 409 ahi rompia ese contrato.
    if (proposal.status !== "awaiting_review") return proposal;
    // APPROVAL_REVISION_RECHECK_V1 - las propuestas v2 deben seguir describiendo
    // su contenido. Las anteriores (sin revisionVersion) caducan por expiresAt
    // y no se recomprueban para no bloquear revisiones vivas.
    if (decision === "approve" && (proposal as { revisionVersion?: number }).revisionVersion === ACTION_REVISION_VERSION) {
      const reviewed = proposalSchema.safeParse({ kind: proposal.kind, data: proposal.data });
      const revision = (proposal as { revision?: string }).revision;
      if (!reviewed.success || !revision ||
          revision !== actionRevisionDigest(reviewed.data, proposal.target, proposal.targetVersion))
        throw new AppError("This proposal's reviewed revision does not match its content. Prepare it again.", 409);
    }
    if (decision === "approve" && proposal.taskId) {
      const task = await this.db.get<{ status: string }>(owner, "tasks", proposal.taskId);
      if (!task || !["running", "waiting_approval"].includes(task.status))
        throw new AppError(
          "Resume the task before approving this action. Cancelled tasks cannot execute.",
          409,
        );
    }
    if (!Number.isFinite(Date.parse(proposal.expiresAt)) || Date.parse(proposal.expiresAt) <= this.now()) {
      const expiredStatus: ApprovalStatus = "expired";
      const expired = await this.db.compareAndSwap<ActionProposal>(
        owner,
        "actions",
        id,
        { status: "awaiting_review", hash, expiresAt: proposal.expiresAt },
        { status: expiredStatus },
      );
      if (!expired) {
        const current = await this.db.get<ActionProposal>(owner, "actions", id);
        if (!current) throw new AppError("Action not found", 404);
        return current;
      }
      throw new AppError("This review expired. Create a fresh proposal.", 409);
    }
    // Aprobación de una capacidad de receta: no tiene proveedor externo
    // (Google/Resend); la autoridad de la capacidad la revalida el runner.
    const capabilityApproval = (proposal as { approvalKind?: unknown }).approvalKind === "capability";
    if (decision === "approve" && !capabilityApproval && proposal.provider !== "resend" && !(await this.options.connected(owner)))
      throw new AppError("Google is disconnected. Reconnect before approving this action.", 409);
    if (decision === "approve" && !capabilityApproval) await this.assertConnectionCurrent(owner, proposal);
    // POLICY_GATE_V1 Ã¢â‚¬â€ si la accion esta vinculada a una tarea con rol activo,
    // consultamos PolicyEngine antes de aprobar. Deny es siempre libre.
    if (decision === "approve" && !capabilityApproval && this.policy && proposal.taskId) {
      const task = await this.db.get<{ state?: { roleId?: string } }>(owner, "tasks", proposal.taskId);
      const roleId = typeof task?.state?.roleId === "string" ? task.state.roleId : undefined;
      if (roleId) {
        const role = await this.db.get<AgentRole>(owner, "agent-roles", roleId).catch(() => null);
        if (role) {
          const verdict = await this.policy.can(owner, role, `action:${proposal.kind}`, "approve");
          if (!verdict.allowed) throw new AppError(verdict.reason ?? "Action denied by policy", 403);
        }
      }
    }
    if (decision === "approve" && !capabilityApproval) {
      try {
        await this.assertFollowUpSendable(owner, proposal);
      } catch (error) {
        const reason = error instanceof Error ? error.message : "seguimiento cancelado";
        await this.denyFollowUpAction(owner, proposal, reason);
        throw error;
      }
    }
    if (decision === "approve" && this.options.requireExplicitApprover && !userId?.trim())
      throw new AppError("EFFECT_APPROVER_REQUIRED", 403);
    // APPROVAL_PRIMITIVE_WIRE_V1 - la decision deja de ser informal: se
    // persiste el ApprovalRequest formal con su estado (approved/rejected).
    const approvalStatus: ApprovalStatus = decision === "deny" ? "rejected" : "approved";
    const approvalTenant = await this.approvalTenant(owner, proposal);
    const approval: ApprovalRequest = {
      id: proposal.id,
      tenantId: approvalTenant,
      owner,
      ...(proposal.taskId ? { taskId: proposal.taskId } : {}),
      capabilityId: capabilityApproval
        ? (proposal.capabilityId ?? `capability:${proposal.kind}`)
        : `action:${proposal.kind}`,
      reason: proposal.title.slice(0, 2000),
      risk: "medium",
      status: approvalStatus,
      payload: { data: proposal.data, hash: proposal.hash, decision },
      requestedAt: proposal.createdAt,
      expiresAt: proposal.expiresAt,
      decidedAt: new Date(this.now()).toISOString(),
      // Legacy direct callers explicitly approve as owner at decision time;
      // dispatch never substitutes owner for missing historical evidence.
      ...(decision === "approve" ? { decidedBy: userId ?? owner } : userId ? { decidedBy: userId } : {}),
    };
    const attemptId = randomUUID();
    const said = (action: ActionProposal) => ({ actionId: action.id, title: action.title.slice(0, 300) });
    const claimed = await this.db.transaction(async (tx) => {
      const existingApproval = await tx.get<ApprovalRequest>(owner, "approval-requests", id);
      if (existingApproval && existingApproval.capabilityId !== approval.capabilityId)
        throw new AppError("Approval belongs to another governance circuit", 409);
      const winner = await tx.claim<ActionProposal>(
        owner,
        id,
        decision === "deny" ? "denied" : "executing",
        new Date(this.now()).toISOString(),
        hash,
      );
      // APPROVAL_HASH_CLAIM_V1 - el recibo formal se construye desde el
      // ganador del claim, no desde la copia leida antes de la transaccion.
      if (winner) {
        await tx.put(owner, "approval-requests", {
          ...approval,
          payload: {
            data: winner.data, hash: winner.hash, decision,
            revision: (winner as { revision?: string }).revision ?? null,
          },
        });
        // ACTION_DECIDE_ATOMIC_V1 - auditoria, actividad e intencion de
        // despacho se escriben en la misma transaccion que el claim. Antes,
        // una caida justo despues del commit dejaba la accion `executing` sin
        // rastro de la decision.
        await this.recordIn(tx, owner, winner, decision === "deny" ? "Declined; no changes made" : "Approved; execution started");
        await this.auditIn(tx, owner, winner, decision, decision === "deny" ? "Declined by user" : "Approved by user", userId ?? owner);
        if (decision === "approve") {
          await tx.put(owner, "action-dispatch", {
            id: winner.id,
            actionId: winner.id,
            tenantId: currentTenantScope()?.tenantId ?? null,
            status: "pending",
            hash: winner.hash,
            decidedBy: userId ?? owner,
            decidedAt: new Date(this.now()).toISOString(),
            workerId: this.workerId,
            attemptId,
            leaseExpiresAt: new Date(Date.now() + this.dispatchLeaseMs).toISOString(),
          } as ActionDispatchIntent & { id: string });
        }
        if (decision === "deny") await this.announce("inside", owner, "action.denied", winner, said(winner));
        else if (!this.options.deferred) await this.announce("inside", owner, "action.approved", winner, said(winner));
      }
      return winner;
    });
    if (!claimed) {
      const current = await this.db.get<ActionProposal>(owner, "actions", id);
      if (!current) throw new AppError("Action not found", 404);
      // APPROVAL_HASH_RACE_V1 - si la revision cambio entre la lectura y el
      // claim, decidir ejecutaria algo distinto de lo revisado. Mismo hash
      // conserva APPROVAL_DECIDE_IDEMPOTENT_V1 (devolver estado actual).
      if (current.hash !== hash)
        throw new AppError(
          "This proposal changed. Open its latest review before deciding.",
          409,
        );
      return current;
    }
    if (decision === "deny") {
      await this.announce("after", owner, "action.denied", claimed, said(claimed));
      return claimed;
    }
    // Publish final approval only after the deferred quorum is durable.
    if (!this.options.deferred) await this.announce("after", owner, "action.approved", claimed, said(claimed));
    // La capacidad no se despacha aquí: queda aprobada (`executing`) y la
    // tarea continúa por el mismo paso; el runner comprueba el vínculo.
    if (capabilityApproval) {
      if (this.options.deferred) await this.bus?.emit(owner, "action.approved", { kind: "action", id: claimed.id }, {
        actionId: claimed.id, title: claimed.title.slice(0, 300),
      });
      return claimed;
    }
    // ACTIONS_DEFERRED_WIRE_V1 Ã¢â‚¬â€ si hay deferred, aprobar no ejecuta ya.
    // Se programa para dentro de `windowMs` y el usuario puede deshacer.
    // Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
    if (this.options.deferred && decision === "approve") {
      const deferredRecord = await this.options.deferred.decide(
        owner,
        claimed.id,
        userId ?? owner,
        typeof claimed.data === "object" && claimed.data !== null && "amount" in claimed.data
          ? Number((claimed.data as { amount?: unknown }).amount) || undefined
          : undefined,
      );
      if (deferredRecord.status !== "scheduled" && deferredRecord.status !== "collecting")
        throw new AppError("Unexpected deferred decision state", 409);
      const nextStatus = deferredRecord.status === "scheduled" ? "scheduled" : "awaiting_review";
      const released = await this.db.transaction(async (tx) => {
        // Lock action before intent, as settlement and recovery do.
        const moved = await this.db.compareAndSwap<ActionProposal>(
          owner, "actions", claimed.id, { status: "executing", hash: claimed.hash },
          { status: nextStatus, signers: deferredRecord.signers, needed: deferredRecord.needed,
            executeAt: deferredRecord.executeAt === null ? null : new Date(deferredRecord.executeAt).toISOString() },
        );
        if (!moved) throw new AppError("Deferred action changed before release", 409);
        const closed = await this.db.compareAndSwap<ActionDispatchIntent>(
          owner, "action-dispatch", claimed.id,
          { status: "pending", attemptId, workerId: this.workerId, hash: claimed.hash },
          { status: "settled", actionStatus: nextStatus, settledAt: new Date(this.now()).toISOString() },
        );
        if (!closed) throw new AppError("Deferred dispatch attempt changed before release", 409);
        await tx.put(owner, "approval-requests", {
          ...approval,
          status: nextStatus === "awaiting_review" ? "pending" : "approved",
          payload: { data: moved.data, hash: moved.hash, decision,
            revision: (moved as { revision?: string }).revision ?? null },
          executionStatus: nextStatus,
        });
        await this.auditIn(tx, owner, moved, "deferred", nextStatus, userId ?? owner);
        if (nextStatus === "scheduled") await this.announce("inside", owner, "action.approved", moved, said(moved));
        return moved;
      });
      if (nextStatus === "scheduled") await this.announce("after", owner, "action.approved", released, said(released));
      return released;
    }
    return this.run(owner, claimed, attemptId, userId ?? owner);
  }

  /**
   * EFFECT_BOUNDARY_AUTHZ_V1 - vinculo revision/conexion vigente. Se usa al
   * decidir y otra vez inmediatamente antes de `options.execute`.
   */
  private async assertConnectionCurrent(
    owner: string,
    proposal: ActionProposal,
  ): Promise<void> {
    const provider = proposal.provider ?? "google";
    let connection: ActionConnection | null;
    if (provider === "resend") {
      const { tenantId, principal } = proposal as ActionProposal & { tenantId?: string; principal?: unknown };
      if (!this.options.resend || !tenantId || currentTenantScope()?.tenantId !== tenantId || principal !== owner)
        throw new AppError("Resend requires an authorized company sender", 403);
      connection = await this.options.resend.connection(tenantId, principal);
    } else {
      if (!this.options.connection) return;
      connection = await this.options.connection(owner);
    }
    if (
      !connection ||
      connection.id !== proposal.connectionId ||
      connection.account !== proposal.account
    )
      throw new AppError(
        `${provider === "resend" ? "Resend" : "Google"} account or connection changed. Prepare a new action for the connected account.`,
        409,
      );
    // APPROVAL_GENERATION_CHECK_V1 - reconectar rota la generacion: la
    // revision anterior no puede ejecutarse contra la credencial nueva.
    const proposedGeneration =
      (proposal as { connectionGeneration?: string }).connectionGeneration ?? null;
    if ((connection.generation ?? null) !== proposedGeneration)
      throw new AppError(
        `${provider === "resend" ? "Resend" : "Google"} connection rotated. Review a fresh proposal for the current connection.`,
        409,
      );
  }

  // EFFECT_APPROVAL_TENANT_V1: background/legacy direct callers may
  // have no request scope. Use the actual store partition, never the user
  // ID as a substitute for a known company.
  private async approvalTenant(owner: string, proposal: ActionProposal): Promise<string> {
    const scope = currentTenantScope()?.tenantId;
    const proposalTenant = (proposal as { tenantId?: string }).tenantId;
    let tenant = scope ?? owner;
    if (this.db.storageOwnerKey) {
      const key = await this.db.storageOwnerKey(owner);
      const suffix = `:${owner}`;
      if (!key.endsWith(suffix)) throw new AppError("EFFECT_APPROVAL_TENANT_MISMATCH", 403);
      tenant = key.slice(0, -suffix.length);
      if (!tenant || (scope && scope !== tenant))
        throw new AppError("EFFECT_APPROVAL_TENANT_MISMATCH", 403);
    }
    if (proposalTenant && proposalTenant !== tenant)
      throw new AppError("EFFECT_APPROVAL_TENANT_MISMATCH", 403);
    return tenant;
  }

  // EFFECT_APPROVAL_SIGNERS_V1 (B01 R02): use the durable decision and
  // deferred signature record, not an unverified mirror or owner fallback.
  private async verifiedApprovers(owner: string, proposal: ActionProposal, decidedBy?: string): Promise<string[]> {
    const approval = await this.db.get<ApprovalRequest>(owner, "approval-requests", proposal.id);
    const tenantId = await this.approvalTenant(owner, proposal);
    if (!approval || approval.id !== proposal.id || approval.owner !== owner ||
        approval.tenantId !== tenantId ||
        approval.capabilityId !== `action:${proposal.kind}` ||
        approval.status !== "approved" || approval.payload?.decision !== "approve" ||
        typeof approval.decidedBy !== "string" || !approval.decidedBy.trim())
      throw new AppError("EFFECT_APPROVAL_EVIDENCE_REQUIRED", 403);
    if (decidedBy !== undefined) {
      if (approval.decidedBy !== decidedBy) throw new AppError("EFFECT_APPROVER_MISMATCH", 403);
      return [approval.decidedBy];
    }
    const record = await this.options.deferred?.get(proposal.id);
    const mirror = (proposal as { signers?: unknown; needed?: unknown });
    if (!record || record.actionId !== proposal.id || record.owner !== owner ||
        !["scheduled", "running"].includes(record.status) ||
        !Number.isInteger(record.needed) || record.needed < 1 ||
        !Array.isArray(record.signers) || record.signers.length < record.needed ||
        record.signers.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(record.signers).size !== record.signers.length ||
        record.signers.at(-1) !== approval.decidedBy ||
        mirror.needed !== record.needed ||
        canonicalJson(mirror.signers) !== canonicalJson(record.signers))
      throw new AppError("EFFECT_APPROVAL_SIGNERS_UNVERIFIED", 403);
    return [...record.signers];
  }

  // EFFECT_APPROVAL_REVISION_V1 (B01 R03): bind the persisted decision
  // to the exact content and target, not merely the mutable action hash.
  private async assertReviewedEffect(owner: string, proposal: ActionProposal): Promise<void> {
    const stored = proposal as { revision?: string; revisionVersion?: number };
    const reviewed = proposalSchema.safeParse({ kind: proposal.kind, data: proposal.data });
    const approval = await this.db.get<ApprovalRequest>(owner, "approval-requests", proposal.id);
    if (!reviewed.success || stored.revisionVersion !== ACTION_REVISION_VERSION ||
        !stored.revision ||
        stored.revision !== actionRevisionDigest(reviewed.data, proposal.target, proposal.targetVersion) ||
        !approval || approval.payload?.hash !== proposal.hash ||
        approval.payload?.revision !== stored.revision ||
        canonicalJson(approval.payload?.data) !== canonicalJson(proposal.data))
      throw new AppError("EFFECT_APPROVAL_REVISION_MISMATCH", 409);
  }

  /**
   * APPROVAL_RUN_V1 (campana 14) - la unica puerta al proveedor. Persiste el
   * proveedor, el recibo confirmado o la ambiguedad, y nunca reintenta solo.
   */
  private async run(
    owner: string,
    claimed: ActionProposal,
    attemptId: string,
    decidedBy?: string,
  ): Promise<ActionProposal> {
    const executedAt = new Date(this.now()).toISOString();
    let finished: ActionProposal;
    // ACTION_DISPATCH_STARTED_V1 - distingue un rechazo confirmado antes de
    // invocar al proveedor de un error posterior al despacho.
    let dispatched = false;
    const fence = { attemptId, workerId: this.workerId, hash: claimed.hash };
    const renew = async () => {
      const intent = await this.db.get<ActionDispatchIntent>(owner, "action-dispatch", claimed.id);
      if (!intent || intent.status !== "pending" || intent.attemptId !== attemptId ||
          intent.workerId !== this.workerId || intent.hash !== claimed.hash ||
          !intent.leaseExpiresAt || !(Date.parse(intent.leaseExpiresAt) > Date.now())) return null;
      return this.db.compareAndSwap<ActionDispatchIntent>(
        owner, "action-dispatch", claimed.id,
        { ...fence, status: "pending", leaseExpiresAt: intent.leaseExpiresAt },
        { leaseExpiresAt: new Date(Date.now() + this.dispatchLeaseMs).toISOString() },
      );
    };
    let heartbeat: ReturnType<typeof setInterval> | undefined;
    try {
      if (!await renew()) throw new AppError("Dispatch lease unavailable", 409);
      heartbeat = setInterval(() => { void renew().catch(() => null); }, 30000);
      heartbeat.unref?.();
      // EFFECT_BOUNDARY_AUTHZ_V1 - la autorizacion de conexion se revalida
      // justo antes del efecto: una rotacion entre claim y despacho no puede
      // ejecutarse con la credencial nueva. No promete atomicidad remota.
      await this.assertConnectionCurrent(owner, claimed);
      // EFFECT_AUTHORITY_RECHECK_V1 - quien aprobo debe seguir autorizado ahora,
      // no solo cuando decidio (revocacion entre decision y despacho diferido).
      if (this.options.authorizeEffect) {
        const approvers = await this.verifiedApprovers(owner, claimed, decidedBy);
        await this.assertReviewedEffect(owner, claimed);
        await this.options.authorizeEffect(owner, claimed, approvers);
      }
      const input = proposalSchema.parse({ kind: claimed.kind, data: claimed.data });
      const live = await this.db.transaction(async () => {
        const current = await this.db.compareAndSwap<ActionProposal>(
          owner, "actions", claimed.id, { status: "executing", hash: claimed.hash }, {},
        );
        if (!current) return false;
        if (this.options.authorizeEffect) {
          // Recheck the winning row, not only the earlier claim snapshot.
          if (canonicalJson(current) !== canonicalJson(claimed))
            throw new AppError("EFFECT_APPROVAL_REVISION_MISMATCH", 409);
          await this.assertReviewedEffect(owner, current);
          await this.verifiedApprovers(owner, current, decidedBy);
        }
        return await renew();
      });
      if (!live) throw new AppError("Dispatch authority expired", 409);
      const provider = claimed.provider ?? "google";
      if (actionProvider(input) !== provider)
        throw new AppError("Email provider does not match the reviewed action", 409);
      let result: WorkspaceExecutionEffect | string;
      if (provider === "resend" && input.kind === "email.send") {
        if (!this.options.resend || !claimed.account)
          throw new AppError("Resend requires an authorized company sender", 403);
        this.options.resend.prepare(input);
        await this.assertConnectionCurrent(owner, claimed);
        const key = createHash("sha256").update(canonicalJson({
          provider, scope: currentTenantScope()?.tenantId, owner, id: claimed.id, hash: claimed.hash,
        })).digest("hex");
        dispatched = true;
        result = await this.options.resend.execute(owner, input.data, claimed.account, { id: claimed.id, hash: claimed.hash, key });
      } else {
        dispatched = true;
        result = await this.options.execute(owner, input, claimed.connectionId, claimed.targetVersion);
      }
      const parsedEffect = workspaceExecutionEffectSchema.safeParse(result);
      if (!parsedEffect.success && (provider === "resend" || this.options.requireTypedEffect || typeof result !== "string"))
        throw Object.assign(new AppError("Adapter returned no valid effect receipt; reconcile before retrying.", 502), { outcome: "unknown" });
      const effect = parsedEffect.success ? parsedEffect.data : undefined;
      if (effect && this.options.expectedEffectMode && effect.mode !== this.options.expectedEffectMode)
        throw Object.assign(new AppError("Effect receipt mode mismatch; reconcile before retrying.", 502), { outcome: "unknown" });
      if (effect?.mode === "live") {
        const evidence = effect.evidence;
        const family = input.kind === "email.send"
          ? (provider === "resend" ? "resend" : "gmail")
          : input.kind.startsWith("calendar.") ? "calendar" : "drive";
        const operation = input.kind.split(".")[1];
        if (evidence.family !== family || ("operation" in evidence && evidence.operation !== operation) ||
            (evidence.family === "drive" && "fileId" in input.data && evidence.fileId !== input.data.fileId) ||
            (evidence.family === "calendar" && "eventId" in input.data && evidence.eventId !== input.data.eventId))
          throw Object.assign(new AppError("Effect receipt does not match the reviewed operation; reconcile before retrying.", 502), { outcome: "unknown" });
      }
      const summary = effect?.summary ?? (typeof result === "string" ? result : "Unknown effect");
      finished = {
        ...claimed,
        status: "succeeded",
        result: summary,
        ...(effect ? { effectReceipt: effect } : {}),
        provider: claimed.provider ?? "google",
        providerResult: summary,
        settledAt: new Date(this.now()).toISOString(),
        executedAt,
        ...(decidedBy ? { approvedBy: decidedBy } : {}),
      } as unknown as ActionProposal;
    } catch (error) {
      // ACTION_OUTCOME_EVIDENCE_V1 - solo un rechazo confirmado ANTES del
      // despacho permite reintentar. Un error generico despues de invocar al
      // proveedor no prueba ausencia de efecto: se conserva como ambiguo y
      // exige conciliacion, nunca otro envio automatico.
      const message = error instanceof Error ? error.message : "Execution failed";
      const status = (error as { status?: number })?.status;
      const failure = classifyAdapterFailure(error);
      const rejectedBeforeDispatch =
        !dispatched && typeof status === "number" && status >= 400 && status < 500;
      const ambiguous = dispatched && !failure.retrySafe;
      const errorKind = ambiguous
        ? "outcome_unknown"
        : rejectedBeforeDispatch || failure.retrySafe
          ? "business"
          : "infra";
      finished = {
        ...claimed,
        status: ambiguous ? "outcome_unknown" : "failed",
        error: message,
        provider: claimed.provider ?? "google",
        executedAt,
        ...(decidedBy ? { approvedBy: decidedBy } : {}),
        // APPROVAL_AMBIGUOUS_V1 - un resultado incierto exige conciliacion
        // humana: no hay recibo y no se reenvia automaticamente.
        ...(ambiguous
          ? { reconciliationRequired: true, errorKind: "outcome_unknown" as const }
          : { errorKind }),
      } as unknown as ActionProposal;
    }
    clearInterval(heartbeat);
    // ACTION_DISPATCH_ATTEMPT_FENCE_V1 (B01 R04): lock action first,
    // as admission does, then settle only the exact attempt. Content hashes
    // are not dispatch identities. Preserve same-attempt recovery semantics.
    const observed = finished;
    const settlement = await this.db.transaction(async () => {
      const current = await this.db.get<ActionProposal>(owner, "actions", observed.id);
      if (!current) throw new AppError("Dispatch action no longer exists", 409);
      const locked = await this.db.compareAndSwap<ActionProposal>(
        owner, "actions", observed.id, { status: current.status, hash: current.hash }, {},
      );
      if (!locked) throw new AppError("Dispatch action changed during settlement", 409);
      const intent = await this.db.get<ActionDispatchIntent>(owner, "action-dispatch", observed.id);
      const sameAttempt = intent?.attemptId === attemptId && intent.workerId === this.workerId &&
        intent.hash === claimed.hash;
      const eligible = locked.hash === claimed.hash && sameAttempt && (
        (locked.status === "executing" && intent.status === "pending") ||
        (locked.status === "outcome_unknown" && intent.status === "reconciled" &&
          intent.actionStatus === "outcome_unknown")
      );
      if (eligible && intent) {
        const settled = await this.db.compareAndSwap<ActionDispatchIntent>(
          owner, "action-dispatch", observed.id, { ...fence, status: intent.status }, {
            status: "settled", actionStatus: observed.status, settledAt: new Date(this.now()).toISOString(),
          },
        );
        if (!settled) throw new AppError("Dispatch attempt changed during settlement", 409);
        const saved = await this.db.compareAndSwap<ActionProposal>(
          owner, "actions", observed.id, { status: locked.status, hash: claimed.hash },
          observed as unknown as Partial<ActionProposal>,
        );
        if (!saved) throw new AppError("Dispatch action changed during settlement", 409);
        // Keep the original human decision; only update its execution
        // projection, in the same transaction. Do not invent missing evidence.
        const approval = await this.db.get<ApprovalRequest>(owner, "approval-requests", observed.id);
        if (approval && approval.capabilityId === `action:${saved.kind}` &&
            approval.status === "approved" && approval.payload?.hash === saved.hash) await this.db.put(owner, "approval-requests", {
          ...approval, executionStatus: saved.status,
          result: saved.result ?? saved.error ?? null,
        });
        await this.announceOutcome("inside", owner, saved);
        return { action: saved, settled: true };
      }
      const evidence = {
        attemptId, workerId: this.workerId,
        status: observed.status,
        ...(observed.result !== undefined ? { result: observed.result } : {}),
        ...(observed.error !== undefined ? { error: observed.error } : {}),
        ...((observed as { effectReceipt?: unknown }).effectReceipt ? { effectReceipt: (observed as { effectReceipt?: unknown }).effectReceipt } : {}),
        executedAt,
        observedAt: new Date(this.now()).toISOString(),
      };
      const saved = await this.db.compareAndSwap<ActionProposal>(
        owner, "actions", observed.id, { status: locked.status, hash: locked.hash },
        { lateEffect: evidence, reconciliationRequired: true } as unknown as Partial<ActionProposal>,
      );
      if (!saved) throw new AppError("Dispatch action changed during evidence recording", 409);
      return { action: saved, settled: false };
    });
    finished = settlement.action;
    // The superseded attempt has no authority to publish a successor outcome.
    if (!settlement.settled) return finished;
    if (finished.status === "succeeded") await this.markFollowUpSent(owner, finished);
    await this.announceOutcome("after", owner, finished);
    await this.record(owner, finished, finished.result ?? finished.error ?? finished.status);
    return finished;
  }
  private async announceOutcome(when: "inside" | "after", owner: string, action: ActionProposal): Promise<void> {
    // QUIEN_LO_HIZO_V1 - el agente del trabajo del que salió, para que pueda recordarlo como suyo.
    const agent = action.taskId ? (await this.db.get<{ assignedTo?: string }>(owner, "tasks", action.taskId).catch(() => null))?.assignedTo : undefined;
    const base = { actionId: action.id, title: action.title.slice(0, 300), ...(agent ? { agent: agent.slice(0, 200) } : {}) }, error = action.error ? { error: action.error.slice(0, 2000) } : {};
    return action.status === "succeeded" ? this.announce(when, owner, "action.executed", action, { ...base, ...(action.result ? { result: action.result.slice(0, 2000) } : {}) }, false)
      : this.announce(when, owner, action.status === "outcome_unknown" ? "action.outcome_unknown" : "action.failed", action, { ...base, ...error }, false);
  }
  /**
   * ACTIONS_AUDIT_V1 Ã¢â‚¬â€ registra una entrada de auditorÃƒÂ­a estructurada
   * por cada transiciÃƒÂ³n de estado de la propuesta.
   * Ver: docs/audits/06-aprobaciones-acciones/miniaudit.md.
   */
  /**
   * APPROVAL_DISPATCH_V1 (campana 14) - despacho de una accion programada
   * (ventana de undo). Revalida la conexion ANTES de reservar con CAS y, si
   * la credencial cambio, falla cerrado: no se llama al proveedor.
   */
  async dispatchScheduled(
    owner: string,
    actionId: string,
  ): Promise<{ executed: boolean; reason?: string }> {
    const proposal = await this.db.get<ActionProposal>(owner, "actions", actionId);
    if (!proposal) return { executed: false, reason: "action_not_found" };
    if (proposal.status === "outcome_unknown")
      return { executed: false, reason: "reconcile_previous_outcome" };
    if (proposal.status !== "scheduled")
      return { executed: false, reason: `invalid_state:${proposal.status}` };
    const due = Date.parse((proposal as { executeAt?: string }).executeAt ?? "");
    if (!Number.isFinite(due) || due > this.now())
      return { executed: false, reason: "dispatch_not_due" };
    try {
      await this.assertFollowUpSendable(owner, proposal);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "seguimiento cancelado";
      await this.denyFollowUpAction(owner, proposal, reason);
      return { executed: false, reason };
    }
    try {
      await this.assertConnectionCurrent(owner, proposal);
    } catch {
      await this.db.compareAndSwap<ActionProposal>(
        owner,
        "actions",
        actionId,
        { status: "scheduled", hash: proposal.hash },
        {
          status: "failed",
          error: "Provider connection changed before dispatch. Prepare a new action.",
          errorKind: "business",
        },
      );
      return { executed: false, reason: "connection_changed" };
    }
    const attemptId = randomUUID();
    const claimed = await this.db.transaction(async (tx) => {
      const winner = await this.db.compareAndSwap<ActionProposal>(
        owner, "actions", actionId,
        { status: "scheduled", hash: proposal.hash, executeAt: (proposal as { executeAt?: string }).executeAt },
        { status: "executing", executeAt: null },
      );
      if (winner) await tx.put(owner, "action-dispatch", {
        id: actionId, actionId, status: "pending", hash: winner.hash,
        decidedAt: new Date(this.now()).toISOString(),
        workerId: this.workerId,
        attemptId,
        leaseExpiresAt: new Date(Date.now() + this.dispatchLeaseMs).toISOString(),
      } satisfies ActionDispatchIntent);
      return winner;
    });
    if (!claimed) return { executed: false, reason: "already_dispatched" };
    const finished = await this.run(owner, claimed, attemptId);
    return finished.status === "succeeded"
      ? { executed: true }
      : { executed: false, reason: finished.error ?? finished.status };
  }

  private async followUpDomain(): Promise<{ tenantId: string; service: LeadsService }> {
    const scope = currentTenantScope();
    if (!scope?.tenantId) throw new AppError("El seguimiento necesita una empresa resuelta", 409);
    return {
      tenantId: scope.tenantId,
      service: new LeadsService(this.db as unknown as TenantScopedStore, NO_PLACES),
    };
  }

  private async followUpMeta(
    owner: string,
    idempotencyKey: string | undefined,
    input: ProposalInput,
    proposalId: string,
  ): Promise<FollowUpMeta | undefined> {
    if (!idempotencyKey?.startsWith("lead-follow-up:")) return undefined;
    const [, ref, rawStep] = idempotencyKey.split(":");
    const step = Number(rawStep);
    if (!ref || !Number.isInteger(step)) throw new AppError("Seguimiento invalido", 422);
    if (input.kind !== "email.send")
      throw new AppError("Un seguimiento solo prepara un correo", 422);
    const { tenantId, service } = await this.followUpDomain();
    const record = (await service.followUps(tenantId, ref)).find((item) => item.step === step);
    if (!record) throw new AppError("El seguimiento no esta programado", 409);
    if (record.status !== "scheduled" && record.status !== "awaiting_approval")
      throw new AppError(`El seguimiento ya no esta abierto (${record.status})`, 409);
    if (record.threadId !== input.data.threadId)
      throw new AppError("El borrador no responde al hilo del seguimiento", 409);
    if ((input.data.to[0] ?? "").toLowerCase() !== record.to.toLowerCase())
      throw new AppError("El borrador no va al contacto del seguimiento", 409);
    if (record.status === "scheduled")
      await service.markFollowUp(
        tenantId,
        ref,
        step,
        { status: "awaiting_approval", actionId: proposalId },
        "scheduled",
      );
    return {
      ref,
      step,
      threadId: record.threadId,
      to: record.to,
      baseline: record.sentAt ?? record.createdAt,
    };
  }

  /** Ningun envio de seguimiento sale si el contacto ya respondio o pidio la baja. */
  private async assertFollowUpSendable(
    owner: string,
    proposal: ActionProposal,
  ): Promise<void> {
    const meta = (proposal as ActionWithFollowUp).followUp;
    if (!meta) return;
    const { tenantId, service } = await this.followUpDomain();
    const record = (await service.followUps(tenantId, meta.ref)).find(
      (item) => item.step === meta.step,
    );
    if (!record) throw new AppError("El seguimiento ya no existe", 409);
    if (
      record.status !== "scheduled" &&
      record.status !== "awaiting_approval" &&
      record.status !== "sent"
    )
      throw new AppError(
        `El seguimiento esta cancelado (${record.cancelledReason ?? record.status})`,
        409,
      );
    if (await service.opposition(tenantId, meta.ref))
      throw new AppError("El contacto pidio la baja: no se envia el seguimiento", 409);
    if (typeof this.db.list !== "function") return;
    const mail = await this.db.list<InboundFollowUpMessage>(owner, "mail");
    const reply = detectFollowUpReply(record, mail);
    if (!reply) return;
    const optOut = looksLikeOptOut(`${reply.subject ?? ""} ${reply.body ?? ""}`);
    await service.recordInbound(tenantId, meta.ref, {
      messageId: reply.id,
      from: reply.from,
      at: reply.date,
      optOut,
    });
    throw new AppError(
      optOut
        ? "El contacto pidio la baja durante el seguimiento: no se envia"
        : "El contacto respondio durante el seguimiento: no se envia",
      409,
    );
  }

  private async denyFollowUpAction(
    owner: string,
    proposal: ActionProposal,
    reason: string,
  ): Promise<void> {
    if (proposal.status !== "awaiting_review" && proposal.status !== "scheduled") return;
    await this.db.compareAndSwap(owner, "actions", proposal.id, { status: proposal.status }, {
      status: "denied",
      error: reason.slice(0, 2000),
      errorKind: "business",
    });
  }

  private async markFollowUpSent(owner: string, proposal: ActionProposal): Promise<void> {
    const meta = (proposal as ActionWithFollowUp).followUp;
    if (!meta) return;
    try {
      const { tenantId, service } = await this.followUpDomain();
      const record = (await service.followUps(tenantId, meta.ref)).find(
        (item) => item.step === meta.step,
      );
      if (!record || record.status !== "awaiting_approval") return;
      await service.markFollowUp(
        tenantId,
        meta.ref,
        meta.step,
        {
          status: "sent",
          sentAt: new Date(this.now()).toISOString(),
          actionId: proposal.id,
        },
        "awaiting_approval",
      );
    } catch {
      // El correo ya salio: no se convierte un fallo de contabilidad en reenvio.
    }
  }

  /**
   * ACTION_DISPATCH_RECONCILE_V1 - barrido de recuperacion postcommit.
   *
   * Una intencion `pending` que supera la ventana de despacho significa que el
   * proceso pudo caer entre el commit de la decision y el receipt. Si la accion
   * sigue `executing` no hay evidencia del resultado: se marca
   * `outcome_unknown` para conciliacion humana y NUNCA se reenvia el efecto. Si
   * la accion ya es terminal, la intencion se cierra como `settled`.
   */
  async reconcileDispatchIntents(limit = 50): Promise<number> {
    // B01_R16_RECOVERY_SCOPE_V1: restore the physical partition, never infer
    // it from an owner's primary membership or from the intent payload.
    const scoped = typeof this.db.scanByStatusWithTenant === "function";
    const rows = this.db.scanByStatusWithTenant
      ? await this.db.scanByStatusWithTenant<ActionDispatchIntent>("action-dispatch", ["pending"], limit)
      : (await this.db.scanByStatus?.<ActionDispatchIntent>("action-dispatch", ["pending"], limit) ?? [])
        .map(row => ({ ...row, tenantId: null }));
    const cutoff =
      Date.now() - (Number(process.env.ACTION_DISPATCH_STUCK_MS ?? "300000") || 300000);
    let reconciled = 0;
    for (const { owner, value, tenantId } of rows) {
      // Unpartitioned records cannot safely be recovered by a tenant store.
      // Raw-store callers keep their historical owner-scoped behavior.
      if (scoped && (!tenantId || (value.tenantId != null && value.tenantId !== tenantId))) continue;
      const recover = () => this.db.transaction(async () => {
        // Keep admission/settlement lock order: action, then intent.
        const action = await this.db.get<ActionProposal & { tenantId?: string }>(owner, "actions", value.actionId);
        if (tenantId && action?.tenantId != null && action.tenantId !== tenantId) return false;
        if (action && !await this.db.compareAndSwap<ActionProposal>(
          owner, "actions", action.id, { status: action.status, hash: action.hash }, {},
        )) return false;
        const live = await this.db.get<ActionDispatchIntent>(owner, "action-dispatch", value.id);
        if (!live || live.status !== "pending" || live.actionId !== value.actionId ||
            live.attemptId !== value.attemptId || live.workerId !== value.workerId ||
            live.decidedAt !== value.decidedAt || live.hash !== value.hash) return false;
        if (tenantId && live.tenantId != null && live.tenantId !== tenantId) return false;
        if (Date.parse(live.leaseExpiresAt ?? "") > Date.now()) return false;
        const decidedAt = Date.parse(live.decidedAt ?? "");
        if (!Number.isFinite(decidedAt) || decidedAt > cutoff) return false;
        if (action && live.hash !== undefined && action.hash !== live.hash) return false;
        // APROBADO_Y_PENDIENTE_V1 - un permiso con su tarea viva no es un envío colgado: sigue esperando su paso.
        if (action?.status === "executing" && action.taskId &&
            (action as { approvalKind?: unknown }).approvalKind === "capability") {
          const task = await this.db.get<{ status: TaskStatus }>(owner, "tasks", action.taskId);
          if (task && LIVE_TASK_STATUSES.includes(task.status)) return false;
        }
        // Exact fresh lease CAS; a heartbeat after the read invalidates it.
        // Old intents without attemptId still recover conservatively, never
        // dispatch. No new producer emits an unfenced attempt.
        const expected = {
          status: "pending", actionId: live.actionId, hash: live.hash,
          attemptId: live.attemptId, workerId: live.workerId,
          decidedAt: live.decidedAt, leaseExpiresAt: live.leaseExpiresAt,
        };
        const at = new Date(this.now()).toISOString();
        const patch = !action ? { status: "orphaned", reconciledAt: at }
          : action.status !== "executing"
            ? { status: "settled", actionStatus: action.status, settledAt: at }
            : { status: "reconciled", actionStatus: "outcome_unknown", reconciledAt: at };
        const reserved = await this.db.compareAndSwap<ActionDispatchIntent>(
          owner, "action-dispatch", live.id, expected, patch,
        );
        if (!reserved || !action || action.status !== "executing") return false;
        const updated = await this.db.compareAndSwap<ActionProposal>(
          owner, "actions", action.id, { status: "executing", hash: action.hash }, {
            status: "outcome_unknown",
            error: "Decision committed but no receipt was persisted. Check the provider before retrying.",
            errorKind: "outcome_unknown", reconciliationRequired: true,
          },
        );
        if (!updated) throw new AppError("Dispatch action changed during recovery", 409);
        const approval = await this.db.get<ApprovalRequest>(owner, "approval-requests", action.id);
        if (approval && approval.capabilityId === `action:${action.kind}` &&
            approval.status === "approved" && approval.payload?.hash === action.hash) {
          await this.db.put(owner, "approval-requests", {
            ...approval, executionStatus: updated.status, result: updated.error ?? null,
          });
        }
        return true;
      });
      const moved = tenantId
        ? await runInTenantScope({ tenantId, actorId: value.decidedBy ?? owner }, recover)
        : await recover();
      if (moved) reconciled += 1;
    }
    return reconciled;
  }

  private async audit(owner: string, action: ActionProposal, kind: string, detail: string, actorId?: string) {
    await this.auditIn(this.db, owner, action, kind, detail, actorId);
  }

  private async auditIn(
    store: Pick<ActionsStore, "put">,
    owner: string,
    action: ActionProposal,
    kind: string,
    detail: string,
    actorId?: string,
  ) {
    await store.put(owner, "action-audit", {
      id: `audit-${action.id}-${randomUUID()}`,
      actionId: action.id,
      taskId: action.taskId ?? null,
      // ACTIONS_ACTOR_ID_V1 — actorId de quien ejecuta la transición.
      actorId: actorId ?? null,
      kind,
      detail: detail.slice(0, 2000),
      status: action.status,
      hash: action.hash,
      createdAt: new Date().toISOString(),
    });
  }

  private async record(owner: string, action: ActionProposal, detail: string) {
    await this.recordIn(this.db, owner, action, detail);
  }

  private async recordIn(
    store: Pick<ActionsStore, "put">,
    owner: string,
    action: ActionProposal,
    detail: string,
  ) {
    await store.put(owner, "activity", {
      id: randomUUID(),
      actionId: action.id,
      title: action.title,
      detail,
      date: new Date(this.now()).toISOString(),
      status: action.status,
    });
  }
}

