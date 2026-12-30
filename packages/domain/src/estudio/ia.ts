// ESTUDIO_IA_V1 - los modelos que dibujan y hacen vídeo, con lo que cuestan. El primero es el que sale puesto: el más barato.
export type ModeloImagen = "flux" | "muse" | "nano" | "gpt";
export type ModeloVideo = "grok" | "muse";
/** Precio en dólares, medido el 28-12-2026: por imagen de unos 1024 puntos y por segundo de vídeo. */
export const IMAGENES_IA: readonly { id: ModeloImagen; nombre: string; modelo: string; precio: number }[] = [
  { id: "flux", nombre: "Flux 3 Klein", modelo: "black-forest-labs/flux-3-image-klein", precio: 0.009 },
  { id: "muse", nombre: "Muse Image 2", modelo: "meta/muse-image-2", precio: 0.01 },
  { id: "nano", nombre: "Nano Banana 3", modelo: "google/gemini-nano-banana-3", precio: 0.037 },
  { id: "gpt", nombre: "GPT Image 2.6", modelo: "openai/gpt-image-2.6-flare", precio: 0.044 },
];
export const VIDEOS_IA: readonly { id: ModeloVideo; nombre: string; modelo: string; precio: number; calidad: string; min: number; max: number }[] = [
  { id: "grok", nombre: "Grok Imagine", modelo: "x-ai/grok-imagine-video-1.5-lite", precio: 0.03, calidad: "720p", min: 2, max: 15 },
  { id: "muse", nombre: "Muse Video 2", modelo: "meta/muse-video-2", precio: 0.08, calidad: "720p", min: 4, max: 15 },
];
/** MUSICA_IA_V1 - canciones enteras. Se cobra por canción, dure lo que dure; precio mirado el 30-12-2026. */
export const CANCION_IA = { nombre: "Lyria 4", modelo: "google/lyria-4", precio: 0.1 } as const;
export type Forma = "1:1" | "16:9" | "9:16";
export const formaDe = (ancho: number, alto: number): Forma => ancho / alto > 1.2 ? "16:9" : ancho / alto < 0.84 ? "9:16" : "1:1";
export const centimos = (usd: number) => `${(usd * 100).toLocaleString("es-ES", { maximumFractionDigits: 1 })} cént. de dólar`;
/** Lo más que se gasta en un día entre dibujos, vídeos y canciones. */
export const TOPE_DIA = 5;
/** Lo que el chat puede pedir por su cuenta: el dibujo más barato y clips cortos. */
export const SEGUNDOS_CHAT = 6;
