import type { CognitionV2Runtime } from "../cognition/v2/runtime.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { composeObserver } from "./composition.ts";
import { createObserverAdmission } from "./admission.ts";
import { createObserverEgressPolicy } from "./egress-policy.ts";
import type { DiagnosticPorts } from "./diagnostic-session.ts";

export function bindObserver(runtime: CognitionV2Runtime,
  limits: { capacity: number; dailyLimit: number }, env: NodeJS.ProcessEnv = process.env,
  transport?: typeof fetch) {
  const authorize = async (identity: Parameters<DiagnosticPorts["authorize"]>[0]) => {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId)
      throw Error("OBSERVER_SCOPE_DENIED");
    await runtime.context.assertAuthorized(identity);
  };
  const semantic = env.OBSERVER_SEMANTIC_ENABLED === "true";
  const policy = createObserverEgressPolicy(runtime.db, async request => {
    const identity = await runtime.identity(request.tenantId, request.actorId, request.actorId, "chat");
    if (identity.policyRevision !== request.policyRevision) throw Error("OBSERVER_POLICY_CHANGED");
    await authorize(identity);
  }, semantic ? "observer-semantic" : "observer");
  const session = composeObserver({ authorize, read: async (identity, query) => {
    if (!semantic) return runtime.turnEvidence.read(identity, query);
    const evidence = await runtime.turnEvidence.readConversation(identity, query);
    if (!evidence) return null;
    const { humanText, assistantText, fastPromptEvent: _fastPromptEvent, ...metadata } = evidence;
    return { ...metadata, conversation: { humanText, assistantText } };
  },
    admission: createObserverAdmission(runtime.db, policy, limits), env, transport });
  return {
    async ask(input: unknown, signal: AbortSignal) {
      const scope = currentTenantScope();
      if (!scope) throw Error("OBSERVER_SCOPE_DENIED");
      const identity = await runtime.identity(scope.tenantId, scope.actorId, scope.actorId, "chat");
      return session.ask(identity, input, signal);
    },
  };
}
