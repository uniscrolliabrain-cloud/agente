import { z } from "zod";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

/** The model supplies references only. The parent resolves the approved rule
 * and authorized snapshot, and rechecks authorization before returning output.
 * No HTTP service, credentials, CRM or delivery operation is exposed here. */
export const marketingInputSchema = z.strictObject({
  snapshotRef: z.string().min(1).max(200),
  criteriaRef: z.string().min(1).max(200),
  revision: z.string().min(1).max(128),
});
export type MarketingInput = z.infer<typeof marketingInputSchema>;
export interface MarketingResolvedInput {
  tenantId: string;
  actorId: string;
  snapshotRef: string;
  criteriaRef: string;
  revision: string;
  payload: unknown;
}
export interface MarketingParentPort {
  resolve(ctx: CapabilityExecutionContext, input: MarketingInput): Promise<MarketingResolvedInput>;
  current(ctx: CapabilityExecutionContext, input: MarketingInput, resolved: MarketingResolvedInput): Promise<boolean>;
}
export interface MarketingSdkPort {
  segmentAuthorizedSnapshot(payload: unknown): unknown;
}
