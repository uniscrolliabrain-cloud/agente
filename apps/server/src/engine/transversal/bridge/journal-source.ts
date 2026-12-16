import type { Store } from "../../../db.ts";
import type { HumanTurnJournal } from "../../cognition/v2/human-turns.ts";
import { withCognitionTenant } from "../../cognition/v2/rls.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { BridgeSource, BridgeInput, BridgeSegment, BridgeOmission } from "./index.ts";

/** Must verify receipt against AG04 durable state for this authenticated actor. */
export type VerifyTransfer = (identity: CognitiveIdentity,input: BridgeInput)=>Promise<boolean>;
type Row = { event_id:string; run_id:string; persona_id:string|null; state:string; receipt_id:string|null; revoked:boolean };
const MAX_PAIRS = 8;
/** The target's own turns are excluded: they already come from its receipt-bound history. */
export class JournalBridgeSource implements BridgeSource {
  constructor(private readonly db:Store,
    private readonly journal:Pick<HumanTurnJournal,"resolve"|"readCompletedResponse">,
    private readonly verifyTransfer:VerifyTransfer) {}
  async read(identity:CognitiveIdentity,input:BridgeInput) {
    return withCognitionTenant(this.db,identity.tenantId,async()=>{
      if (!await this.verifyTransfer(identity,input)) throw Error("BRIDGE_RECEIPT_NOT_AUTHORIZED");
      const rows = await this.db.rawQuery<Row>(
        `SELECT e.event_id,e.event->'payload'->>'runId' AS run_id,r.persona_id,r.state,r.receipt_id,
          EXISTS (SELECT 1 FROM cognition_v2_revocations v WHERE v.tenant=e.tenant
            AND (v.source=e.event_id OR v.source=r.receipt_id)) AS revoked
          FROM cognition_v2_events e JOIN cognition_v2_chat_runs r
          ON r.tenant=e.tenant AND r.input_event_id=e.event_id
          WHERE e.tenant=$1 AND e.event->>'type'='cognition.v2.turn.admitted'
          AND e.event->>'owner'=$2 AND e.event->>'actorId'=$3
          AND r.actor=$3 AND e.event->'payload'->>'threadId'=$4
          AND r.persona_id IS DISTINCT FROM $5
          ORDER BY e.sequence DESC LIMIT 40`,
        [identity.tenantId,identity.owner,identity.actorId,input.threadId,
          input.receipt.to.kind==="persona" ? input.receipt.to.personaId : null]);
      const segments:BridgeSegment[]=[];
      const omitted:BridgeOmission[]=[];
      const retained:{row:Row;response:string;text:string}[]=[];
      for (const row of rows) {
        // Sixteen segments are the whole bridge: do not resolve more pairs than can be carried.
        if(retained.length>=MAX_PAIRS) {omitted.push({sourceRunId:row.run_id,reason:"budget"});continue;}
        if(row.revoked) {omitted.push({sourceRunId:row.run_id,reason:"revoked"});continue;}
        if(row.state!=="completed" || !row.receipt_id) {omitted.push({sourceRunId:row.run_id,reason:"not_completed"});continue;}
        const human=await this.journal.resolve(identity,input.threadId,row.event_id);
        const completed=await this.journal.readCompletedResponse(identity,input.threadId,row.run_id,row.event_id);
        if(!human || !completed || human.payload.runId!==row.run_id || completed.receipt.id!==row.receipt_id) {
          omitted.push({sourceRunId:row.run_id,reason:"restricted"});continue;
        }
        const interlocutor=row.persona_id ? {kind:"persona" as const,personaId:row.persona_id} : {kind:"default" as const};
        const base={sourceRunId:row.run_id,sourceInterlocutor:interlocutor,digest:"0".repeat(64)};
        segments.push({...base,role:"assistant",text:completed.response},{...base,role:"user",text:human.payload.text});
        retained.push({row,response:completed.response,text:human.payload.text});
      }
      for(const {row,response:original,text} of retained) {
        const response=await this.journal.readCompletedResponse(identity,input.threadId,row.run_id,row.event_id);
        const human=await this.journal.resolve(identity,input.threadId,row.event_id);
        if(!human || human.payload.text!==text || !response || response.response!==original || response.receipt.id!==row.receipt_id) throw Error("BRIDGE_ORIGIN_CHANGED");
      }
      if(!await this.verifyTransfer(identity,input)) throw Error("BRIDGE_RECEIPT_NOT_AUTHORIZED");
      return {segments,omitted};
    });
  }
}
