import type { ChatMessage } from "../../types/api";

/** Un mensaje de solo archivo se guarda como «Adjunto: nombre»; con el archivo a la vista, eso sobra. */
export function sentText(message: Pick<ChatMessage, "content" | "attachment">): string {
  return message.attachment && message.content === `Adjunto: ${message.attachment.name}` ? "" : message.content;
}
