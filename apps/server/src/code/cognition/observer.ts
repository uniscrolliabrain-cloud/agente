// CODE-only adapter: reuse V1's pure progress policy, not the enterprise runtime.
import { z } from "zod";
import { Meta } from "../../kernel/observers/meta.ts";
import { progressEventSchema } from "../../kernel/graph/progress.ts";

export const codeProgressSchema = z.strictObject({
  sessionId: z.string().min(1).max(100),
  eventId: z.string().min(1).max(100),
  engine: z.enum(["opencode", "pi", "openhands", "codex"]),
  kind: z.enum(["progress", "macroturn_completed", "campaign_completed", "failed", "approval_required"]),
  message: z.string().min(1).max(500),
  timestamp: z.iso.datetime({ offset: true }),
});
export type CodeProgress = z.infer<typeof codeProgressSchema>;
export type CodeNotice = {
  id: string;
  sessionId: string;
  level: "milestone" | "intervention";
  message: string;
};

// Caller supplies trusted, normalized lifecycle events, never raw model text.
// Delivery and durable deduplication belong to the future CODE event store.
export function observeCodeProgress(raw: unknown, now: string): CodeNotice | undefined {
  const event = codeProgressSchema.parse(raw);
  if (!Number.isFinite(Date.parse(now)) || Date.parse(event.timestamp) > Date.parse(now)) {
    throw Error("INVALID_CODE_EVENT_TIME");
  }
  if (event.kind === "progress" || event.kind === "macroturn_completed") return;
  const notice = {
    id: JSON.stringify([event.sessionId, event.eventId]),
    sessionId: event.sessionId,
    message: event.message,
  };
  if (event.kind === "approval_required") return { ...notice, level: "intervention" };
  const progress = progressEventSchema.parse({
    kind: event.kind === "failed" ? "failed" : "ready",
    step: 0, totalSteps: 0, message: event.message, timestamp: event.timestamp, metadata: {},
  });
  const hints = new Meta().evaluateWithProgress({ progress: [progress], now });
  if (hints.some(h => h.rule === "slow_failed_urgent")) return { ...notice, level: "intervention" };
  if (hints.some(h => h.rule === "slow_ready_fast_idle")) return { ...notice, level: "milestone" };
  return undefined;
}
