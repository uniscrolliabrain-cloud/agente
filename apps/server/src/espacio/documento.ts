// DOCUMENTOS_V1 - el contenido de un documento: qué se admite, cómo lo lee y lo escribe la IA y cómo sale en PDF.
//
// El editor guarda un árbol; aquí se comprueba entero antes de guardarlo. La IA trabaja con Markdown porque es lo que
// mejor escribe, y se convierte aquí: nunca puede meter en un documento algo que el editor no admita.
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { z } from "zod";

const link = z.string().max(2000).regex(/^(?:https?:\/\/|mailto:|tel:)/i);
const mark = z.discriminatedUnion("type", [z.strictObject({ type: z.enum(["bold", "italic", "underline", "strike", "code"]) }), z.object({ type: z.literal("link"), attrs: z.object({ href: link }).transform(({ href }) => ({ href })) })]);
export type Mark = z.output<typeof mark>;
export interface DocNode { type: string; attrs?: Record<string, unknown> | undefined; content?: DocNode[] | undefined; text?: string | undefined; marks?: Mark[] | undefined }
export interface Doc { type: "doc"; content: DocNode[] }

const span = z.number().int().min(1).max(50).catch(1);
const ATTRS: Record<string, z.ZodType<Record<string, unknown>>> = {
  heading: z.object({ level: z.number().int().min(1).max(3).catch(3) }), orderedList: z.object({ start: z.number().int().min(0).max(100_000).catch(1) }),
  tableCell: z.object({ colspan: span, rowspan: span }), tableHeader: z.object({ colspan: span, rowspan: span }),
  image: z.object({ src: z.string().max(3_000_000).regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/), alt: z.string().max(300).nullish().transform((v) => v ?? "") }),
};
const KNOWN = new Set(["paragraph", "heading", "bulletList", "orderedList", "listItem", "blockquote", "codeBlock", "horizontalRule", "hardBreak", "text", "table", "tableRow", "tableCell", "tableHeader", "image"]);
const LEAVES = new Set(["horizontalRule", "hardBreak", "text", "image"]);

function clean(raw: unknown, depth: number, count: { n: number }): DocNode {
  const n = z.object({ type: z.string(), attrs: z.record(z.string(), z.unknown()).nullish(), content: z.array(z.unknown()).max(20_000).optional(), text: z.string().max(500_000).optional(), marks: z.array(mark).max(8).optional() }).parse(raw);
  if (!KNOWN.has(n.type) || depth > 40 || ++count.n > 100_000) throw new z.ZodError([{ code: "custom", path: [], message: "El documento tiene algo que no se puede guardar", input: undefined }]);
  if (n.type === "text") { if (!n.text) throw new z.ZodError([{ code: "custom", path: [], message: "Texto vacío", input: undefined }]); return { type: "text", text: n.text, ...(n.marks?.length ? { marks: n.marks } : {}) }; }
  const attrs = ATTRS[n.type]?.parse(n.attrs ?? {});
  return { type: n.type, ...(attrs ? { attrs } : {}), ...(n.content && !LEAVES.has(n.type) ? { content: n.content.map((x) => clean(x, depth + 1, count)) } : {}) };
}
export const docSchema: z.ZodType<Doc, unknown> = z.unknown().transform((raw, ctx) => {
  try {
    if (JSON.stringify(raw ?? null).length > 6_000_000) { ctx.addIssue({ code: "custom", message: "El documento es demasiado grande. Quita alguna imagen." }); return z.NEVER; }
    const top = z.object({ type: z.literal("doc"), content: z.array(z.unknown()).max(20_000).default([]) }).parse(raw), count = { n: 0 };
    return { type: "doc" as const, content: top.content.map((n) => clean(n, 1, count)) };
  } catch (error) { ctx.addIssue({ code: "custom", message: error instanceof z.ZodError && error.issues[0]?.code === "custom" ? error.issues[0].message : "El documento tiene algo que no se puede guardar" }); return z.NEVER; }
});

export const inline = (n: DocNode): string => n.type === "text" ? n.text ?? "" : n.type === "hardBreak" ? "\n" : (n.content ?? []).map(inline).join("");
/** Bloques con algo dentro: un documento recién creado no tiene ninguno. */
export const blocksOf = (d: Doc) => d.content.filter((n) => n.type === "image" || n.type === "horizontalRule" || inline(n).trim());
export const plainText = (d: Doc): string => { const walk = (n: DocNode): string => n.type === "paragraph" || n.type === "heading" || n.type === "codeBlock" ? `${inline(n)}\n` : (n.content ?? []).map(walk).join(n.type === "tableRow" ? " " : ""); return d.content.map(walk).join("").trim(); };

// ------------------------------------------------------------------ Markdown
const SIGN: Partial<Record<Mark["type"], string>> = { bold: "**", italic: "*", strike: "~~", code: "`" };
function marked(n: DocNode): string {
  if (n.type === "hardBreak") return "  \n";
  if (n.type === "image") return `![imagen: ${String(n.attrs?.alt ?? "") || "sin descripción"}]`;
  if (n.type !== "text") return (n.content ?? []).map(marked).join("");
  let text = n.text ?? "";
  for (const m of n.marks ?? []) { const s = SIGN[m.type]; if (s && text.trim()) text = text.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${s}$2${s}$3`); else if (m.type === "link") text = `[${text}](${m.attrs.href})`; }
  return text;
}
function block(n: DocNode, indent = ""): string {
  const kids = n.content ?? [];
  switch (n.type) {
    case "heading": return `${"#".repeat(Number(n.attrs?.level ?? 1))} ${marked(n)}`;
    case "bulletList": case "orderedList": return kids.map((li, i) => { const [first, ...rest] = li.content ?? [], sign = n.type === "bulletList" ? "- " : `${Number(n.attrs?.start ?? 1) + i}. `; return `${indent}${sign}${first ? marked(first) : ""}${rest.map((r) => `\n${/List$/.test(r.type) ? block(r, `${indent}  `) : `${indent}  ${block(r)}`}`).join("")}`; }).join("\n");
    case "blockquote": return kids.map((k) => block(k)).join("\n").split("\n").map((l) => `> ${l}`).join("\n");
    case "codeBlock": return `\`\`\`\n${inline(n)}\n\`\`\``;
    case "horizontalRule": return "---";
    case "table": { const rows = kids.map((r) => `| ${(r.content ?? []).map((c) => (c.content ?? []).map(marked).join(" ").replace(/\s*\n\s*/g, " ").replaceAll("|", "\\|")).join(" | ")} |`); return [rows[0] ?? "", `|${" --- |".repeat(kids[0]?.content?.length ?? 1)}`, ...rows.slice(1)].join("\n"); }
    default: return marked(n);
  }
}
export const toMarkdown = (d: Doc): string => d.content.map((n) => block(n)).join("\n\n").trim();

const INLINE = /\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*|__(?=\S)([\s\S]+?)(?<=\S)__|~~(?=\S)([\s\S]+?)(?<=\S)~~|(?<![*\w])\*(?=[^\s*])([^*\n]+?)(?<=\S)\*(?!\*)|(?<![\w_])_(?=[^\s_])([^_\n]+?)(?<=\S)_(?!\w)|`([^`\n]+)`|!?\[([^\]\n]*)\]\(([^)\s]+)\)/;
function parseInline(text: string, marks: Mark[] = []): DocNode[] {
  const out: DocNode[] = [], push = (t: string) => { const lines = t.replace(/\\([\\`*_{}[\]()#+\-.!|~>])/g, "$1").split("\n"); lines.forEach((l, i) => { if (i) out.push({ type: "hardBreak" }); if (l) out.push({ type: "text", text: l, ...(marks.length ? { marks } : {}) }); }); };
  const add = (m: Mark) => marks.some((x) => x.type === m.type) ? marks : [...marks, m];
  let rest = text;
  while (rest) {
    const m = INLINE.exec(rest); if (!m) { push(rest); break; }
    if (m.index) push(rest.slice(0, m.index));
    const [, b, b2, s, i, i2, code, label, href] = m;
    if (b ?? b2) out.push(...parseInline((b ?? b2)!, add({ type: "bold" })));
    else if (s) out.push(...parseInline(s, add({ type: "strike" })));
    else if (i ?? i2) out.push(...parseInline((i ?? i2)!, add({ type: "italic" })));
    else if (code) out.push({ type: "text", text: code, marks: add({ type: "code" }) });
    else if (href && link.safeParse(href).success && label) out.push(...parseInline(label, add({ type: "link", attrs: { href } })));
    else if (label) push(label);
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}
const para = (text: string): DocNode => { const content = parseInline(text.trim()); return { type: "paragraph", ...(content.length ? { content } : {}) }; };
const ITEM = /^(\s*)([-*+•]|\d{1,5}[.)])\s+(.*)$/, RULE = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, ROW = /^\s*\|.*\|\s*$/;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim());

function list(lines: string[]): DocNode[] {
  const out: DocNode[] = [];
  for (let i = 0; i < lines.length;) {
    const m = ITEM.exec(lines[i]!)!, base = m[1]!.length, ordered = /\d/.test(m[2]!), inner: string[] = [];
    for (i++; i < lines.length && (ITEM.exec(lines[i]!)?.[1]?.length ?? Infinity) > base; i++) inner.push(lines[i]!);
    const type = ordered ? "orderedList" : "bulletList", first = inner.findIndex((l) => ITEM.test(l)), more = first < 0 ? inner : inner.slice(0, first);
    const item: DocNode = { type: "listItem", content: [para([m[3]!.replace(/^\[[ xX]\]\s+/, ""), ...more.map((l) => l.trim())].join(" ")), ...(first < 0 ? [] : list(inner.slice(first)))] };
    const last = out.at(-1);
    if (last?.type === type) last.content!.push(item); else out.push({ type, ...(ordered ? { attrs: { start: Number.parseInt(m[2]!, 10) } } : {}), content: [item] });
  }
  return out;
}
export function fromMarkdown(source: string): Doc {
  const lines = source.replace(/\r/g, "").replace(/^\s*```(?:markdown|md)\n([\s\S]*?)\n```\s*$/i, "$1").split("\n"), out: DocNode[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i]!, head = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line);
    if (!line.trim()) { i++; continue; }
    if (/^\s*```/.test(line)) { const code: string[] = []; for (i++; i < lines.length && !/^\s*```/.test(lines[i]!); i++) code.push(lines[i]!); i++; out.push({ type: "codeBlock", ...(code.join("\n") ? { content: [{ type: "text", text: code.join("\n") }] } : {}) }); continue; }
    if (head) { const content = parseInline(head[2]!); out.push({ type: "heading", attrs: { level: Math.min(3, head[1]!.length) }, ...(content.length ? { content } : {}) }); i++; continue; }
    if (RULE.test(line)) { out.push({ type: "horizontalRule" }); i++; continue; }
    if (ROW.test(line) && /^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(lines[i + 1] ?? "")) {
      const rows = [cells(line)]; for (i += 2; i < lines.length && ROW.test(lines[i]!); i++) rows.push(cells(lines[i]!));
      const width = Math.min(20, Math.max(...rows.map((r) => r.length)));
      out.push({ type: "table", content: rows.map((r, k) => ({ type: "tableRow", content: Array.from({ length: width }, (_, c) => ({ type: k ? "tableCell" : "tableHeader", attrs: { colspan: 1, rowspan: 1 }, content: [para(r[c] ?? "")] })) })) }); continue;
    }
    if (/^\s*>/.test(line)) { const quote: string[] = []; for (; i < lines.length && /^\s*>/.test(lines[i]!); i++) quote.push(lines[i]!.replace(/^\s*>\s?/, "")); out.push({ type: "blockquote", content: [para(quote.join("\n"))] }); continue; }
    if (ITEM.test(line)) { const items: string[] = []; for (; i < lines.length && (ITEM.test(lines[i]!) || (/^\s+\S/.test(lines[i]!) && !RULE.test(lines[i]!)) || (!lines[i]!.trim() && ITEM.test(lines[i + 1] ?? ""))); i++) if (lines[i]!.trim()) items.push(lines[i]!); out.push(...list(items)); continue; }
    const text: string[] = []; for (; i < lines.length && lines[i]!.trim() && !/^(?:#{1,6}\s|\s*```|\s*>)/.test(lines[i]!) && !ITEM.test(lines[i]!) && !RULE.test(lines[i]!) && !(ROW.test(lines[i]!) && text.length); i++) text.push(lines[i]!.replace(/ {2,}$/, "\n").trimStart());
    if (!text.length) { text.push(line); i++; }
    out.push(para(text.join(" ").replace(/\n /g, "\n")));
  }
  return { type: "doc", content: out.length ? out : [{ type: "paragraph" }] };
}

// ------------------------------------------------------------------ PDF
/** Las letras del PDF solo cubren el alfabeto occidental: lo demás se cambia por algo legible, nunca se rompe. */
export function printable(text: string): string {
  return text.replace(/[\u2190-\u21ff]/g, "->").replace(/[\u2610\u2611\u2713\u2714\u2705]/gu, "•").replace(/\t/g, "    ").normalize("NFC").replace(/[^\n\u0020-\u007e\u00a0-\u00ff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013\u2014\u2018-\u201a\u201c-\u201e\u2020-\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]/gu, "");
}
interface Run { text: string; font: PDFFont; underline: boolean; color: ReturnType<typeof rgb> }
export async function toPdf(doc: Doc, title: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create(); pdf.setTitle(title); pdf.setProducer("AgntiaPro"); pdf.setCreator("AgntiaPro");
  const [regular, bold, italic, both, mono] = await Promise.all([StandardFonts.Helvetica, StandardFonts.HelveticaBold, StandardFonts.HelveticaOblique, StandardFonts.HelveticaBoldOblique, StandardFonts.Courier].map((f) => pdf.embedFont(f))) as [PDFFont, PDFFont, PDFFont, PDFFont, PDFFont];
  const W = 595.28, H = 841.89, M = 62, ink = rgb(.13, .09, .18), blue = rgb(.42, .2, .74), line = rgb(.85, .81, .9);
  let page: PDFPage = pdf.addPage([W, H]), y = H - M;
  const turn = (need: number) => { if (y - need < M) { page = pdf.addPage([W, H]); y = H - M; } };
  const runs = (n: DocNode, strong = false): Run[] => (n.content ?? []).flatMap((c): Run[] => {
    if (c.type === "hardBreak") return [{ text: "\n", font: regular, underline: false, color: ink }];
    if (c.type !== "text") return runs(c, strong);
    const has = (t: Mark["type"]) => c.marks?.some((m) => m.type === t) ?? false, b = strong || has("bold"), i = has("italic");
    return [{ text: printable(c.text ?? ""), font: has("code") ? mono : b && i ? both : b ? bold : i ? italic : regular, underline: has("underline") || has("link"), color: has("link") ? blue : ink }];
  });
  const wrap = (parts: Run[], size: number, width: number): Run[][] => {
    const lines: Run[][] = [[]]; let used = 0;
    const next = () => { lines.push([]); used = 0; };
    for (const r of parts) for (const word of r.text.split(/(\n| +)/)) {
      if (!word) continue; if (word === "\n") { next(); continue; }
      let piece = word;
      while (piece) {
        const w = r.font.widthOfTextAtSize(piece, size);
        if (used + w <= width) { lines.at(-1)!.push({ ...r, text: piece }); used += w; break; }
        if (!piece.trim()) { next(); break; }
        if (used > 0) { next(); continue; }
        let cut = piece.length - 1; while (cut > 1 && r.font.widthOfTextAtSize(piece.slice(0, cut), size) > width) cut--;
        lines.at(-1)!.push({ ...r, text: piece.slice(0, cut) }); piece = piece.slice(cut); next();
      }
    }
    return lines;
  };
  const drawLine = (l: Run[], x: number, size: number) => { for (const r of l) { const w = r.font.widthOfTextAtSize(r.text, size); page.drawText(r.text, { x, y: y - size, size, font: r.font, color: r.color }); if (r.underline) page.drawLine({ start: { x, y: y - size - 1.5 }, end: { x: x + w, y: y - size - 1.5 }, thickness: .6, color: r.color }); x += w; } };
  const text = (parts: Run[], x: number, size: number, gap = 1.45) => { for (const l of wrap(parts, size, W - M - x)) { turn(size * gap); drawLine(l, x, size); y -= size * gap; } };
  const images = new Map<string, PDFImage | null>();
  const picture = async (src: string): Promise<PDFImage | null> => { if (!images.has(src)) { const [head, data] = src.split(","), bytes = Buffer.from(data ?? "", "base64"); images.set(src, await (head!.includes("png") ? pdf.embedPng(bytes) : head!.includes("jpeg") ? pdf.embedJpg(bytes) : Promise.resolve(null)).catch(() => null)); } return images.get(src) ?? null; };
  const draw = async (n: DocNode, x: number): Promise<void> => {
    const kids = n.content ?? [];
    switch (n.type) {
      case "heading": { const size = [22, 16.5, 13][Number(n.attrs?.level ?? 1) - 1] ?? 13; y -= y < H - M ? size * .6 : 0; turn(size * 3); text(runs(n, true), x, size, 1.25); y -= 5; return; }
      case "bulletList": case "orderedList": { let k = Number(n.attrs?.start ?? 1); for (const li of kids) { turn(16); page.drawText(n.type === "bulletList" ? "•" : `${k++}.`, { x: x + 4, y: y - 11, size: 11, font: regular, color: ink }); for (const c of li.content ?? []) await draw(c, x + 22); y += 3; } y -= 5; return; }
      case "blockquote": for (const c of kids) { const top = y, from = page; await draw(c, x + 16); if (page === from) page.drawLine({ start: { x: x + 4, y: top }, end: { x: x + 4, y: y + 7 }, thickness: 2, color: line }); } return;
      case "codeBlock": text([{ text: printable(inline(n)), font: mono, underline: false, color: ink }], x + 8, 9.5); y -= 7; return;
      case "horizontalRule": turn(20); y -= 9; page.drawLine({ start: { x, y }, end: { x: W - M, y }, thickness: .8, color: line }); y -= 11; return;
      case "image": { const img = await picture(String(n.attrs?.src ?? "")); if (!img) return; const k = Math.min(1, (W - M - x) / img.width, (H - 2 * M) / img.height); turn(img.height * k + 8); page.drawImage(img, { x, y: y - img.height * k, width: img.width * k, height: img.height * k }); y -= img.height * k + 12; return; }
      case "table": {
        const cols = Math.max(1, ...kids.map((r) => (r.content ?? []).length)), w = (W - M - x) / cols, size = cols > 6 ? 7.5 : 9.5;
        for (const row of kids) {
          const made = (row.content ?? []).map((c) => (c.content ?? []).flatMap((p) => wrap(runs(p, c.type === "tableHeader"), size, w - 10))), tall = Math.min(H - 2 * M, Math.max(1, ...made.map((m) => m.length)) * size * 1.4 + 9); turn(tall);
          const top = y; made.forEach((ls, c) => { page.drawRectangle({ x: x + c * w, y: top - tall, width: w, height: tall, borderColor: line, borderWidth: .7, ...(row.content?.[c]?.type === "tableHeader" ? { color: rgb(.96, .94, .99) } : {}) }); y = top - 4; for (const l of ls) { if (y - size < top - tall) break; drawLine(l, x + c * w + 5, size); y -= size * 1.4; } }); y = top - tall;
        }
        y -= 12; return;
      }
      default: { const r = runs(n); if (r.some((p) => p.text.trim())) text(r, x, 11); else y -= 9; y -= 6; for (const c of kids) if (c.type === "image") await draw(c, x); }
    }
  };
  for (const n of doc.content) await draw(n, M);
  return pdf.save();
}
