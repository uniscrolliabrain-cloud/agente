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
      return (event.source.kind === "sop" || (event.source.kind === "task" && p.taskId === event.source.id)) && id(event.source.id) && id(p.sopId) && id(p.stepId) &&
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
  private async consolidateOperation(identity:CognitiveIdentity,anchor:import("../../../../../../packages/domain/src/cognition-v2.ts").CognitiveRecord){
    const currentAnchor=await this.memories.context.resolve(identity,anchor.id,anchor.revision);
    if(!currentAnchor||digest(currentAnchor)!==digest(anchor)||anchor.evidence.length!==1||anchor.evidence[0].kind!=="event"||
       anchor.evidence[0].id!==anchor.sourceEventId)return;
    const sourceEvent=async(id:string)=>{
      const [row]=await this.runner.db.rawQuery<{event:SystemEvent}>(
        "SELECT event FROM cognition_v2_events WHERE tenant=$1 AND event_id=$2 AND event->>'owner'=$3",
        [identity.tenantId,id,identity.actorId]);
      const event=row?.event;
      return event&&event.id===id&&event.tenantId===identity.tenantId&&event.owner===identity.actorId&&
        receiptMemoryKinds(event).includes("episodic")&&!await this.memories.context.projections.revoked(identity.tenantId,id)?event:null;
    };
    const terminalEvent=await sourceEvent(anchor.sourceEventId);
    if(!terminalEvent||terminalEvent.source.kind!=="task"||!["task.completed","task.failed"].includes(terminalEvent.type))return;
    const body=anchor.body;
    let terminal:{eventType?:string;source?:{kind?:string;id?:string}};
    try{terminal=JSON.parse(body);}catch{return;}
    if(terminal.eventType!==terminalEvent.type||terminal.source?.kind!=="task"||terminal.source.id!==terminalEvent.source.id)return;
    const rows=await this.runner.db.rawQuery<{id:string;body:string;revision:number}>(`SELECT id,data->>'body' AS body,revision FROM (
      SELECT DISTINCT ON(id) id,data,revision FROM cognition_v2_objects WHERE tenant=$1 AND kind='memory' ORDER BY id,revision DESC
      ) latest WHERE data->>'memoryKind'='episodic' AND data->'visibility'->>'ownerActorId'=$2
      AND data->'visibility'->>'policyRevision'=$3 AND data->>'createdAt'<=$4
      ORDER BY data->>'createdAt' DESC,id LIMIT 100`,[identity.tenantId,identity.actorId,identity.policyRevision,anchor.createdAt]);
    const ids:string[]=[anchor.id];
    for(const row of rows){
      if(ids.includes(row.id))continue;
      try{
        const candidate=JSON.parse(row.body);
        // Only a task report and its SOP step reports may share this retrospective.
        // An unrelated action with the same string ID is not a task.
        if(candidate.source?.id!==terminal.source.id ||
          !["sop.step_completed","task.completed","task.failed"].includes(candidate.eventType))continue;
        // Task terminals must bind a task source; step reports may use the legacy SOP source.
        if(candidate.eventType==="sop.step_completed" ? !["task","sop"].includes(candidate.source?.kind) : candidate.source?.kind!=="task")continue;
      }catch{continue;}
      const candidate=await this.memories.context.resolve(identity,row.id,row.revision);
      if(!candidate||candidate.memoryKind!=="episodic"||candidate.evidence.length!==1||
        candidate.evidence[0].kind!=="event"||candidate.evidence[0].id!==candidate.sourceEventId)continue;
      const event=await sourceEvent(candidate.sourceEventId);
      if(!event||event.emittedAt>terminalEvent.emittedAt)continue;
      // A retrospective may use the existing legacy SOP source ID only when
      // it matches the terminal task, not when an explicit task ID disagrees.
      const linked=event.type==="sop.step_completed"
        ? (event.source.id===terminalEvent.source.id && (event.payload.taskId===undefined||event.payload.taskId===terminalEvent.source.id))
        : (event.source.kind==="task"&&event.source.id===terminalEvent.source.id&&event.id===terminalEvent.id);
      if(linked)ids.push(candidate.id);
      if(ids.length>=8)break;
    }
    if(ids.length>=2)await this.memories.autobiographical(identity,ids);
  }
  async tick(tenant: string, limit = 100): Promise<number> {
    if(!Number.isSafeInteger(limit)||limit<1||limit>500)throw Error("MEMORY_BATCH_LIMIT");
    const lease = await this.runner.acquire(tenant);
    if (!lease) return 0;
    try {
      const [watermark]=await this.runner.db.rawQuery<{sequence:string}>(
        "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer='cognitive-v2.1'",[tenant]);
      const [position]=await this.runner.db.rawQuery<{sequence:string}>(
        "SELECT sequence::text AS sequence FROM cognition_v2_cursors WHERE tenant=$1 AND consumer=$2",[tenant,this.runner.consumer]);
      // Freeze the committed canonical watermark before processing. A callback
      // may append new proposals; never consume those before their projection.
      const before=BigInt(watermark?.sequence??"0")-BigInt(position?.sequence??"0");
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
          const procedure=record.memoryKind==="procedural";
          if(!eligibleCard&&!episode&&!procedure)return;
          if(await this.memories.context.projections.revoked(tenant,event.id) ||
            await this.memories.context.projections.revoked(tenant,record.id))return;
          const identity=await this.identify(tenant,event.owner);
          if(!identity || identity.tenantId!==tenant || identity.actorId!==event.owner || identity.policyRevision!==record.visibility.policyRevision||record.tenantId!==tenant||record.visibility.ownerActorId!==event.owner)return;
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
          if(episode) {
            await this.consolidateOperation(identity,record);
            await this.memories.failureLesson(identity,record);
          }
          if(procedure) await this.memories.reportedPattern(identity,record);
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
