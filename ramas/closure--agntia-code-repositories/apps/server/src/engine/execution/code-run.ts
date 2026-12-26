// CODE_RUN_GOVERNED_V1 - el agente de codigo como capacidad gobernada.
//
// `code_run` lanza un run del motor de codigo (OpenCode, Pi u OpenHands) en el
// Computer a traves de su bridge privado. Pasa por el CapabilityRunner: claim
// durable, PDP en el limite del efecto y recibo. El requestId del bridge se
// deriva de la clave del claim, asi que un reenvio tras una caida es un replay
// del mismo run (el bridge deduplica por requestId), nunca un segundo run.
//
// `code_await` es una lectura: consulta el journal durable del bridge. Mientras
// el run sigue vivo, el executor del SOP reprograma la tarea (status
// "scheduled") en vez de ocupar un lease durante toda la sesion de codigo.
import { createHash } from "node:crypto";
import { z } from "zod";
import type { ExecutionContext } from "../../../../../packages/domain/src/index.ts";
import { codeGitTarget, type CodeGitTarget } from "./code-checkout-identity.ts";
import { confirmed } from "./outcome.ts";
import type { ToolExecutor } from "./tool-executors.ts";

export const codeRunInputSchema = z.strictObject({
  prompt: z.string().trim().min(1).max(32000),
  checkout: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
  engine: z.enum(["opencode", "pi", "openhands"]).default("opencode"),
  model: z.string().min(1).max(200).optional(),
  gitTarget: codeGitTarget.optional(),
});
export type CodeRunInput = z.infer<typeof codeRunInputSchema>;

export type CodeRunState = "running" | "succeeded" | "failed" | "cancelled";
export interface CodeRunStatus {
  state: CodeRunState;
  /** Eventos del journal de este run, en orden. Solo metadatos, nunca salida cruda. */
  progress: { eventId: string; kind: string; message: string; timestamp: string }[];
}

/** Puerto hacia el bridge del Computer. La produccion usa HTTP; los tests, un doble. */
export interface CodeBridgePort {
  start(input: { requestId: string; sessionId: string; prompt: string; checkout: string; engine: CodeRunInput["engine"]; model?: string; gitTarget?: CodeGitTarget }):
    Promise<{ runId: string; sessionId: string; replayed: boolean }>;
  status(sessionId: string, runId: string): Promise<CodeRunStatus>;
  cancel(sessionId: string, runId: string): Promise<void>;
  /** CODE_RUN_DECIDE_V1 - peticiones de herramienta del coder que esperan al founder. */
  pendingApprovals(sessionId: string): Promise<CodeApprovalRequest[]>;
  decide(requestId: string, approve: boolean): Promise<"decided" | "not_pending">;
}
export interface CodeApprovalRequest { id: string; operation: string; createdAt: string }

/**
 * CODE_RUN_DECIDE_V1 - interpreta la respuesta humana a una peticion de
 * aprobacion. Un campo estructurado solo cuenta si nombra ESTA peticion; el
 * texto libre solo si empieza por una afirmacion o negacion clara. Lo ambiguo
 * no decide nada (se vuelve a preguntar).
 */
export function parseCodeDecision(answer: unknown, fields: unknown, requestId: string): boolean | undefined {
  const f = fields && typeof fields === "object" ? fields as Record<string, unknown> : {};
  if (f.requestId === requestId) {
    if (f.decision === "approve" || f.approve === true) return true;
    if (f.decision === "deny" || f.approve === false) return false;
  }
  if (typeof answer !== "string") return undefined;
  const text = answer.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  if (/^(si|yes|ok|vale|apruebo|aprobado|adelante|dale|autorizo)\b/.test(text)) return true;
  if (/^(no|deniego|denegado|rechazo|rechazado|para)\b/.test(text)) return false;
  return undefined;
}

/** Error que declara que el run NO se lanzo: el runner puede reintentar. */
export function codeRunNotDispatched(message: string): never {
  throw Object.assign(new Error(message), { outcome: "rejected_before_dispatch" });
}

/** UUID estable (forma v5) derivado de la clave del claim. */
export function codeRunRequestId(claimKey: string): string {
  const h = createHash("sha256").update("code-run:" + claimKey).digest("hex");
  const variant = ((parseInt(h[16]!, 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Una sesion de codigo por tarea: la continuidad nativa del motor queda ligada a ella. */
export function codeSessionId(taskId: string): string {
  return "task-" + createHash("sha256").update(taskId).digest("hex").slice(0, 40);
}

const progressSchema = z.object({
  sessionId: z.string(), eventId: z.string(), engine: z.string(), kind: z.string(),
  message: z.string(), timestamp: z.string(),
});

export function deriveCodeRunStatus(runId: string, events: unknown[], sessionId?: string): CodeRunStatus {
  const mine = events.map(e => progressSchema.safeParse(e)).filter(r => r.success).map(r => r.data!)
    .filter(e => e.eventId.startsWith(runId + ":") && (sessionId === undefined || e.sessionId === sessionId));
  const progress = mine.map(e => ({ eventId: e.eventId, kind: e.kind, message: e.message.slice(0, 300), timestamp: e.timestamp }));
  // Solo el cierre que escribe el propio bridge al terminar el proceso es terminal.
  const cancelled = mine.find(e => e.eventId === runId + ":bridge_cancelled");
  const exit = mine.find(e => e.eventId === runId + ":bridge_exit");
  if (cancelled && exit) throw Error("CODE_BRIDGE_TERMINAL_CONFLICT");
  if (cancelled) {
    if (cancelled.kind !== "progress") throw Error("CODE_BRIDGE_TERMINAL_INVALID");
    return { state: "cancelled", progress };
  }
  if (exit) {
    if (exit.kind !== "failed" && exit.kind !== "progress") throw Error("CODE_BRIDGE_TERMINAL_INVALID");
    return { state: exit.kind === "failed" ? "failed" : "succeeded", progress };
  }
  return { state: "running", progress };
}

export class HttpCodeBridge implements CodeBridgePort {
  constructor(private readonly base: string, private readonly token: string,
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args)) {}
  private async call(path: string, init: { method: string; body?: unknown }, timeoutMs = 15000) {
    return this.fetchImpl(this.base + path, {
      method: init.method, redirect: "error", signal: AbortSignal.timeout(timeoutMs),
      headers: { authorization: "Bearer " + this.token, "content-type": "application/json" },
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    });
  }
  async start(input: Parameters<CodeBridgePort["start"]>[0]) {
    let response: Response;
    try {
      response = await this.call("/runs", { method: "POST", body: {
        requestId: input.requestId, sessionId: input.sessionId, checkout: input.checkout,
        engine: input.engine, prompt: input.prompt, ...(input.model ? { model: input.model } : {}),
        ...(input.gitTarget ? { gitTarget: input.gitTarget } : {}),
        ...(input.engine === "openhands" ? { trustedHeadless: true } : {}),
      } });
    } catch (error) {
      // Sin respuesta no se sabe si el bridge lo acepto: el claim queda para
      // conciliacion y el replay con el mismo requestId lo resolvera.
      throw Object.assign(new Error("CODE_BRIDGE_UNREACHABLE"), { cause: error });
    }
    const raw: unknown = await response.json().catch(() => null);
    const body = raw && typeof raw === "object" ? raw as { accepted?: boolean; runId?: string; sessionId?: string; replayed?: boolean; error?: string } : {};
    // Only explicit pre-launch branches of the bridge establish no effect.
    // Generic 4xx/5xx, request conflicts and malformed replies may follow admission.
    if (response.status !== 202) {
      const reason = typeof body.error === "string" ? body.error : "";
      const preLaunch = response.status === 409 && ["busy", "terminal_open", "writer_lease_held", "git_target_not_verified", "git_target_requires_single_run"].includes(reason)
        || response.status === 400 && reason === "invalid_request"
        || response.status === 403 && ["checkout_not_authorized", "operation_disabled", "openhands_explicit_enable_required", "model_not_allowed"].includes(reason)
        || response.status === 503 && reason === "provider_key_missing";
      if (preLaunch) codeRunNotDispatched("CODE_BRIDGE_REJECTED:" + reason);
      throw Object.assign(new Error("CODE_BRIDGE_OUTCOME_UNKNOWN:" + response.status), { outcomeUnknown: true, code: "outcome_unknown" });
    }
    if (body.accepted !== true || body.sessionId !== input.sessionId || typeof body.runId !== "string" || body.runId.toLowerCase() !== input.requestId.toLowerCase())
      throw Error("CODE_BRIDGE_RUN_MISMATCH");
    return { runId: body.runId.toLowerCase(), sessionId: input.sessionId, replayed: body.replayed === true };
  }
  async status(sessionId: string, runId: string) {
    const response = await this.call("/sessions/" + encodeURIComponent(sessionId) + "/events", { method: "GET" });
    if (!response.ok) throw Error("CODE_BRIDGE_STATUS_" + response.status);
    const events = await response.json();
    if (!Array.isArray(events)) throw Error("CODE_BRIDGE_STATUS_INVALID");
    return deriveCodeRunStatus(runId, events, sessionId);
  }
  async pendingApprovals(sessionId: string) {
    const response = await this.call("/tools", { method: "GET" });
    if (!response.ok) throw Error("CODE_BRIDGE_TOOLS_" + response.status);
    const view = await response.json() as { requests?: { id?: unknown; operation?: unknown; status?: unknown; sessionId?: unknown; createdAt?: unknown }[] };
    return (view.requests ?? [])
      .filter(r => r.sessionId === sessionId && r.status === "pending" && typeof r.id === "string" && typeof r.operation === "string")
      .map(r => ({ id: r.id as string, operation: r.operation as string, createdAt: String(r.createdAt ?? "") }))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  async decide(requestId: string, approve: boolean) {
    const response = await this.call("/tools/decision", { method: "POST", body: { id: requestId, approve } });
    const body = await response.json().catch(() => null) as { id?: unknown; status?: unknown; error?: unknown } | null;
    if (response.ok && body?.id === requestId && ["completed", "failed", "denied"].includes(String(body.status))) return "decided" as const;
    if (response.status === 409 && body?.error === "TOOL_NOT_PENDING") return "not_pending" as const;
    throw Object.assign(new Error("CODE_BRIDGE_DECISION_UNKNOWN:" + response.status), { outcomeUnknown: true, code: "outcome_unknown" });
  }
  async cancel(sessionId: string, runId: string) {
    const response = await this.call("/sessions/" + encodeURIComponent(sessionId) + "/cancel", { method: "POST", body: { runId } });
    const body = await response.json().catch(() => null) as { requested?: unknown } | null;
    if (!response.ok || body?.requested !== true)
      throw Object.assign(new Error("CODE_BRIDGE_CANCEL_UNKNOWN:" + response.status), { outcomeUnknown: true, code: "outcome_unknown" });
  }
}

/** Executor de `code_run` para el CapabilityRunner. */
export function codeRunExecutor(bridge: () => CodeBridgePort | undefined): ToolExecutor {
  return {
    async run(ctx: ExecutionContext, _capabilityId, inputs, key) {
      const port = bridge();
      if (!port) codeRunNotDispatched("CODE_BRIDGE_UNCONFIGURED");
      if (!ctx.taskId || !key) codeRunNotDispatched("CODE_RUN_TASK_REQUIRED");
      const parsed = codeRunInputSchema.safeParse(inputs);
      if (!parsed.success) codeRunNotDispatched("CODE_RUN_INPUT_INVALID");
      const input = parsed.data;
      const requestId = codeRunRequestId(key.key);
      const started = await port.start({ requestId, sessionId: codeSessionId(ctx.taskId), prompt: input.prompt,
        checkout: input.checkout, engine: input.engine, ...(input.model ? { model: input.model } : {}), ...(input.gitTarget ? { gitTarget: input.gitTarget } : {}) });
      // Confirmado = el bridge acepto el run con este requestId. El trabajo en si
      // se confirma despues, con code_await; aceptar no es haber terminado.
      return confirmed({ runId: started.runId, sessionId: started.sessionId, engine: input.engine,
        checkout: input.checkout, replayed: started.replayed });
    },
  };
}
