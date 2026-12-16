// C03 - lectura de hechos operativos para una pregunta del chat. Contrato:
// operationalFactsSchema en domain/circuito.ts. El runtime ya llama a `read` en
// cada turno, mete el resultado en el presupuesto de Fast y comprueba
// `assertCurrent` antes de entregar.
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { OperationalFacts } from "../../../../../../packages/domain/src/circuito.ts";
import type { TenantScopedStore } from "../../../db-tenant.ts";

export interface OperationalFactsPort {
  /** null: la pregunta no es operativa. Es el caso normal: debe ser barato y
   * no leer datos. Un error no rompe el turno: LAIA dice que no pudo consultarlo. */
  read(identity: CognitiveIdentity, question: string): Promise<{
    facts: OperationalFacts;
    /** Solo permisos vigentes. Se llama muchas veces por turno: sin relecturas pesadas. */
    assertCurrent(): Promise<void>;
  } | null>;
}
export interface OperationalFactsDeps { db: TenantScopedStore }
export function createOperationalFacts(_deps: OperationalFactsDeps): OperationalFactsPort {
  return { read: async () => null };
}
