import type { Store } from "../../../db.ts";
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { RepresentationSelection } from "./representation-selection.ts";
import type { HumanTurnJournal } from "./human-turns.ts";
import { digest } from "./storage.ts";

type Origin = {threadId:string;runId:string;inputEventId:string};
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
