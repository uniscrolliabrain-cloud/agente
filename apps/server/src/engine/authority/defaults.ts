// AUTHORITY_DEFAULTS_V1 - politica por defecto de una empresa sin reglas propias
// (F10, propuesta conservadora). Son datos con el mismo esquema que cualquier
// regla: una empresa los sustituye escribiendo las suyas.
// - Un humano puede pedir trabajo; lo externo, las notificaciones y lo critico, a revision.
// - Slow solo lecturas (o puro) de riesgo bajo o medio sin revision; el resto, a revision.
// - Un disparador de sistema: nada hasta que la empresa lo decida (F2).
import type { AuthorityRule } from "../../../../../packages/domain/src/kernel-contracts.ts";

export function defaultAuthorityRules(tenantId: string): AuthorityRule[] {
  const rule = (id: string, effect: AuthorityRule["effect"], subject: AuthorityRule["subject"], target: AuthorityRule["target"]): AuthorityRule =>
    ({ schemaVersion: 1, id: `default:${id}`, tenantId, effect, subject, target });
  return [
    rule("human", "allow", { proposers: ["human"] }, {}),
    rule("human-external", "review", { proposers: ["human"] }, { anyEffects: ["external_write", "notification"] }),
    rule("human-critical", "review", { proposers: ["human"] }, { minRisk: "critical" }),
    rule("slow-read", "allow", { proposers: ["slow"] }, { effects: ["read"] }),
    rule("slow-effects", "review", { proposers: ["slow"] }, { anyEffects: ["write", "external_write", "notification"] }),
    rule("slow-risk", "review", { proposers: ["slow"] }, { minRisk: "high" }),
  ];
}
