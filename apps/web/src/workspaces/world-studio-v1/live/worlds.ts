// MUNDO_3D_V1 - dónde se guardan los mundos: en el servidor con tu sesión; en la demo, en este navegador.
import { txt } from "../../../i18n";
import { apiFetch, isDemoSession } from "../../../api/client";
import { readGift } from "../../../api/gift";
import type { Family } from "./doc";
import type { AnyWorldDoc, WorldSummary } from "../../../../../../packages/domain/src/world-doc";

export interface Worlds {
  list(): Promise<WorldSummary[]>;
  open(id: string): Promise<WorldSummary & { doc: AnyWorldDoc }>;
  create(doc: AnyWorldDoc): Promise<WorldSummary>;
  save(id: string, version: number, doc: AnyWorldDoc): Promise<WorldSummary>;
  share(id: string, version: number, shared: boolean): Promise<WorldSummary>;
  remove(id: string): Promise<void>;
}
const one = (id: string) => `/api/mundos/${encodeURIComponent(id)}`;
const server: Worlds = {
  list: async () => (await apiFetch<{ worlds: WorldSummary[] }>("/api/mundos")).worlds,
  open: (id) => apiFetch(one(id)),
  create: (doc) => apiFetch("/api/mundos", { method: "POST", body: doc }),
  save: (id, version, doc) => apiFetch(one(id), { method: "PUT", body: { version, doc } }),
  share: (id, version, shared) => apiFetch(`${one(id)}/compartir`, { method: "POST", body: { version, shared } }),
  remove: async (id) => { await apiFetch(one(id), { method: "DELETE" }); },
};
const KEY = "agntia.mundos.v1";
type Kept = WorldSummary & { doc: AnyWorldDoc };
const read = (): Kept[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown; return Array.isArray(v) ? v as Kept[] : []; } catch { return []; } };
const write = (all: Kept[]) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { throw new Error(txt("No cabe en este navegador")); } };
const brief = ({ doc: _doc, ...rest }: Kept): WorldSummary => rest;
const local: Worlds = {
  list: async () => read().map(brief),
  open: async (id) => { const w = read().find((x) => x.id === id); if (!w) throw new Error(txt("Ese mundo no existe")); return w; },
  create: async (doc) => { const w: Kept = { id: `local-${Date.now()}`, name: doc.name, mine: true, shared: false, version: 1, updatedAt: new Date().toISOString(), doc }; write([w, ...read()]); return brief(w); },
  save: async (id, version, doc) => { let out: Kept | undefined; write(read().map((x) => (x.id === id ? (out = { ...x, name: doc.name, doc, version: version + 1, updatedAt: new Date().toISOString() }) : x))); if (!out) throw new Error(txt("Ese mundo no existe")); return brief(out); },
  share: async () => { throw new Error(txt("En la demo no se comparte")); },
  remove: async (id) => write(read().filter((x) => x.id !== id)),
};
/** El laboratorio y la demo no tienen servidor. */
export const worldsFor = (): Worlds => (isDemoSession() || !localStorage.getItem("agente_auth") ? local : server);
/** Quién juega: el dueño de la empresa lleva al padre; los demás, al hijo. Solo decide el muñeco de partida. */
export function familyOf(): Family {
  try {
    const user = JSON.parse(localStorage.getItem("agente_user") ?? "null") as { name?: string; tenantId?: string; companies?: { tenantId: string; role: string }[] } | null, me = user?.name?.trim().split(/\s+/)[0]?.slice(0, 24);
    if (!me || isDemoSession()) return { me: txt("Leo"), other: txt("Papá"), dad: false };
    return user!.companies?.some((c) => c.tenantId === user!.tenantId && c.role === "owner") ? { me, other: txt("Leo"), dad: true } : { me, other: txt("Papá"), dad: false };
  } catch { return { me: txt("Leo"), other: txt("Papá"), dad: false }; }
}
export const sonName = async (): Promise<string | null> => (await readGift().catch(() => null))?.guest?.name.trim().split(/\s+/)[0] ?? null;
