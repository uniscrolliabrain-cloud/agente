import { z } from "zod";
export const motionIdentitySchema = z.strictObject({
  tenantId: z.string().min(1).max(200),
  actorId: z.string().min(1).max(200),
});
export const motionAssetSchema = z.strictObject({
  tenantId: z.string().min(1).max(200),
  visualId: z.string().regex(/^v_[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/),
  partIds: z.array(z.string().min(1).max(192)).max(256),
  properties: z.array(z.enum(["translateX","translateY","translateZ","rotateX","rotateY","rotateZ","scale","opacity"])).min(1).max(8),
  maxDurationMs: z.number().int().min(100).max(60000),
});
export type MotionIdentity = z.infer<typeof motionIdentitySchema>;
export interface MotionAuthorization {
  resolve(identity: MotionIdentity, assetId: string): Promise<unknown>;
}
