// RECIBOS_DEL_CHAT_V1 - el recibo de algo pedido a un agente en un chat, igual en el servidor y en la pantalla.
export type EstadoRecibo = "hecho" | "ya_estaba" | "encargado" | "preparado" | "espera_si" | "a_medias" | "no_hecho" | "no_se_sabe";
export interface Recibo { id: string; /** El mensaje de la persona que lo pidió. */ messageId: string; person: string; app: string; que: string; estado: EstadoRecibo; at: string; motivo?: string; /** Cuándo se hizo otra vez con los mismos datos. */ igualQue?: string }
