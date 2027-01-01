// A qué puente de Agntia Code se llama y con qué llave. Va aparte para que el Estudio no cargue el resto del espacio de juegos.
export type PuertaCode = { base: string; llave: string; /** Sin dibujo ni vídeo por IA en el Estudio. */ sinIa?: true; /** Para qué persona es, cuando el puente reparte entre varias. */ persona?: string } | "cerrada" | "sin_puente";
/** Lo que identifica a la app, y a la persona, ante el puente. */
export const llavePuente = (p: Exclude<PuertaCode, string>): Record<string, string> => ({ authorization: "Bearer " + p.llave, ...(p.persona ? { "x-persona": p.persona } : {}) });
