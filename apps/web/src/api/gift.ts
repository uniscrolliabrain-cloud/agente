// REGALO_V1 - el enlace con el que el hijo del fundador entra en la aplicación.
import { ApiError, apiFetch } from "./client";
import { txt, txtDato } from "../i18n";

export interface GiftGuest { name: string; email: string; joined: boolean }
/** El enlace va tras la almohadilla: no llega a los registros del servidor. */
export const giftToken = () => typeof window === "undefined" ? null : /^#regalo=([A-Za-z0-9_-]{43})$/.exec(window.location.hash)?.[1] ?? null;
async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(`/api/auth/regalo/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (response?.ok) return await response.json() as T;
  const data = await response?.json().catch(() => null) as { error?: string } | null;
  throw new ApiError(response?.status ?? 0, data?.error ? txtDato(data.error) : txt("No hay conexión. Prueba otra vez."));
}
export const openGift = (token: string) => post<{ ok: boolean }>("abrir", { token });
/** Guarda la contraseña de quien recibe el regalo y dice con qué correo entrar. Para otra cuenta no cambia nada. */
export const choosePassword = (token: string, email: string, password: string) => post<{ email: string }>("crear", { token, email, password });
export const readGift = () => apiFetch<{ guest: GiftGuest | null }>("/api/regalo");
export const createGift = (input: { name: string; email: string }) => apiFetch<{ guest: GiftGuest; token: string; missing: string[] }>("/api/regalo", { method: "POST", body: input });
export const arrive = (threadId: string) => apiFetch<{ ok: boolean }>("/api/regalo/llegada", { method: "POST", body: { threadId } });
