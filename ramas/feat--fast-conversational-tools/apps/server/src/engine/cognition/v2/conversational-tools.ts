// CONVERSATIONAL_TOOLS_PORT_V1 - catalogo efectivo de herramientas de lectura
// para Fast. Resuelve el rol del profesional en el servidor, reutiliza el
// registro de capabilities, el CapabilityRunner y el PDP existentes. No admite
// herramientas ni permisos del frontend y no amplia permisos.
import { agentActor } from "../../../../../../packages/domain/src/actor.ts";
import { capabilityContractSchema } from "../../../../../../packages/domain/src/capability.ts";
import { planStepSchema } from "../../../../../../packages/domain/src/plan.ts";
import type { AgentRole } from "../../../../../../packages/domain/src/agent.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ExecutionContext } from "../../../../../../packages/domain/src/execution-context.ts";
import type { CapabilityContract } from "../../../../../../packages/domain/src/capability.ts";
import type { CapabilityRunner } from "../../execution/capability-runner.ts";
import type { ToolExecutor } from "../../execution/tool-executors.ts";
import type { AgentGovernance } from "../../agents/governance.ts";
import { digest } from "./storage.ts";
import type { StreamingToolDefinition, StreamingToolResult, StreamingToolset } from "./provider.ts";

const MAX_TOOLS = 24;
const MAX_RESULT_BYTES = 64 * 1024;

export interface ConversationalToolTurn {
  identity: CognitiveIdentity;
  /** Role id resolved on the server from the authorized professional, never from the client body. */
  roleId: string;
  /** Turn anchor for read traceability. No fictitious task is created. */
  turnId: string;
  threadId: string;
  signal: AbortSignal;
  /** Re-asserts the turn's persona/context/snapshot authorization at execution time. */
  beforeDispatch: () => Promise<void>;
}

export interface ConversationalToolsPort {
  toolsetFor(turn: ConversationalToolTurn): Promise<StreamingToolset | null>;
}

export interface ConversationalToolsDeps {
  /** Effective capability catalog for the tenant (global in legacy, bundle otherwise). */
  listCapabilities: (tenantId: string) => Promise<CapabilityContract[]>;
  executors: ReadonlyMap<string, ToolExecutor>;
  governance: Pick<AgentGovernance, "canExecuteTool" | "canExecuteAction">;
  getAgentRole: (tenantId: string, roleId: string) => Promise<AgentRole | null>;
  runner: Pick<CapabilityRunner, "readWithResult">;
  maxRounds?: number;
}

/** Minimal JSON Schema subset validator used before any execution is dispatched. */
export function validateToolArguments(schema: Record<string, unknown>, value: unknown, path = "arguments"): string | null {
  const type = schema.type;
  if (type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return `${path}: object required`;
    const record = value as Record<string, unknown>;
    const properties = (schema.properties && typeof schema.properties === "object" ? schema.properties : {}) as Record<string, Record<string, unknown>>;
    const required = Array.isArray(schema.required) ? schema.required.filter((key): key is string => typeof key === "string") : [];
    for (const key of required) {
      const property = properties[key];
      // Un campo con default puede omitirse: el executor aplica el valor por defecto.
      if (!(key in record) && !(property && "default" in property)) return `${path}.${key}: required`;
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(record)) if (!(key in properties)) return `${path}.${key}: not allowed`;
    }
    for (const [key, property] of Object.entries(properties)) {
      if (key in record) {
        const problem = validateToolArguments(property, record[key], `${path}.${key}`);
        if (problem) return problem;
      }
    }
    return null;
  }
  if (Array.isArray(schema.enum) && !schema.enum.some(option => Object.is(option, value))) return `${path}: invalid value`;
  if (type === "string") {
    if (typeof value !== "string") return `${path}: string required`;
    if (typeof schema.minLength === "number" && value.length < schema.minLength) return `${path}: too short`;
    if (typeof schema.maxLength === "number" && value.length > schema.maxLength) return `${path}: too long`;
    return null;
  }
  if (type === "integer" || type === "number") {
    if (typeof value !== "number" || !Number.isFinite(value) || (type === "integer" && !Number.isInteger(value))) return `${path}: ${type} required`;
    if (typeof schema.minimum === "number" && value < schema.minimum) return `${path}: too small`;
    if (typeof schema.maximum === "number" && value > schema.maximum) return `${path}: too large`;
    return null;
  }
  if (type === "boolean" && typeof value !== "boolean") return `${path}: boolean required`;
  if (type === "array") {
    if (!Array.isArray(value)) return `${path}: array required`;
    if (typeof schema.maxItems === "number" && value.length > schema.maxItems) return `${path}: too many items`;
    return null;
  }
  return null;
}

function publicErrorCode(error: unknown, signal: AbortSignal): string | null {
  if (signal.aborted) return null;
  if (error instanceof Error) {
    if (error.name === "AbortError" || error.message === "INFERENCE_CANCELLED") return null;
    if (error.message.startsWith("authz denied")) return "TOOL_NOT_AUTHORIZED";
    const match = /^([A-Z][A-Z0-9_]{2,63})(?::|$)/.exec(error.message);
    if (match) return match[1]!;
  }
  return "TOOL_EXECUTION_FAILED";
}

export function createConversationalToolsPort(deps: ConversationalToolsDeps): ConversationalToolsPort {
  return {
    async toolsetFor(turn): Promise<StreamingToolset | null> {
      turn.signal.throwIfAborted();
      const role = await deps.getAgentRole(turn.identity.tenantId, turn.roleId).catch(() => null);
      if (!role || role.active === false) return null;
      const allowed = Array.isArray(role.allowedTools) ? new Set(role.allowedTools) : new Set<string>();
      if (!allowed.size) return null;
      const actor = agentActor({
        tenantId: turn.identity.tenantId, actorId: turn.identity.actorId, roleId: role.id,
        ...(role.name ? { name: role.name } : {}),
      });
      const definitions: { def: StreamingToolDefinition; candidate: { contract: CapabilityContract; contractDigest: string } }[] = [];
      for (const raw of await deps.listCapabilities(turn.identity.tenantId)) {
        if (definitions.length >= MAX_TOOLS) break;
        const parsed = capabilityContractSchema.safeParse(raw);
        if (!parsed.success) continue;
        const contract = parsed.data;
        if (contract.kind !== "tool" || contract.risk !== "low" || contract.requiresApproval === true) continue;
        // Solo lecturas declaradas: nunca escrituras, efectos externos ni notificaciones.
        if (!contract.sideEffects.length || contract.sideEffects.some(effect => effect.kind !== "read")) continue;
        if (!allowed.has(contract.id) || !deps.executors.has(contract.id)) continue;
        const schema = contract.inputs?.schema;
        if (!schema || typeof schema !== "object" || Array.isArray(schema)) continue;
        const parameters = schema as Record<string, unknown>;
        if (parameters.type !== "object") continue;
        if (!contract.description || contract.description === contract.id) continue;
        // Misma decision que usara CapabilityRunner.authorize: las tools con
        // actionType pasan por canExecuteAction; el resto por canExecuteTool.
        const decision = contract.actionType
          ? await deps.governance.canExecuteAction(actor, turn.identity.owner, role, contract.id, "execute").catch(() => ({ allowed: false }))
          : await deps.governance.canExecuteTool(actor, turn.identity.owner, role, contract.id).catch(() => ({ allowed: false }));
        if (!decision.allowed) continue;
        definitions.push({
          def: { name: contract.id, description: contract.description.slice(0, 1024), parameters },
          candidate: { contract, contractDigest: digest(contract) },
        });
      }
      if (!definitions.length) return null;
      turn.signal.throwIfAborted();
      const byName = new Map(definitions.map(item => [item.def.name, item]));
      const maxRounds = Number.isInteger(deps.maxRounds) ? Math.min(8, Math.max(1, deps.maxRounds!)) : 4;
      const execute = async (call: { id: string; name: string; arguments: unknown }, signal: AbortSignal): Promise<StreamingToolResult> => {
        signal.throwIfAborted();
        const item = byName.get(call.name);
        if (!item) return { content: JSON.stringify({ ok: false, error: "TOOL_NOT_AUTHORIZED" }), isError: true, error: "TOOL_NOT_AUTHORIZED" };
        const invalid = validateToolArguments(item.def.parameters, call.arguments);
        if (invalid) return { content: JSON.stringify({ ok: false, error: "TOOL_ARGUMENTS_INVALID", detail: invalid.slice(0, 200) }), isError: true, error: "TOOL_ARGUMENTS_INVALID" };
        const stepId = `chat-read-${String(call.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60) || "call"}`;
        const step = planStepSchema.parse({
          id: stepId, title: item.candidate.contract.name, capabilityId: item.candidate.contract.id,
          inputs: call.arguments, dependsOn: [], status: "pending",
        });
        const ctx: ExecutionContext = {
          tenantId: turn.identity.tenantId, owner: turn.identity.owner, actorId: turn.identity.actorId,
          role: "agent", roleId: role.id, requestId: turn.turnId.slice(0, 100), turnId: turn.turnId,
          threadId: turn.threadId, correlationId: turn.turnId,
        };
        try {
          const result = await deps.runner.readWithResult(ctx, step, {
            expectedContractDigest: item.candidate.contractDigest,
            signal,
            beforeDispatch: async () => {
              signal.throwIfAborted();
              await turn.beforeDispatch();
              signal.throwIfAborted();
            },
          });
          let serialized: string;
          try { serialized = JSON.stringify({ ok: true, value: result.value ?? null }); }
          catch { return { content: JSON.stringify({ ok: false, error: "TOOL_RESULT_INVALID" }), isError: true, error: "TOOL_RESULT_INVALID" }; }
          if (Buffer.byteLength(serialized, "utf8") > MAX_RESULT_BYTES) {
            return { content: JSON.stringify({ ok: false, error: "TOOL_RESULT_TOO_LARGE" }), isError: true, error: "TOOL_RESULT_TOO_LARGE" };
          }
          signal.throwIfAborted();
          return { content: serialized, isError: false };
        } catch (error) {
          if (signal.aborted) throw Error("INFERENCE_CANCELLED");
          const code = publicErrorCode(error, signal);
          if (code === null) throw Error("INFERENCE_CANCELLED");
          return { content: JSON.stringify({ ok: false, error: code }), isError: true, error: code };
        }
      };
      return { tools: definitions.map(item => item.def), execute, maxRounds };
    },
  };
}
