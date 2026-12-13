import { composeBehaviors } from "@agntia/motion";
import type { CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";
import { motionIdentitySchema, motionAssetSchema, type MotionAuthorization } from "./contracts.ts";

export const motionCompiler = { composeBehaviors };

export function createMotionAssetResolver(authorization: MotionAuthorization) {
  return async (ctx: CapabilityExecutionContext, assetId: string) => {
    ctx.signal.throwIfAborted();
    const identity = motionIdentitySchema.parse({tenantId:ctx.tenantId,actorId:ctx.actorId});
    const asset = motionAssetSchema.safeParse(await authorization.resolve(identity, assetId));
    ctx.signal.throwIfAborted();
    if (!asset.success || asset.data.tenantId !== identity.tenantId || asset.data.visualId !== assetId)
      throw Error("IAMOTION_ASSET_DENIED");
    return asset.data;
  };
}
