// PENDING(2027-03-31) rol de ejecucion; el contexto se construye sin anotar el rol: ExecutionRole.
// EXECUTION_CONTEXT_V1 - contexto unificado que viaja por todas las APIs internas.

import { z } from "zod";

export const executionRoleSchema = z.enum(["admin", "user", "agent", "system"]);

export const executionContextSchema = z.object({
  tenantId: z.string().min(1).max(100),
  owner: z.string().min(1).max(200),
  role: executionRoleSchema,
  roleId: z.string().max(200).optional(),
  requestId: z.string().min(1).max(100),
  correlationId: z.string().max(200).optional(),
  runtimeId: z.string().max(200).optional(),
  goalId: z.string().max(200).optional(),
  taskId: z.string().max(200).optional(),
  threadId: z.string().max(200).optional(),
  turnId: z.string().max(200).optional(),
  // FIX 02+46 - actorId obligatorio. Sin actor, no hay authz efectiva.
  // Si una ruta no tiene actor (health, system), usar owner como actor o systemContext.
  actorId: z.string().min(1).max(200),
  sessionId: z.string().max(200).optional(),
  // APPROVAL_ID_CONTEXT_V1 - identificador explicito de la aprobacion que
  // autoriza este paso. `sessionId` se conserva como fallback historico, pero
  // una sesion no es una aprobacion y no debe confundirse con ella.
  approvalId: z.string().max(200).optional(),
});

export type ExecutionRole = z.infer<typeof executionRoleSchema>;
export type ExecutionContext = z.infer<typeof executionContextSchema>;
// Producer contract delivered by Trans03; acceptance never means delivery.
const receiptId = z.string().trim().min(1).max(2000);
export const workspaceExecutionEffectSchema = z.discriminatedUnion("mode", [
  z.strictObject({ mode: z.literal("sample"), state: z.literal("simulated"), summary: z.string().min(1).max(16000) }),
  z.strictObject({ mode: z.literal("live"), state: z.literal("accepted"), summary: z.string().min(1).max(16000),
    evidence: z.discriminatedUnion("family", [
      z.strictObject({ family: z.literal("resend"), messageId: receiptId }),
      z.strictObject({ family: z.literal("gmail"), messageId: receiptId, threadId: receiptId.optional() }),
      z.strictObject({ family: z.literal("calendar"), calendarId: receiptId, eventId: receiptId, operation: z.enum(["create", "update", "delete"]) }),
      z.strictObject({ family: z.literal("drive"), fileId: receiptId, operation: z.enum(["rename", "trash"]) }),
    ]),
  }),
]);
export type WorkspaceExecutionEffect = z.infer<typeof workspaceExecutionEffectSchema>;
