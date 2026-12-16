import { createHash, createHmac } from "node:crypto";
import { z } from "zod";
import type { EmailDraft, ProposalInput } from "../../../packages/domain/src/index.ts";
import type { WorkspaceExecutionEffect } from "../../../packages/domain/src/execution-context.ts";
import { ResendClient } from "../../../packages/integrations/src/resend.ts";
import type { Config } from "./config.ts";
import { AppError } from "./errors.ts";
import type { Files } from "./files.ts";
import { bindResendDelivery } from "./resend-delivery.ts";
import type { TenantScopedStore } from "./db-tenant.ts";

const senderGrants = z.array(z.strictObject({
  tenantId: z.string().min(1),
  principal: z.string().min(1),
  from: z.email().transform((email) => email.toLowerCase()),
})).superRefine((grants, ctx) => {
  const tenantsBySender = new Map<string, string>();
  const principals = new Set<string>();
  for (const grant of grants) {
    const subject = JSON.stringify([grant.tenantId, grant.principal]);
    const assignedTenant = tenantsBySender.get(grant.from);
    if (principals.has(subject) || (assignedTenant && assignedTenant !== grant.tenantId))
      ctx.addIssue({ code: "custom", message: "Conflicting Resend sender grants" });
    principals.add(subject);
    tenantsBySender.set(grant.from, grant.tenantId);
  }
});

export function createResendWorkspace(options: {
  config: Pick<Config, "mode" | "resendApiKey">;
  grants?: string;
  files: Pick<Files, "get" | "bytes">;
  deliveryStore?: Pick<TenantScopedStore, "get" | "insertIfAbsent">;
  canPrepare: (tenantId: string, principal: string) => Promise<boolean>;
  fetch?: typeof fetch;
}) {
  const apiKey = options.config.resendApiKey;
  let grants: z.infer<typeof senderGrants> = [];
  if (options.config.mode === "live" && apiKey && options.grants) {
    try {
      grants = senderGrants.parse(JSON.parse(options.grants));
    } catch {
      throw new AppError("Invalid RESEND_BUSINESS_SENDERS configuration", 500);
    }
  }
  return {
    async connection(tenantId: string, principal: string) {
      const grant = grants.find((entry) => entry.tenantId === tenantId && entry.principal === principal);
      if (!apiKey || !grant || !await options.canPrepare(tenantId, principal)) return null;
      const id = createHash("sha256").update(JSON.stringify([tenantId, principal, grant.from])).digest("hex");
      const generation = createHmac("sha256", apiKey).update(`resend-business-sender/${id}`).digest("hex");
      return { id: `resend/${id}`, account: grant.from, generation };
    },
    prepare(input: Extract<ProposalInput, { kind: "email.send" }>) {
      if (input.data.threadId !== undefined || input.data.replyToMessageId !== undefined)
        throw new AppError("Use the original mailbox provider to reply to a thread", 422);
      if (!input.data.body.trim()) throw new AppError("Email body is empty", 422);
      if (input.data.to.length + input.data.cc.length + input.data.bcc.length > 50)
        throw new AppError("Resend admits at most 50 recipients per message", 422);
    },
    async execute(owner: string, draft: EmailDraft, from: string, dispatch: { id: string; hash: string; key: string }): Promise<WorkspaceExecutionEffect> {
      const attachments = await Promise.all(draft.attachmentIds.map(async (id) => {
        const file = await options.files.get(owner, id);
        const content = Buffer.from(await options.files.bytes(owner, id)).toString("base64");
        return { filename: file.name, contentType: file.mimeType, content };
      })).catch((error: unknown) => {
        const failure = error instanceof Error ? error : new Error("Could not load approved attachments");
        throw Object.assign(failure, { outcome: "rejected_before_dispatch" });
      });
      const tags = await (options.deliveryStore
        ? bindResendDelivery(options.deliveryStore, owner, dispatch, dispatch.key)
        : Promise.resolve(undefined)).catch((error: unknown) => {
        const failure = error instanceof Error ? error : new Error("Could not bind Resend delivery");
        throw Object.assign(failure, { outcome: "rejected_before_dispatch" });
      });
      const client = new ResendClient({ apiKey, from, fetch: options.fetch });
      const receipt = await client.send({
        to: draft.to, cc: draft.cc, bcc: draft.bcc, subject: draft.subject, text: draft.body,
        attachments, tags, idempotencyKey: `action/${dispatch.key}`,
      });
      return {
        mode: "live", state: "accepted", summary: `Resend accepted message · ${receipt.id}`,
        evidence: { family: "resend", messageId: receipt.id },
      };
    },
  };
}
