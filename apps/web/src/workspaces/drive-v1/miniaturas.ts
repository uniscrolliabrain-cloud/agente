// DRIVE_MINIATURAS_V1 - hace la foto pequeña de una foto, un vídeo o un PDF en el propio navegador. Nada sale a otras webs.
import { txt } from "../../i18n";
import wasm from "@embedpdf/pdfium/pdfium.wasm?url";
import { guardaMini, leeMini, openItem, type DriveItem } from "../../api/espacio";
import { lookOf } from "./modelo";

const LADO = 480, MB = 1024 * 1024;
/** Lo que pesa demasiado para abrirlo entero solo por enseñarlo pequeño. El vídeo se lee a trozos y no tiene tope. */
export const conMini = (n: Pick<DriveItem, "kind" | "mime" | "size" | "mini">): boolean => { const l = lookOf(n); return Boolean(n.mini) || l === "video" || (l === "foto" && n.size <= 25 * MB) || (l === "pdf" && n.size <= 15 * MB); };
const encoge = (w: number, h: number) => { const f = Math.min(1, LADO / Math.max(w, h)); return [Math.max(1, Math.round(w * f)), Math.max(1, Math.round(h * f))] as const; };
function pinta(de: CanvasImageSource, w: number, h: number): Promise<Blob> {
  if (!w || !h) throw new Error(txt("vacío"));
  const c = document.createElement("canvas"), [cw, ch] = encoge(w, h); c.width = cw; c.height = ch;
  const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, cw, ch); g.drawImage(de, 0, 0, cw, ch);
  return new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error("sin foto")), "image/jpeg", .8));
}
async function deFoto(url: string) { const i = new Image(); i.decoding = "async"; i.src = url; await i.decode(); return pinta(i, i.naturalWidth, i.naturalHeight); }
function deVideo(url: string, signal: AbortSignal): Promise<Blob> {
  return new Promise((ok, no) => {
    const v = document.createElement("video"), fin = () => { clearTimeout(t); v.removeAttribute("src"); v.load(); }, mal = () => { fin(); no(new Error(txt("no se puede leer"))); }, t = setTimeout(mal, 15_000);
    signal.addEventListener("abort", mal, { once: true });
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.onerror = mal;
    // El primer instante suele ser negro.
    v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 0) / 4); };
    v.onseeked = () => { pinta(v, v.videoWidth, v.videoHeight).then((b) => { fin(); ok(b); }, mal); };
    v.src = url;
  });
}
type Motor = Awaited<ReturnType<(typeof import("@embedpdf/pdfium"))["init"]>>;
let motor: Promise<Motor> | null = null;
const abreMotor = () => motor ??= (async () => { const { init } = await import("@embedpdf/pdfium"), m = await init({ wasmBinary: await (await fetch(wasm)).arrayBuffer() }); m.PDFiumExt_Init(); return m; })().catch((e: unknown) => { motor = null; throw e; });
async function dePdf(url: string, signal: AbortSignal): Promise<Blob> {
  const [m, bytes] = await Promise.all([abreMotor(), fetch(url, { signal }).then(async (r) => { if (!r.ok) throw new Error(txt("no se puede leer")); return new Uint8Array(await r.arrayBuffer()); })]);
  const x = m.pdfium as unknown as { HEAPU8: Uint8Array; wasmExports: { malloc(n: number): number; free(p: number): void } }, p = x.wasmExports.malloc(bytes.length); let doc = 0, hoja = 0, mapa = 0;
  try {
    x.HEAPU8.set(bytes, p); doc = m.FPDF_LoadMemDocument(p, bytes.length, ""); if (!doc) throw new Error(txt("no se puede abrir"));
    hoja = m.FPDF_LoadPage(doc, 0); if (!hoja) throw new Error(txt("sin páginas"));
    const pw = m.FPDF_GetPageWidthF(hoja), ph = m.FPDF_GetPageHeightF(hoja), f = LADO / Math.max(pw, ph), w = Math.max(1, Math.round(pw * f)), h = Math.max(1, Math.round(ph * f));
    mapa = m.FPDFBitmap_Create(w, h, 0); m.FPDFBitmap_FillRect(mapa, 0, 0, w, h, 0xffffffff);
    // 1: con notas. 16: los colores en el orden que espera el navegador.
    m.FPDF_RenderPageBitmap(mapa, hoja, 0, 0, w, h, 0, 1 | 16);
    const de = m.FPDFBitmap_GetBuffer(mapa), salto = m.FPDFBitmap_GetStride(mapa), foto = new ImageData(w, h);
    for (let y = 0; y < h; y++) foto.data.set(x.HEAPU8.subarray(de + y * salto, de + y * salto + w * 4), y * w * 4);
    for (let i = 3; i < foto.data.length; i += 4) foto.data[i] = 255;
    const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d")!.putImageData(foto, 0, 0); return await pinta(c, w, h);
  } finally { if (mapa) m.FPDFBitmap_Destroy(mapa); if (hoja) m.FPDF_ClosePage(hoja); if (doc) m.FPDF_CloseDocument(doc); x.wasmExports.free(p); }
}

/** De dos en dos: en un móvil, abrir muchas fotos grandes a la vez lo deja sin memoria. */
let dentro = 0; const cola: (() => void)[] = [];
async function turno<T>(haz: () => Promise<T>): Promise<T> {
  if (dentro >= 2) await new Promise<void>((ok) => cola.push(ok)); else dentro++;
  try { return await haz(); } finally { const otro = cola.shift(); if (otro) otro(); else dentro--; }
}
interface Hecha { miran: number; url: Promise<string | null> }
const hechas = new Map<string, Hecha>(), TOPE = 300, ESPERA = 60_000;
async function haz(n: DriveItem): Promise<string | null> {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ESPERA);
  try {
    let foto = n.mini ? await leeMini(n, c.signal).catch(() => null) : null;
    if (!foto) {
      const { enlace, version } = await openItem(n, c.signal); if (!enlace) return null;
      const look = lookOf(n); foto = await (look === "foto" ? deFoto(enlace) : look === "video" ? deVideo(enlace, c.signal) : dePdf(enlace, c.signal));
      // Solo la guarda su dueño, y solo si es de los bytes que ve ahora.
      if (n.mio && !n.trashedAt && version === n.version) void guardaMini(n, foto).catch(() => undefined);
    }
    return URL.createObjectURL(foto);
  } catch { return null; } finally { clearTimeout(t); }
}
/** La dirección de la foto pequeña, o `null` si ese archivo no se puede enseñar. Se hace una vez y se guarda en Drive. */
export function miniDe(n: DriveItem, signal: AbortSignal): Promise<string | null> {
  const k = `${n.de ?? ""}|${n.id}|${n.version ?? n.updatedAt}`; let x = hechas.get(k);
  if (!x) {
    const nueva: Hecha = { miran: 0, url: Promise.resolve(null) };
    // Al pasar deprisa por una lista larga, lo que ya no se ve no se hace.
    nueva.url = turno(async () => { await null; if (!nueva.miran) { hechas.delete(k); return null; } return haz(n); });
    x = nueva; hechas.set(k, x);
    if (hechas.size > TOPE) { const [vieja, h] = hechas.entries().next().value!; hechas.delete(vieja); void h.url.then((u) => { if (u) setTimeout(() => URL.revokeObjectURL(u), ESPERA); }); }
  }
  const suya = x; suya.miran++; signal.addEventListener("abort", () => { suya.miran--; }, { once: true });
  return suya.url;
}
