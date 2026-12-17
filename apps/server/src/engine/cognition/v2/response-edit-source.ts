import { z } from "zod";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import { responseDigest, type ResponseEditSnapshot } from "../../response-edit-patch.ts";
import type { ResponseRevisionSeries } from "../../response-revisions.ts";

const id = z.string().min(1).max(200);
export const responseReceiptReferenceSchema = z.strictObject({
  threadId: id, runId: id, inputEventId: z.string().regex(/^human:[a-f0-9]{64}$/),
  receiptId: z.uuid(), responseDigest: z.string().regex(/^[a-f0-9]{64}$/),
});
const requestSchema = z.strictObject({
  messageId: id,
  receipt: responseReceiptReferenceSchema,
  baseRevisionId: id.nullable(),
  baseDigest: z.string().regex(/^[a-f0-9]{64}$/),
  selection: z.strictObject({ start: z.number().int().nonnegative(), end: z.number().int().positive() }),
  instruction: z.string().trim().min(1).max(2000),
});
export type ResponseEditIntent = z.infer<typeof requestSchema>;

/** The presentation reader must resolve records from the authenticated tenant
 * and owner, not from request bodies. This helper grants no authority.
 */
export interface ResponseEditSourceReader {
  read(identity: CognitiveIdentity, threadId: string, messageId: string): Promise<{
    message: { id: string; role: string; content: string; responseReceipt?: unknown };
    series?: ResponseRevisionSeries;
  } | null>;
}

export async function resolveResponseEditSource(
  identity: CognitiveIdentity, threadId: string, raw: unknown,
  journal: Pick<HumanTurnJournal, "readCompletedResponse">,
  reader: ResponseEditSourceReader,
): Promise<{ snapshot: ResponseEditSnapshot; selection: ResponseEditIntent["selection"]; instruction: string; origin: ResponseEditIntent["receipt"] }> {
  const request = requestSchema.parse(raw);
  const ref = request.receipt;
  if (identity.actorId !== identity.owner || ref.threadId !== threadId || request.messageId !== ref.receiptId)
    throw Error("RESPONSE_EDIT_SOURCE_DENIED");
  const completed = await journal.readCompletedResponse(identity, threadId, ref.runId, ref.inputEventId);
  if (!completed || completed.receipt.id !== ref.receiptId || completed.receipt.responseDigest !== ref.responseDigest)
    throw Error("RESPONSE_EDIT_RECEIPT_DENIED");
  const stored = await reader.read(identity, threadId, request.messageId);
  if (!stored || stored.message.id !== request.messageId || stored.message.role !== "assistant" ||
      stored.message.content !== completed.response)
    throw Error("RESPONSE_EDIT_PRESENTATION_MISMATCH");
  const storedRef = responseReceiptReferenceSchema.safeParse(stored.message.responseReceipt);
  if (!storedRef.success || JSON.stringify(storedRef.data) !== JSON.stringify(ref))
    throw Error("RESPONSE_EDIT_REFERENCE_MISMATCH");
  const series = stored.series;
  if (series && (series.messageId !== request.messageId || series.originalContent !== completed.response))
    throw Error("RESPONSE_EDIT_SERIES_MISMATCH");
  const latest = series?.revisions.at(-1);
  const content = latest?.content ?? completed.response;
  if ((latest?.id ?? null) !== request.baseRevisionId || responseDigest(content) !== request.baseDigest ||
      content.length > 32000 || request.selection.end <= request.selection.start || request.selection.end > content.length)
    throw Error("RESPONSE_EDIT_SOURCE_STALE");
  const again = await journal.readCompletedResponse(identity, threadId, ref.runId, ref.inputEventId);
  if (!again || again.receipt.id !== ref.receiptId || again.receipt.responseDigest !== ref.responseDigest || again.response !== completed.response)
    throw Error("RESPONSE_EDIT_RECEIPT_REVOKED");
  return { snapshot: {threadId, messageId: request.messageId, revisionId: latest?.id ?? null, content},
    selection: request.selection, instruction: request.instruction, origin: ref };
}
