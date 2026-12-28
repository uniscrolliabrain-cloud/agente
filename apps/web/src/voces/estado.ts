// Guarda si la ventana de voces está abierta y si hay una llamada en marcha, para que lo sepa toda la app.
import { useSyncExternalStore } from "react";
const KEY = "agntia_voces_abiertas";
const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
let state = { open: read(), talking: false };
const listeners = new Set<() => void>();
const set = (change: Partial<typeof state>) => { state = { ...state, ...change }; listeners.forEach((listener) => listener()); };
export const showVoces = (open: boolean) => { try { if (open) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* sin almacén dura lo que la pestaña */ } set({ open }); };
export const setTalking = (talking: boolean) => { if (state.talking !== talking) set({ talking }); };
export const useVoces = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => state);
