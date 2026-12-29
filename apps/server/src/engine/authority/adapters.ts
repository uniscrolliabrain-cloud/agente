// AUTHORITY_ADAPTERS_V1 - conecta los puertos de la puerta con lo que ya existe:
// registro y bundle de la empresa, membresias, roles, almacen por empresa y
// tareas durables. Aqui no hay decisiones: solo lectura y traduccion.
import { z } from "zod";
import { capabilityContractSchema, type CapabilityContract } from "../../../../../packages/domain/src/capability.ts";
import { sopSchema } from "../../../../../packages/domain/src/sop.ts";
import { procedureSchema, triggerSchema, type Trigger } from "../../../../../packages/domain/src/kernel-contracts.ts";
import type { AgentRole } from "../../../../../packages/domain/src/agent.ts";
import type { AgentTask } from "../../../../../packages/domain/src/agent.ts";
import type { OperationTarget } from "../../../../../packages/domain/src/operation-proposal.ts";
import { digest as contractDigest } from "../cognition/v2/storage.ts";
import { can } from "../authz/tenant-permissions.ts";
import type { AgentService } from "../service.ts";
import type { TenantService } from "../tenant.ts";
import type { UserService } from "../../users.ts";
import { KERNEL_OWNER, digest, type GatePorts, type ResolvedTarget } from "./gate.ts";
import { singleStep } from "./operations.ts";
import type { Risk } from "./policy.ts";

const RISK: Risk[] = ["low", "medium", "high", "critical"];
const MAX_INPUT_BYTES = 64 * 1024;
const unique = (values: string[]) => [...new Set(values)].sort();
const isRead = (c: CapabilityContract) => !c.requiresApproval && c.sideEffects.every((e) => e.kind === "read");
function plainJson(value: unknown): boolean {
  try { return JSON.stringify(value).length <= MAX_INPUT_BYTES && Object.getPrototypeOf(value) === Object.prototype; }
  catch { return false; }
}
function describe(contract: CapabilityContract): Omit<ResolvedTarget, "kind" | "id"> {
  return {
    digest: contractDigest(capabilityContractSchema.parse(contract)),
    tags: [...contract.tags], risk: contract.risk, effects: unique(contract.sideEffects.map((e) => e.kind)),
    requiresApproval: contract.requiresApproval, operation: contract.actionType ?? contract.id,
  };
}
/** El esquema de entrada del contrato manda; uno que no se puede leer, deniega. */
function inputValid(contract: CapabilityContract | undefined, input: Record<string, unknown>): boolean {
  if (!contract || !plainJson(input)) return false;
  const declared = contract.inputs ?? {};
  const schema = typeof declared.schema === "object" ? declared.schema : declared.type === "object" ? declared : undefined;
  if (!schema) return true;
  try { return z.fromJSONSchema(schema as never).safeParse(input).success; } catch { return false; }
}

export interface AuthorityAdapterDeps {
  service: AgentService;
  tenants: TenantService;
  users: Pick<UserService, "getById">;
}

export function createGatePorts({ service, tenants, users }: AuthorityAdapterDeps): GatePorts {
  const db = service.db;
  const bundle = async (tenantId: string) => (await service.tenantCapabilities.resolveBundle(tenantId, true)).capabilities;
  return {
    async slowTargets(tenantId) {
      const contracts = await bundle(tenantId);
      const capabilities: ResolvedTarget[] = contracts.map(contract => ({ kind: "capability" as const, id: contract.id, ...describe(contract) }));
      // SOP_SLOW_CATALOG_V1 - procedimientos v2 publicados de esta empresa. Solo
      //los que el interprete generico puede ejecutar de verdad; nunca SOP v1.
      const procedures: ResolvedTarget[] = [];
      const rows = await db.list<unknown>(KERNEL_OWNER, "procedures", { limit: 500 }).catch(() => []);
      for (const row of rows) {
        const parsed = procedureSchema.safeParse(row);
        if (!parsed.success) continue;
        const p = parsed.data;
        const used = p.steps.map((step) => contracts.find((c) => c.id === step.capabilityId));
        if (used.some((c) => !c)) continue;
        const list = used as CapabilityContract[];
        if (list.some((c) => c.requiresApproval)) continue;
        if (p.steps.some(step => (step.capabilityId === "read_drive_file" || step.capabilityId === "search_drive_files") &&
          (p.steps.length !== 1 || !p.steps[0]!.required || !isRead(list[0]!)))) continue;
        procedures.push({ kind: "sop", id: p.id, digest: contractDigest(p), tags: unique(list.flatMap((c) => c.tags)),
          risk: RISK[Math.max(...list.map((c) => RISK.indexOf(c.risk)))]!,
          effects: unique(list.flatMap((c) => c.sideEffects.map((e) => e.kind))), requiresApproval: false,
          operation: `procedure:${p.id}`, procedure: p,
          digests: Object.fromEntries(list.map((c) => [c.id, describe(c).digest])),
          reads: unique(list.filter(isRead).map((c) => c.id)), version: p.version, name: p.name });
      }
      return [...capabilities, ...procedures];
    },
    async resolveTarget(tenantId, owner, target: OperationTarget) {
      const contracts = await bundle(tenantId);
      if (target.kind === "capability") {
        const contract = contracts.find((c) => c.id === target.capabilityId);
        if (!contract) return null;
        const described = describe(contract);
        return described.digest === target.contractDigest
          ? { kind: "capability", id: contract.id, ...described, reads: isRead(contract) ? [contract.id] : [] } : null;
      }
      // PROCEDURE_V2_TARGET - un proceso v2 guardado como datos de la empresa manda
      // sobre un SOP v1 con el mismo id: lo ejecuta el interprete generico.
      const procedure = procedureSchema.safeParse(await db.get(KERNEL_OWNER, "procedures", target.sopId));
      if (procedure.success) {
        const p = procedure.data;
        if (p.version !== target.version) return null;
        const used = p.steps.map((step) => contracts.find((c) => c.id === step.capabilityId));
        if (used.some((c) => !c)) return null;
        const list = used as CapabilityContract[];
        // Una revision liga un solo contenido: un proceso con pasos que exigen
        // aprobacion propia aun no se admite (fail-closed).
        if (list.some((c) => c.requiresApproval)) return null;
        // Match the runtime's standalone-only boundary for protected external reads.
        if(p.steps.some(step=>step.capabilityId==="read_drive_file"||step.capabilityId==="search_drive_files") &&
          (p.steps.length!==1||!p.steps[0]!.required||!isRead(list[0]!)))return null;
        return { kind: "sop", id: p.id, digest: contractDigest(p), tags: unique(list.flatMap((c) => c.tags)),
          risk: RISK[Math.max(...list.map((c) => RISK.indexOf(c.risk)))]!,
          effects: unique(list.flatMap((c) => c.sideEffects.map((e) => e.kind))), requiresApproval: false,
          operation: `procedure:${p.id}`, procedure: p,
          digests: Object.fromEntries(list.map((c) => [c.id, describe(c).digest])),
          reads: unique(list.filter(isRead).map((c) => c.id)), version: p.version, name: p.name };
      }
      const parsed = sopSchema.safeParse(await db.get(owner, "sops", target.sopId));
      if (!parsed.success || !parsed.data.active || parsed.data.id !== target.sopId || parsed.data.version !== target.version) return null;
      const sop = parsed.data;
      const steps = sop.steps.map((step) => contracts.find((c) => c.id === step.tool));
      if (steps.some((c) => !c)) return null;
      const used = steps as CapabilityContract[];
      return { kind: "sop", id: sop.id, digest: contractDigest(sop), tags: unique(used.flatMap((c) => c.tags)),
        risk: RISK[Math.max(...used.map((c) => RISK.indexOf(c.risk)))]!,
        effects: unique(used.flatMap((c) => c.sideEffects.map((e) => e.kind))),
        // Las aprobaciones de cada paso las aplica el propio ejecutor de SOPs.
        requiresApproval: false, operation: `sop:${sop.id}` };
    },
    async validateInput(tenantId, target, input) {
      if (target.kind === "sop") return plainJson(input);
      const contract = (await bundle(tenantId)).find((c) => c.id === target.id);
      return Boolean(contract && describe(contract).digest === target.digest && inputValid(contract, input));
    },
    async member(tenantId, actorId) {
      const membership = await tenants.findMembership(actorId, tenantId);
      if (!membership || (await tenants.tenantState(tenantId)).suspended) return null;
      const user = await users.getById(actorId);
      if (!user || user.id !== actorId || user.active !== true) return null;
      return { roles: [membership.role], canApprove: can(membership.role, "actions.approve") };
    },
    async executorRole(tenantId, roleId, target) {
      const role = await db.get<AgentRole>(tenantId, "agent-roles", roleId);
      if (!role || role.id !== roleId || role.active === false) return false;
      if (target.procedure) return role.sops.includes(target.id) &&
        target.procedure.steps.every((s) => role.allowedTools?.includes(s.capabilityId));
      return target.kind === "sop" ? role.sops.includes(target.id) : Boolean(role.allowedTools?.includes(target.id));
    },
    async rules() {
      return db.list(KERNEL_OWNER, "authority-rules", { limit: 500 });
    },
    async trigger(tenantId, triggerId, target) {
      const parsed = triggerSchema.safeParse(await db.get(KERNEL_OWNER, "triggers", triggerId));
      if (!parsed.success) return null;
      const trigger: Trigger = parsed.data;
      if (!trigger.active || trigger.tenantId !== tenantId || digest(trigger.target) !== digest(target)) return null;
      return { principal: trigger.principal };
    },
    store: db,
    async enqueue({ key, tenantId, owner, roleId, target, proposal, held }) {
      if (target.procedure)
        return service.enqueueOperation(owner, { key, tenantId, roleId, title: target.procedure.name, prompt: proposal.rationale, held,
          state: { operation: { decisionId: key, procedure: target.procedure, digests: target.digests ?? {},
            input: proposal.input, operation: target.operation, requiresApproval: false, reads: target.reads ?? [], step: 0, results: {} } } });
      if (target.kind === "sop") {
        const task = await service.createTask(owner, { kind: "sop", prompt: proposal.rationale, roleId,
          input: { ...proposal.input, sopId: target.id } }, `kernel:${key}`, held);
        return { taskId: task.id };
      }
      return service.enqueueOperation(owner, {
        key, tenantId, roleId, title: target.id, prompt: proposal.rationale, held,
        state: { operation: { decisionId: key, procedure: singleStep(target.id), digests: { [target.id]: target.digest },
          input: proposal.input, operation: target.operation, requiresApproval: target.requiresApproval,
          reads: target.reads ?? [], step: 0, results: {} } },
      });
    },
    async release(owner, taskId, approvalId) {
      const task = await db.get<AgentTask>(owner, "tasks", taskId);
      const review = await db.get<{ tenantId: string; status: string; taskId?: string; operationDecisionId: string; principal: string; hash?: string; revision?: string; kind?: string; data?: unknown }>(owner, "actions", approvalId);
      const decision = review && await db.get<{ status: string; owner: string; tenantId: string; taskId?: string; reviewId?: string; revision?: string }>(KERNEL_OWNER, "operation-decisions", review.operationDecisionId);
      if (!task || !review || !decision || decision.status !== "accepted" || decision.owner !== owner ||
          review.principal !== owner || decision.tenantId !== task.tenantId || review.tenantId !== task.tenantId ||
          decision.taskId !== taskId || review.taskId !== taskId || decision.reviewId !== approvalId ||
          !decision.revision || review.hash !== decision.revision || review.revision !== decision.revision ||
          (review.status !== "executing" && review.status !== "succeeded"))
        throw Error("OPERATION_RELEASE_BINDING_INVALID");
      if (task.kind === "operation") {
        const op = task.state.operation as { decisionId?: string; operation?: string; input?: unknown } | undefined;
        if (!op || op.decisionId !== review.operationDecisionId || op.operation !== review.kind ||
            digest(op.input) !== digest(review.data)) throw Error("OPERATION_RELEASE_BINDING_INVALID");
        if (task.status !== "paused" && task.state.approvalId !== approvalId) throw Error("OPERATION_RELEASE_CONFLICT");
        if (task.status === "paused" && review.status !== "executing") throw Error("OPERATION_RELEASE_REVIEW_CLOSED");
        await service.releaseOperation(owner, taskId, approvalId);
      } else if (task.kind === "sop" && task.status === "paused" && review.status === "executing") {
        await db.compareAndSwap<AgentTask>(owner, "tasks", taskId, { status: "paused" }, { status: "queued" });
      }
      const released = await db.get<AgentTask>(owner, "tasks", taskId);
      if (!released || released.status === "paused" ||
          (released.kind === "operation" && released.state.approvalId !== approvalId))
        throw Error("OPERATION_RELEASE_NOT_CONFIRMED");
    },
    async audit(tenantId, event, data) {
      const pick = (k: string) => typeof data[k] === "string" ? { [k]: data[k] as string } : {};
      await service.bus?.emit(KERNEL_OWNER, "kernel.operation.decided", { kind: "kernel", id: String(data.decisionId ?? "") },
        { event: event as never, decisionId: String(data.decisionId ?? ""), ...pick("reason"), ...pick("reviewId"), ...pick("taskId") }, { tenantId });
    },
    now: () => new Date(),
  };
}
