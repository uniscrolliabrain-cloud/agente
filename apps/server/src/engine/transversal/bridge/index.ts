import type { ContextBridgeBuilder } from "../ports.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextBridge } from "../../../../../../packages/domain/src/transversal.ts";

export type BridgeInput = Parameters<ContextBridgeBuilder["build"]>[1];
export type BridgeSegment = ContextBridge["segments"][number];
export type BridgeOmission = ContextBridge["omitted"][number];

/** Trusted adapter; must bind actor, owner, tenant, thread and durable receipt. */
export interface BridgeSource {
  read(identity: CognitiveIdentity, input: BridgeInput): Promise<{
    segments: BridgeSegment[];
    omitted: BridgeOmission[];
  }>;
}

export class JournalContextBridgeBuilder implements ContextBridgeBuilder {
  constructor(private readonly source: BridgeSource) {}
  async build(_identity: CognitiveIdentity, _input: BridgeInput): Promise<ContextBridge> {
    throw Error("NOT_IMPLEMENTED");
  }
  render(_bridge: ContextBridge): string {
    throw Error("NOT_IMPLEMENTED");
  }
}
