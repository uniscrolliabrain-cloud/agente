// PDF_V1 - juntar, separar y rellenar. Leer y firmar se hace en la pantalla.
import { PDFDocument } from "pdf-lib";
import { fillPdf, inspectPdf } from "../../../../packages/integrations/src/pdf.ts";
import { AppError } from "../errors.ts";

const load = async (bytes: Uint8Array) => { try { return await PDFDocument.load(bytes, { updateMetadata: false }); } catch { throw new AppError("Este PDF está protegido o dañado", 422); } };
/** «1-3, 5» → [0,1,2,4]. */
export function pagesOf(text: string, total: number): number[] {
  const out: number[] = [];
  for (const part of text.split(/[,;\s]+/).filter(Boolean)) {
    const m = /^(\d{1,4})(?:-(\d{1,4}))?$/.exec(part), from = Number(m?.[1]), to = Number(m?.[2] ?? m?.[1]);
    if (!m || from < 1 || to < from || to > total) throw new AppError(`Escribe páginas entre 1 y ${total}, por ejemplo «1-3, 5»`, 422);
    for (let p = from; p <= to; p++) if (!out.includes(p - 1)) out.push(p - 1);
  }
  if (!out.length) throw new AppError("Di qué páginas quieres", 422);
  return out;
}
export async function joinPdfs(files: Uint8Array[]): Promise<Uint8Array> {
  const made = await PDFDocument.create();
  for (const bytes of files) { const from = await load(bytes); for (const p of await made.copyPages(from, from.getPageIndices())) made.addPage(p); if (made.getPageCount() > 1000) throw new AppError("Son demasiadas páginas", 413); }
  return made.save();
}
export async function takePages(bytes: Uint8Array, pages: string): Promise<Uint8Array> {
  const from = await load(bytes), made = await PDFDocument.create();
  for (const p of await made.copyPages(from, pagesOf(pages, from.getPageCount()))) made.addPage(p);
  return made.save();
}
export const lookPdf = (bytes: Uint8Array) => inspectPdf(bytes);
export const fillForm = (bytes: Uint8Array, values: Record<string, string | boolean>) => fillPdf(bytes, values);
