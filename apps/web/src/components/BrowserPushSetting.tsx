// Deja elegir si este navegador muestra avisos al cerrar la aplicación.
import { txt } from "../i18n";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { apiFetch } from "../api/client";

type State = { enabled: boolean; publicKey: string };

export default function BrowserPushSetting() {
  const [settings, setSettings] = useState<State | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return;
    const controller = new AbortController();
    void apiFetch<State>("/api/notifications/browser", { signal: controller.signal }).then(value => {
      if (!controller.signal.aborted) setSettings(value);
    }).catch(() => undefined);
    return () => controller.abort();
  }, []);
  if (!settings?.publicKey) return null;

  const change = async () => {
    setPending(true);
    setError("");
    try {
      if (settings.enabled) {
        await apiFetch("/api/notifications/browser", { method: "PUT", body: null });
        setSettings({ ...settings, enabled: false });
        const registration = await navigator.serviceWorker.getRegistration("/");
        await (await registration?.pushManager.getSubscription())?.unsubscribe();
        return;
      }
      if (await Notification.requestPermission() !== "granted") throw Error(txt("Activa los avisos en los permisos de este sitio."));
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration?.active) throw Error(txt("Recarga la aplicación y vuelve a intentarlo."));
      const padded = settings.publicKey.replace(/-/g, "+").replace(/_/g, "/");
      const applicationServerKey = Uint8Array.from(atob(padded), char => char.charCodeAt(0));
      const subscription = await registration.pushManager.getSubscription() ??
        await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
      const { endpoint, keys } = subscription.toJSON();
      try {
        await apiFetch("/api/notifications/browser", { method: "PUT", body: { endpoint, keys } });
      } catch (failure) {
        await subscription.unsubscribe().catch(() => undefined);
        throw failure;
      }
      setSettings({ ...settings, enabled: true });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : txt("No se pudo cambiar el permiso de avisos."));
    } finally { setPending(false); }
  };

  return (
    <>
      <button type="button" className="aj-row" disabled={pending} onClick={() => void change()}>
        <Bell size={20} aria-hidden="true" />
        <span>{settings.enabled ? txt("Desactivar avisos del navegador") : txt("Activar avisos del navegador")}</span>
      </button>
      {error && <p className="aj-text" role="alert">{error}</p>}
    </>
  );
}
