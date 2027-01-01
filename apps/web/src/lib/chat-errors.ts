// CHAT_ERRORS_V1 - avisos del chat en lenguaje claro, sin perder el motivo.
// Un aviso genérico para todo mandaba «crea una nueva» justo cuando la respuesta
// estaba en pantalla sin guardar: seguirlo hacía perderla.
import { txt } from "../i18n/index.ts";
export const HISTORY_NOT_SAVED =
  "Respuesta recibida; persistencia del historial no confirmada. Conserva el texto y vuelve a abrir el hilo antes de continuar.";
export const CANCELLED_BY_USER = "Cancelado por el usuario";

export interface ChatErrorView { text: string; detail: string | null }

export function describeChatError(error: string, blocked: boolean): ChatErrorView {
  if (error === HISTORY_NOT_SAVED)
    return { text: txt("La respuesta ha llegado, pero no se ha podido guardar. Cópiala antes de salir y vuelve a abrir la conversación."), detail: null };
  if (error === CANCELLED_BY_USER) return { text: txt("Has detenido la respuesta."), detail: null };
  return {
    text: blocked
      ? txt("No se pudo abrir la conversación. Vuelve a abrirla o crea una nueva.")
      : txt("No se pudo completar el mensaje. Comprueba la conversación antes de continuar."),
    detail: error,
  };
}
