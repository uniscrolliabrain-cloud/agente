// POLICY_DECISION_POINT_V1 - ABAC fail-closed con deny-overrides y tenant.
// El PDP resuelve el AgentRole real, no construye role = { id }.
import type {
  Policy, PolicyAction, PolicyCondition, PolicyDecision, PolicyEffect, PolicyResource, PolicySubject,
} from "../../../../../packages/domain/src/policy.ts";
import { actorSchema, actorRolesSchema, type Actor, type HumanActor, type ActorRole } from "../../../../../packages/domain/src/actor.ts";
import type { AgentRole } from "../../../../../packages/domain/src/agent.ts";

export interface PolicyContext {
  tenantId: string;
  actor: Actor;
  sessionId?: string;
  requestId?: string;
}

export interface PolicyTarget {
  ownerId?: string;
  capabilityId?:string;
  taskScope?: string;
  assignedBy?: string;
  classification?: "public" | "internal" | "confidential" | "restricted" | "secret";
}

// AUTHZ_DEPS_V1 - contrato unico de authz que reciben todas las rutas.
// Antes cada modulo repetia un placeholder estructural
// `{ can: (...args: unknown[]) => Promise<"allow"|"deny">, filter: ... }` que
// NO era asignable desde PolicyDecisionPoint/FieldFilter reales (contravarianza
// de parametros), asi que app.ts no compilaba al pasarlos. Con los tipos reales
// de parametro, tanto las clases reales como los dobles de test siguen siendo
// asignables. No usa las clases para no depender de sus campos privados.
export interface AuthzDeps {
  pdp: {
    can(
      ctx: PolicyContext,
      action: PolicyAction,
      resource: PolicyResource,
      field: string | undefined,
      target: PolicyTarget,
    ): Promise<PolicyDecision>;
  };
  fieldFilter: {
    filter<T extends Record<string, unknown>>(
      ctx: PolicyContext,
      resource: string,
      record: T,
      target: PolicyTarget,
    ): Promise<T>;
  };
}

export interface PolicyDeps {
  // POLICY_DEPS_ENGINE_ACTION_V1 - `action` es PolicyAction, no string: PolicyEngine.can
  // recibe el enum y con `string` el motor real no era asignable (contravarianza).
  engine?: { can: (owner: string, role: { id: string; permissions?: Array<{ resource: string; actions: PolicyAction[] }> }, resource: string, action: PolicyAction) => Promise<{ allowed: boolean; reason?: string }> };
  /** In governed composition, only an explicit permission of the freshly resolved role can grant its resource/action. */
  requireExplicitAgentPermission?:boolean;
  /** Trusted live account/membership lookup. Null means revoked or unavailable. */
  resolveHumanRoles?: (tenantId: string, actor: HumanActor) => Promise<readonly ActorRole[] | null>;
  requireFreshHuman?: boolean;
  getAgentRole?: (tenantId: string, roleId: string) => Promise<AgentRole | null>;
}

export class PolicyDecisionPoint {
  constructor(
    private readonly policies: Policy[],
    private readonly deps: PolicyDeps = {},
  ) {}

  async currentContext(ctx: PolicyContext): Promise<PolicyContext | null> {
    if (!ctx || !ctx.tenantId || ctx.tenantId.includes(":") || !actorSchema.safeParse(ctx.actor).success ||
        ctx.actor.tenantId !== ctx.tenantId || ctx.actor.active !== true) return null;
    if (ctx.actor.kind === "human") {
      if (ctx.actor.id !== ctx.actor.userId || ctx.actor.roles.includes("agent")) return null;
      if (!this.deps.resolveHumanRoles) return this.deps.requireFreshHuman ? null : ctx;
      try {
        const roles = actorRolesSchema.safeParse(await this.deps.resolveHumanRoles(ctx.tenantId, ctx.actor));
        if (!roles.success || roles.data.includes("agent")) return null;
        return { ...ctx, actor: { ...ctx.actor, roles: roles.data } };
      } catch {
        return null;
      }
    }
    if (ctx.actor.id !== ctx.actor.runtimeId || ctx.actor.roles.length !== 1 || ctx.actor.roles[0] !== "agent") return null;
    return ctx;
  }

  async can(
    ctx: PolicyContext,
    action: PolicyAction,
    resource: PolicyResource,
    field: string | undefined,
    target: PolicyTarget,
  ): Promise<PolicyDecision> {
    const verified = await this.currentContext(ctx);
    if (!verified) return "deny";
    ctx = verified;
    const applicable = this.policies.filter((p) =>
      p.resource === resource
      && p.action === action
      && (p.tenantId === undefined || p.tenantId === ctx.tenantId)
      && this.subjectMatches(p.subject, ctx.actor)
      && this.fieldMatches(p.field, field)
    );
    let sawAllow = false;
    for (const p of applicable) {
      const decision = this.decide(p, ctx, target);
      // PDP_CONDITIONAL_NOT_APPLICABLE_V1 - una regla cuya condicion no se
      // cumple no participa: ni concede ni deniega. Deny-overrides y el
      // defecto fail-closed se conservan.
      if (decision === "deny") return "deny";
      if (decision === "allow") sawAllow = true;
    }
    if (ctx.actor.kind === "agent" && "roleId" in ctx.actor) {
      const roleId = (ctx.actor as { roleId: string }).roleId;
      if (!this.deps.getAgentRole) return "deny";
      try {
      const role = await this.deps.getAgentRole(ctx.tenantId, roleId);
      if (!role||role.id!==roleId||role.active!==true) return "deny";
      // Empty permission sets never grant authority, even with a permissive legacy engine.
      if (!this.hasExplicitAgentPermission(role, resource, action, target)) return "deny";
      if (this.deps.requireExplicitAgentPermission) sawAllow = true;
      const verdict = await this.deps.engine?.can(ctx.actor.id, role, resource, action);
      if (verdict && !verdict.allowed) return "deny";
      const current = await this.deps.getAgentRole(ctx.tenantId, roleId);
      if (!current || current.id !== roleId || current.active !== true ||
          !this.hasExplicitAgentPermission(current, resource, action, target)) return "deny";
      } catch { return "deny"; }
    }
    return sawAllow ? "allow" : "deny";
  }

  private hasExplicitAgentPermission(role: AgentRole, resource: PolicyResource, action: PolicyAction, target: PolicyTarget): boolean {
    const allowed = role.permissions?.some((permission) =>
      permission.resource === resource && permission.actions.some((candidate) => candidate === action),
    );
    if (!allowed) return false;
    return resource !== "action" || action !== "execute" ||
      Boolean(target.capabilityId && role.allowedTools?.includes(target.capabilityId));
  }

  private decide(p: Policy, ctx: PolicyContext, target: PolicyTarget): PolicyEffect | "notApplicable" {
    if (!p.condition) return p.effect;
    return this.evaluateCondition(p.condition, ctx, target) ? p.effect : "notApplicable";
  }

  private subjectMatches(subject: PolicySubject, actor: Actor): boolean {
    if (subject.actorId && subject.actorId !== actor.id) return false;
    if (subject.kind && subject.kind !== actor.kind) return false;
    if (subject.role && !actor.roles.includes(subject.role)) return false;
    return true;
  }

  private fieldMatches(policyField: string | undefined, field: string | undefined): boolean {
    if (!policyField) return true;
    if (!field) return false;
    return policyField === field || policyField === "*";
  }

  private evaluateCondition(condition: PolicyCondition, ctx: PolicyContext, target: PolicyTarget): boolean {
    switch (condition.kind) {
      case "ownedBy":
        return target.ownerId === ctx.actor.id;
      case "inTaskScope":
        return condition.value !== undefined && target.taskScope === condition.value;
      case "assignedBy":
        return condition.value !== undefined && target.assignedBy === condition.value;
      case "hasClassification":
        return condition.value !== undefined && target.classification === condition.value;
      default:
        return false;
    }
  }
}