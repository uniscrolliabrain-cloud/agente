// CODE capability admission: validation only, never execution authority.
import { z } from "zod";
import { capabilityContractSchema } from "./capability.ts";

export const codeCapabilityContractSchema = capabilityContractSchema.extend({
  version: z.string().min(1).max(50),
  risk: capabilityContractSchema.shape.risk.removeDefault(),
  idempotency: capabilityContractSchema.shape.idempotency.removeDefault(),
  requiresApproval: z.boolean(),
  retryable: z.boolean(),
  sideEffects: capabilityContractSchema.shape.sideEffects.removeDefault().min(1),
  permissions: capabilityContractSchema.shape.permissions.removeDefault().min(1),
}).superRefine((contract, ctx) => {
  const writes = contract.sideEffects.some(effect => effect.kind !== "read");
  if (writes && !contract.requiresApproval) {
    ctx.addIssue({code: "custom", path: ["requiresApproval"], message: "CODE effects require explicit approval"});
  }
  if (writes && contract.risk === "low") {
    ctx.addIssue({code: "custom", path: ["risk"], message: "CODE writes require explicit elevated risk"});
  }
  if (contract.retryable && contract.idempotency !== "idempotent") {
    ctx.addIssue({code: "custom", path: ["retryable"], message: "Non-idempotent operations cannot be retried automatically"});
  }
});
export type CodeCapabilityContract = z.infer<typeof codeCapabilityContractSchema>;
