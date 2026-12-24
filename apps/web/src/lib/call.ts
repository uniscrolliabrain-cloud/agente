// CALLS_V1 - una sola llamada en toda la app: la abre cualquier tecla del chat, la pinta App.
import { useSyncExternalStore } from "react";
export type CallMode = "voice" | "video";
let current: CallMode | null = null;
/** Primera frase de una llamada que se abre sola: sale en cuanto se descuelga. */
let opening = "";
const listeners = new Set<() => void>();
const set = (mode: CallMode | null) => { current = mode; listeners.forEach((listener) => listener()); };
export const startCall = (mode: CallMode, words = "") => { opening = words; set(mode); };
/** La llamada se abrió sola: quien la recibe no elige voces ni caras. */
export const openedAlone = () => opening !== "";
export const takeOpening = () => { const words = opening; opening = ""; return words; };
export const endCall = () => set(null);
export const useCall = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => current);
