import type { ThreadInterlocutorStore, TransversalClock, TransversalEventSink } from "../ports.ts";
import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ThreadInterlocutorState, TransferProposal, TransferDecision, TransferReceipt } from "../../../../../../packages/domain/src/transversal.ts";

/** MT1: frozen port skeleton. MT2 supplies transactional persistence. */
export class DurableThreadInterlocutorStore implements ThreadInterlocutorStore {
  constructor(private readonly db: Store, private readonly clock: TransversalClock, private readonly events: TransversalEventSink) {}
  async read(identity: CognitiveIdentity, threadId: string): Promise<ThreadInterlocutorState> {
    return { tenantId: identity.tenantId, actorId: identity.actorId, threadId, current: {kind:"default"}, revision:0, profileDigest:null, lastReceiptId:null, updatedAt:this.clock.now().toISOString() };
  }
  async apply(_identity: CognitiveIdentity, _proposal: TransferProposal, _decision: Extract<TransferDecision,{status:"allowed"}>): Promise<TransferReceipt> {
    throw Error("NOT_IMPLEMENTED");
  }
  async history(_identity: CognitiveIdentity, _threadId: string, _limit: number): Promise<TransferReceipt[]> {
    throw Error("NOT_IMPLEMENTED");
  }
}
export async function ensureSchema(_db: Store): Promise<void> {
  throw Error("NOT_IMPLEMENTED");
}
