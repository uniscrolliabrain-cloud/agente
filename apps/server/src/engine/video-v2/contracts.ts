import { z } from "zod";

const id = z.string().regex(/^[a-f0-9]{32}$/);
export const videoIdentitySchema = z.strictObject({
  tenantId: z.string().min(1),
  actorId: z.string().min(1),
});
export type VideoIdentity = z.infer<typeof videoIdentitySchema>;
export const previewInputSchema = z.strictObject({
  projectRef: z.string().min(1).max(200),
  revision: z.number().int().nonnegative(),
});
export type PreviewInput = z.infer<typeof previewInputSchema>;
export const previewJobSchema = z.object({
  id, project_id: id,
  status: z.enum(["queued", "running", "done", "error", "cancelled", "unknown"]),
  revision: z.number().int().nonnegative(),
  mode: z.literal("preview"),
  outputs: z.array(z.object({name:z.string(),url:z.string(),srt:z.string().nullable()})),
});
export type PreviewJob = z.infer<typeof previewJobSchema>;
