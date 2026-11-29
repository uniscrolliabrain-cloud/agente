import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade } from "./context.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import type { PromptRegistry } from "./prompts.ts";
import type { SlowCognitionQueue } from "./slow.ts";
import type { BusinessReceiptReader } from "./business-receipts.ts";
import type { readRepresentationReceipts } from "./representation-receipts.ts";
import { digest } from "./storage.ts";

type TurnEvidenceQuery = { threadId: string; runId: string; inputEventId: string };

/** Metadata-only evidence. No provider dispatch, raw SQL or operational authority. */
export class TurnEvidenceReader {
  constructor(
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "readSnapshot">,
    private readonly journal: Pick<HumanTurnJournal, "resolve" | "readReceipt" | "readCompletedResponse">,
    private readonly prompts: Pick<PromptRegistry, "list" | "readFastPromptEvent">,
    private readonly slow?: Pick<SlowCognitionQueue, "readOrigin">,
    private readonly business?: Pick<BusinessReceiptReader, "readTurn">,
    private readonly representations?: (identity:CognitiveIdentity,origin:TurnEvidenceQuery)=>ReturnType<typeof readRepresentationReceipts>,
  ) {}
  async read(identity: CognitiveIdentity, input: TurnEvidenceQuery) {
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
    const receipt = await this.journal.readReceipt(identity, input.threadId, input.runId, human.id) ?? null;
    const origin = { threadId: input.threadId, runId: input.runId, inputEventId: input.inputEventId };
    const slow = await this.slow?.readOrigin(identity, origin);
    const business = await this.business?.readTurn(identity, origin);
    const representations = await this.representations?.(identity,origin);
    const currentReceipt = await this.journal.readReceipt(identity,input.threadId,input.runId,human.id) ?? null;
    if(digest(currentReceipt)!==digest(receipt)) throw Error("TURN_EVIDENCE_CHANGED_RETRY");
    const currentHuman = await this.journal.resolve(identity, input.threadId, input.inputEventId);
    if (!currentHuman || currentHuman.id !== human.id || currentHuman.payload.runId !== input.runId) return null;
    await this.context.assertAuthorized(identity);
    return { schemaVersion: "1.0" as const, runKey, inputEventId: human.id,
      prompts, receipt, ...(slow ? { slow } : {}), ...(business ? { business } : {}), ...(representations ? { representations } : {}), coverage: "partial" as const, authority:"none" as const };
  }

  /** Private self-read. Observer egress continues to use the metadata-only read. */
  async readConversation(identity: CognitiveIdentity, input: TurnEvidenceQuery) {
    const evidence = await this.read(identity, input);
    if (!evidence) return null;
    const completed = await this.journal.readCompletedResponse(identity, input.threadId, input.runId, input.inputEventId);
    const published = await this.prompts.readFastPromptEvent(identity, evidence.runKey, input.inputEventId);
    const retained = evidence.prompts.find(prompt => prompt.lane === "fast");
    const fastPromptEvent = published && (!retained || (retained.id === published.promptId &&
      retained.snapshotId === published.snapshotId && retained.digest === published.promptDigest))
      ? { ...published, digestStatus: retained ? "verified" as const : "event_only" as const }
      : null;
    const human = await this.journal.resolve(identity, input.threadId, input.inputEventId);
    if (!human || human.payload.runId !== input.runId || digest(completed?.receipt ?? null) !== digest(evidence.receipt))
      return null;
    await this.context.assertAuthorized(identity);
    return { ...evidence, fastPromptEvent, humanText: human.payload.text, assistantText: completed?.response ?? null };
  }

}