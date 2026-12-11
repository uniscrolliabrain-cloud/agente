import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { SystemEvent } from "../../events/types.ts";
import { payloadSchemas } from "../../events/schemas.ts";
import { DurableProjector } from "./storage.ts";
import type { FiveMemories } from "./memory.ts";

/** C3: runtime reports are not verified external effects or executable SOPs. */
export function receiptMemoryKinds(event: SystemEvent): ("episodic" | "procedural")[] {
  const p = event.payload;
  const id = (v: unknown) => typeof v === "string" && v.trim().length > 0 && v.length <= 200;
  switch (event.type) {
    case "sop.step_completed":
      return event.source.kind === "sop" && id(p.sopId) && id(p.stepId) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic","procedural"] : [];
    case "action.executed":
      return event.source.kind === "action" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    case "task.completed":
    case "task.failed":
      return event.source.kind === "task" && id(event.source.id) &&
        payloadSchemas[event.type].safeParse(p).success ? ["episodic"] : [];
    default: return [];
  }
}
export class ReceiptMemoryProjector {
  readonly runner: DurableProjector;
  constructor(db: Store, private readonly memories: FiveMemories,
    private readonly identify: (tenant: string, actor: string) => Promise<CognitiveIdentity | null>) {
    this.runner = new DurableProjector(db, "receipt-memory-v1");
  }
  async tick(tenant: string, limit = 100): Promise<number> {
    const lease = await this.runner.acquire(tenant);
    if (!lease) return 0;
    try {
      return await this.runner.batch(lease, async event => {
        const kinds = receiptMemoryKinds(event);
        if (!kinds.length || await this.memories.context.projections.revoked(tenant,event.id)) return;
        const identity = await this.identify(tenant,event.owner);
        if (!identity || identity.tenantId !== tenant || identity.actorId !== event.owner) return;
        for (const kind of kinds) await this.memories.fromEvent(identity,event.id,kind);
      }, limit);
    } finally { await this.runner.release(lease); }
  }
}
