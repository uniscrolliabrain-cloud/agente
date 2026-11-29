import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import type { PromptRegistry } from "./prompts.ts";
import { digest } from "./storage.ts";

/** Metadata-only evidence. No provider dispatch, raw SQL or operational authority. */
export class TurnEvidenceReader {
  constructor(
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "readSnapshot">,
    private readonly journal: Pick<HumanTurnJournal, "resolve"> & Partial<Pick<HumanTurnJournal, "readReceipt">>,
    private readonly prompts: Pick<PromptRegistry, "list">,
  ) {}
  async read(identity: CognitiveIdentity, input: { threadId: string; runId: string; inputEventId: string }) {
    for (const value of [input.threadId, input.runId, input.inputEventId]) {
      if (typeof value !== "string" || !value.trim() || value.length > 200) throw Error("TURN_EVIDENCE_QUERY_INVALID");
    }
    await this.context.assertAuthorized(identity);
    const human = await this.journal.resolve(identity, input.threadId, input.inputEventId);
    if (!human || human.payload.runId !== input.runId) return null;
    const runKey = digest([identity.tenantId, identity.actorId, input.threadId, input.runId]);
    const envelopes = await this.prompts.list(identity, runKey, 100);
    const prompts = [];
    for (const envelope of envelopes) {
      if (envelope.tenantId !== identity.tenantId || envelope.actorId !== identity.actorId ||
          envelope.runKey !== runKey || envelope.threadId !== input.threadId ||
          envelope.runId !== input.runId) continue;
      const snapshot = await this.context.readSnapshot(identity, envelope.snapshotId);
      prompts.push({
        id: envelope.id, lane: envelope.lane, digest: envelope.digest,
        snapshotId: envelope.snapshotId,
        snapshotStatus: snapshot && snapshot.digest === envelope.snapshotDigest ? "verified" as const : "unavailable" as const,
      });
    }
    const receipt = await this.journal.readReceipt?.(identity, input.threadId, input.runId, human.id) ?? null;
    const currentHuman = await this.journal.resolve(identity, input.threadId, input.inputEventId);
    if (!currentHuman || currentHuman.id !== human.id || currentHuman.payload.runId !== input.runId) return null;
    await this.context.assertAuthorized(identity);
    return { schemaVersion: "1.0" as const, runKey, inputEventId: human.id,
      prompts, receipt, coverage: "partial" as const };
  }
}
