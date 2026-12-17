import { z } from "zod";
import type { TenantScopedStore } from "../../db-tenant.ts";
import { currentTenantScope } from "../../tenant-scope.ts";
import { appendResponseRevision, type ResponseRevisionSeries } from "../response-revisions.ts";
import { projectResponseEdit, responseDigest, responseEditProposalSchema } from "../response-edit-patch.ts";
import { confirmed } from "./outcome.ts";
import type { ToolExecutor } from "./tool-executors.ts";

const inputSchema = z.strictObject({
  kind: z.string().min(1),
  data: z.strictObject({
    proposal: responseEditProposalSchema,
    selection: z.strictObject({ start: z.number().int().nonnegative(), end: z.number().int().positive() }),
  }),
});
type Thread = { id: string; updatedAt: string; messageCount: number };
type RecordRow = { id: string; series: ResponseRevisionSeries[] };
function reject(reason: string): never {
  throw Object.assign(Error(reason), { outcome: "rejected_before_dispatch" });
}

/** Mount only behind CapabilityRunner, with a published approval-required contract.
 * No direct public route, model invocation or authority grant.
 */
export function responseEditExecutor(db: TenantScopedStore): ToolExecutor {
  return {
    async run(ctx, capabilityId, inputs, key, signal) {
      const scope = currentTenantScope();
      if (capabilityId !== "response_edit" || ctx.role !== "agent" || !ctx.roleId ||
          !ctx.approvalId || !ctx.taskId || !key || ctx.actorId !== ctx.owner ||
          scope?.tenantId !== ctx.tenantId || scope.actorId !== ctx.actorId)
        reject("RESPONSE_EDIT_SCOPE_DENIED");
      const parsed = inputSchema.safeParse(inputs);
      if (!parsed.success) reject("RESPONSE_EDIT_INPUT_INVALID");
      const { proposal, selection } = parsed.data.data;
      if (selection.end <= selection.start || proposal.patches.some(p => p.start < selection.start || p.end > selection.end))
        reject("RESPONSE_EDIT_SELECTION_DENIED");
      const revisionId = "runtime:" + responseDigest(JSON.stringify([ctx.tenantId, ctx.owner, ctx.taskId, key.key]));
      signal?.throwIfAborted();
      const receipt = await db.transaction(async tx => {
        const thread = await tx.get<Thread>(ctx.owner, "threads", proposal.threadId);
        if (!thread) reject("RESPONSE_EDIT_THREAD_NOT_FOUND");
        const claimed = await tx.compareAndSwapExact<Thread>(ctx.owner, "threads", thread.id, { ...thread }, {});
        if (!claimed) reject("RESPONSE_EDIT_THREAD_CONFLICT");
        const conversation = await tx.get<{ messages: unknown[] }>(ctx.owner, "conversations", thread.id);
        if (!conversation || !Array.isArray(conversation.messages) || conversation.messages.length !== thread.messageCount)
          reject("RESPONSE_EDIT_HISTORY_UNAVAILABLE");
        const matches = conversation.messages.filter(m => typeof m === "object" && m !== null && "id" in m && m.id === proposal.messageId);
        const original = z.object({ id: z.string(), role: z.literal("assistant"), content: z.string().max(32000) }).safeParse(matches[0]);
        if (matches.length !== 1 || !original.success) reject("RESPONSE_EDIT_MESSAGE_NOT_FOUND");
        const row = await tx.get<RecordRow>(ctx.owner, "response-revisions", thread.id);
        const all = row?.series ?? [];
        const prior = all.find(s => s.messageId === proposal.messageId);
        if (prior && prior.originalContent !== original.data.content) reject("RESPONSE_EDIT_ORIGINAL_CHANGED");
        const existing = prior?.revisions.find(r => r.id === revisionId);
        if (existing) {
          const index = prior!.revisions.indexOf(existing);
          const base = prior!.revisions[index - 1];
          const replay = projectResponseEdit({threadId:thread.id,messageId:proposal.messageId,revisionId:base?.id ?? null,content:base?.content ?? original.data.content}, proposal);
          if (existing.actorId !== ctx.actorId || existing.content !== replay) reject("RESPONSE_EDIT_REPLAY_CONFLICT");
          return { threadId: thread.id, messageId: proposal.messageId, revisionId, digest: responseDigest(existing.content) };
        }
        const latest = prior?.revisions.at(-1);
        const base = latest?.content ?? original.data.content;
        if (selection.end > base.length) reject("RESPONSE_EDIT_SELECTION_INVALID");
        const content = projectResponseEdit({threadId:thread.id,messageId:proposal.messageId,revisionId:latest?.id ?? null,content:base}, proposal);
        const next = appendResponseRevision(prior, original.data, base, { id: revisionId, actorId: ctx.actorId, createdAt: new Date().toISOString(), content });
        const series = [...all.filter(s => s.messageId !== proposal.messageId), next];
        if (Buffer.byteLength(JSON.stringify(series), "utf8") > 2000000) reject("RESPONSE_EDIT_STORAGE_LIMIT");
        signal?.throwIfAborted();
        const saved = row
          ? await tx.compareAndSwapExact(ctx.owner, "response-revisions", thread.id, { ...row }, { series })
          : await tx.insertIfAbsent(ctx.owner, "response-revisions", { id: thread.id, series });
        if (!saved) reject("RESPONSE_EDIT_WRITE_CONFLICT");
        return { threadId: thread.id, messageId: proposal.messageId, revisionId, digest: responseDigest(content) };
      });
      return confirmed(receipt);
    },
  };
}
