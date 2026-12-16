import type { HumanChannel, TransversalClock, TransversalEventSink } from "../ports.ts";
import { cognitiveIdentitySchema, type CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { humanMessageSchema, humanAvailabilitySchema, type HumanAvailability, type HumanMessage } from "../../../../../../packages/domain/src/transversal.ts";
import type { Store } from "../../../db.ts";

/** Trusted membership adapter; never derive membership from message input. */
export interface HumanMembership {
  isActive(identity: CognitiveIdentity, actorId: string): Promise<boolean>;
}
export interface HumanPresence {
  state(identity: CognitiveIdentity, actorId: string): Promise<HumanAvailability["state"]>;
}
export interface HumanChannelDependencies {
  db: Store;
  membership: HumanMembership;
  presence?: HumanPresence;
  clock: TransversalClock;
  events: TransversalEventSink;
}

import { withCognitionTenant } from "../../cognition/v2/rls.ts";
import { createHash } from "node:crypto";

export async function ensureSchema(db: Store): Promise<void> {
  await db.transaction(async () => {
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS transversal_ag10_conversations (
      tenant text NOT NULL, id text NOT NULL, actor_a text NOT NULL, actor_b text NOT NULL,
      PRIMARY KEY(tenant,id), UNIQUE(tenant,actor_a,actor_b), CHECK(actor_a <> actor_b))`);
    await db.rawQuery(`CREATE TABLE IF NOT EXISTS transversal_ag10_messages (
      tenant text NOT NULL, id text NOT NULL, conversation_id text NOT NULL,
      sender text NOT NULL, recipient text NOT NULL, idem text NOT NULL,
      created_at text NOT NULL, data jsonb NOT NULL,
      PRIMARY KEY(tenant,id), UNIQUE(tenant,sender,idem),
      FOREIGN KEY(tenant,conversation_id) REFERENCES transversal_ag10_conversations(tenant,id),
      CHECK(sender <> recipient))`);
    if(db.backend==="postgres") {
      for(const [table,a,b] of [
        ["transversal_ag10_conversations","actor_a","actor_b"],
        ["transversal_ag10_messages","sender","recipient"]
      ]) {
        const predicate = `tenant = nullif(current_setting('app.tenant_id',true),'') AND nullif(current_setting('app.transversal_actor_id',true),'') IN (${a},${b})`;
        await db.rawQuery(`LOCK TABLE ${table} IN ACCESS EXCLUSIVE MODE`);
        const unexpected=await db.rawQuery("SELECT polname FROM pg_policy WHERE polrelid=$1::regclass AND polname <> 'ag10_participants'",[table]);
        if(unexpected.length) throw Error("AG10_UNREVIEWED_POLICY:"+table);
        await db.rawQuery(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
        await db.rawQuery(`ALTER TABLE ${table} FORCE ROW LEVEL SECURITY`);
        await db.rawQuery(`DROP POLICY IF EXISTS ag10_participants ON ${table}`);
        await db.rawQuery(`CREATE POLICY ag10_participants ON ${table} USING (${predicate}) WITH CHECK (${predicate})`);
      }
    }
  });
}
export class DurableHumanChannel implements HumanChannel {
  constructor(protected readonly deps: HumanChannelDependencies) {}
  private async authorize(identity:CognitiveIdentity):Promise<void> {
    cognitiveIdentitySchema.parse(identity);
    if(identity.actorId!==identity.owner || !await this.deps.membership.isActive(identity,identity.actorId)) throw Error("IDENTITY_REVOKED");
  }
  private async scoped<T>(identity:CognitiveIdentity, fn:()=>Promise<T>):Promise<T> {
    const db=this.deps.db;
    if(db.inTransaction) throw Error("AG10_REQUIRES_TOP_LEVEL_TRANSACTION");
    return withCognitionTenant(db,identity.tenantId,()=>db.transaction(async()=>{
      if(db.backend==="postgres") {
        if(!db.recordsRls) throw Error("AG10_SHARED_RLS_REQUIRED");
        await db.rawQuery("SELECT set_config('app.transversal_actor_id',$1,true)",[identity.actorId]);
      }
      await this.authorize(identity);
      return fn();
    }));
  }
  async availability(identity:CognitiveIdentity, actorId:string):Promise<HumanAvailability> {
    await this.authorize(identity);
    const acceptsMessages=await this.deps.membership.isActive(identity,actorId);
    let state: HumanAvailability["state"]="unknown";
    if(acceptsMessages && this.deps.presence) {
      try { state=await this.deps.presence.state(identity,actorId); } catch { state="unknown"; }
    }
    return humanAvailabilitySchema.parse({actorId,acceptsMessages,state});
  }
  async send(identity:CognitiveIdentity,input:Parameters<HumanChannel["send"]>[1]):Promise<HumanMessage> {
    if(input.toActorId===identity.actorId) throw Error("SAME_INTERLOCUTOR");
    if(!input.text.trim() || input.text.length>4000) throw Error("INVALID_MESSAGE");
    const {db,clock,events}=this.deps;
    return this.scoped(identity,async()=>{
      if(!await this.deps.membership.isActive(identity,input.toActorId)) throw Error("TARGET_NOT_AUTHORIZED");
      const [a,b]=[identity.actorId,input.toActorId].sort();
      const conversationId=createHash("sha256").update(JSON.stringify([identity.tenantId,a,b])).digest("hex");
      const message=humanMessageSchema.parse({messageId:clock.id("human-message"),idempotencyKey:input.idempotencyKey,tenantId:identity.tenantId,conversationId,fromActorId:identity.actorId,toActorId:input.toActorId,text:input.text,draftedBy:input.draftedBy,createdAt:clock.now().toISOString(),deliveredAt:null,readAt:null});
      await db.rawQuery("INSERT INTO transversal_ag10_conversations(tenant,id,actor_a,actor_b) VALUES($1,$2,$3,$4) ON CONFLICT(tenant,id) DO NOTHING",[identity.tenantId,conversationId,a,b]);
      const rows=await db.rawQuery<{data:unknown}>("INSERT INTO transversal_ag10_messages(tenant,id,conversation_id,sender,recipient,idem,created_at,data) VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb) ON CONFLICT(tenant,sender,idem) DO NOTHING RETURNING data",[identity.tenantId,message.messageId,conversationId,identity.actorId,input.toActorId,input.idempotencyKey,message.createdAt,JSON.stringify(message)]);
      if(!rows.length) {
        const [existing]=await db.select<{data:unknown}>("SELECT data FROM transversal_ag10_messages WHERE tenant=$1 AND sender=$2 AND idem=$3",[identity.tenantId,identity.actorId,input.idempotencyKey]);
        const prior=humanMessageSchema.parse(existing?.data);
        if(prior.toActorId!==message.toActorId || prior.text!==message.text || JSON.stringify(prior.draftedBy)!==JSON.stringify(message.draftedBy)) throw Error("IDEMPOTENCY_CONFLICT");
        return prior;
      }
      // Recheck before commit; strict atomic revocation requires a shared membership lock at wiring.
      await this.authorize(identity);
      if(!await this.deps.membership.isActive(identity,input.toActorId)) throw Error("TARGET_NOT_AUTHORIZED");
      const saved=humanMessageSchema.parse(rows[0]!.data);
      if(!db.afterCommit(()=>events.emit(identity,"transversal.human_message.sent",{messageId:saved.messageId,conversationId:saved.conversationId,toActorId:saved.toActorId}))) throw Error("AG10_COMMIT_HOOK_REQUIRED");
      return saved;
    });
  }
  async inbox(identity:CognitiveIdentity,limit:number):Promise<HumanMessage[]> {
    if(!Number.isInteger(limit)||limit<1||limit>1000) throw Error("INVALID_LIMIT");
    return this.scoped(identity,async()=>{
      const rows=await this.deps.db.select<{data:unknown}>("SELECT data FROM transversal_ag10_messages WHERE tenant=$1 AND recipient=$2 ORDER BY created_at DESC,id ASC LIMIT $3",[identity.tenantId,identity.actorId,limit]);
      return rows.map(row=>humanMessageSchema.parse(row.data));
    });
  }
}
