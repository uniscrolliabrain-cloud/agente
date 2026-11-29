import { DiagnosticSession, type DiagnosticPorts } from "./diagnostic-session.ts";
import { createObserverGeminiTransport } from "./gemini-provider.ts";
import { digest } from "../cognition/v2/storage.ts";

type Input = Parameters<DiagnosticPorts["inferAuthorized"]>[0];
export interface ObserverAdmission {
  /** Must atomically authorize egress, reserve quota and account for this exact payload. */
  run(input: { tenantId: string; actorId: string; policyRevision: string; payloadDigest: string },
    operation: (signal: AbortSignal) => Promise<string>, signal: AbortSignal): Promise<string>;
}

export function composeObserver(deps: {
  authorize: DiagnosticPorts["authorize"];
  read: DiagnosticPorts["read"];
  history?: DiagnosticPorts["history"];
  admission: ObserverAdmission;
  env?: NodeJS.ProcessEnv;
  transport?: typeof fetch;
}) {
  const infer = createObserverGeminiTransport(deps.env, deps.transport);
  return new DiagnosticSession({
    authorize: deps.authorize,
    read: deps.read,
    history: deps.history,
    async inferAuthorized(input: Input, signal) {
      await deps.authorize(input.identity);
      signal.throwIfAborted();
      const payloadDigest = digest({ instructions: input.instructions, question: input.question, evidence: input.evidence, history: input.history ?? [] });
      return deps.admission.run({
        tenantId: input.identity.tenantId, actorId: input.identity.actorId,
        policyRevision: input.identity.policyRevision, payloadDigest,
      }, async admittedSignal => {
        await deps.authorize(input.identity);
        admittedSignal.throwIfAborted();
        return infer(input, admittedSignal);
      }, signal);
    },
  });
}
