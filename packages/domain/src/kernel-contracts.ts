// KERNEL_CONTRACTS_V1 - contratos genericos del kernel (diseno: DISENO-KERNEL).
//
// El kernel no sabe de clientes, proveedores ni ontologias: solo de
// procedimientos, reglas de autoridad y disparadores. Todo lo concreto vive en
// paquetes de capacidades (C8) y en los datos de cada empresa (C9). Ampliar el
// sistema es escribir datos con estos esquemas, no cambiar codigo.
import { z } from "zod";
import { capabilityRiskSchema, capabilitySideEffectSchema } from "./capability.ts";
import { operationTargetSchema } from "./operation-proposal.ts";

const id = z.string().min(1).max(200);
const ids = z.array(id).max(500).refine((v) => new Set(v).size === v.length, "ids duplicados");

/** Plantilla: valores JSON cuyos textos pueden citar `{{input.ruta}}` o
 * `{{steps.<id>.ruta}}`. Nunca codigo ejecutable. */
export const templateSchema = z.record(z.string(), z.unknown());

/** PROCEDURE_V2 - un proceso es una lista de pasos; cada paso es una capacidad
 * del bundle publicado de la empresa. Sin lista fija de herramientas. */
export const procedureStepSchema = z.strictObject({
  id: z.string().min(1).max(100),
  title: z.string().min(1).max(200).optional(),
  capabilityId: id,
  input: templateSchema.default({}),
  /** Plantilla que debe resolver a un valor verdadero; si no, el paso se omite. */
  when: z.string().max(500).optional(),
  required: z.boolean().default(true),
});
export const procedureSchema = z.strictObject({
  schemaVersion: z.literal(2),
  id,
  version: z.number().int().positive(),
  name: z.string().min(1).max(160),
  steps: z.array(procedureStepSchema).min(1).max(50)
    .refine((s) => new Set(s.map((x) => x.id)).size === s.length, "ids de paso duplicados"),
});
export type ProcedureStep = z.infer<typeof procedureStepSchema>;
export type Procedure = z.infer<typeof procedureSchema>;

/** AUTHORITY_RULE_V1 - la politica como datos. Una regla casa si casan todas
 * sus condiciones presentes. Orden: deny gana a review, review gana a allow;
 * sin ninguna regla que case, deny. */
export const authorityEffectSchema = z.enum(["allow", "review", "deny"]);
export const authorityRuleSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  tenantId: id,
  effect: authorityEffectSchema,
  subject: z.strictObject({
    proposers: z.array(z.enum(["human", "slow", "system"])).min(1).optional(),
    actorIds: ids.optional(),
    roles: ids.optional(),
    triggerIds: ids.optional(),
  }).default({}),
  target: z.strictObject({
    kinds: z.array(z.enum(["capability", "sop"])).min(1).optional(),
    capabilityIds: ids.optional(),
    sopIds: ids.optional(),
    tags: ids.optional(),
    /** La regla solo cubre objetivos cuyo riesgo no supere este. */
    maxRisk: capabilityRiskSchema.optional(),
    /** La regla solo cubre objetivos cuyo riesgo sea al menos este. */
    minRisk: capabilityRiskSchema.optional(),
    /** La regla solo cubre objetivos cuyos efectos esten todos en esta lista. */
    effects: z.array(capabilitySideEffectSchema.shape.kind).optional(),
    /** La regla solo cubre objetivos con alguno de estos efectos. */
    anyEffects: z.array(capabilitySideEffectSchema.shape.kind).min(1).optional(),
  }).default({}),
  note: z.string().max(500).optional(),
});
export type AuthorityEffect = z.infer<typeof authorityEffectSchema>;
export type AuthorityRule = z.infer<typeof authorityRuleSchema>;

/** TRIGGER_V1 - quien puede pedir trabajo sin un humano delante. Genera una
 * propuesta C4 v2 de sistema que pasa por la puerta como cualquier otra. */
export const triggerSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id,
  tenantId: id,
  active: z.boolean().default(true),
  source: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("cron"), expression: z.string().min(1).max(100) }),
    z.strictObject({ kind: z.literal("webhook"), connectionId: id }),
    z.strictObject({ kind: z.literal("event"), type: id }),
  ]),
  target: operationTargetSchema,
  input: templateSchema.default({}),
  /** Actor en cuyo nombre se actua (F2). Sin el, solo lecturas segun politica. */
  principal: id.optional(),
  executorRoleId: id.optional(),
});
export type Trigger = z.infer<typeof triggerSchema>;
