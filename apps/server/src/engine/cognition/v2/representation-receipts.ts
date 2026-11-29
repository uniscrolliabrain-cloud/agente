import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { RepresentationSelection } from "./representation-selection.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import { digest } from "./storage.ts";

type Origin = {threadId:string;runId:string;inputEventId:string};
export async function readRepresentationReceipts(db:Store,identity:CognitiveIdentity,origin:Origin) {
  const rows=await db.rawQuery<{id:string;data:Record<string,unknown>}>(
    "SELECT id,data FROM records WHERE owner=$1 AND kind='representation-receipts' AND data->>'actorId'=$2 AND data->'origin'->>'threadId'=$3 AND data->'origin'->>'runId'=$4 AND data->'origin'->>'inputEventId'=$5 ORDER BY id LIMIT 21",
    [identity.tenantId,identity.actorId,origin.threadId,origin.runId,origin.inputEventId]);
  const receipts=[];
  for(const {id:physicalId,data} of rows.slice(0,20)){
    const {id,...evidence}=data;
    if(typeof id!=="string" || id!==physicalId || digest(evidence)!==id || data.tenantId!==identity.tenantId || data.actorId!==identity.actorId ||
      digest(data.origin)!==digest(origin) || data.kind!=="selection" || data.authority!=="none" ||
      typeof data.decisionDigest!=="string" || digest(data.provenance)!==data.decisionDigest)throw Error("REPRESENTATION_RECEIPT_INVALID");
    const current=await db.get(identity.tenantId,"representation-receipts",id);
    if(digest(current)!==digest(data))throw Error("REPRESENTATION_RECEIPT_CHANGED_RETRY");
    receipts.push({id,decisionDigest:data.decisionDigest,kind:"selection" as const});
  }
  return {receipts,truncated:rows.length>20};
}
export class RepresentationReceipts {
  constructor(private readonly db:Store, private readonly selection:RepresentationSelection,
    private readonly journal:HumanTurnJournal) {}
  async selectAndRecord(identity:CognitiveIdentity,origin:Origin,request:unknown) {
    const verify=async()=>{
      const event=await this.journal.resolve(identity,origin.threadId,origin.inputEventId);
      if(!event || event.payload.runId!==origin.runId) throw Error("REPRESENTATION_ORIGIN_DENIED");
    };
    await verify();
    return this.db.transaction(async tx=>{
      await verify();
      const decision=await this.selection.select(identity,request);
      if(!decision)return null;
      const evidence={tenantId:identity.tenantId,actorId:identity.actorId,origin,
        provenance:decision.provenance,decisionDigest:decision.decisionDigest,
        kind:"selection" as const,authority:"none" as const};
      const id=digest(evidence);
      const record={id,...evidence};
      if(!await tx.insertIfAbsent(identity.tenantId,"representation-receipts",record)){
        const stored=await tx.get(identity.tenantId,"representation-receipts",id);
        if(digest(stored)!==digest(record))throw Error("REPRESENTATION_RECEIPT_CONFLICT");
      }
      await verify();
      return {...decision,receiptId:id};
    });
  }
}