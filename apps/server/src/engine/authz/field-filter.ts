// FIELD_FILTER_V1 - filtra campos por clasificacion usando el mapa servidor.
// Se aplica en withRead, withWrite, serializadores, listados, busquedas, agregaciones.
import type { PolicyDecisionPoint, PolicyContext, PolicyTarget } from "./pdp.ts";
import {
  DEFAULT_CLASSIFICATION,
  classifyRecord,
  type ClassifiedRecord,
  type FieldClassification,
} from "../../../../../packages/domain/src/classification.ts";
import type {
  FieldPolicy,
  PolicyActionV2,
} from "../../../../../packages/domain/src/policy-context.ts";

// FIELD_POLICY_DEFAULT_V1 - la politica por defecto se deriva del mapa de
// clasificacion: un campo "secret" no es legible ni escribible; el resto de
// campos clasificados son legibles. Antes no habia FieldPolicy aplicada.
export function defaultFieldPolicies(
  classification: Record<string, Record<string, FieldClassification>> = DEFAULT_CLASSIFICATION,
): FieldPolicy[] {
  return Object.entries(classification).map(([resource, fields]) => {
    const entries = Object.entries(fields);
    return {
      id: `${resource}-default`,
      resource,
      readable: entries
        .filter(([, level]) => level !== "secret")
        .map(([field]) => field),
      writable: entries
        .filter(([, level]) => level === "public" || level === "internal")
        .map(([field]) => field),
    };
  });
}

// Explicit display DTO allowlists for existing mounted consumers. Unknown fields
// are not implicitly public. Keep storage aliases separate from PDP resources.
const displayFields: Record<string, readonly string[]> = {
  project: ["id","name","status","description","clientId","progressPct","checklistDone","checklistTotal","createdAt","updatedAt"],
  file: ["id","name","mimeType","size","pageCount","source","createdAt"],
  agentTask: ["id","title","kind","status","assignedTo","goalId","createdAt","updatedAt","nextRunAt","actionId","clientId","amountEur"],
  task: ["id","title","kind","status","assignedTo","goalId","createdAt","updatedAt","nextRunAt","actionId","clientId","amountEur"],
  sop: ["id","name","active","version"],
  artifact: ["id","title","kind","summary","taskId","createdAt"],
  action: ["id","title","kind","status","amountEur","executeAt","createdAt","updatedAt"],
  notification: ["id","title","read","createdAt"],
};
const resourceAliases: Record<string,string> = { agentTask:"task", agentRole:"role", agentMemory:"memory" };
const canonicalResource = (resource: string) => Object.hasOwn(resourceAliases, resource) ? resourceAliases[resource]! : resource;
const own = (map: Record<string,unknown>, key: string) => Object.hasOwn(map,key);

export class FieldFilter {
  constructor(
    private readonly pdp: PolicyDecisionPoint,
    private readonly classification: Record<string, Record<string, FieldClassification>> = DEFAULT_CLASSIFICATION,
    private readonly policies: FieldPolicy[] = defaultFieldPolicies(classification),
  ) {}

  async filter<T extends Record<string, unknown>>(
    ctx: PolicyContext,
    resource: string,
    record: T,
    target: PolicyTarget,
  ): Promise<T> {
    const canonical = canonicalResource(resource);
    const classificationKey = resource === "task" ? "agentTask" : resource === "role" ? "agentRole" : resource === "memory" ? "agentMemory" : resource;
    const map = own(this.classification, classificationKey) ? this.classification[classificationKey]! : {};
    const display = own(displayFields, resource) ? displayFields[resource]! : [];
    const policy = this.policies.find((p) => p.resource === classificationKey);
    const out: Record<string, unknown> = { ...record };
    const classified: ClassifiedRecord = classifyRecord(map);
    const levels = new Map(classified.fields.map(({field,classification}) => [field,classification]));
    for (const field of Object.keys(out)) {
      const classification = levels.get(field) ?? (display.includes(field) ? "internal" : undefined);
      if (!classification || classification === "secret" || (levels.has(field) && (!policy || !policy.readable.includes(field)))) {
        out[field] = "[REDACTED]";
        continue;
      }
      const action: PolicyActionV2 = "read";
      const decision = await this.pdp.can(
        ctx,
        action,
        canonical as never,
        field,
        { ...target, classification },
      );
      if (decision === "deny") {
        out[field] = "[REDACTED]";
      }
    }
    return out as T;
  }

  async filterList<T extends Record<string, unknown>>(
    ctx: PolicyContext,
    resource: string,
    records: T[],
    target: PolicyTarget,
  ): Promise<T[]> {
    const out: T[] = [];
    for (const r of records) {
      out.push(await this.filter(ctx, resource, r, target));
    }
    return out;
  }
}
