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
