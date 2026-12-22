// ARCHIVOS_LEGIBLES_V1 - texto de los documentos subidos (texto, Word y PDF) para que la
// empresa pueda consultarlos. Sin red y con topes: un archivo ilegible devuelve null.
import { promisify } from "node:util";
import { inflateRaw } from "node:zlib";

const inflate = promisify(inflateRaw);
const MAX_XML = 20 * 1024 * 1024;
export const MAX_TEXT = 2_000_000;

/** Una entrada de un zip, localizada por su directorio central. */
async function zipEntry(bytes: Buffer, wanted: string): Promise<Buffer | null> {
  let end = bytes.length - 22;
  while (end >= 0 && end > bytes.length - 65_558 && bytes.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || bytes.readUInt32LE(end) !== 0x06054b50) return null;
  let at = bytes.readUInt32LE(end + 16);
  for (let n = bytes.readUInt16LE(end + 10); n > 0 && at + 46 <= bytes.length && bytes.readUInt32LE(at) === 0x02014b50; n--) {
    const method = bytes.readUInt16LE(at + 10), size = bytes.readUInt32LE(at + 20);
    const name = bytes.readUInt16LE(at + 28), extra = bytes.readUInt16LE(at + 30), comment = bytes.readUInt16LE(at + 32), local = bytes.readUInt32LE(at + 42);
    if (bytes.toString("utf8", at + 46, at + 46 + name) === wanted) {
      const start = local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28);
      const data = bytes.subarray(start, start + size);
      if (method === 0) return data.length <= MAX_XML ? data : null;
      return method === 8 ? await inflate(data, { maxOutputLength: MAX_XML }) : null;
    }
    at += 46 + name + extra + comment;
  }
  return null;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
export function wordText(xml: string): string {
  return xml.replace(/<w:(?:tab|br|cr)\b[^>]*>/g, " ").replace(/<\/w:p>/g, "\n").replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, "").replace(/<[^>]+>/g, "")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) => {
      const code = dec ? Number(dec) : hex ? parseInt(hex, 16) : 0;
      return code ? (code <= 0x10ffff ? String.fromCodePoint(code) : "") : entities[name] ?? all;
    });
}

export async function readableText(mimeType: string, bytes: Uint8Array): Promise<string | null> {
  try {
    let text: string | null = null;
    if (mimeType.startsWith("text/") || mimeType === "application/json" || mimeType === "application/xml") text = new TextDecoder("utf-8").decode(bytes);
    else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const xml = await zipEntry(Buffer.from(bytes), "word/document.xml");
      text = xml && wordText(xml.toString("utf8"));
    } else if (mimeType === "application/pdf") {
      const { extractText, getDocumentProxy } = await import("unpdf");
      // El lector se queda con el buffer que recibe: se le da una copia.
      const pdf = await getDocumentProxy(Uint8Array.from(bytes));
      text = (await extractText(pdf, { mergePages: true })).text;
    }
    text = text?.replaceAll("\0", "").trim().slice(0, MAX_TEXT) ?? "";
    return text || null;
  } catch { return null; }
}
