import type { Store } from "../../../db.ts";
import { cognitiveRecordSchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { SystemEvent } from "../../events/types.ts";
import { payloadSchemas } from "../../events/schemas.ts";
import { DurableProjector } from "./storage.ts";
import type { FiveMemories } from "./memory.ts";
import { digest } from "./storage.ts";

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
  private async consolidateOperation(identity:CognitiveIdentity,body:string){
    let terminal:{eventType?:string;source?:{kind?:string;id?:string}};
    try{terminal=JSON.parse(body);}catch{return;}
    if(!["task.completed","task.failed"].includes(terminal.eventType??"")||!terminal.source?.id)return;
    const rows=await this.runner.db.rawQuery<{id:string;body:string}>(`SELECT id,data->>'body' AS body FROM cognition_v2_objects
      WHERE tenant=$1 AND kind='memory' AND data->>'memoryKind'='episodic'
      AND data->'visibility'->>'ownerActorId'=$2 AND data->'visibility'->>'policyRevision'=$3
      ORDER BY data->>'createdAt' DESC,id LIMIT 100`,[identity.tenantId,identity.actorId,identity.policyRevision]);
    const ids:string[]=[];
    for(const row of rows){
      try{if(JSON.parse(row.body).source?.id!==terminal.source.id)continue;}catch{continue;}
      if(await this.memories.context.resolve(identity,row.id))ids.push(row.id);
      if(ids.length>=8)break;
    }
    if(ids.length>=2)await this.memories.autobiographical(identity,ids);
  }
  async tick(tenant: string, limit = 100): Promise<number> {
    const lease = await this.runner.acquire(tenant);
    if (!lease) return 0;
    try {
      const [watermark]=await this.runner.db.rawQuery<{sequence:string}>(
        "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'",[tenant]);
      const [position]=await this.runner.db.rawQuery<{sequence:string}>(
        "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer=$2",[tenant,this.runner.consumer]);
      // Only derived proposal events require the canonical projector. All other
      // receipt events can proceed until the first not-yet-projected proposal.
      const [next]=await this.runner.db.rawQuery<{sequence:string}>(
        "SELECT sequence::text AS sequence FROM cognition_v2_events WHERE tenant=$1 AND sequence>$2 AND event->>'type'='cognition.v2.record.proposed' ORDER BY sequence LIMIT 1",[tenant,watermark?.sequence??"0"]);
      const before=next?BigInt(next.sequence)-1n-BigInt(position?.sequence??"0"):BigInt(limit);
      const count=Number(before<BigInt(limit)?before:BigInt(limit));
      if(count<=0)return 0;
      return await this.runner.batch(lease, async event => {
        // Derive only after the canonical projection committed; no duplicate store.
        if(event.type==="cognition.v2.record.proposed"){
          const parsed=cognitiveRecordSchema.safeParse(event.payload.record);
          if(!parsed.success) return;
          const record=parsed.data;
          const eligibleCard=record.kind==="card" && record.id.startsWith("slow:") &&
            record.ontology?.review==="proposed" && !record.ontology.disputed &&
            ["observation","procedure","knowledge_gap","hypothesis"].includes(record.ontology.family??"") &&
            record.body.length<=2000;
          const episode=record.memoryKind==="episodic";
          if(!eligibleCard&&!episode)return;
          if(await this.memories.context.projections.revoked(tenant,event.id) ||
            await this.memories.context.projections.revoked(tenant,record.id))return;
          const identity=await this.identify(tenant,event.owner);
          if(!identity || identity.policyRevision!==record.visibility.policyRevision)return;
          // If projection is behind, do not advance beyond this event.
          const [cursor]=await this.runner.db.rawQuery<{sequence:string}>(
            "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'",[tenant]);
          const [source]=await this.runner.db.rawQuery<{sequence:string}>(
            "SELECT sequence::text AS sequence FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2",[tenant,event.id]);
          if(!source || BigInt(cursor?.sequence??"0")<BigInt(source.sequence)) throw Error("MEMORY_PROJECTION_PENDING");
          const current=await this.memories.context.resolve(identity,record.id,record.revision);
          if(!current||digest(current)!==digest(record))return;
          if(eligibleCard) await this.memories.semanticFromCard(identity,record.id);
          // Bounded retrospective: summarize only episodes of the same operation,
          // on a terminal task report. Never synthesize across arbitrary work.
          if(episode) await this.consolidateOperation(identity,record.body);
          return;
        }
        const kinds = receiptMemoryKinds(event);
        if (!kinds.length || await this.memories.context.projections.revoked(tenant,event.id)) return;
        const identity = await this.identify(tenant,event.owner);
        if (!identity || identity.tenantId !== tenant || identity.actorId !== event.owner) return;
        for (const kind of kinds) await this.memories.fromEvent(identity,event.id,kind);
      }, count);
    } finally { await this.runner.release(lease); }
  }
}
