// Imprime el pin C8 del paquete nativo de Agntia Gestoria.
// Uso: pnpm exec tsx scripts/pin-gestoria.ts
import { createGestoriaCapabilityPackage, GESTORIA_PACKAGE_NAME } from "../apps/server/src/engine/capabilities/gestoria-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

const pkg = createGestoriaCapabilityPackage({
  baseUrl: "https://gestoria.example",
  bindings: { "tenant-demo": { companyId: "0".repeat(32), serviceActorId: "viewer-demo", token: "synthetic-token-1234" } },
});
console.log(JSON.stringify({
  packageName: GESTORIA_PACKAGE_NAME,
  version: pkg.manifest.version,
  origin: pkg.manifest.origin,
  manifestDigest: digest(pkg.manifest),
}));
