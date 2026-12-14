import { z } from "zod";
import { calculate } from "@agntia-ventas/sales";
import { installCapabilityPackages } from "./package-tools.ts";
import type { CapabilityPackagePin, PackageArtifactVerifier } from "./package-loader.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import { digest } from "../cognition/v2/storage.ts";
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage, CapabilityExecutionContext } from "../../../../../packages/domain/src/capability-package.ts";

export const SALES_QUOTE_ID = "sales.quote.calculate";
const inputSchema = z.strictObject({ requestRef: z.string().trim().min(1).max(200), revision: z.string().min(1).max(200), snapshotDigest: z.string().regex(/^[a-f0-9]{64}$/) });
const scopeSchema = z.strictObject({
  tenantId: z.string().min(1), actorId: z.string().min(1),
  requestRef: z.string().min(1), revision: z.string().min(1),
  snapshot: z.unknown(),
});
type Scope = z.infer<typeof scopeSchema>;

/** Trusted host resolves an immutable approved snapshot; model input cannot supply prices or mandates. */
export interface SalesQuoteHostPort {
  resolve(ctx: CapabilityExecutionContext, requestRef: string): Promise<Scope>;
  current(ctx: CapabilityExecutionContext, scope: Scope): Promise<boolean>;
}
/** Bind the verified child artifact at composition time; never from model input. */
export interface SalesQuoteSdk {
  calculate(snapshot: unknown): Promise<unknown>;
}
export function createSalesCapabilityPackage(host: SalesQuoteHostPort, sdk: SalesQuoteSdk): CapabilityPackage {
  const contract = capabilityContractSchema.parse({
    id: SALES_QUOTE_ID, version: "1.0.0", name: "Calculate commercial quote",
    description: "Calculate a draft quotation using an authorized immutable enterprise snapshot.",
    kind: "tool", inputs: { schema: z.toJSONSchema(inputSchema) },
    risk: "medium", requiresApproval: true, idempotency: "idempotent", retryable: false,
    sideEffects: [], tags: ["sales", "child-repository", "draft-only"],
  });
  return {
    manifest: { packageName: "@agntia-ventas/sales", version: "0.1.0",
      origin: "agntia-ventas", contractVersion: 1, capabilities: [contract] },
    executors: {
      [SALES_QUOTE_ID]: async (raw, ctx) => {
        const { requestRef, revision, snapshotDigest } = inputSchema.parse(raw);
        ctx.signal.throwIfAborted();
        if (!ctx.idempotencyKey.trim()) throw Error("SALES_CLAIM_REQUIRED");
        const scope = scopeSchema.parse(structuredClone(await host.resolve(ctx, requestRef)));
        if (scope.tenantId !== ctx.tenantId || scope.actorId !== ctx.actorId || scope.requestRef !== requestRef || scope.snapshot == null || scope.revision !== revision || digest(scope.snapshot) !== snapshotDigest)
          throw Error("SALES_SCOPE_MISMATCH");
        const snapshot = z.object({tenantId:z.string()}).passthrough().parse(scope.snapshot);
        if (snapshot.tenantId !== ctx.tenantId) throw Error("SALES_SNAPSHOT_TENANT_MISMATCH");
        if (!await host.current(ctx, scope)) throw Error("SALES_SCOPE_DENIED");
        ctx.signal.throwIfAborted();
        if (digest(scope.snapshot) !== snapshotDigest) throw Error("SALES_SNAPSHOT_CHANGED");
        const output = await sdk.calculate(structuredClone(scope.snapshot));
        ctx.signal.throwIfAborted();
        if (!await host.current(ctx, scope)) throw Error("SALES_SCOPE_REVOKED");
        if (digest(scope.snapshot) !== snapshotDigest) throw Error("SALES_SNAPSHOT_CHANGED");
        if (output == null) throw Error("SALES_OUTPUT_MISSING");
        if (Buffer.byteLength(JSON.stringify(output), "utf8") > 512 * 1024) throw Error("SALES_OUTPUT_BUDGET");
        return { outcome: "confirmed", output };
      },
    },
  };
}

/** Install the vendored SDK, never a caller-selected substitute. Activation remains with tenant publication. */
export async function installSalesCapabilityPackage(
  target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pin: CapabilityPackagePin,
  host: SalesQuoteHostPort,
  verifyArtifact: PackageArtifactVerifier,
): Promise<string[]> {
  if (!pin.artifactDigest) throw Error("SALES_ARTIFACT_PIN_REQUIRED");
  const pkg = createSalesCapabilityPackage(host, { calculate });
  return installCapabilityPackages(target, [pin], [pkg], verifyArtifact);
}
