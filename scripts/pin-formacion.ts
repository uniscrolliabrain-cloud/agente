// Imprime el pin C8 del paquete nativo de Agntia Formacion.
// Uso: pnpm exec tsx scripts/pin-formacion.ts
import { createFormacionCapabilityPackage, FORMACION_PACKAGE_NAME } from "../apps/server/src/engine/capabilities/formacion-package.ts";
import { digest } from "../apps/server/src/engine/cognition/v2/storage.ts";

const pkg = createFormacionCapabilityPackage();
console.log(JSON.stringify({
  packageName: FORMACION_PACKAGE_NAME,
  version: pkg.manifest.version,
  origin: pkg.manifest.origin,
  manifestDigest: digest(pkg.manifest),
}));
