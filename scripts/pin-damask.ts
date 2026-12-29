// Imprime el pin C8 del paquete nativo de Agntia Damask.
// Uso: pnpm exec tsx scripts/pin-damask.ts
import { createDamaskCapabilityPackage, DAMASK_PACKAGE_NAME } from "../apps/server/src/engine/capabilities/damask-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

const pkg = createDamaskCapabilityPackage({
  baseUrl: "https://damask.example",
  bindings: { "tenant-demo": { workspaceId: "workspace-demo", serviceUserId: "user-demo", token: "synthetic-token-1234", role: "viewer" } },
});
console.log(JSON.stringify({
  packageName: DAMASK_PACKAGE_NAME,
  version: pkg.manifest.version,
  origin: pkg.manifest.origin,
  manifestDigest: digest(pkg.manifest),
}));
