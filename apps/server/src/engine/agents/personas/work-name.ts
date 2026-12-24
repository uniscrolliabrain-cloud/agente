import type { AgentPersona } from "../../../../../../packages/domain/src/agent-persona.ts";

// NOMBRE_DE_TRABAJO_V1 - cómo se llama a un profesional ya publicado. El fundador llama Gonzo a quien se publicó
// como Lucas. Es presentación: la identidad, su revisión, sus permisos y su historia son los mismos.
const RENAMED: Record<string, { was: string; now: string }> = { "agntia-lucas": { was: "Lucas", now: "Gonzo" } };

/** Si se publica una revisión con otro nombre, manda la publicación. */
export function withWorkName(persona: AgentPersona): AgentPersona {
  const change = RENAMED[persona.id];
  return change && persona.displayName === change.was ? { ...persona, displayName: change.now } : persona;
}
/** El nombre anterior sigue sirviendo para pedir que te pasen con esa persona. */
export const formerNames = (personaId: string): string[] => RENAMED[personaId] ? [RENAMED[personaId].was] : [];
