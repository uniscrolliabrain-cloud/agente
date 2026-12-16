import type { HumanChannel, TransversalClock, TransversalEventSink } from "../ports.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { HumanAvailability, HumanMessage } from "../../../../../../packages/domain/src/transversal.ts";
import type { Store } from "../../../db.ts";

/** Trusted membership adapter; never derive membership from message input. */
export interface HumanMembership {
  isActive(identity: CognitiveIdentity, actorId: string): Promise<boolean>;
}
export interface HumanPresence {
  state(identity: CognitiveIdentity, actorId: string): Promise<HumanAvailability["state"]>;
}
export interface HumanChannelDependencies {
  db: Store;
  membership: HumanMembership;
  presence?: HumanPresence;
  clock: TransversalClock;
  events: TransversalEventSink;
}
export class DurableHumanChannel implements HumanChannel {
  constructor(protected readonly deps: HumanChannelDependencies) {}
  async availability(identity: CognitiveIdentity, actorId: string): Promise<HumanAvailability> {
    if (!await this.deps.membership.isActive(identity, identity.actorId)) throw Error("IDENTITY_REVOKED");
    const acceptsMessages = await this.deps.membership.isActive(identity, actorId);
    return { actorId, acceptsMessages, state: acceptsMessages && this.deps.presence ? await this.deps.presence.state(identity, actorId) : "unknown" };
  }
  async send(_identity: CognitiveIdentity, _input: Parameters<HumanChannel["send"]>[1]): Promise<HumanMessage> {
    throw Error("NOT_IMPLEMENTED");
  }
  async inbox(_identity: CognitiveIdentity, _limit: number): Promise<HumanMessage[]> {
    throw Error("NOT_IMPLEMENTED");
  }
}
