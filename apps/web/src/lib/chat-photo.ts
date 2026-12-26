// Prepara el archivo que se adjunta en el chat: una foto grande se reduce para que los agentes puedan verla.
import { uploadFile } from "../api/files";
import type { ChatAttachment, ChatMessage } from "../types/api";

const BIG = 1_500_000, SIDE = 2048;

/** Reduce la foto en el propio dispositivo. Si no se puede abrir, se envía tal cual. */
export async function photoForChat(file: File): Promise<File> {
  const apple = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
  if (!apple && (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= BIG)) return file;
  try {
    const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, SIDE / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    const paint = canvas.getContext("2d")!;
    paint.fillStyle = "#fff";
    paint.fillRect(0, 0, canvas.width, canvas.height);
    paint.drawImage(photo, 0, 0, canvas.width, canvas.height);
    photo.close();
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
    return small && (apple || small.size < file.size) ? new File([small], file.name.replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}

export async function uploadForChat(file: File): Promise<ChatAttachment> {
  const uploaded = await uploadFile(await photoForChat(file));
  return { id: uploaded.id, name: uploaded.name, size: uploaded.size };
}

/** Lo que recibe el agente: el texto y qué archivo lo acompaña, también en los mensajes anteriores. */
export function toldToAgent(text: string, attachment: ChatMessage["attachment"]): string {
  return attachment ? `${text || "(sin texto)"}\n\n[Adjunto: ${attachment.name}, id: ${attachment.id}]` : text;
}
