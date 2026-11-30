import type { Store } from "../../db.ts";
import { InferenceLane } from "../cognition/v2/inference.ts";
import type { ObserverAdmission } from "./composition.ts";

type Request = Parameters<ObserverAdmission["run"]>[0];
export type ObserverAdmissionState = "provider_completed" | "not_dispatched" | "outcome_unknown" | "response_withheld";
type FinalizeAdmission = (state: ObserverAdmissionState) => Promise<void>;
export interface ObserverEgressPolicy {
  /** Trusted policy must check current consent and persist admission for the exact digest. */
  admit(request: Request): Promise<FinalizeAdmission>;
  assertCurrent(request: Request): Promise<void>;
}

export function createObserverAdmission(db: Store, policy: ObserverEgressPolicy,
  limits: { capacity: number; dailyLimit: number }): ObserverAdmission {
  const lane = new InferenceLane(db, "observer", limits.capacity, 35000, limits.dailyLimit);
  return {
    async run(request, operation, signal) {
      if (!request.tenantId || !request.actorId || !request.policyRevision ||
          !/^[a-f0-9]{64}$/.test(request.payloadDigest)||!/^[a-f0-9]{64}$/.test(request.consentDigest)||
          !request.corpus?.threadId||!request.corpus?.runId||!request.corpus?.inputEventId) throw Error("OBSERVER_ADMISSION_INVALID");
      const bound = Object.freeze({ ...request,corpus:Object.freeze({...request.corpus}) });
      signal.throwIfAborted();
      await policy.assertCurrent(bound);
      let finalize: FinalizeAdmission | undefined;
      let dispatched = false;
      let received = false;
      const terminalState = () => received ? "response_withheld" : dispatched ? "outcome_unknown" : "not_dispatched";
      try {
        return await lane.run(bound.tenantId, async admittedSignal => {
          admittedSignal.throwIfAborted();
          finalize = await policy.admit(bound);
          try {
            await policy.assertCurrent(bound);
            admittedSignal.throwIfAborted();
            dispatched = true;
            const answer = await operation(admittedSignal);
            received = true;
            await policy.assertCurrent(bound);
            admittedSignal.throwIfAborted();
            await finalize("provider_completed");
            await policy.assertCurrent(bound);
            admittedSignal.throwIfAborted();
            return answer;
          } catch (error) {
            await finalize(terminalState());
            throw error;
          }
        }, signal);
      } catch (error) {
        // The lane may time out while the transport is still pending. Persist a
        // conservative terminal state before returning the error to the caller.
        await finalize?.(terminalState());
        throw error;
      }
    },
  };
}
