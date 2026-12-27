// CALLS_V1 - voz de partida de cada profesional de AgntiaPro. Son voces propias, hechas en este servidor
// (infra/servidor/voz), una distinta por persona; lo que se elija en Ajustes manda.
export interface OwnVoice { id: string; name: string; provider: "own" }
const own = (id: string, name: string): OwnVoice => ({ id, name, provider: "own" });
/** LAIA y quien no tenga otra. */
export const HOME_VOICE = own("lola", "Lola");
export const STARTING_VOICES: Readonly<Record<string, OwnVoice>> = {
  "agntia-marcos": own("paul", "Paul"), "agntia-ana-publicista": own("eve", "Eve"), "agntia-carla": own("vera", "Vera"), "agntia-pedro": own("giovanni", "Giovanni"),
  "agntia-antonio": own("george", "George"), "agntia-juan-gestoria": own("charles", "Charles"), "agntia-lucas": own("marius", "Marius"),
};

/** ASISTENTE_VOZ_V1 - Claude y Codex no son profesionales: solo tienen voz, para leer lo que contestan en el terminal. */
export const TOOL_SPEAKERS = [
  { key: "claude", name: "Claude", role: "Terminal de Agntia Code", voice: own("michael", "Michael") },
  { key: "codex", name: "Codex", role: "Terminal de Agntia Code", voice: own("peter_yearsley", "Peter") },
] as const;

/** SIMLI_V1 - cara de muestra de Simli, la que propone su guia. */
export const SIMLI_RUBY = { id: "8ef039c1-06d7-4ea7-b01c-6b620c755a92", name: "Ruby · Simli" };

/** Caras creadas en la cuenta de Anam de AgntiaPro. Sin su llave el identificador no sirve; las demás se eligen en Ajustes. */
export const STARTING_FACES: Readonly<Record<string, { id: string; name: string }>> = {
  "agntia-laia": { id: "7f6ae7ad-cf1f-4aa0-b0d3-8e159ca90175", name: "Laia" },
  "agntia-marcos": { id: "1d465a4a-0c92-4187-b57b-2dd4b05af887", name: "Marcos" },
};
