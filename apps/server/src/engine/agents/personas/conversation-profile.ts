import type { PersonaRegistry } from "./registry.ts";

/** Presentation only. Never a capability grant or an authenticated identity. */
export function conversationProfile(registry: Pick<PersonaRegistry, "get">, tenantId: string, personaId: string) {
  if (!tenantId || !personaId) throw Error("PERSONA_SCOPE_REQUIRED");
  const entry = registry.get(tenantId, personaId);
  if (!entry || !entry.activation.enabled || entry.persona.id !== personaId) return null;
  const p = entry.persona;
  return {
    schemaVersion: "1.0" as const,
    personaId: p.id,
    displayName: p.displayName,
    role: p.role,
    language: p.language,
    personality: { tone: p.personality.tone, formality: p.personality.formality,
      traits: [...p.personality.traits], quirks: [...p.personality.quirks] },
    authority: "none" as const,
  };
}
