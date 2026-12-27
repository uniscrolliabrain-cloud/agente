// Paquete C8 nativo de Agntia Formacion: 11 capacidades deterministas de
// lectura y propuesta para el curso de reels (fichas, guion, aprendizaje,
// derechos y editor).
//
// No usa red ni configuracion de entorno: los datos son el catalogo generado
// desde agntia-formacion y la logica es pura (formacion-core.ts, copia
// identica del repo hijo). El host fija el pin; el runner gobernado aporta
// tenant, actor, claim y senal. Nada se publica, se sube, se envia, se firma
// ni se emite certificado.
import { capabilityContractSchema } from "../../../../../packages/domain/src/capability.ts";
import type { CapabilityPackage } from "../../../../../packages/domain/src/capability-package.ts";
import type { CapabilityRegistry } from "./registry.ts";
import type { ToolExecutor } from "../execution/tool-executors.ts";
import type { CapabilityPackagePin } from "./package-loader.ts";
import { installCapabilityPackages } from "./package-tools.ts";
import { createFormacionPackage, FORM_PACKAGE } from "./formacion-core.ts";
import { FORMACION_CATALOG_DIGEST, FORMACION_CATALOG_VERSION, FORMACION_FICHAS } from "./formacion-catalog.generated.ts";

export const FORMACION_PACKAGE_NAME = FORM_PACKAGE.packageName;
export { FORMACION_CATALOG_DIGEST, FORMACION_CATALOG_VERSION };

function fail(code: string): never { throw Error(code); }

/** Composicion pura; no instala, no concede permisos y no hace red. */
export function createFormacionCapabilityPackage(): CapabilityPackage {
  const raw = createFormacionPackage(FORMACION_FICHAS);
  const capabilities = raw.manifest.capabilities.map((contract) => capabilityContractSchema.parse(contract));
  return {
    manifest: {
      packageName: FORM_PACKAGE.packageName,
      version: FORM_PACKAGE.version,
      contractVersion: 1 as const,
      origin: FORM_PACKAGE.origin,
      capabilities,
    },
    executors: raw.executors,
  };
}

/** Instalador nativo: solo acepta su propia identidad de pin, sin artifactDigest. */
export async function installFormacionCapabilityPackage(
  target: { registry: CapabilityRegistry; executors: Map<string, ToolExecutor> },
  pin: CapabilityPackagePin,
): Promise<string[]> {
  if (pin.packageName !== FORM_PACKAGE.packageName || pin.version !== FORM_PACKAGE.version ||
      pin.origin !== FORM_PACKAGE.origin) fail("FORMACION_PIN_IDENTITY_MISMATCH");
  if (pin.artifactDigest !== undefined) fail("FORMACION_NATIVE_ARTIFACT_UNSUPPORTED");
  return installCapabilityPackages(target, [pin], [createFormacionCapabilityPackage()]);
}
