// C11 - politicas de salida hacia JEV a partir del consentimiento de cada
// empresa. Contrato: jevConsentSchema en domain/circuito.ts. Apagado por
// defecto: tener una clave en el entorno nunca equivale a consentimiento.
import type { Store } from "../../../db.ts";
import type { JevEgressPolicy } from "./jev-egress.ts";

/** undefined: JEV no se compone y Slow clasifica con sus reglas locales. */
export async function loadJevEgressPolicies(_db: Store, _tenants: ReadonlySet<string>,
  _env: NodeJS.ProcessEnv = process.env): Promise<ReadonlyMap<string, JevEgressPolicy> | undefined> {
  return undefined;
}
