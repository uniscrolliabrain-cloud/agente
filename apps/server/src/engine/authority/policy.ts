// AUTHORITY_POLICY_V1 - la politica del kernel como datos (DISENO-KERNEL §3).
// Primitiva 1-2-3 (docs/nucleo-del-kernel): cada propuesta es un todo (1) que
// se resuelve en uno de sus dos polos, permitir (2) o denegar (3). `review` no
// es un tercer polo: es conocimiento indeterminado que decide un humano.
// Funcion pura: recibe reglas y una solicitud ya resuelta; no lee ni escribe.
// deny gana a review, review gana a allow; sin regla que case, deny.
import { authorityRuleSchema, type AuthorityEffect, type AuthorityRule } from "../../../../../packages/domain/src/kernel-contracts.ts";

const RISK = { low: 0, medium: 1, high: 2, critical: 3 } as const;
export type Risk = keyof typeof RISK;

export interface AuthorityRequest {
  tenantId: string;
  proposer: "human" | "slow" | "system";
  actorId: string;
  roles: readonly string[];
  triggerId?: string;
  target: {
    kind: "capability" | "sop";
    id: string;
    tags: readonly string[];
    risk: Risk;
    effects: readonly string[];
  };
}
export interface AuthorityVerdict { effect: AuthorityEffect; ruleIds: string[] }

const some = (want: readonly string[] | undefined, have: readonly string[]) =>
  want === undefined || want.some((w) => have.includes(w));
const has = (want: readonly string[] | undefined, value: string | undefined) =>
  want === undefined || (value !== undefined && want.includes(value));

export function ruleMatches(rule: AuthorityRule, req: AuthorityRequest): boolean {
  const { subject: s, target: t } = rule;
  const x = req.target;
  return rule.tenantId === req.tenantId
    && has(s.proposers, req.proposer)
    && has(s.actorIds, req.actorId)
    && some(s.roles, req.roles)
    && has(s.triggerIds, req.triggerId)
    && has(t.kinds, x.kind)
    && has(t.capabilityIds, x.kind === "capability" ? x.id : undefined)
    && has(t.sopIds, x.kind === "sop" ? x.id : undefined)
    && some(t.tags, x.tags)
    && (t.maxRisk === undefined || RISK[x.risk] <= RISK[t.maxRisk])
    && (t.minRisk === undefined || RISK[x.risk] >= RISK[t.minRisk])
    && (t.effects === undefined || x.effects.every((e) => t.effects!.includes(e as never)))
    && (t.anyEffects === undefined || x.effects.some((e) => t.anyEffects!.includes(e as never)));
}

/** Reglas invalidas no se ignoran en silencio: invalidan la decision (deny). */
export function evaluateAuthority(rawRules: readonly unknown[], req: AuthorityRequest): AuthorityVerdict {
  if (!Object.prototype.hasOwnProperty.call(RISK, req.target.risk))
    return { effect: "deny", ruleIds: ["invalid-target-risk"] };
  const rules: AuthorityRule[] = [];
  for (const raw of rawRules) {
    const parsed = authorityRuleSchema.safeParse(raw);
    if (!parsed.success) return { effect: "deny", ruleIds: ["invalid-rule"] };
    if (parsed.data.tenantId !== req.tenantId) return { effect: "deny", ruleIds: ["foreign-tenant-rule"] };
    rules.push(parsed.data);
  }
  const matched = rules.filter((r) => ruleMatches(r, req));
  for (const effect of ["deny", "review", "allow"] as const) {
    const hits = matched.filter((r) => r.effect === effect);
    if (hits.length) return { effect, ruleIds: hits.map((r) => r.id).sort() };
  }
  return { effect: "deny", ruleIds: [] };
}
