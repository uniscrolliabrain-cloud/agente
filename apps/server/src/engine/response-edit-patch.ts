import { createHash } from "node:crypto";
import { z } from "zod";

export const responseDigest = (content: string) => createHash("sha256").update(content, "utf8").digest("hex");
const id = z.string().min(1).max(200);
export const responseEditProposalSchema = z.strictObject({
  threadId: id,
  messageId: id,
  baseRevisionId: id.nullable(),
  baseDigest: z.string().regex(/^[a-f0-9]{64}$/),
  authority: z.literal("none"),
  patches: z.array(z.strictObject({
    start: z.number().int().nonnegative(),
    end: z.number().int().nonnegative(),
    expected: z.string().max(32000),
    replacement: z.string().max(32000),
  })).min(1).max(32),
});
export type ResponseEditProposal = z.infer<typeof responseEditProposalSchema>;
export interface ResponseEditSnapshot {
  threadId: string;
  messageId: string;
  revisionId: string | null;
  content: string;
}

/** Pure validation and projection only. Never grants authority or writes records.
 * Offsets are UTF-16 code units, matching browser selection offsets.
 */
export function projectResponseEdit(snapshot: ResponseEditSnapshot, raw: unknown): string {
  const proposal = responseEditProposalSchema.parse(raw);
  if (proposal.threadId !== snapshot.threadId || proposal.messageId !== snapshot.messageId ||
      proposal.baseRevisionId !== snapshot.revisionId || proposal.baseDigest !== responseDigest(snapshot.content))
    throw Error("RESPONSE_EDIT_STALE");
  const source = snapshot.content;
  const boundary = (n: number) => !(n > 0 && n < source.length &&
    /[\uD800-\uDBFF]/.test(source.charAt(n - 1)) && /[\uDC00-\uDFFF]/.test(source.charAt(n)));
  let cursor = 0;
  let previousStart = -1;
  let result = "";
  for (const patch of proposal.patches) {
    if (patch.start < cursor || patch.start === previousStart || patch.end < patch.start ||
        patch.end > source.length || !boundary(patch.start) || !boundary(patch.end) ||
        source.slice(patch.start, patch.end) !== patch.expected)
      throw Error("RESPONSE_EDIT_RANGE_INVALID");
    result += source.slice(cursor, patch.start) + patch.replacement;
    cursor = patch.end;
    previousStart = patch.start;
    if (result.length > 32000) throw Error("RESPONSE_EDIT_LIMIT");
  }
  result += source.slice(cursor);
  if (!result.trim() || result.length > 32000 || result === source) throw Error("RESPONSE_EDIT_INVALID");
  return result;
}
