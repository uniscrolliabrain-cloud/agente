// HOJAS_V1 - cliente de las hojas de cálculo.
import { apiFetch } from "./client";

export interface Cell { /** Lo escrito, tal cual: «1.200 €» o «=SUMA(D2:D9)». */ v: string; b?: true; i?: true; f?: "lila" | "oro" }
export interface Tab { id: string; name: string; cells: Record<string, Cell> }
export interface SheetInfo { id: string; title: string; shared: boolean; mine: boolean; updatedAt: string }
export interface Sheet extends SheetInfo { tabs: Tab[]; version: number }

const one = (id: string) => `/api/hojas/${id}`;
export const listSheets = (signal?: AbortSignal) => apiFetch<{ items: SheetInfo[] }>("/api/hojas", { signal });
export const readSheet = (id: string, signal?: AbortSignal) => apiFetch<Sheet>(one(id), { signal });
export const createSheet = (sheet: { id: string; title: string; tabs: Tab[] }) => apiFetch<Sheet>("/api/hojas", { method: "POST", body: sheet });
export const saveSheet = (id: string, version: number, change: Partial<Pick<Sheet, "title" | "tabs" | "shared">>) => apiFetch<Sheet>(one(id), { method: "PATCH", body: { version, ...change } });
export const removeSheet = (id: string) => apiFetch<{ ok: boolean }>(one(id), { method: "DELETE" });
