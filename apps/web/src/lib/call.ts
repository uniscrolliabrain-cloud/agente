// CALLS_V1 - una sola llamada en toda la app: la abre cualquier tecla del chat, la pinta App.
import { useSyncExternalStore } from "react";
export type CallMode = "voice" | "video";
let current: CallMode | null = null;
const listeners = new Set<() => void>();
const set = (mode: CallMode | null) => { current = mode; listeners.forEach((listener) => listener()); };
export const startCall = (mode: CallMode) => set(mode);
export const endCall = () => set(null);
export const useCall = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => current);
