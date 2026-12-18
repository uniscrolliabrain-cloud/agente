import { z } from "zod";

export const codeGitTarget = z.strictObject({
  repositoryId: z.string().regex(/^[0-9]{1,30}$/),
  branch: z.string().min(1).max(255),
  expectedHead: z.string().regex(/^[a-f0-9]{40}$/),
});
export type CodeGitTarget = z.infer<typeof codeGitTarget>;

const checkoutEvidence = z.strictObject({
  repositoryId: z.string().regex(/^[0-9]{1,30}$/),
  branch: z.string().min(1).max(255),
  head: z.string().regex(/^[a-f0-9]{40}$/),
  clean: z.boolean(),
});

// Evidence must come from the trusted checkout host, never from a task payload.
// This comparison alone neither authorizes a checkout nor reserves it.
export function assertCodeCheckoutIdentity(target: unknown, evidence: unknown): void {
  const t = codeGitTarget.parse(target);
  const e = checkoutEvidence.parse(evidence);
  if (t.repositoryId !== e.repositoryId || t.branch !== e.branch ||
      t.expectedHead !== e.head || !e.clean) {
    throw new Error("CODE_CHECKOUT_IDENTITY_MISMATCH");
  }
}
