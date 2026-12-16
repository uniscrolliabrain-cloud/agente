import { z } from "zod";
import { composeBehaviors } from "@agntia/motion";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import { motionIdentitySchema, motionAssetSchema, type MotionAuthorization } from "./contracts.ts";

export const motionCompiler = { composeBehaviors };

export function createMotionAssetResolver(authorization: MotionAuthorization) {
  return async (ctx: Pick<CapabilityExecutionContext, "tenantId" | "actorId" | "signal">, assetId: string) => {
    ctx.signal.throwIfAborted();
    const identity = motionIdentitySchema.parse({tenantId:ctx.tenantId,actorId:ctx.actorId});
    const asset = motionAssetSchema.safeParse(await authorization.resolve(identity, assetId));
    ctx.signal.throwIfAborted();
    if (!asset.success || asset.data.tenantId !== identity.tenantId || asset.data.visualId !== assetId)
      throw Error("IAMOTION_ASSET_DENIED");
    return asset.data;
  };
}

/** An explicit deployment-owned asset catalog. No model-supplied grants.
 * Each record is bound to an existing actor and tenant; runtime authorization
 * remains mandatory, and absent grants deny access. */
export function configuredMotionAuthorization(raw: string | undefined): MotionAuthorization {
  if (!raw) return {resolve: async () => undefined};
  if (raw.length > 65536) throw Error("IAMOTION_ASSET_CONFIG_TOO_LARGE");
  const entries = z.array(z.strictObject({identity:motionIdentitySchema, asset:motionAssetSchema})).max(100).parse(JSON.parse(raw));
  const grants = new Map<string, z.infer<typeof motionAssetSchema>>();
  for (const {identity,asset} of entries) {
    if (identity.tenantId !== asset.tenantId) throw Error("IAMOTION_ASSET_CONFIG_TENANT");
    const key = JSON.stringify([identity.tenantId,identity.actorId,asset.visualId]);
    if (grants.has(key)) throw Error("IAMOTION_ASSET_CONFIG_DUPLICATE");
    grants.set(key,asset);
  }
  return {resolve: async (identity,assetId) => grants.get(JSON.stringify([identity.tenantId,identity.actorId,assetId]))};
}
