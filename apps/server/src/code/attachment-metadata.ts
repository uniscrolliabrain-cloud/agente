import { z } from "zod";

export const codeAttachmentMetadata = z.strictObject({
  name: z.string().min(1).max(255).refine(name => !/[\\/\p{Cc}\p{Cf}]/u.test(name) && name !== "." && name !== ".."),
  mimeType: z.string().max(127).regex(/^[a-zA-Z0-9!#$&^_.+-]+\/[a-zA-Z0-9!#$&^_.+-]+$/),
  size: z.number().int().min(1).max(10 * 1024 * 1024),
});
export type CodeAttachmentMetadata = z.infer<typeof codeAttachmentMetadata>;

// Display metadata is not a filesystem path or a trusted instruction.
export function attachmentMetadata(input: CodeAttachmentMetadata): CodeAttachmentMetadata {
  return codeAttachmentMetadata.parse({
    name: input.name.normalize("NFC").replace(/[\\/\p{Cc}\p{Cf}]/gu, "_").slice(0,255),
    mimeType: input.mimeType.toLowerCase(),
    size: input.size,
  });
}
