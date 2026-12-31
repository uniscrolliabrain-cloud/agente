// Oportunidades aceptadas por la empresa. Solo lectura: buscar en Google cuesta dinero y se pide aparte.
import { apiFetch } from "./client";
import { txt } from "../i18n";
export interface Lead { ref: string; name: string; address: string; phone?: string; website?: string; rating?: number; reviews?: number; mapsUrl?: string; notes?: string; acceptedAt: string }
export async function listLeads(signal?: AbortSignal): Promise<Lead[]> {
  const { leads } = await apiFetch<{ leads: Lead[] }>("/api/leads", { signal });
  if (!Array.isArray(leads)) throw Error(txt("Respuesta de oportunidades no válida"));
  return leads;
}
/** Un enlace guardado puede ser cualquier cosa: solo se abre si es una página web. */
export function webLink(raw: string | undefined): string | null {
  try { const u = new URL(raw ?? ""); return u.protocol === "https:" || u.protocol === "http:" ? u.href : null; } catch { return null; }
}
export function findLeads(leads: readonly Lead[], query: string): Lead[] {
  const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const q = plain(query.trim());
  return q ? leads.filter((l) => plain(`${l.name} ${l.address}`).includes(q)) : [...leads];
}
