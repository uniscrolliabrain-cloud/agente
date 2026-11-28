import type { CognitionV2Runtime } from "../cognition/v2/runtime.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { composeObserver } from "./composition.ts";
import { createObserverAdmission } from "./admission.ts";
import { createObserverEgressPolicy } from "./egress-policy.ts";
import type { DiagnosticPorts } from "./diagnostic-session.ts";

/** VIVA03 supplies runtime.turnEvidence.read at integration; no fallback reader. */
export function bindObserver(runtime: CognitionV2Runtime, read: DiagnosticPorts["read"],
  limits: { capacity: number; dailyLimit: number }, env: NodeJS.ProcessEnv = process.env,
  transport?: typeof fetch) {
  const authorize = async (identity: Parameters<DiagnosticPorts["authorize"]>[0]) => {
    const scope = currentTenantScope();
    if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId)
      throw Error("OBSERVER_SCOPE_DENIED");
    await runtime.context.assertAuthorized(identity);
  };
  const policy = createObserverEgressPolicy(runtime.db, async request => {
    const identity = await runtime.identity(request.tenantId, request.actorId, request.actorId, "chat");
    if (identity.policyRevision !== request.policyRevision) throw Error("OBSERVER_POLICY_CHANGED");
    await authorize(identity);
  });
  const session = composeObserver({ authorize, read,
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
