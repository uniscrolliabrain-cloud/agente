import type { TransferAuthority } from "../ports.ts";
import { digest } from "../../cognition/v2/storage.ts";

/** Identical canonical digest primitive to the existing cognition runtime. */
export function transferProfileDigest(profile: unknown, professionalContext: unknown): string {
  return digest({ profile, professionalContext });
}

/** MT1 contract skeleton; deliberately cannot grant authority. */
export function createTransferAuthority(): TransferAuthority {
  return {
    async decide(_identity, _proposal) {
      throw new Error("NOT_IMPLEMENTED");
    },
  };
}
