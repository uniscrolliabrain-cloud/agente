import type { AgentRole } from "../../../../../packages/domain/src/agent.ts";
import type { Policy, PolicyResource } from "../../../../../packages/domain/src/policy.ts";

export function buildPoliciesFromAgentRole(_tenantId: string, _role: AgentRole): Policy[] {
  // Role-specific permissions are evaluated live by the PDP. The policy
  // schema cannot express role or capability IDs without broadening the grant.
  return [];
}

// OWNER_SELF_READ_V1 (integracion conexion-20): el PDP es fail-closed y no
// tenia ninguna regla que concediera a un humano leer sus propios registros,
// asi que las lecturas de Cartera, Documentos, Tareas y catalogo de SOPs
// devolvian 403 al propio dueno. Se concede solo `read`, solo sobre estos
// recursos y solo si el registro es suyo (`ownedBy`); la pertenencia vigente a
// la empresa la sigue exigiendo cada ruta (tenantAccess) y el PEP. Las
// denegaciones (deny-overrides) y los campos secret siguen ganando.
const OWNER_SELF_READ_RESOURCES = ["project", "file", "task", "sop"] as const satisfies readonly PolicyResource[];

export function defaultPolicies(): Policy[] {
  return [
    { id: "default:deny:secret:read", subject: { kind: "human" }, action: "read", resource: "task", effect: "deny", field: "outcome", condition: { kind: "hasClassification", value: "secret" } },
    ...OWNER_SELF_READ_RESOURCES.map((resource): Policy => ({
      id: `default:allow:owner-self-read:${resource}`,
      subject: { kind: "human" }, action: "read", resource, effect: "allow", condition: { kind: "ownedBy" },
    })),
  ];
}