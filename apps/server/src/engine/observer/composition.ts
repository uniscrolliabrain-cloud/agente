import { DiagnosticSession, type DiagnosticPorts } from "./diagnostic-session.ts";
import { createObserverGeminiTransport } from "./gemini-provider.ts";
import type {ObserverCorpus} from "./egress-policy.ts";
import { digest } from "../cognition/v2/storage.ts";

type Input = Parameters<DiagnosticPorts["inferAuthorized"]>[0];
export interface ObserverAdmission {
  /** Must atomically authorize egress, reserve quota and account for this exact payload. */
  run(input: { tenantId: string; actorId: string; policyRevision: string; payloadDigest: string;corpus:ObserverCorpus;consentDigest:string },
    operation: (signal: AbortSignal) => Promise<string>, signal: AbortSignal): Promise<string>;
}

export function composeObserver(deps: {
  authorize: DiagnosticPorts["authorize"];
  read: DiagnosticPorts["read"];
  // No cross-turn diagnostic history is sent to the provider.
  history?: DiagnosticPorts["history"];
  admission: ObserverAdmission;
  assertCurrent?: (request:Parameters<ObserverAdmission["run"]>[0])=>Promise<void>;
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
      if(!input.consentDigest||!input.corpus)throw Error("OBSERVER_EGRESS_DENIED");
      if(input.history?.length)throw Error("OBSERVER_HISTORY_EGRESS_DENIED");
      const payloadDigest = digest({ instructions: input.instructions, question: input.question, evidence: input.evidence, history: [] });
      const request={
        tenantId: input.identity.tenantId, actorId: input.identity.actorId,
        policyRevision: input.identity.policyRevision, payloadDigest,corpus:input.corpus,consentDigest:input.consentDigest,
      };
      if(!deps.assertCurrent)throw Error("OBSERVER_EGRESS_POLICY_REQUIRED");
      return deps.admission.run(request, async admittedSignal => {
        await deps.authorize(input.identity);
        admittedSignal.throwIfAborted();
        return infer(input, admittedSignal,()=>deps.assertCurrent!(request));
      }, signal);
    },
  });
}
