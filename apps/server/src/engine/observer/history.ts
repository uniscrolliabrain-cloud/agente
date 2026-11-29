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
  async context(identity: CognitiveIdentity, threadId: string, verify: (query: {threadId:string;runId:string;inputEventId:string}) => Promise<unknown>) {
    const { messages } = await this.list(identity, threadId);
    const selected: { question: string; answer: string; evidenceDigest: string }[] = [];
    let bytes = 0;
    for (const row of messages.slice(-8).reverse()) {
      const evidence = await verify({threadId: row.threadId, runId: row.runId, inputEventId: row.inputEventId});
      if (!evidence || digest(evidence) !== row.evidenceDigest) continue;
      const item = { question: row.question, answer: row.answer, evidenceDigest: row.evidenceDigest };
      bytes += Buffer.byteLength(JSON.stringify(item),"utf8");
      if (bytes > 12000) break;
      selected.unshift(item);
    }
    await this.authorize(identity);
    return selected;
  }
  async list(identity: CognitiveIdentity, threadId: string) {
    id.parse(threadId);
    await this.authorize(identity);
    const rows = await this.db.select<{data:unknown}>(`SELECT data FROM records WHERE owner=$1 AND kind='observer-history'
      AND data->>'actorId'=$2 AND data->>'threadId'=$3 AND data->>'policyRevision'=$4 AND updated_at >= NOW() - INTERVAL '30 days'
      ORDER BY updated_at DESC,id LIMIT 51`, [identity.tenantId,identity.actorId,threadId,identity.policyRevision]);
    const messages = rows.slice(0,50).map(row=>entry.parse(row.data)).filter(row=>row.tenantId===identity.tenantId && row.actorId===identity.actorId && row.threadId===threadId && row.policyRevision===identity.policyRevision);
    await this.authorize(identity);
    return { messages: messages.reverse(), truncated: rows.length>50 };
  }
}
