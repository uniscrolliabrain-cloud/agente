// C10 - que documentos puede usar un profesional publicado. Contrato:
// professionalKnowledgeSchema en domain/circuito.ts. Tras cada turno con un
// profesional, el runtime prepara en segundo plano los fragmentos para el
// siguiente; nunca busca documentos dentro del turno de Fast.
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import type { ProfessionalKnowledge } from "../../../../../../packages/domain/src/circuito.ts";
import type { PersonaRegistry } from "../../agents/personas/registry.ts";
import type { RagService } from "../../rag.ts";
import type { Store } from "../../../db.ts";

export interface ProfessionalKnowledgePort {
  /** null: el profesional no tiene documentos autorizados. Se vuelve a llamar en cada lectura. */
  read(identity: CognitiveIdentity, personaId: string): Promise<ProfessionalKnowledge | null>;
}
export interface ProfessionalKnowledgeDeps { db: Store; personas: PersonaRegistry; rag: RagService }
export function createProfessionalKnowledge(_deps: ProfessionalKnowledgeDeps): ProfessionalKnowledgePort {
  return { read: async () => null };
}
