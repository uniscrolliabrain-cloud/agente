import type { ContextServingFacade } from "./context.ts";
import { DurableJevEgressGate, type JevEgressPolicy } from "./jev-egress.ts";
import { openRouterJevFromEnvironment } from "./jev-classifier.ts";
import { RulesClassifier, type SemanticClassifier } from "./slow.ts";
/** Trusted bootstrap port. Secret presence never creates consent or a tenant policy. */
export function openRouterJevFactory(
  policies: ReadonlyMap<string, JevEgressPolicy>,
  env: NodeJS.ProcessEnv = process.env,
  transport: typeof fetch = fetch,
): (context: ContextServingFacade) => SemanticClassifier {
  const configuredPolicies = new Map(policies);
  const configuredEnv = {
    JEV_OPENROUTER_API_KEY: env.JEV_OPENROUTER_API_KEY,
    JEV_MODEL: env.JEV_MODEL,
  };
  return (context) => {
    const local = new RulesClassifier();
    const tenants = new Map([...configuredPolicies].map(([tenant, policy]) => {
      const egress = new DurableJevEgressGate(context.projections.db, context, tenant, policy);
      const classifier = openRouterJevFromEnvironment(egress, new Set([tenant]), configuredEnv, transport);
      return [tenant, { egress, classifier }];
    }));
    return {
      classify: (body, signal, scope) => {
        if (signal.aborted) return Promise.reject(Error("JEV_CANCELLED"));
        const integration = scope && tenants.get(scope.identity.tenantId);
        // No explicit tenant policy means local-only classification, never external egress.
        if (!integration) return local.classify(body);
        return integration.classifier.classify(body, signal, scope);
      },
      reconcileEgress: async tenant => await tenants.get(tenant)?.egress.reconcileExpired() ?? 0,
    };
  };
}
