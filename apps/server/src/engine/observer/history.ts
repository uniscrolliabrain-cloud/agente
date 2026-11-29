import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { Store } from "../../db.ts";
import type { CognitiveIdentity } from "../../../../../packages/domain/src/cognition-v2.ts";
import { digest } from "../cognition/v2/storage.ts";

const id = z.string().min(1).max(200);
const entry = z.strictObject({
  id, tenantId: id, actorId: id, policyRevision: id, threadId: id, runId: id, inputEventId: id,
  question: z.string().min(1).max(4000), answer: z.string().min(1).max(24000),
  evidenceDigest: z.string().regex(/^[a-f0-9]{64}$/), createdAt: z.string().datetime(),
});
export class ObserverHistory {
  constructor(private readonly db: Store, private readonly authorize: (identity: CognitiveIdentity) => Promise<void>) {}
  async append(identity: CognitiveIdentity, query: {threadId:string;runId:string;inputEventId:string;question:string}, result: {answer:string;evidence:unknown}) {
    await this.authorize(identity);
    const row = entry.parse({ ...query, id: randomUUID(), tenantId: identity.tenantId, actorId: identity.actorId,
      policyRevision: identity.policyRevision, answer: result.answer, evidenceDigest: digest(result.evidence), createdAt: new Date().toISOString() });
    await this.db.transaction(async tx => {
      await this.authorize(identity);
      if (!await tx.insertIfAbsent(identity.tenantId,"observer-history",row)) throw Error("OBSERVER_HISTORY_CONFLICT");
    });
    return row.id;
  }
  async list(identity: CognitiveIdentity, threadId: string) {
    id.parse(threadId);
    await this.authorize(identity);
    const rows = await this.db.select<{data:unknown}>(`SELECT data FROM records WHERE owner=$1 AND kind='observer-history'
      AND data->>'actorId'=$2 AND data->>'threadId'=$3 AND data->>'policyRevision'=$4
      ORDER BY updated_at DESC,id LIMIT 51`, [identity.tenantId,identity.actorId,threadId,identity.policyRevision]);
    const messages = rows.slice(0,50).map(row=>entry.parse(row.data)).filter(row=>row.tenantId===identity.tenantId && row.actorId===identity.actorId && row.threadId===threadId && row.policyRevision===identity.policyRevision);
    await this.authorize(identity);
    return { messages: messages.reverse(), truncated: rows.length>50 };
  }
}
