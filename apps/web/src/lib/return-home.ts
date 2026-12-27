// VOLVER_A_INICIO_V1 - Android no cierra la aplicación al salir: al volver seguía el chat de antes.
// Pasado un rato fuera se vuelve a Inicio, salvo que haya algo a medias.
import { useEffect, useRef } from "react";

export const AWAY_MS = 5 * 60_000;
export const comesHome = (leftAt: number | null, now: number, busy: boolean): boolean => leftAt !== null && !busy && now - leftAt >= AWAY_MS;

/** Un texto a medio escribir se perdería al cambiar de pantalla. */
const writing = () => [...document.querySelectorAll<HTMLTextAreaElement>("textarea")].some((field) => field.value.trim() !== "");

export function useReturnHome(busy: boolean, goHome: () => void): void {
  const latest = useRef({ busy, goHome });
  latest.current = { busy, goHome };
  useEffect(() => {
    let leftAt: number | null = null;
    const onChange = () => {
      if (document.visibilityState === "hidden") { leftAt = Date.now(); return; }
      const back = comesHome(leftAt, Date.now(), latest.current.busy || writing());
      leftAt = null;
      if (back) latest.current.goHome();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
}
