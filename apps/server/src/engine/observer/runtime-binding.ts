import { ObserverHistory } from "./history.ts";
import { z } from "zod";
import type { CognitionV2Runtime } from "../cognition/v2/runtime.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { composeObserver } from "./composition.ts";
import { createObserverAdmission } from "./admission.ts";
import { createObserverEgressPolicy } from "./egress-policy.ts";
import { digest } from "../cognition/v2/storage.ts";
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
  const history = new ObserverHistory(runtime.db, authorize);
  const read: DiagnosticPorts["read"] = async (identity, query) => {
    if (!semantic) return runtime.turnEvidence.read(identity, query);
    const evidence = await runtime.turnEvidence.readConversation(identity, query);
    if (!evidence) return null;
    const { humanText, assistantText, fastPromptEvent: _fastPromptEvent, ...metadata } = evidence;
    return { ...metadata, conversation: { humanText, assistantText } };
  };
  const session = composeObserver({ authorize, read, history: semantic ? (identity, threadId) => history.context(identity, threadId, query => read(identity, query)) : undefined,
    admission: createObserverAdmission(runtime.db, policy, limits), env, transport });
  const purpose = semantic ? "observer-semantic" : "observer";
  return {
    async consent(enabled: boolean, expiresAt?: string) {
      const scope = currentTenantScope();
      if (!scope) throw Error("OBSERVER_SCOPE_DENIED");
      const identity = await runtime.identity(scope.tenantId, scope.actorId, scope.actorId, "chat");
      await authorize(identity);
      const expiry = enabled ? Date.parse(expiresAt ?? "") : Date.now();
      if (!Number.isFinite(expiry) || (enabled && (expiry <= Date.now() || expiry > Date.now() + 30 * 86400000)))
        throw Error("OBSERVER_CONSENT_INVALID");
      const id = digest(semantic ? [scope.tenantId, scope.actorId, purpose] : [scope.tenantId, scope.actorId]);
      await runtime.db.transaction(async tx => {
        await authorize(identity);
        await tx.put(scope.tenantId, "observer-egress-consent", { id, tenantId: scope.tenantId, actorId: scope.actorId,
          policyRevision: identity.policyRevision, provider: "google", purpose, enabled, expiresAt: new Date(expiry).toISOString() });
      });
      return { purpose, enabled, expiresAt: new Date(expiry).toISOString() };
    },
    async history(threadId: string) {
      const scope = currentTenantScope();
      if (!scope) throw Error("OBSERVER_SCOPE_DENIED");
      const identity = await runtime.identity(scope.tenantId, scope.actorId, scope.actorId, "chat");
      return history.list(identity, threadId);
    },
    async ask(input: unknown, signal: AbortSignal) {
      const scope = currentTenantScope();
      if (!scope) throw Error("OBSERVER_SCOPE_DENIED");
      const identity = await runtime.identity(scope.tenantId, scope.actorId, scope.actorId, "chat");
      const query = z.strictObject({ threadId: z.string().min(1).max(200), runId: z.string().min(1).max(200), inputEventId: z.string().min(1).max(200), question: z.string().trim().min(1).max(4000) }).parse(input);
      const result = await session.ask(identity, query, signal);
      signal.throwIfAborted();
      const messageId = await history.append(identity, query, result);
      return { ...result, messageId };
    },
  };
}
