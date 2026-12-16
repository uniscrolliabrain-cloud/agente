import type { TransversalOrchestrator, TransversalPorts } from "../ports.ts";

export function createTransversalOrchestrator(ports: TransversalPorts): TransversalOrchestrator {
  return {
    async orchestrateTurn(identity, turn) {
      turn.signal?.throwIfAborted();
      await ports.threads.read(identity, turn.threadId);
      turn.signal?.throwIfAborted();
      throw new Error("NOT_IMPLEMENTED");
    },
  };
}
