import type { ContextServingFacade } from "./context.ts";
import { DurableJevEgressGate, type JevEgressPolicy } from "./jev-egress.ts";
import { jevFromEnvironment } from "./jev-classifier.ts";
import type { SemanticClassifier } from "./slow.ts";
const tenantId = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
/** JEV_SWITCH_V1 - the operator names the companies in JEV_TENANTS; a key alone never turns JEV on.
 * Only the note Slow wrote travels, without e-mail addresses or phone numbers. */
export function jevPoliciesFromEnvironment(env: NodeJS.ProcessEnv = process.env, clock = () => Date.now()): ReadonlyMap<string, JevEgressPolicy> | undefined {
  const tenants = [...new Set((env.JEV_TENANTS ?? "").split(",").map(t => t.trim()).filter(Boolean))];
  if (!tenants.length) return undefined;
  if (tenants.length > 100 || tenants.some(t => !tenantId.test(t) || t === "system")) throw Error("JEV_TENANTS_INVALID");
  if (!jevKey(env)) {
    console.warn("[jev] JEV_TENANTS definido sin JEV_API_KEY: Slow clasifica con reglas.");
    return undefined;
  }
  const maxDailyRequests = Number(env.JEV_CALLS_PER_DAY ?? "500");
  if (!Number.isSafeInteger(maxDailyRequests) || maxDailyRequests < 1 || maxDailyRequests > 100000) throw Error("JEV_CALLS_PER_DAY_INVALID");
  const policy: JevEgressPolicy = {
    authorize: async () => ({ consentId: "operator:JEV_TENANTS", revision: "1", maxDailyRequests, maxInFlight: 4,
      // Same value for the whole UTC day: a decision that changes mid-request is a revocation.
      expiresAt: new Date((Math.floor(clock() / 86400000) + 2) * 86400000).toISOString() }),
    minimize: async body => {
      const text = body.replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu, "[correo]").replace(/\+?\d(?:[ .()-]?\d){8,14}/g, "[número]");
      return Array.from(text).slice(0, 2000).join("");
    },
  };
  return new Map(tenants.map(tenant => [tenant, policy]));
}
const jevKey = (env: NodeJS.ProcessEnv) => env.JEV_API_KEY?.trim() || env.JEV_OPENROUTER_API_KEY?.trim() || env.OPENROUTER_API_KEY?.trim();
/** Trusted bootstrap port. Secret presence never creates consent or a tenant policy. */
export function openRouterJevFactory(
  policies: ReadonlyMap<string, JevEgressPolicy>,
  env: NodeJS.ProcessEnv = process.env,
  transport: typeof fetch = fetch,
): (context: ContextServingFacade) => SemanticClassifier {
  const configuredPolicies = new Map(policies);
  const configuredEnv = {
    JEV_API_KEY: env.JEV_API_KEY,
    JEV_OPENROUTER_API_KEY: env.JEV_OPENROUTER_API_KEY?.trim() || env.OPENROUTER_API_KEY,
    JEV_MODEL: env.JEV_MODEL,
  };
  return (context) => {
    const tenants = new Map([...configuredPolicies].map(([tenant, policy]) => {
      const egress = new DurableJevEgressGate(context.projections.db, context, tenant, policy);
      const classifier = jevFromEnvironment(egress, new Set([tenant]), configuredEnv, transport);
      return [tenant, { egress, classifier }];
    }));
    return {
      timeoutMs: 6000,
      classify: (body, signal, scope) => {
        if (signal.aborted) return Promise.reject(Error("JEV_CANCELLED"));
        const integration = scope && tenants.get(scope.identity.tenantId);
        if (!integration) return Promise.reject(Error("JEV_EGRESS_DENIED"));
        return integration.classifier.classify(body, signal, scope);
      },
      reconcileEgress: async tenant => await tenants.get(tenant)?.egress.reconcileExpired() ?? 0,
    };
  };
}
