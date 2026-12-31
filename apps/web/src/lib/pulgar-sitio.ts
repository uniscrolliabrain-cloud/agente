// Lo que cada pantalla deja abajo, al alcance del pulgar: su «Volver», sus pestañas, sus botones y su caja de pedir.
import { useEffect, useId, useRef, useSyncExternalStore } from "react";

export type Hueco = "pestanas" | "acciones" | "pide";
const huecos: Record<Hueco, HTMLElement | null> = { pestanas: null, acciones: null, pide: null };
let vuelven: { id: string; fn: () => void }[] = [], piden: { id: string; propia: boolean }[] = [], cambio = 0;
const oyen = new Set<() => void>();
const avisa = () => { cambio++; oyen.forEach((o) => o()); };
const oye = (o: () => void) => { oyen.add(o); return () => { oyen.delete(o); }; };
const useCambio = () => useSyncExternalStore(oye, () => cambio);

/** Lo llama la barra de abajo. En el ordenador no hay huecos y cada pantalla se queda como estaba. */
export function ponHueco(cual: Hueco, el: HTMLElement | null) { if (huecos[cual] !== el) { huecos[cual] = el; avisa(); } }
export const useHueco = (cual: Hueco) => { useCambio(); return huecos[cual]; };

export function useVuelve(fn: () => void) {
  const id = useId(), vivo = useRef(fn); vivo.current = fn;
  useEffect(() => { vuelven = [...vuelven, { id, fn: () => vivo.current() }]; avisa(); return () => { vuelven = vuelven.filter((v) => v.id !== id); avisa(); }; }, [id]);
}
export const useVolver = () => { useCambio(); return vuelven.at(-1)?.fn ?? null; };

/** `propia`: la pantalla entera es para hablar con ella, como Elia. */
export function useSePide(propia: boolean) {
  const id = useId();
  useEffect(() => { piden = [...piden, { id, propia }]; avisa(); return () => { piden = piden.filter((p) => p.id !== id); avisa(); }; }, [id, propia]);
}
export const usePide = () => { useCambio(); return piden.at(-1) ?? null; };
