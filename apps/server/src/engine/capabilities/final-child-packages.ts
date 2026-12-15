import type { ApprovedBrandSnapshotReader } from "@agntia-branding/domain";
import type { AuthorizedSnapshotReader, MarketingReadHost } from "@agntia/marketing-sdk";
import type { MotionPackageHost } from "@agntia/motion";
import type { RedesPackagePorts } from "agntia-redes";
import { validateCapabilityPackage, type CapabilityExecutionContext, type CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { ChildCapabilityPorts } from "../../capability-installations.ts";
import { digest } from "../cognition/v2/storage.ts";
import { configuredMotionAuthorization, createMotionAssetResolver } from "../iamotion-v2/sdk-adapter.ts";
import { securityIdentitySchema } from "../security-v2/contracts.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import { verifyVendoredRelease } from "./vendored-release.ts";

// Clientes ships JavaScript without declaration files. The host can only supply
// the existing child PgStore port and the child's authorization callbacks.
export interface ClientesPgPorts {
  store: { withTenant<T>(tenantId: string, work: (tx: unknown) => Promise<T>): Promise<T> };
  authority: { authorizeCaseRead: (ctx: CapabilityExecutionContext, caseId: string) => Promise<boolean>; opening?: unknown };
}

export interface FinalChildHostPorts {
  motion?: MotionPackageHost;
  clientesPg?: ClientesPgPorts;
  brandingSnapshot?: ApprovedBrandSnapshotReader;
  marketingC8?: { snapshots: AuthorizedSnapshotReader; reads: MarketingReadHost };
  redesC8?: RedesPackagePorts;
}

const unavailable = (): never => { throw Object.assign(Error("CHILD_TRUSTED_HOST_PORT_UNAVAILABLE"), { outcome: "rejected_before_dispatch" }); };
const clientesEntry = "agntia-clientes/capability-package";

export const childReleaseArchives = {
  "@agntia/ciberseguridad": "agntia-ciberseguridad-0.1.0-alpha.4.tgz",
  "@agntia/motion": "agntia-motion-0.0.1-alpha.1.tgz",
  "agntia-clientes": "agntia-clientes-0.1.0.tgz",
  "@agntia-branding/domain": "agntia-branding-domain-0.1.0.tgz",
  "@agntia/marketing-sdk": "agntia-marketing-sdk-0.1.0.tgz",
  "agntia-redes": "agntia-redes-0.1.0.tgz",
} as const;
export type FinalChildName = keyof typeof childReleaseArchives;

function configuredMotionHost(): MotionPackageHost {
  const resolve = createMotionAssetResolver(configuredMotionAuthorization(process.env.IAMOTION_ASSET_GRANTS));
  const resolveAsset: MotionPackageHost["resolveAsset"] = async (ctx, assetId) => {
    const asset = await resolve(ctx, assetId);
    return { ...asset, actorId: ctx.actorId, revision: digest(asset) };
  };
  return {
    resolveAsset,
    async current(ctx, asset) { return digest(await resolveAsset(ctx, asset.visualId)) === digest(asset); },
    resolveVisual: unavailable,
    currentVisual: unavailable,
  };
}

export async function createFinalChildPackage(name: FinalChildName, ports: ChildCapabilityPorts, forPin = false): Promise<CapabilityPackage> {
  switch (name) {
    case "@agntia/ciberseguridad": {
      const { createCyberCapabilityPackage } = await import("@agntia/ciberseguridad/capability-package");
      const cyber = ports.cyber;
      return createCyberCapabilityPackage({ async read(ctx, capability) {
        if (!cyber) return unavailable();
        ctx.signal.throwIfAborted();
        const owner = (ctx as Partial<CapabilityExecutionContext>).owner;
        if (!owner) throw Object.assign(Error("SECURITY_OWNER_REQUIRED"), { outcome: "rejected_before_dispatch" });
        const identity = securityIdentitySchema.parse(await cyber.resolveIdentity({ ...ctx, owner }));
        if (identity.tenantId !== ctx.tenantId || identity.actorId !== ctx.actorId)
          throw Object.assign(Error("SECURITY_IDENTITY_MISMATCH"), { outcome: "rejected_before_dispatch" });
        ctx.signal.throwIfAborted();
        return cyber.bridge.read(identity, { capability });
      }});
    }
    case "@agntia/motion": {
      const { createIAMotionCapabilityPackage } = await import("@agntia/motion");
      return createIAMotionCapabilityPackage(ports.motion ?? (forPin ? {
        resolveAsset: unavailable, current: unavailable, resolveVisual: unavailable, currentVisual: unavailable,
      } : configuredMotionHost()));
    }
    case "agntia-clientes": {
      const { createClientesPgCapabilityPackage, createClientesCapabilityPackage } = await import(clientesEntry) as {
        createClientesPgCapabilityPackage: (store: ClientesPgPorts["store"], authority: ClientesPgPorts["authority"]) => CapabilityPackage;
        createClientesCapabilityPackage: (reader: { resolve: typeof unavailable }, opening?: { prepare: typeof unavailable; open: typeof unavailable; reconcile: typeof unavailable }) => CapabilityPackage;
      };
      if (forPin) return createClientesCapabilityPackage({ resolve: unavailable }, { prepare: unavailable, open: unavailable, reconcile: unavailable });
      if (!ports.clientesPg) throw Error("CLIENTES_PG_TRUSTED_HOST_REQUIRED");
      return createClientesPgCapabilityPackage(ports.clientesPg.store, ports.clientesPg.authority);
    }
    case "@agntia-branding/domain": {
      const { createBrandingCapabilityPackage } = await import("@agntia-branding/domain");
      if (!forPin && !ports.brandingSnapshot) throw Error("BRANDING_APPROVED_SNAPSHOT_REQUIRED");
      return createBrandingCapabilityPackage(ports.brandingSnapshot ?? unavailable);
    }
    case "@agntia/marketing-sdk": {
      const { createMarketingCapabilityPackage } = await import("@agntia/marketing-sdk");
      if (!forPin && !ports.marketingC8) throw Error("MARKETING_C8_TRUSTED_HOST_REQUIRED");
      const raw = createMarketingCapabilityPackage(ports.marketingC8?.snapshots ?? { resolveAuthorizedSnapshot: unavailable },
        ports.marketingC8?.reads ?? { resolveClient: unavailable });
      // Preserve the parent's existing review requirement while using the child's
      // aggregate result and its native read executors.
      return { ...raw, manifest: { ...raw.manifest, capabilities: raw.manifest.capabilities.map((row) =>
        row.id === "marketing_segment_audience" ? { ...row, version: "1.1.0", requiresApproval: true } : row) } };
    }
    case "agntia-redes": {
      const { createRedesC8Package } = await import("agntia-redes");
      if (!forPin && !ports.redesC8) throw Error("REDES_C8_TRUSTED_HOST_REQUIRED");
      const raw = createRedesC8Package(ports.redesC8 ?? {
        resolveHealth: unavailable, currentHealth: unavailable, resolvePreparation: unavailable, currentPreparation: unavailable,
      });
      return { manifest: validateCapabilityPackage(raw).manifest, executors: raw.executors };
    }
  }
}

/** These pins select exact vetted code. Without an authorized data port, the
 * corresponding operation denies, or the package refuses composition. */
export async function installFinalChildPackage(target: Parameters<typeof installCapabilityPackages>[0] & ChildCapabilityPorts,
  name: FinalChildName, pin: CapabilityPackagePin): Promise<string[]> {
  const artifact = verifyVendoredRelease(name, `dogfooding-02/${childReleaseArchives[name]}`, pin.artifactDigest,
    name === "agntia-clientes" ? clientesEntry : name);
  if (name === "@agntia-branding/domain")
    verifyVendoredRelease("@agntia-branding/contracts", "dogfooding-02/agntia-branding-contracts-0.1.0.tgz",
      "c86e81bcefcafe38816e256a23d06466d555decb56b7f8b8472da1c496b0ab8c");
  if (name === "@agntia/marketing-sdk")
    verifyVendoredRelease("@agntia/marketing-contracts", "dogfooding-02/agntia-marketing-contracts-0.1.0.tgz",
      "e49aa02fe5a32e1cf87886446c20759d87c75d22c6141841fe81d77e33ad0503");
  const pkg = await createFinalChildPackage(name, target);
  return installCapabilityPackages(target, [pin], [pkg], (candidate) => candidate === pkg ? artifact : undefined);
}
