// Lo básico de una persona del juego: cómo se crea, cómo son el fundador y su hijo de partida, y cómo se saca un identificador.
import { LEO } from "../defaults";
import type { CharacterDraft } from "../contracts";

export const PERSON = "persona";
export const newId = () => (globalThis.crypto?.randomUUID?.() ?? `p${Date.now()}${Math.random().toString(36).slice(2)}`).slice(0, 36);
export const person = (over: Partial<CharacterDraft> = {}): CharacterDraft => ({ ...LEO, ...over, brain: { ...LEO.brain, ...(over.brain ?? {}) } });
/** El fundador y su hijo, de juguete. Quien entra lleva al suyo. */
export const DAD: Partial<CharacterDraft> = { role: "Creador de este mundo", skin: "#eeb48f", hair: "Rizado", hairColor: "#54301f", eyes: "#6d8ea3", beard: "Larga", face: "Tranquilo", top: "Camisa con corbata", topColor: "#25232b", bottomColor: "#3b3a45", shoeColor: "#2b2734" };
export const SON: Partial<CharacterDraft> = { role: "Explorador", skin: "#e3a37c", hair: "Rizado", hairColor: "#3b2720", eyes: "#5b3a22", face: "Risa", top: "Camiseta", topColor: "#f4f1ea", bottomColor: "#3d6fd0", shoeColor: "#e5484d" };
export interface Family { me: string; other: string; dad: boolean }
