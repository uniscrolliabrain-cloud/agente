// Reuse V1 attention scoring for CODE. Inputs describe observed resource refs,
// not hidden model reasoning. A low overlap is a diagnostic, not authorization.
import { z } from "zod";
import { attentionVectorSchema } from "../../kernel/graph/thought.ts";
import { attentionOverlap, totalAttention, topMatched } from "../../kernel/graph/attention.ts";

const resource = z.strictObject({
  ref: z.string().min(1).max(300),
  weight: z.number().min(0).max(1),
});
const focusSchema = z.strictObject({
  sessionId: z.string().min(1).max(100),
  goal: z.string().min(1).max(500),
  timestamp: z.iso.datetime({ offset: true }),
  targets: z.array(resource).min(1).max(50),
  observed: z.array(resource).max(50),
});
export type CodeFocus = z.infer<typeof focusSchema>;

export function assessCodeFocus(raw: unknown) {
  const input = focusSchema.parse(raw);
  const vector = (items: CodeFocus["targets"], author: "user" | "worker") =>
    attentionVectorSchema.parse({
      id: input.sessionId, author, primary: items[0]?.ref ?? input.targets[0]!.ref,
      query: input.goal, intent: "code-focus", confidence: 1, scope: "turn",
      timestamp: input.timestamp, matched: items.map(item => ({
        node: item.ref, weight: item.weight,
        reason: author === "user" ? "explicit_reference" : "direct_relation",
      })),
    });
  const expected = vector(input.targets, "user");
  const actual = vector(input.observed, "worker");
  if (totalAttention(expected) === 0) throw Error("CODE_FOCUS_EMPTY_TARGET");
  if (totalAttention(actual) === 0) {
    return { sessionId: input.sessionId, status: "insufficient_evidence" as const, overlap: null, observed: [] };
  }
  const overlap = attentionOverlap(expected, actual);
  return {
    sessionId: input.sessionId,
    status: overlap < 0.3 ? "review_focus" as const : "aligned" as const,
    overlap, observed: topMatched(actual, 5).map(node => node.node),
  };
}
