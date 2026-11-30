import { z } from "zod";
import { actorIdSchema } from "./actors/manifest.ts";
import { canonical, sha256 } from "./actors/compiler.ts";

export const PROFESSIONAL_DOMAIN_CANDIDATES = [
  "atencion", "comercial", "finanzas", "operaciones", "personas",
  "direccion", "ingenieria", "marketing", "seguridad",
] as const;

const domain = z.object({
  id: actorIdSchema, label: z.string().trim().min(1).max(200),
  parent: actorIdSchema.nullable(),
}).strict();
const schema = z.object({
  tenantId: z.string().min(1).max(100).refine(v => v !== "system" && !v.includes(":")),
  revision: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  domains: z.array(domain).min(1).max(500),
  assignments: z.array(z.object({ positionId: actorIdSchema,
    domainIds: z.array(actorIdSchema).min(1).max(50),
  }).strict()).max(1000),
}).strict();

/** Professional classification only: never a capability family or grant. */
export function compileProfessionalDomains(raw: unknown, positionIds: readonly string[]) {
  const input = schema.parse(raw);
  const positions = new Set(positionIds.map(id => actorIdSchema.parse(id)));
  if (positions.size !== positionIds.length) throw Error("AGNTES_DOMAIN_POSITION_DUPLICATE");
  const domains = new Map(input.domains.map(d => [d.id, d]));
  if (domains.size !== input.domains.length) throw Error("AGNTES_DOMAIN_DUPLICATE");
  for (const d of input.domains) {
    const seen = new Set<string>();
    let cursor: typeof d | undefined = d;
    while (cursor) {
      if (seen.has(cursor.id)) throw Error("AGNTES_DOMAIN_CYCLE");
      seen.add(cursor.id);
      if (cursor.parent === null) break;
      cursor = domains.get(cursor.parent);
      if (!cursor) throw Error("AGNTES_DOMAIN_PARENT");
    }
  }
  const assigned = new Set<string>();
  for (const a of input.assignments) {
    if (!positions.has(a.positionId) || assigned.has(a.positionId)) throw Error("AGNTES_DOMAIN_POSITION");
    assigned.add(a.positionId);
    if (new Set(a.domainIds).size !== a.domainIds.length || a.domainIds.some(id => !domains.has(id)))
      throw Error("AGNTES_DOMAIN_REFERENCE");
  }
  const byId = (a: string,b: string) => a < b ? -1 : a > b ? 1 : 0;
  const normalized = { ...input, domains: [...input.domains].sort((a,b) => byId(a.id,b.id)),
    assignments: input.assignments.map(a => ({...a, domainIds: [...a.domainIds].sort(byId)})).sort((a,b) => byId(a.positionId,b.positionId)) };
  return { kind: "professional-domain-plan", ...normalized,
    digest: sha256(canonical([normalized, [...positions].sort(byId)])), authority: "none", installable: false } as const;
}
