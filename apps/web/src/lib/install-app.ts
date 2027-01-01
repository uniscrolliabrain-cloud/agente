// Registra la web instalable y ofrece el diálogo del navegador cuando está disponible.
export type InstallOffer = Event & {
  prompt(): Promise<void>;
};

let offer: InstallOffer | undefined;
const listeners = new Set<() => void>();

export function installOffer(): InstallOffer | undefined { return offer; }
export function onInstallOfferChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function clearInstallOffer(): void {
  offer = undefined;
  listeners.forEach(listener => listener());
}
/** Ya abierta como aplicación: no hay nada que instalar. */
export const isInstalled = (): boolean => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const isPhone = (): boolean => /Android|iPhone|iPad/i.test(navigator.userAgent);

// «Ahora no» vale una semana. Antes valía para siempre y, al desinstalar, el aviso ya no volvía.
const LATER_KEY = "agntia_instalar_luego";
const WEEK_MS = 7 * 86_400_000;
export function postponeInstall(now = Date.now()): void {
  try { localStorage.setItem(LATER_KEY, String(now)); } catch { /* sin guardar vale para esta visita */ }
}
export function installPostponed(now = Date.now()): boolean {
  try { const at = Number(localStorage.getItem(LATER_KEY)); return at > 0 && now - at < WEEK_MS; } catch { return false; }
}
/** El navegador no siempre da su diálogo; en el móvil se ofrece igual y se explican los pasos. */
export const canOfferInstall = (): boolean => !isInstalled() && !installPostponed() && (offer !== undefined || isPhone());
/** DESCARGAR_MUNDO_V1 - en El Mundo el aviso de descarga sale en cualquier navegador, también en ordenador, y nunca dentro de la app instalada. */
export const canDownloadApp = (): boolean => !isInstalled() && !installPostponed();
/** false: no hay diálogo del navegador y toca explicar los pasos. */
export function askInstall(): boolean {
  if (!offer) return false;
  void offer.prompt().catch(() => undefined);
  clearInstallOffer();
  return true;
}
export function registerInstallation(): void {
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    offer = event as InstallOffer;
    listeners.forEach(listener => listener());
  });
  window.addEventListener("appinstalled", clearInstallOffer);
  if ("serviceWorker" in navigator)
    void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => undefined);
}
