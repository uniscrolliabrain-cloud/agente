import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import type { SlowCognitionQueue, SlowInput } from "./slow.ts";
import { resolveResponseEditSource, type ResponseEditSourceReader } from "./response-edit-source.ts";
import { responseDigest } from "../../response-edit-patch.ts";
import { digest } from "./storage.ts";

/** Internal admission only. Caller must supply a completed, authenticated
 * instruction turn, distinct from the original response's turn.
 * The queue's existing origin and evidence checks remain mandatory.
 * Does not submit until the exact instruction is journaled.
 */
export async function admitResponseEdit(
  identity: CognitiveIdentity,
  threadId: string,
  raw: unknown,
  instructionOrigin: NonNullable<SlowInput["origin"]>,
  journal: Pick<HumanTurnJournal, "readCompletedResponse" | "resolve">,
  reader: ResponseEditSourceReader,
  slow: Pick<SlowCognitionQueue, "enqueue" | "operationCatalog">,
) {
  const resolved = await resolveResponseEditSource(identity, threadId, raw, journal, reader);
  if (instructionOrigin.threadId !== threadId || instructionOrigin.inputEventId === resolved.origin.inputEventId)
    throw Error("RESPONSE_EDIT_INSTRUCTION_ORIGIN_DENIED");
  const human = await journal.resolve(identity, threadId, instructionOrigin.inputEventId);
  if (!human || human.payload.runId !== instructionOrigin.runId ||
      human.payload.text !== resolved.instruction)
    throw Error("RESPONSE_EDIT_INSTRUCTION_NOT_JOURNALED");
  const catalog = await slow.operationCatalog?.(identity);
  if (!catalog?.some(c => (c.kind ?? "capability") === "capability" && c.id === "response_edit"))
    throw Error("RESPONSE_EDIT_NOT_PUBLISHED");
  const { snapshot, selection } = resolved;
  // Do not embed mutable presentation text in the durable prompt until a
  // revision-aware evidence resolver is wired. A digest is not that evidence.
  const binding = { threadId, messageId: snapshot.messageId, baseRevisionId: snapshot.revisionId,
    baseDigest: responseDigest(snapshot.content), selection, origin: instructionOrigin };
  const key = digest(["response-edit-intent-v1", identity.tenantId, identity.actorId, binding]);
  return { binding, key, state: "awaiting_evidence_binding" as const };
}
