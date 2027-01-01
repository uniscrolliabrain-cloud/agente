// ESPACIO_V1 - una foto del móvil, encogida en el propio navegador. Siempre JPEG: es lo que admite el PDF. Sin los datos del lugar ni del móvil.
import { txt } from "../i18n";
export async function lightPhoto(file: Blob, side = 1600, max = 700_000): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error(txt("No puedo abrir esa imagen")); });
  try {
    for (let size = side, quality = .85; ; size = Math.round(size * .8), quality = Math.max(.6, quality - .06)) {
      const k = Math.min(1, size / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(bitmap.width * k)); canvas.height = Math.max(1, Math.round(bitmap.height * k));
      const at = canvas.getContext("2d"); if (!at) throw new Error(txt("No puedo preparar esa imagen"));
      at.fillStyle = "#fff"; at.fillRect(0, 0, canvas.width, canvas.height); at.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/jpeg", quality); if (data.length <= max || size < 300) return data;
    }
  } finally { bitmap.close(); }
}
