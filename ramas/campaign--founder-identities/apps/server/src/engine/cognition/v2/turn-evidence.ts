import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ContextServingFacade, SnapshotMemoryCounts } from "./context.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import type { PromptRegistry } from "./prompts.ts";
import type { SlowCognitionQueue } from "./slow.ts";
import type { BusinessReceiptReader } from "./business-receipts.ts";
import type { readRepresentationReceipts } from "./representation-receipts.ts";
import { digest } from "./storage.ts";

type TurnEvidenceQuery = { threadId: string; runId: string; inputEventId: string };
type Stage = "unavailable" | "absent" | "partial" | "confirmed" | "uncertain";
type StageInput = {
  fastEvent: boolean; fastBound: boolean; receipt: boolean; promptsIncomplete?:boolean;
  slow?: Awaited<ReturnType<SlowCognitionQueue["readOrigin"]>>;
  business?: Awaited<ReturnType<BusinessReceiptReader["readTurn"]>>;
  representations?: Awaited<ReturnType<typeof readRepresentationReceipts>>;
};
/** Confirmed is local to a stage; no claim of full turn or provider execution. */
export function classifyTurnStages(input: StageInput) {
  const {slow,business,representations}=input;
  const fast: "absent"|"partial"|"confirmed" = input.promptsIncomplete ? "partial" : !input.fastEvent && !input.fastBound && !input.receipt ? "absent" :
    input.fastEvent && input.fastBound && input.receipt ? "confirmed" : "partial";
  let slowStage: Stage = "unavailable";
  if (slow) {
    if (slow.jobs.some(j=>["failed","cancelled","completed"].includes(j.state) && !j.runtimeReceipt)) slowStage="uncertain";
    else if (slow.truncated || slow.jobs.some(j=>!j.runtimeReceipt?.projected || (j.state==="completed" && (!j.capture || !j.projection || j.projection.truncated)))) slowStage="partial";
    else slowStage=slow.jobs.length ? "confirmed" : "absent";
  }
  const kernel: "unavailable"|"absent"|"partial"|"confirmed" = !slow ? "unavailable" : slow.kernelEventsTruncated ? "partial" :
    !slow.kernelEvents ? "unavailable" : slow.kernelEvents.length ? "confirmed" : "absent";
  let businessStage: Stage = "unavailable";
  if (business) {
    const receipts=business.tasks.flatMap(t=>t.receipts);
    if (receipts.some(r=>!r.effectState || r.effectState==="uncertain" || r.effectState==="accepted_unconfirmed")) businessStage="uncertain";
    else if (business.truncated || business.tasks.some(t=>t.truncated || !t.receipts.length) || receipts.some(r=>r.effectState==="pending")) businessStage="partial";
    else businessStage=receipts.length ? "confirmed" : "absent";
  }
  const representation: Exclude<Stage, "uncertain"> = !representations ? "unavailable" : representations.truncated ? "partial" :
    representations.receipts.length ? "confirmed" : "absent";
  return {human:"confirmed" as const,fast,slow:slowStage,kernel,business:businessStage,representation};
}


/** Metadata-only evidence. No provider dispatch, raw SQL or operational authority. */
export class TurnEvidenceReader {
  constructor(
    private readonly context: Pick<ContextServingFacade, "assertAuthorized" | "readSnapshot">,
    private readonly journal: Pick<HumanTurnJournal, "resolve" | "readReceipt" | "readCompletedResponse">,
    private readonly prompts: Pick<PromptRegistry, "list" | "readFastPromptEvent"> & Partial<Pick<PromptRegistry,"listEvidence">>,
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
    const origin = { threadId: input.threadId, runId: input.runId, inputEventId: input.inputEventId };
    const readStages = async () => {
      const listing=this.prompts.listEvidence?await this.prompts.listEvidence(identity,runKey,100):{envelopes:await this.prompts.list(identity,runKey,100),incomplete:true};
      const envelopes=listing.envelopes;
      let promptsIncomplete=listing.incomplete;
      const prompts = [];
      for (const envelope of envelopes) {
        if (envelope.tenantId !== identity.tenantId || envelope.actorId !== identity.actorId ||
            envelope.runKey !== runKey || envelope.threadId !== input.threadId ||
            envelope.runId !== input.runId || envelope.identity.tenantId !== identity.tenantId ||
            envelope.identity.actorId !== identity.actorId || envelope.identity.owner !== identity.owner ||
            envelope.identity.policyRevision !== identity.policyRevision) {promptsIncomplete=true;continue;}
        let memoryCounts: SnapshotMemoryCounts | undefined;
        const snapshot = await this.context.readSnapshot(identity, envelope.snapshotId, counts => { memoryCounts = counts; });
        const verified = snapshot !== null && snapshot.digest === envelope.snapshotDigest;
        prompts.push({
          id: envelope.id, lane: envelope.lane, digest: envelope.digest,
          snapshotId: envelope.snapshotId,
          snapshotStatus: verified ? "verified" as const : "unavailable" as const,
          ...(verified && memoryCounts ? { memoryCounts } : {}),
        });
      }
      prompts.sort((a,b)=>a.id.localeCompare(b.id));
      const published = await this.prompts.readFastPromptEvent(identity, runKey, human.id);
      const retained = prompts.filter(p=>p.lane==="fast");
      const bound = retained.length===1 && published && retained[0]!.id===published.promptId &&
        retained[0]!.snapshotId===published.snapshotId && retained[0]!.digest===published.promptDigest;
      if (published && retained.length && !bound) throw Error("TURN_EVIDENCE_FAST_BINDING_INVALID");
      const receipt = await this.journal.readReceipt(identity,input.threadId,input.runId,human.id) ?? null;
      let slow: Awaited<ReturnType<SlowCognitionQueue["readOrigin"]>> | undefined;
      try { slow=await this.slow?.readOrigin(identity,origin); }
      catch (error) {
        // Historical persona/policy drift can make Slow unreadable. Do not
        // conflate that with an empty result; other errors still fail closed.
        if (!(error instanceof Error) || error.message!=="SLOW_ORIGIN_DENIED") throw error;
      }
      const business=await this.business?.readTurn(identity,origin);
      const representations=await this.representations?.(identity,origin);
      return {prompts,promptsIncomplete,published,fastEvent:published?{eventId:published.eventId,promptId:published.promptId,snapshotId:published.snapshotId,promptDigest:published.promptDigest,retention:bound?"envelope-bound" as const:"event-only" as const}:null,receipt,slow:slow??null,business:business??null,representations:representations??null,
        stages:classifyTurnStages({fastEvent:Boolean(published),fastBound:Boolean(bound),receipt:Boolean(receipt),promptsIncomplete,slow,business,representations})};
    };
    const evidence=await readStages();
    const currentHuman=await this.journal.resolve(identity,input.threadId,input.inputEventId);
    if (!currentHuman || digest(currentHuman)!==digest(human)) return null;
    const current=await readStages();
    if (digest(current)!==digest(evidence)) throw Error("TURN_EVIDENCE_CHANGED_RETRY");
    const finalHuman=await this.journal.resolve(identity,input.threadId,input.inputEventId);
    if (!finalHuman || digest(finalHuman)!==digest(human)) return null;
    await this.context.assertAuthorized(identity);
    const {prompts,promptsIncomplete,fastEvent,receipt,slow,business,representations,stages}=evidence;
    return { schemaVersion:"1.0" as const,runKey,inputEventId:human.id,prompts,promptsIncomplete,fastEvent,receipt,
      ...(slow ? {slow} : {}), ...(business ? {business} : {}), ...(representations ? {representations} : {}),
      stages,coverage:"partial" as const,authority:"none" as const };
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
    const current=await this.read(identity,input);
    if (!current || digest(current)!==digest(evidence)) throw Error("TURN_EVIDENCE_CHANGED_RETRY");
    await this.context.assertAuthorized(identity);
    return { ...evidence, fastPromptEvent, humanText: human.payload.text, assistantText: completed?.response ?? null };
  }

}