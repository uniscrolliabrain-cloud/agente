// CALLS_V1 - voz de partida de cada profesional de AgntiaPro. Son voces publicas de
// ElevenLabs, una distinta por persona; lo que se elija en Ajustes manda. LAIA no esta
// aqui: la suya viene de ELEVENLABS_VOICE_ID.
export const STARTING_VOICES: Readonly<Record<string, { id: string; name: string }>> = {
  "agntia-marcos": { id: "DdKbXdRlBmj7Ty7N0FVr", name: "Juanjo Relatos" },
  "agntia-ana-publicista": { id: "eZxqQzb5CuYo3Kl6EXfZ", name: "Sofia" },
  "agntia-carla": { id: "GB7fZx4ubHWxbBE05abF", name: "Marina" },
  "agntia-pedro": { id: "y2LYi48sSxgK0hpAS0Io", name: "Alexandersen" },
  "agntia-antonio": { id: "JBFqnCBsd6RMkjVDRZzb", name: "George" },
  "agntia-juan-gestoria": { id: "cjVigY5qzO86Huf0OWal", name: "Eric" },
  "agntia-lucas": { id: "bIHbv24MWmeRgasZH58o", name: "Will" },
};

/** ASISTENTE_VOZ_V1 - Claude y Codex no son profesionales: solo tienen voz, para leer lo que contestan en el terminal. */
export const TOOL_SPEAKERS = [
  { key: "claude", name: "Claude", role: "Terminal de Agntia Code", voice: { id: "onwK4e9ZLuTAKqWW03F9", name: "Daniel" } },
  { key: "codex", name: "Codex", role: "Terminal de Agntia Code", voice: { id: "nPczCjzI2devNBz1zQrb", name: "Brian" } },
] as const;

/** SIMLI_V1 - cara de muestra de Simli, la que propone su guia. */
export const SIMLI_RUBY = { id: "8ef039c1-06d7-4ea7-b01c-6b620c755a92", name: "Ruby · Simli" };

/** Caras creadas en la cuenta de Anam de AgntiaPro. Sin su llave el identificador no sirve; las demás se eligen en Ajustes. */
export const STARTING_FACES: Readonly<Record<string, { id: string; name: string }>> = {
  "agntia-laia": { id: "7f6ae7ad-cf1f-4aa0-b0d3-8e159ca90175", name: "Laia" },
  "agntia-marcos": { id: "1d465a4a-0c92-4187-b57b-2dd4b05af887", name: "Marcos" },
};
