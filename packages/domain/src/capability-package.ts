// PENDING(2027-03-31) contrato C8 del plano, lo consume el cargador del aspecto A08: CapabilityPackage.
// CAPABILITY_PACKAGE_V1 (plano, contrato C8) - como llega una capacidad
// determinista desde un repo hijo (o skill de VM, o conector) al padre.
//
// Un paquete versionado exporta su manifiesto (contratos) y un ejecutor por
// cada capacidad. El padre valida el paquete, registra los contratos en el
// registro, la empresa los activa en su bundle y el runner gobernado los
// ejecuta (claim + PDP + aprobacion + recibo). El ejecutor es software
// determinista: no recibe credenciales del navegador ni decide permisos.
//
// Lo produce el aspecto A08; lo consumen A09, B06 y B08.
import { z } from "zod";
import { capabilityContractSchema, type CapabilityContract } from "./capability.ts";

export const capabilityPackageManifestSchema = z.strictObject({
  /** Nombre del paquete npm/tarball, p. ej. "@empresa/paquete". */
  packageName: z.string().min(1).max(200),
  version: z.string().min(1).max(80),
  /** Version de ESTE contrato de paquete. */
  contractVersion: z.literal(1),
  /** Repo hijo de origen (child-inventory) o "vm" / "connector:<nombre>". */
  origin: z.string().min(1).max(200),
  capabilities: z.array(capabilityContractSchema).min(1).max(200),
});
export type CapabilityPackageManifest = z.infer<typeof capabilityPackageManifestSchema>;

/** Contexto que el runner pasa al ejecutor; nunca incluye credenciales de usuario. */
export interface CapabilityExecutionContext {
  tenantId: string;
  /** Owner resolved by the governed runner; never supplied by tool input. */
  owner?: string;
  actorId: string;
  /** Clave de idempotencia del claim: el ejecutor debe respetarla con el proveedor. */
  idempotencyKey: string;
  signal: AbortSignal;
}

export interface CapabilityExecutionResult {
  output: unknown;
  /** Required positive confirmation for effects; absence is not evidence. */
  outcome?: "confirmed" | "accepted" | "unknown";
  /** Referencia del efecto en el sistema externo (id del registro creado...). */
  externalRef?: string;
}

export type CapabilityExecutor = (input: unknown, ctx: CapabilityExecutionContext) => Promise<CapabilityExecutionResult>;

export interface CapabilityPackage {
  manifest: CapabilityPackageManifest;
  executors: Readonly<Record<string, CapabilityExecutor>>;
}

/** Valida forma y coherencia: un ejecutor por capacidad y ninguno de sobra. */
export function validateCapabilityPackage(raw: { manifest: unknown; executors: unknown }): {
  manifest: CapabilityPackageManifest;
  capabilities: CapabilityContract[];
} {
  const manifest = capabilityPackageManifestSchema.parse(raw.manifest);
  const ids = manifest.capabilities.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error("CAPABILITY_PACKAGE_DUPLICATE_ID");
  const executors = raw.executors;
  if (!executors || typeof executors !== "object") throw new Error("CAPABILITY_PACKAGE_EXECUTORS_REQUIRED");
  const executorIds = Object.keys(executors);
  const missing = ids.filter((id) => {
    const descriptor = Object.getOwnPropertyDescriptor(executors, id);
    return !descriptor?.enumerable || typeof descriptor.value !== "function";
  });
  const extra = executorIds.filter((id) => !ids.includes(id));
  if (missing.length) throw new Error(`CAPABILITY_PACKAGE_EXECUTOR_MISSING: ${missing.join(", ")}`);
  if (extra.length) throw new Error(`CAPABILITY_PACKAGE_EXECUTOR_UNDECLARED: ${extra.join(", ")}`);
  return { manifest, capabilities: manifest.capabilities };
}
