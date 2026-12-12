import { z } from "zod";
import { actorIdSchema } from "./actors/manifest.ts";

// C9 v1: approved editorial composition. Never an authorization or installation.
const id = z.string().min(1).max(200);
const tenantIdSchema = z.string().min(1).max(100).refine(v => v !== "system" && !v.includes(":") && v.trim() === v);
const revision = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
export const companyRevisionPinSchema = z.strictObject({ id, revision, digest });
const uniquePins = z.array(companyRevisionPinSchema).min(1).max(200).refine(
  pins => new Set(pins.map(p => p.id)).size === pins.length, "Duplicate SOP reference");
export const companyProcessSchema = z.strictObject({
  id, label: z.string().min(1).max(200), objective: z.string().min(1).max(4000),
  responsiblePositionId: actorIdSchema, sopRefs: uniquePins,
  triggerRef: companyRevisionPinSchema.optional(), scheduleRef: companyRevisionPinSchema.optional(),
});
export const companyDefinitionSchema = z.strictObject({
  schemaVersion: z.literal("1.0"), tenantId: tenantIdSchema, revision,
  profile: companyRevisionPinSchema, businessSchema: companyRevisionPinSchema,
  enterpriseDomain: companyRevisionPinSchema, organization: companyRevisionPinSchema,
  processes: z.array(companyProcessSchema).max(1000).refine(
    processes => new Set(processes.map(p => p.id)).size === processes.length, "Duplicate process"),
  authority: z.literal("none"),
});
export type CompanyDefinition = z.infer<typeof companyDefinitionSchema>;
type Pin = z.infer<typeof companyRevisionPinSchema>;
const catalogEntrySchema = z.discriminatedUnion("kind", [
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("profile") }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("businessSchema") }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("enterpriseDomain") }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("organization"),
    positionIds: z.array(actorIdSchema).max(1000).refine(v => new Set(v).size === v.length) }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("sop") }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("trigger") }),
  z.strictObject({ ...companyRevisionPinSchema.shape, tenantId: tenantIdSchema, kind: z.literal("schedule") }),
]);
type Entry = z.infer<typeof catalogEntrySchema>;
const key = (kind: Entry["kind"], pin: Pin) => JSON.stringify([kind, pin.id, pin.revision]);

/** Pure reference check against a trusted, already authorized, verified catalog.
 * Does not load records, verify content bytes or authorize any effect.
 * A caller must derive expectedTenantId from the session or trusted installation context.
 * Native adapters must verify digests and construct the catalog; never accept it from a client.
 */
export function resolveCompanyDefinition(raw: unknown, expectedTenantId: string, catalog: readonly unknown[]) {
  const definition: CompanyDefinition = companyDefinitionSchema.parse(raw);
  if (definition.tenantId !== tenantIdSchema.parse(expectedTenantId)) throw Error("C9_TENANT_MISMATCH");
  const entries = z.array(catalogEntrySchema).max(20000).parse(catalog);
  const index = new Map<string, Entry>();
  for (const entry of entries) {
    if (entry.tenantId !== expectedTenantId) throw Error("C9_CATALOG_TENANT_MISMATCH");
    const k = key(entry.kind, entry);
    if (index.has(k)) throw Error("C9_AMBIGUOUS_REFERENCE");
    index.set(k, entry);
  }
  const requirePin = (kind: Entry["kind"], pin: Pin): Entry => {
    const entry = index.get(key(kind, pin));
    if (!entry || entry.digest !== pin.digest) throw Error("C9_UNRESOLVED_REFERENCE");
    return entry;
  };
  requirePin("profile", definition.profile);
  requirePin("businessSchema", definition.businessSchema);
  requirePin("enterpriseDomain", definition.enterpriseDomain);
  const org = requirePin("organization", definition.organization);
  if (org.kind !== "organization") throw Error("C9_ORGANIZATION_REQUIRED");
  const positions = new Set(org.positionIds);
  for (const process of definition.processes) {
    if (!positions.has(process.responsiblePositionId)) throw Error("C9_UNKNOWN_POSITION");
    for (const pin of process.sopRefs) requirePin("sop", pin);
    if (process.triggerRef) requirePin("trigger", process.triggerRef);
    if (process.scheduleRef) requirePin("schedule", process.scheduleRef);
  }
  const compare = (a: {id:string}, b: {id:string}) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  return { ...definition, processes: [...definition.processes].sort(compare).map(p => ({
    ...p, sopRefs: [...p.sopRefs].sort(compare),
  })), authority: "none", installable: false } as const;
}
