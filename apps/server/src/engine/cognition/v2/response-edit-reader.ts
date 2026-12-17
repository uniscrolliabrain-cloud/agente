import { z } from "zod";
import type { TenantScopedStore } from "../../../db-tenant.ts";
import { currentTenantScope } from "../../../tenant-scope.ts";
import type { ResponseEditSourceReader } from "./response-edit-source.ts";
import type { ResponseRevisionSeries } from "../../response-revisions.ts";

const messageSchema = z.object({
  id: z.string(), role: z.literal("assistant"), content: z.string().max(32000),
  responseReceipt: z.unknown(),
});

/** Private read adapter. Never accepts tenant or owner from the request body. */
export function responseEditSourceReader(db: TenantScopedStore): ResponseEditSourceReader {
  return {
    async read(identity, threadId, messageId) {
      const scope = currentTenantScope();
      if (!scope || scope.tenantId !== identity.tenantId || scope.actorId !== identity.actorId ||
          identity.actorId !== identity.owner) throw Error("RESPONSE_EDIT_SCOPE_DENIED");
      return db.transaction(async tx => {
        const thread = await tx.get<{id:string;updatedAt:string;messageCount:number}>(identity.owner, "threads", threadId);
        if (!thread) return null;
        // Same lock order as transcript replacement and revision writers.
        if (!await tx.compareAndSwapExact<typeof thread>(identity.owner, "threads", threadId, { ...thread }, {}))
          throw Error("RESPONSE_EDIT_SOURCE_CHANGED");
        const conversation = await tx.get<{messages:unknown[]}>(identity.owner, "conversations", threadId);
        const row = await tx.get<{series:ResponseRevisionSeries[]}>(identity.owner, "response-revisions", threadId);
        const after = await tx.get<typeof thread>(identity.owner, "threads", threadId);
        if (!after || after.updatedAt !== thread.updatedAt ||
            !conversation || !Array.isArray(conversation.messages) || conversation.messages.length !== thread.messageCount)
          throw Error("RESPONSE_EDIT_SOURCE_CHANGED");
        const matches = conversation.messages.filter(m => typeof m === "object" && m !== null && "id" in m && m.id === messageId);
        const message = messageSchema.safeParse(matches[0]);
        if (matches.length !== 1 || !message.success) return null;
        if (row && !Array.isArray(row.series)) throw Error("RESPONSE_EDIT_SERIES_INVALID");
        const candidates = (row?.series ?? []).filter(s => s.messageId === messageId);
        if (candidates.length > 1) throw Error("RESPONSE_EDIT_SERIES_AMBIGUOUS");
        return {message:message.data, ...(candidates[0] ? {series:candidates[0]} : {})};
      });
    },
  };
}
