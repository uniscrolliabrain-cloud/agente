// PUENTE_APP_V1 - cómo una pantalla lleva a otra: abrir un trabajo, hablar con quien toca o contar algo
// en Mi Empresa. Solo navega: el mensaje queda escrito en el chat y lo envía la persona.
import { createContext, useContext } from "react";
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import type { AppView } from "../components/SidebarV2";

/** EQUIPO_EN_JUEGO_V1 - los agentes de verdad, para hablarles sin salir del juego. */
export interface RespuestaAgente { texto: string; /** Te pasa con otro, con lo que le pedías. */ pasaA?: { agente: ChatAgent; pide: string } }
export interface AgenteEnJuego {
  /** Con quién puedes hablar lo decide el servidor. */
  puede(agente: ChatAgent): boolean;
  /** Manda lo dicho a su chat de siempre y espera la respuesta entera. */
  manda(agente: ChatAgent, texto: string): Promise<RespuestaAgente>;
}
export interface AppBridge {
  equipo?: AgenteEnJuego;
  openTask(id: string): void;
  /** `personaId` viene del servidor, que decide con quién se puede hablar. */
  talk(personaId: string | null, draft?: string): void;
  /** PULGAR_V1 - en el móvil abre el perfil de un agente a pantalla completa. */
  agente?: (id: string) => void;
  openCompany(): void;
  /** Abre algo que va por encima de la pantalla. */
  open(layer: "ajustes" | "codigo" | "observabilidad"): void;
  /** Lleva a una pantalla y, si se indica, deja abierto ese proyecto o documento. */
  go(view: AppView, id?: string): void;
  target: { view: AppView; id: string } | null;
  /** Cambia cuando un trabajo se ha modificado desde su detalle. */
  tasksRevision: number;
}
export const AppBridgeContext = createContext<AppBridge | null>(null);
export const useAppBridge = () => useContext(AppBridgeContext);

let pending = "";
const listeners = new Set<() => void>();
export function leaveDraft(text: string) { pending = text.trim(); if (pending) listeners.forEach((l) => l()); }
export function takeDraft(): string { const text = pending; pending = ""; return text; }
export function onDraft(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

let screen: AppView = "today";
export function rememberScreen(view: AppView) { screen = view; }
/** La última pantalla antes de Elia. */
export const lastScreen = (): AppView => screen;
