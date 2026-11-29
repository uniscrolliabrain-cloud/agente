import type { Store } from "../../db.ts";
import { InferenceLane } from "../cognition/v2/inference.ts";
import type { ObserverAdmission } from "./composition.ts";

type Request = Parameters<ObserverAdmission["run"]>[0];
export interface ObserverEgressPolicy {
  /** Trusted policy must check current consent and persist admission for the exact digest. */
  admit(request: Request): Promise<void>;
  assertCurrent(request: Request): Promise<void>;
}

export function createObserverAdmission(db: Store, policy: ObserverEgressPolicy,
  limits: { capacity: number; dailyLimit: number }): ObserverAdmission {
  const lane = new InferenceLane(db, "observer", limits.capacity, 35000, limits.dailyLimit);
  return {
    async run(request, operation, signal) {
      if (!request.tenantId || !request.actorId || !request.policyRevision ||
          !/^[a-f0-9]{64}$/.test(request.payloadDigest)) throw Error("OBSERVER_ADMISSION_INVALID");
      const bound = Object.freeze({ ...request });
      signal.throwIfAborted();
      await policy.assertCurrent(bound);
      return lane.run(bound.tenantId, async admittedSignal => {
        admittedSignal.throwIfAborted();
        await policy.admit(bound);
        await policy.assertCurrent(bound);
        admittedSignal.throwIfAborted();
        const answer = await operation(admittedSignal);
        await policy.assertCurrent(bound);
        admittedSignal.throwIfAborted();
        return answer;
      }, signal);
    },
  };
}
