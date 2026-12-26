// REGALO_V1 - en qué momento está el regalo: animación en marcha, lista para abrir la llamada, o nada.
import { useSyncExternalStore } from "react";
export type GiftStage = "playing" | "ready" | null;
/** Lo primero que se dice en la llamada: con esto LAIA empieza a hablar. */
export const GIFT_WORDS = "¡Hola, LAIA! Acabo de abrir mi regalo.";
let current: GiftStage = null;
const listeners = new Set<() => void>();
export const setGiftStage = (stage: GiftStage) => { current = stage; listeners.forEach((listener) => listener()); };
export const useGiftStage = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => current);
