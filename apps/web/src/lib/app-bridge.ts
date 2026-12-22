// PUENTE_APP_V1 - cómo una pantalla lleva a otra: abrir un trabajo, hablar con quien toca o contar algo
// en Mi Empresa. Solo navega: el mensaje queda escrito en el chat y lo envía la persona.
import type { ViewEnvelope } from "@agente/domain/view-envelope";
import { createContext, useContext } from "react";

export interface AppBridge {
  openTask(id: string): void;
  /** `personaId` viene del servidor, que decide con quién se puede hablar. */
  talk(personaId: string | null, draft?: string): void;
  openCompany(): void;
  /** Cambia cuando un trabajo se ha modificado desde su detalle. */
  tasksRevision: number;
  /** La vista que la persona ha pedido en el chat; null fuera de una sesión real. */
  served: { view: ViewEnvelope | null; loading: boolean; error: string | null; close(): void } | null;
}
export const AppBridgeContext = createContext<AppBridge | null>(null);
export const useAppBridge = () => useContext(AppBridgeContext);

let pending = "";
const listeners = new Set<() => void>();
export function leaveDraft(text: string) { pending = text.trim(); if (pending) listeners.forEach((l) => l()); }
export function takeDraft(): string { const text = pending; pending = ""; return text; }
export function onDraft(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
