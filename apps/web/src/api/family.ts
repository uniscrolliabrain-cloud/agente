import { apiFetch } from "./client";
import { startLogin } from "./auth";

export type FamilyAccess = "solo" | "completo";
export interface FamilyMember { name: string; email: string; school: string; access: FamilyAccess; joined: boolean; active: boolean | null; invited: boolean; welcomed: boolean }
/** El enlace va tras la almohadilla: no llega a los registros del servidor. */
export const giftToken = () => typeof window === "undefined" ? null : /^#regalo=([A-Za-z0-9_-]{43})$/.exec(window.location.hash)?.[1] ?? null;
export async function openGift(token: string): Promise<{ name: string; returning: boolean }> {
  const response = await fetch("/api/auth/familia/abrir", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) }).catch(() => null);
  const body = await response?.json().catch(() => null) as { error?: string; name: string; returning: boolean } | null;
  if (!response?.ok || !body) throw new Error(body?.error ?? "No hay conexión. Prueba otra vez.");
  return body;
}
export const joinFamily = (token: string, email: string, password: string, confirmation: string) => startLogin("/api/auth/familia/entrar", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, email, password, confirmation }) });
export const familyMember = () => apiFetch<{ member: FamilyMember | null }>("/api/familia-admin");
export const inviteFamily = (input: { name: string; email: string; school: string; access: FamilyAccess }) => apiFetch<{ member: FamilyMember; token: string }>("/api/familia-admin/invitacion", { method: "POST", body: input });
export const familyAccess = (change: { active?: boolean; access?: FamilyAccess }) => apiFetch<{ member: FamilyMember }>("/api/familia-admin/acceso", { method: "POST", body: change });
