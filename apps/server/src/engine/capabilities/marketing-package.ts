import { z } from "zod";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

/** The model supplies references only. The parent resolves the approved rule
 * and authorized snapshot, and rechecks authorization before returning output.
 * No HTTP service, credentials, CRM or delivery operation is exposed here. */
const inputSchema = z.strictObject({
  snapshotRef: z.string().min(1).max(200),
  criteriaRef: z.string().min(1).max(200),
  revision: z.string().min(1).max(128),
});
type Input = z.infer<typeof inputSchema>;
export interface MarketingResolvedInput {
  tenantId: string;
  actorId: string;
  snapshotRef: string;
  criteriaRef: string;
  revision: string;
  payload: unknown;
}
export interface MarketingParentPort {
  resolve(ctx: CapabilityExecutionContext, input: Input): Promise<MarketingResolvedInput>;
  current(ctx: CapabilityExecutionContext, input: Input, resolved: MarketingResolvedInput): Promise<boolean>;
}
export interface MarketingSdkPort {
  segmentAuthorizedSnapshot(payload: unknown): unknown;
}
export function createMarketingCapabilityPackage(sdk: MarketingSdkPort, parent: MarketingParentPort): CapabilityPackage {
  const id = "marketing_segment_audience";
  const contract = capabilityContractSchema.parse({
    id, version: "1.0.0", name: id, kind: "tool",
    description: "Segment an authorized parent snapshot using approved criteria, without delivery.",
    inputs: {schema: z.toJSONSchema(inputSchema)}, outputs: {},
    risk: "medium", sideEffects: [], idempotency: "idempotent",
    retryable: false, requiresApproval: true, tags: ["marketing", "child-repository"],
  });
  return {
    manifest: {packageName: "@agntia/sdk", version: "0.1.0", contractVersion: 1, origin: "agntia-marketing", capabilities: [contract]},
    executors: {[id]: async (raw, ctx) => {
      const input = inputSchema.parse(raw);
      ctx.signal.throwIfAborted();
      if (!ctx.idempotencyKey.trim()) throw Error("MARKETING_CLAIM_REQUIRED");
      const resolved = await parent.resolve(ctx, input);
      if (resolved.tenantId !== ctx.tenantId || resolved.actorId !== ctx.actorId ||
          resolved.snapshotRef !== input.snapshotRef || resolved.criteriaRef !== input.criteriaRef ||
          resolved.revision !== input.revision) throw Error("MARKETING_SCOPE_MISMATCH");
      if (!await parent.current(ctx, input, resolved)) throw Error("MARKETING_DENIED");
      ctx.signal.throwIfAborted();
      const payload = structuredClone(resolved.payload);
      const binding = z.object({snapshotRef: z.string(), criteriaRef: z.string(), revision: z.string()}).parse(payload);
      if (binding.snapshotRef !== input.snapshotRef || binding.criteriaRef !== input.criteriaRef || binding.revision !== input.revision)
        throw Error("MARKETING_PAYLOAD_BINDING_MISMATCH");
      const output = sdk.segmentAuthorizedSnapshot(payload);
      ctx.signal.throwIfAborted();
      if (!await parent.current(ctx, input, resolved)) throw Error("MARKETING_REVOKED");
      ctx.signal.throwIfAborted();
      if (Buffer.byteLength(JSON.stringify(output), "utf8") > 512 * 1024) throw Error("MARKETING_OUTPUT_BUDGET");
      return {outcome: "confirmed", output};
    }},
  };
}
