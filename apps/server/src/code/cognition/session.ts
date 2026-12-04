// Founder-only session projection: joins persisted execution evidence with V1 context.
// A successful process is not proof of campaign completion. Only trusted callers
// may emit campaign_completed after checking acceptance criteria.
import { createHash } from "node:crypto";
import { z } from "zod";
import { CodeJournal } from "./journal.ts";
import { codeProgressSchema } from "./observer.ts";
import { prepareCodeContext } from "./context.ts";
import type { CognitionCard } from "../../../../../packages/domain/src/cognition-card.ts";

const scopeSchema = z.strictObject({
  tenantId: z.string().min(1).max(100),
  owner: z.string().min(1).max(200),
  sessionId: z.string().min(1).max(100),
});
type Scope = z.infer<typeof scopeSchema>;

export class CodeCognitiveSession {
  private readonly scope: Scope;
  constructor(private readonly journal: CodeJournal, scope: Scope) {
    this.scope = scopeSchema.parse(scope);
  }

  async ingest(raw: unknown, now: string) {
    const event = codeProgressSchema.parse(raw);
    if (event.sessionId !== this.scope.sessionId) throw Error("CODE_SESSION_SCOPE_MISMATCH");
    return this.journal.append(event, now);
  }

  async context(query: string, now: string) {
    const events = await this.journal.eventsFor(this.scope.sessionId);
    const cards: CognitionCard[] = events
      .filter(event => event.kind !== "progress")
      .slice(-200)
      .map(event => {
        const id = createHash("sha256").update(JSON.stringify([event.sessionId,event.eventId])).digest("hex");
        return {
          id, tenantId: this.scope.tenantId, owner: this.scope.owner,
          threadId: this.scope.sessionId, turnId: id, thoughtId: id,
          kind: event.kind === "failed" ? "risk" : event.kind === "approval_required" ? "question" : "summary",
          title: event.kind + " (" + event.engine + ")",
          body: event.message, status: "proposed", scope: "thread", confidence: 1,
          evidence: { thoughtIds: [id], entityRefs: [] },
          attention: { primary: event.sessionId, matched: [] },
          provenance: { source: "system", createdAt: event.timestamp },
          version: 1,
        };
      });
    return prepareCodeContext({ ...this.scope, query, now, cards });
  }

  pendingNotices() { return this.journal.pendingNotices(this.scope.sessionId); }
  acknowledge(noticeId: string) { return this.journal.acknowledge(this.scope.sessionId, noticeId); }
}
