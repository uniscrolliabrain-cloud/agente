import { createHash } from "node:crypto";
import type { ThreadInterlocutorStore, TransversalClock, TransversalEventSink } from "../ports.ts";
import type { Store } from "../../../db.ts";
import { withCognitionTenant } from "../../cognition/v2/rls.ts";
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { transferProposalSchema, transferDecisionSchema, transferReceiptSchema, threadInterlocutorStateSchema, type ThreadInterlocutorState, type TransferProposal, type TransferDecision, type TransferReceipt } from "../../../../../../packages/domain/src/transversal.ts";

function canonical(value:unknown):string {
  if(value===null || typeof value!=="object")return JSON.stringify(value) ?? "null";
  if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
  const obj=value as Record<string,unknown>;
  return "{"+Object.keys(obj).filter(k=>obj[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+canonical(obj[k])).join(",")+"}";
}
function fingerprint(value:unknown):string {return createHash("sha256").update(canonical(value)).digest("hex");}
const states="transversal_ag04_thread_state", receipts="transversal_ag04_receipts";
export async function ensureSchema(db: Store): Promise<void> {
  await db.transaction(async()=>{
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS ${states} (
      tenant text NOT NULL, actor text NOT NULL, thread text NOT NULL, current jsonb NOT NULL,
      revision integer NOT NULL CHECK(revision>=0), profile_digest text, last_receipt_id text,
      updated_at text NOT NULL, PRIMARY KEY(tenant,actor,thread))`);
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS ${receipts} (
      tenant text NOT NULL, actor text NOT NULL, thread text NOT NULL, proposal_id text NOT NULL, idempotency_key text NOT NULL, request_digest text NOT NULL,
      receipt_id text NOT NULL, revision integer NOT NULL, data jsonb NOT NULL,
      PRIMARY KEY(tenant,actor,thread,proposal_id), UNIQUE(tenant,actor,thread,receipt_id), UNIQUE(tenant,actor,thread,idempotency_key))`);
    if(db.backend==="postgres" && db.recordsRls) for(const table of [states,receipts]){
      await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
      await db.rawQuery(`DROP POLICY IF EXISTS cognition_tenant_isolation ON ${table}`);
      await db.rawQuery(`CREATE POLICY cognition_tenant_isolation ON ${table}
        USING (tenant = nullif(current_setting('app.tenant_id', true), ''))
        WITH CHECK (tenant = nullif(current_setting('app.tenant_id', true), ''))`);
    }
  });
}
export class DurableThreadInterlocutorStore implements ThreadInterlocutorStore {
  constructor(private readonly db: Store, private readonly clock: TransversalClock, private readonly events: TransversalEventSink) {}
  private keys(identity:CognitiveIdentity,threadId:string): [string,string,string] {
    cognitiveIdentitySchema.parse(identity);
    if(!threadId || threadId.length>200)throw Error("INVALID_THREAD");
    return [identity.tenantId,identity.actorId,threadId];
  }
  private empty(identity:CognitiveIdentity,threadId:string):ThreadInterlocutorState {
    return {tenantId:identity.tenantId,actorId:identity.actorId,threadId,current:{kind:"default"},revision:0,profileDigest:null,lastReceiptId:null,updatedAt:this.clock.now().toISOString()};
  }
  private async load(identity:CognitiveIdentity,threadId:string,lock=false):Promise<ThreadInterlocutorState>{
    const [row]=await this.db.rawQuery(`SELECT tenant AS "tenantId",actor AS "actorId",thread AS "threadId",current,revision,profile_digest AS "profileDigest",last_receipt_id AS "lastReceiptId",updated_at AS "updatedAt" FROM ${states} WHERE tenant=$1 AND actor=$2 AND thread=$3${lock?" FOR UPDATE":""}`,this.keys(identity,threadId));
    return row?threadInterlocutorStateSchema.parse(row):this.empty(identity,threadId);
  }
  async read(identity:CognitiveIdentity,threadId:string):Promise<ThreadInterlocutorState>{
    this.keys(identity,threadId);
    return withCognitionTenant(this.db,identity.tenantId,()=>this.load(identity,threadId));
  }
  async apply(identity:CognitiveIdentity,proposal:TransferProposal,decision:Extract<TransferDecision,{status:"allowed"}>):Promise<TransferReceipt>{
    const keys=this.keys(identity,proposal.threadId);
    proposal=transferProposalSchema.parse(proposal);
    const parsedDecision=transferDecisionSchema.parse(decision);
    if(parsedDecision.status!=="allowed")throw Error("INVALID_TRANSFER_DECISION");
    decision=parsedDecision;
    if(proposal.tenantId!==identity.tenantId || proposal.actorId!==identity.actorId)throw Error("TENANT_OR_ACTOR_MISMATCH");
    if(decision.status!=="allowed" || decision.proposalId!==proposal.proposalId || decision.policyRevision!==identity.policyRevision)throw Error("INVALID_TRANSFER_DECISION");
    const requestDigest=fingerprint({proposal,decision});
    return withCognitionTenant(this.db,identity.tenantId,()=>this.db.transaction(async()=>{
      const now=this.clock.now().toISOString();
      const initial=await this.load(identity,proposal.threadId);
      if(initial.lastReceiptId===null && (proposal.expectedRevision!==0 || proposal.from.kind!=="default")){
        return transferReceiptSchema.parse({receiptId:this.clock.id("transfer"),proposalId:proposal.proposalId,decisionId:decision.decisionId,tenantId:identity.tenantId,threadId:proposal.threadId,from:proposal.from,to:proposal.to,revisionBefore:initial.revision,revisionAfter:initial.revision,state:"stale",appliedAt:now});
      }
      // Materialize the row inside the transaction so concurrent initial transfers share a lock.
      await this.db.rawQuery(`INSERT INTO ${states}(tenant,actor,thread,current,revision,updated_at) VALUES($1,$2,$3,$4::jsonb,0,$5) ON CONFLICT(tenant,actor,thread) DO NOTHING`,[...keys,JSON.stringify({kind:"default"}),now]);
      const current=await this.load(identity,proposal.threadId,true);
      const prior=await this.db.rawQuery<{data:unknown;request_digest:string}>(`SELECT data,request_digest FROM ${receipts} WHERE tenant=$1 AND actor=$2 AND thread=$3 AND (proposal_id=$4 OR idempotency_key=$5)`,[...keys,proposal.proposalId,proposal.idempotencyKey]);
      if(prior.length){
        if(prior.length!==1 || prior[0]!.request_digest!==requestDigest)throw Error("TRANSFER_IDEMPOTENCY_CONFLICT");
        return {...transferReceiptSchema.parse(prior[0]!.data),state:"duplicate" as const};
      }
      const make=(state:"applied"|"stale",revisionAfter:number)=>transferReceiptSchema.parse({receiptId:this.clock.id("transfer"),proposalId:proposal.proposalId,decisionId:decision.decisionId,tenantId:identity.tenantId,threadId:proposal.threadId,from:proposal.from,to:proposal.to,revisionBefore:current.revision,revisionAfter,state,appliedAt:now});
      if(current.revision!==proposal.expectedRevision || canonical(current.current)!==canonical(proposal.from))return make("stale",current.revision);
      const receipt=make("applied",current.revision+1);
      const updated=await this.db.rawQuery(`UPDATE ${states} SET current=$4::jsonb,revision=$5,profile_digest=$6,last_receipt_id=$7,updated_at=$8 WHERE tenant=$1 AND actor=$2 AND thread=$3 AND revision=$9 RETURNING revision`,[...keys,JSON.stringify(proposal.to),receipt.revisionAfter,decision.profileDigest,receipt.receiptId,now,current.revision]);
      if(updated.length!==1)throw Error("TRANSFER_CAS_FAILED");
      await this.db.rawQuery(`INSERT INTO ${receipts}(tenant,actor,thread,proposal_id,idempotency_key,request_digest,receipt_id,revision,data) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb)`,[...keys,proposal.proposalId,proposal.idempotencyKey,requestDigest,receipt.receiptId,receipt.revisionAfter,JSON.stringify(receipt)]);
      if(!this.db.afterCommit(()=>this.events.emit(identity,"conversation.routed",{...receipt,actorId:identity.actorId})))throw Error("TRANSFER_COMMIT_HOOK_UNAVAILABLE");
      return receipt;
    }));
  }
  async history(identity:CognitiveIdentity,threadId:string,limit:number):Promise<TransferReceipt[]>{
    const keys=this.keys(identity,threadId);
    if(!Number.isSafeInteger(limit)||limit<1||limit>1000)throw Error("INVALID_HISTORY_LIMIT");
    return withCognitionTenant(this.db,identity.tenantId,async()=>{
      const rows=await this.db.rawQuery<{data:unknown}>(`SELECT data FROM ${receipts} WHERE tenant=$1 AND actor=$2 AND thread=$3 ORDER BY revision DESC LIMIT $4`,[...keys,limit]);
      return rows.map(row=>transferReceiptSchema.parse(row.data));
    });
  }
}
