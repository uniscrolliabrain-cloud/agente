import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import type {ObserverCorpus,ObserverPurpose} from "./egress-policy.ts";
import { digest } from "../cognition/v2/storage.ts";

const id = z.string().min(1).max(200);
const entry = z.strictObject({
  id, tenantId: id, actorId: id, policyRevision: id, threadId: id, runId: id, inputEventId: id,
  question: z.string().min(1).max(4000), answer: z.string().min(1).max(24000),
  consentDigest:z.string().regex(/^[a-f0-9]{64}$/),purpose:z.enum(["observer","observer-semantic"]),
  evidenceDigest: z.string().regex(/^[a-f0-9]{64}$/), createdAt: z.string().datetime(),
});
export class ObserverHistory {
  constructor(private readonly db: Store, private readonly authorize: (identity: CognitiveIdentity) => Promise<void>) {}
  async append(identity:CognitiveIdentity,query:ObserverCorpus&{question:string},result:{answer:string;evidence:unknown},
    grant:{consentDigest:string;purpose:ObserverPurpose},guard:()=>Promise<void>,signal:AbortSignal){
    signal.throwIfAborted();await this.authorize(identity);await guard();
    const row=entry.parse({...query,...grant,id:randomUUID(),tenantId:identity.tenantId,actorId:identity.actorId,
      policyRevision:identity.policyRevision,answer:result.answer,evidenceDigest:digest(result.evidence),createdAt:new Date().toISOString()});
    await this.db.transaction(async tx=>{
      await this.authorize(identity);await guard();signal.throwIfAborted();
      if(!await tx.insertIfAbsent(identity.tenantId,"observer-history",row))throw Error("OBSERVER_HISTORY_CONFLICT");
      await guard();signal.throwIfAborted();
    });
    await guard();signal.throwIfAborted();
    return row.id;
  }
  async list(identity:CognitiveIdentity,threadId:string,
    verify:(row:z.infer<typeof entry>)=>Promise<boolean>){
    id.parse(threadId);await this.authorize(identity);
    const rows=await this.db.select<{id:string;data:unknown}>(`SELECT id,data FROM records WHERE owner=$1 AND kind='observer-history'
      AND data->>'actorId'=$2 AND data->>'threadId'=$3 AND data->>'policyRevision'=$4 AND updated_at >= NOW() - INTERVAL '30 days'
      ORDER BY updated_at DESC,id LIMIT 51`,[identity.tenantId,identity.actorId,threadId,identity.policyRevision]);
    const messages:z.infer<typeof entry>[]=[];
    for(const row of rows.slice(0,50)){
      const parsed=entry.safeParse(row.data);
      if(!parsed.success)continue; // old rows have no corpus-specific consent proof
      const value=parsed.data;
      if(row.id!==value.id||value.tenantId!==identity.tenantId||value.actorId!==identity.actorId||
         value.threadId!==threadId||value.policyRevision!==identity.policyRevision)continue;
      if(await verify(value))messages.push(value);
    }
    await this.authorize(identity);
    // Recheck every retained row before returning; do not serve stale grants.
    const current=[];
    for(const row of messages)if(await verify(row))current.push(row);
    await this.authorize(identity);
    return {messages:current.reverse(),truncated:rows.length>50||current.length!==rows.length};
  }
}
