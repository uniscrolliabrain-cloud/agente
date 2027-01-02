// GRAN_MUNDO_V2 - inteligencia sonora: qué suena con cada cosa y con cada sitio, y la librería de efectos.
// Todo es dato puro: los sonidos se fabrican con ondas en `sound.ts` (sin archivos de audio de otros).
import { txt } from "../../../i18n";
export type SoundCategory = "pasos" | "agua" | "naturaleza" | "objetos" | "magia" | "logros";
/** Cómo se fabrica un sonido: un tono que sube o baja, ruido filtrado o una pequeña melodía. */
export interface SoundRecipe { wave?: OscillatorType; f0?: number; f1?: number; dur: number; gain: number; noise?: boolean; q?: number; notes?: number[]; gap?: number; }
export interface SoundDef { id: string; nombre: string; categoria: SoundCategory; descripcion: string; receta: SoundRecipe }

export const SOUND_LIBRARY: readonly SoundDef[] = [
  { id: "paso-cesped", nombre: txt("Paso en hierba"), categoria: "pasos", descripcion: txt("Pisada suave sobre el prado"), receta: { noise: true, f0: 950, f1: 500, q: 0.7, dur: 0.09, gain: 0.06 } },
  { id: "paso-arena", nombre: txt("Paso en arena"), categoria: "pasos", descripcion: txt("Pisada seca en la playa"), receta: { noise: true, f0: 2200, f1: 1400, q: 0.6, dur: 0.08, gain: 0.05 } },
  { id: "paso-madera", nombre: txt("Paso en madera"), categoria: "pasos", descripcion: txt("Tabla del muelle"), receta: { wave: "triangle", f0: 160, f1: 95, dur: 0.09, gain: 0.08 } },
  { id: "paso-piedra", nombre: txt("Paso en piedra"), categoria: "pasos", descripcion: txt("Pisada en la montaña"), receta: { noise: true, f0: 650, f1: 380, q: 1.4, dur: 0.07, gain: 0.055 } },
  { id: "paso-agua", nombre: txt("Paso en el agua"), categoria: "agua", descripcion: txt("Chapoteo al vadear"), receta: { noise: true, f0: 700, f1: 350, q: 0.8, dur: 0.16, gain: 0.08 } },
  { id: "salto", nombre: txt("Salto"), categoria: "pasos", descripcion: txt("Impulso al saltar"), receta: { wave: "sine", f0: 280, f1: 540, dur: 0.18, gain: 0.18 } },
  { id: "aterrizaje", nombre: txt("Aterrizaje"), categoria: "pasos", descripcion: txt("Golpe blando al caer"), receta: { noise: true, f0: 220, f1: 90, q: 0.6, dur: 0.16, gain: 0.14 } },
  { id: "salpicadura", nombre: txt("Salpicadura"), categoria: "agua", descripcion: txt("Tirarse al lago"), receta: { noise: true, f0: 800, f1: 1500, q: 0.7, dur: 0.36, gain: 0.26 } },
  { id: "remo", nombre: txt("Remo"), categoria: "agua", descripcion: txt("La barca al navegar"), receta: { noise: true, f0: 320, f1: 180, q: 0.9, dur: 0.42, gain: 0.14 } },
  { id: "lago", nombre: txt("Orilla del lago"), categoria: "agua", descripcion: txt("Agua mansa en la orilla"), receta: { noise: true, f0: 380, f1: 260, q: 0.5, dur: 1.4, gain: 0.09 } },
  { id: "tala", nombre: txt("Cortar árbol"), categoria: "naturaleza", descripcion: txt("Tronco que cruje y cae"), receta: { noise: true, f0: 260, f1: 110, q: 1.1, dur: 0.3, gain: 0.28 } },
  { id: "coger-seta", nombre: txt("Coger seta"), categoria: "naturaleza", descripcion: txt("Chasquido blandito"), receta: { wave: "sine", f0: 520, f1: 800, dur: 0.16, gain: 0.2 } },
  { id: "coger-flor", nombre: txt("Coger flor"), categoria: "naturaleza", descripcion: txt("Tintineo al arrancar una flor"), receta: { wave: "sine", notes: [660, 880], gap: 0.09, dur: 0.12, gain: 0.18 } },
  { id: "coger-concha", nombre: txt("Coger concha"), categoria: "naturaleza", descripcion: txt("Campanilla de concha"), receta: { wave: "sine", notes: [880, 1320], gap: 0.08, dur: 0.1, gain: 0.16 } },
  { id: "rebote", nombre: txt("Seta que rebota"), categoria: "magia", descripcion: txt("Boing al caer encima"), receta: { wave: "sine", f0: 180, f1: 680, dur: 0.3, gain: 0.28 } },
  { id: "tirolina", nombre: txt("Tirolina"), categoria: "objetos", descripcion: txt("El cable corriendo"), receta: { noise: true, f0: 420, f1: 1100, q: 2.5, dur: 0.6, gain: 0.15 } },
  { id: "trepar", nombre: txt("Trepar"), categoria: "pasos", descripcion: txt("Manos en el tronco"), receta: { noise: true, f0: 500, f1: 640, q: 1.2, dur: 0.12, gain: 0.12 } },
  { id: "luz", nombre: txt("Planta de luz"), categoria: "magia", descripcion: txt("Destello al encenderse"), receta: { wave: "sine", notes: [880, 1320, 1760], gap: 0.07, dur: 0.12, gain: 0.15 } },
  { id: "pajaro", nombre: txt("Pájaro"), categoria: "naturaleza", descripcion: txt("Pío entre los árboles"), receta: { wave: "sine", notes: [1400, 1900, 1600, 2200], gap: 0.09, dur: 0.1, gain: 0.1 } },
  { id: "grillo", nombre: txt("Grillo"), categoria: "naturaleza", descripcion: txt("Canto de la noche"), receta: { wave: "square", notes: [3000, 3000, 3000], gap: 0.09, dur: 0.035, gain: 0.05 } },
  { id: "viento", nombre: txt("Viento"), categoria: "naturaleza", descripcion: txt("Aire en el prado"), receta: { noise: true, f0: 280, f1: 180, q: 0.5, dur: 1.2, gain: 0.08 } },
  { id: "bosque", nombre: txt("Bosque mágico"), categoria: "naturaleza", descripcion: txt("Susurro de hojas"), receta: { noise: true, f0: 1100, f1: 800, q: 0.8, dur: 1.2, gain: 0.07 } },
  { id: "cofre", nombre: txt("Cofre"), categoria: "logros", descripcion: txt("Se abre un cofre"), receta: { wave: "triangle", notes: [523, 659, 784, 1046], gap: 0.1, dur: 0.16, gain: 0.22 } },
  { id: "logro", nombre: txt("¡Misión cumplida!"), categoria: "logros", descripcion: txt("Melodía al terminar una misión"), receta: { wave: "triangle", notes: [523, 659, 784, 1046, 1318], gap: 0.11, dur: 0.2, gain: 0.24 } },
  { id: "brillo", nombre: txt("Brillo mágico"), categoria: "magia", descripcion: txt("Chispas de un personaje MCP"), receta: { wave: "sine", notes: [1200, 1600, 2000], gap: 0.05, dur: 0.09, gain: 0.14 } },
  { id: "aura-carga", nombre: txt("Aura que carga"), categoria: "magia", descripcion: txt("La energía sube antes de teletransportarte"), receta: { wave: "sawtooth", f0: 90, f1: 760, dur: 0.42, gain: 0.13 } },
  { id: "aura-estalla", nombre: txt("Explosión de aura"), categoria: "magia", descripcion: txt("El golpe de aire al aparecer en otro sitio"), receta: { noise: true, f0: 900, f1: 55, q: 0.6, dur: 0.95, gain: 0.4 } },
  { id: "rugido", nombre: txt("Rugido"), categoria: "naturaleza", descripcion: txt("Un dragón o un tiranosaurio de cerca"), receta: { wave: "sawtooth", f0: 130, f1: 48, dur: 0.95, gain: 0.26 } },
  { id: "trompeta", nombre: txt("Trompa de elefante"), categoria: "naturaleza", descripcion: txt("Barrito alegre"), receta: { wave: "sawtooth", f0: 340, f1: 620, dur: 0.6, gain: 0.13 } },
  { id: "graznido", nombre: txt("Llamada de ave"), categoria: "naturaleza", descripcion: txt("Águila, guacamayo o pteranodon"), receta: { wave: "square", notes: [1250, 980, 760], gap: 0.12, dur: 0.14, gain: 0.07 } },
  { id: "relincho", nombre: txt("Relincho"), categoria: "naturaleza", descripcion: txt("Un corcel que saluda"), receta: { wave: "sawtooth", notes: [900, 780, 860, 640, 700, 480], gap: 0.09, dur: 0.12, gain: 0.08 } },
  { id: "canto-hondo", nombre: txt("Canto hondo"), categoria: "agua", descripcion: txt("La llamada de las criaturas grandes y tranquilas"), receta: { wave: "sine", f0: 210, f1: 95, dur: 1.4, gain: 0.26 } },
  { id: "burbuja", nombre: txt("Burbuja"), categoria: "agua", descripcion: txt("Burbujas bajo el agua"), receta: { wave: "sine", f0: 420, f1: 920, dur: 0.13, gain: 0.14 } },
];
export const soundDef = (id: string): SoundDef | undefined => SOUND_LIBRARY.find((s) => s.id === id);

/** Dónde está el jugador (texto de `whereAt`) y a qué hora: qué sonido de fondo toca. */
export type AmbientId = "prado" | "lago" | "bosque" | "isla" | "montana" | "noche";
export interface AmbientTheme { id: AmbientId; nombre: string; root: number; scale: readonly number[]; tempo: number; wave: OscillatorType; pad: number; natural: readonly string[] }
export const AMBIENT_THEMES: readonly AmbientTheme[] = [
  { id: "prado", nombre: txt("Prado al sol"), root: 196, scale: [0, 2, 4, 7, 9, 12, 14, 16], tempo: 620, wave: "sine", pad: 0.05, natural: ["pajaro", "viento"] },
  { id: "lago", nombre: txt("El lago"), root: 174.6, scale: [0, 3, 5, 7, 10, 12, 15], tempo: 780, wave: "sine", pad: 0.055, natural: ["lago", "pajaro"] },
  { id: "bosque", nombre: txt("Bosque mágico"), root: 220, scale: [0, 2, 3, 7, 8, 12, 14, 15], tempo: 700, wave: "triangle", pad: 0.05, natural: ["bosque", "pajaro"] },
  { id: "isla", nombre: txt("Isla del lago"), root: 246.9, scale: [0, 2, 4, 6, 7, 11, 12, 14], tempo: 560, wave: "sine", pad: 0.05, natural: ["bosque", "pajaro"] },
  { id: "montana", nombre: txt("Montaña"), root: 146.8, scale: [0, 2, 5, 7, 9, 12], tempo: 860, wave: "triangle", pad: 0.045, natural: ["viento"] },
  { id: "noche", nombre: txt("Noche"), root: 130.8, scale: [0, 3, 5, 7, 10, 12, 15], tempo: 900, wave: "sine", pad: 0.05, natural: ["grillo", "viento"] },
];
export const ambientTheme = (id: AmbientId): AmbientTheme => AMBIENT_THEMES.find((t) => t.id === id) ?? AMBIENT_THEMES[0]!;
/** El sitio y la hora mandan: de noche suena la noche; si no, el prado, el lago o el bosque. */
export function ambientFor(heading: string, hour = 12): AmbientId {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 21 || h < 7) return "noche";
  if (/navegando|nadando|muelle|sailing|swimming|pier|navigu|nage|ponton/i.test(heading)) return "lago";
  if (/bosque|forest|for[eê]t/i.test(heading)) return "bosque";
  if (/\bisla|island|[iî]le\b/i.test(heading)) return "isla";
  if (/monta|mountain/i.test(heading)) return "montana";
  return "prado";
}

/** Un evento del juego y el sonido de la librería que le toca. La «inteligencia» es esta tabla. */
export type GameSoundEvent =
  | { type: "paso"; surface: string } | { type: "salto" } | { type: "aterrizaje" } | { type: "agua" } | { type: "barco" } | { type: "remo" }
  | { type: "coger"; kind: string } | { type: "rebote" } | { type: "tirolina" } | { type: "trepar" } | { type: "luz" }
  | { type: "pajaro" } | { type: "grillo" } | { type: "viento" } | { type: "lago" } | { type: "bosque" }
  | { type: "cofre" } | { type: "logro" } | { type: "brillo" } | { type: "burbuja" } | { type: "aura"; llega: boolean } | { type: "criatura"; forma: string };

export function stepSound(surface: string): string {
  if (surface === "madera") return "paso-madera";
  if (surface === "agua" || surface === "fondo") return "paso-agua";
  if (surface === "arena") return "paso-arena";
  if (surface === "monte" || surface === "nieve") return "paso-piedra";
  return "paso-cesped";
}
export function pickSound(kind: string): string {
  if (kind === "arbol" || kind === "pino") return "tala";
  if (kind === "seta") return "coger-seta";
  if (kind === "flor") return "coger-flor";
  if (kind === "concha") return "coger-concha";
  return "cofre";
}
/** La voz de cada criatura, según su forma. */
export function creatureSound(forma: string): string {
  if (/^(dragon|tiranosaurio|leon)$/.test(forma)) return "rugido";
  if (/^(aguila|guacamayo|pteranodon)$/.test(forma)) return "graznido";
  if (forma === "elefante") return "trompeta"; if (forma === "corcel") return "relincho";
  return /^(ballena|braquiosaurio|triceratops)$/.test(forma) ? "canto-hondo" : "burbuja";
}
export function soundFor(event: GameSoundEvent): string {
  switch (event.type) {
    case "paso": return stepSound(event.surface);
    case "salto": return "salto";
    case "aterrizaje": return "aterrizaje";
    case "agua": return "salpicadura";
    case "barco": return "salpicadura";
    case "remo": return "remo";
    case "coger": return pickSound(event.kind);
    case "rebote": return "rebote";
    case "tirolina": return "tirolina";
    case "trepar": return "trepar";
    case "luz": return "luz";
    case "pajaro": return "pajaro";
    case "grillo": return "grillo";
    case "viento": return "viento";
    case "lago": return "lago";
    case "bosque": return "bosque";
    case "cofre": return "cofre";
    case "logro": return "logro";
    case "brillo": return "brillo";
    case "burbuja": return "burbuja";
    case "aura": return event.llega ? "aura-estalla" : "aura-carga";
    case "criatura": return creatureSound(event.forma);
  }
}
/** Sonido de fondo natural que toca según el tema y el momento (0, 1, 2…). */
export function naturalAt(theme: AmbientTheme, turn: number): string {
  return theme.natural[turn % theme.natural.length]!;
}
/** La librería separada por categorías, para enseñarla en el panel de sonido. */
export function libraryByCategory(): { categoria: SoundCategory; sonidos: SoundDef[] }[] {
  const order: SoundCategory[] = ["pasos", "agua", "naturaleza", "objetos", "magia", "logros"];
  return order.map((categoria) => ({ categoria, sonidos: SOUND_LIBRARY.filter((s) => s.categoria === categoria) }));
}
