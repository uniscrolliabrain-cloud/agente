// GIRO_V1 - poner el juego tumbado o de pie. El móvil solo deja a pantalla completa; si no deja, lo gira la persona.
type Lockable = ScreenOrientation & { lock?: (o: string) => Promise<void> };
export const tumbado = () => typeof matchMedia !== "undefined" && matchMedia("(orientation: landscape)").matches;
/** Devuelve false si este móvil no deja girar la pantalla desde la app. */
export async function girar(to: "landscape" | "portrait"): Promise<boolean> {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    const o = screen.orientation as Lockable; if (!o?.lock) return false; await o.lock(to); return true;
  } catch { return false; }
}
/** Al salir, la pantalla vuelve a ser la de siempre. */
export function soltarGiro(): void {
  try { screen.orientation?.unlock?.(); } catch { /* no estaba bloqueada */ }
  if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
}
/** Avisa cada vez que se tumba o se pone de pie. */
export function alGirar(f: (landscape: boolean) => void): () => void { const q = matchMedia("(orientation: landscape)"), on = () => f(q.matches); q.addEventListener("change", on); return () => q.removeEventListener("change", on); }
