// Dice al agente qué archivo acompaña a un mensaje; el servidor busca esta misma marca para enseñarle la foto.

/** El texto y su archivo, también en los mensajes anteriores. */
export function toldToAgent(text: string, attachment: { id: string; name: string } | undefined): string {
  return attachment ? `${text || "(sin texto)"}\n\n[Adjunto: ${attachment.name}, id: ${attachment.id}]` : text;
}
