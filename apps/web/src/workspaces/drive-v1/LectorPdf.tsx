// PDF_V1 - leer, subrayar, escribir encima, rellenar y firmar a mano (EmbedPDF, MIT). Todo pasa en el navegador: nada sale a otras webs.
import { useEffect, useMemo, useRef, useState } from "react";
import { txt } from "../../i18n";
import { PDFViewer, SignatureMode, type AnnotationPlugin, type FormPlugin, type DocumentManagerPlugin, type ExportPlugin, type SignatureFieldDefinition, type SignaturePlugin, type PDFViewerConfig, type PluginRegistry } from "@embedpdf/react-pdf-viewer";
import wasm from "@embedpdf/pdfium/pdfium.wasm?url";
import { Check, Download, MoreVertical, PenLine, Scissors, Share2, Sparkles } from "lucide-react";
import { askItem, fillPdf, lookPdf, openItem, proposePdf, splitPdf, uploadToDrive, type DriveItem, type PdfField, type PdfValues } from "../../api/espacio";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Hecho, Pedir, said, useAsk } from "../piel-v1/Pedir";
import { Compartir } from "./hojas";
import { Firma, type Trazo } from "./Firma";
import { download, Seguro } from "./Drive";

const OFF = ["redaction", "mode-redact", "document-open", "document-close", "document-protect", "document-export", "document-capture", "capture", "insert-rubber-stamp", "insert-attachment", "insert-signature", "security", "annotation-link", "mode-form"];
export const viewerConfig = (src: string, name: string, dark: boolean): PDFViewerConfig => ({
  src, wasmUrl: new URL(wasm, location.href).href, tabBar: "never", disabledCategories: OFF, i18n: { defaultLocale: "es" },
  // Sin letras ni sellos traídos de otras webs.
  fonts: { ui: null, signature: null }, fontFallback: null, signature: { mode: SignatureMode.SignatureOnly }, stamp: { manifests: [], libraries: [], defaultLibrary: false }, export: { defaultFileName: name },
  theme: { preference: dark ? "dark" : "light", light: { accent: { primary: "#7a3fd0", primaryHover: "#6a32bd", primaryActive: "#5b28a6", primaryLight: "#efe8f8", primaryForeground: "#fff" } }, dark: { accent: { primary: "#a46ad8", primaryHover: "#b583e2", primaryActive: "#8f55c6", primaryLight: "#2b1f42", primaryForeground: "#fff" } } },
});
let lastInk: Trazo | null = null;
export default function LectorPdf({ item, onBack, onOpen }: { item: DriveItem; onBack: () => void; onOpen: (n: DriveItem) => void }) {
  const [now, setNow] = useState(item), [src, setSrc] = useState(""), [info, setInfo] = useState<{ paginas: number; campos: PdfField[] } | null>(null), [bad, setBad] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false), [answer, setAnswer] = useState(""), [plan, setPlan] = useState<PdfValues | null>(null), [sheet, setSheet] = useState<"menu" | "separar" | "compartir" | "firmar" | "salir" | null>(null);
  const viewer = useRef<PluginRegistry | null>(null), dirty = useRef(false), ai = useAsk();
  useEffect(() => { const c = new AbortController(); openItem(item, c.signal).then((n) => { setNow(n); setSrc(n.enlace ?? ""); if (!n.enlace) setBad(txt("Este PDF no se puede abrir aquí.")); }, (e) => { if (!c.signal.aborted) setBad(said(e)); }); lookPdf(item, c.signal).then(setInfo, () => undefined); return () => c.abort(); }, [item]);
  const config = useMemo(() => src ? viewerConfig(new URL(src, location.href).href, item.name, document.documentElement.dataset.theme === "dark") : null, [src, item.name]);
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); setNote(""); try { await job(); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  const save = () => run(async () => {
    const out = viewer.current?.getPlugin<ExportPlugin>("export")?.provides(); if (!out) throw new Error(txt("Espera a que termine de abrirse"));
    const bytes = await out.saveAsCopy().toPromise(), blob = new Blob([bytes], { type: "application/pdf" });
    dirty.current = false;
    // Lo tuyo se guarda en su sitio; de lo que es de otra persona te quedas una copia.
    const kept = await uploadToDrive(blob, now.name, now.mio ? { carpeta: now.parent, reemplaza: now.id } : {}).catch((e: unknown) => { dirty.current = true; throw e; });
    if (now.mio) { setNow(kept); setNote(txt("Guardado.")); } else { setNote(txt("Guardado como copia en tu Drive.")); onOpen(kept); }
  });
  const sign = (t: Trazo) => {
    lastInk = t; setSheet(null); setBad("");
    const pen = viewer.current?.getPlugin<SignaturePlugin>("signature")?.provides(), doc = viewer.current?.getPlugin<DocumentManagerPlugin>("document-manager")?.provides().getActiveDocumentId();
    if (!pen || !doc) { setBad(txt("Espera a que termine de abrirse")); return; }
    const signature = { creationType: "draw", previewDataUrl: t.preview, inkData: { inkList: t.lines.map((points) => ({ points })), strokeWidth: 5, strokeColor: "#1a2a6c", size: { width: t.width, height: t.height } } } as unknown as SignatureFieldDefinition;
    pen.forDocument(doc).activateSignaturePlacement(pen.addEntry({ signature })); setNote(txt("Toca en el PDF donde va la firma. Luego toca ✓ para guardar."));
  };
  const ask = (q: string) => {
    setAnswer(""); setPlan(null); setBad(""); setNote("");
    void ai.run(async (signal) => { if (/\b(?:rell[eé]na|completa|pon(?:me)? mis datos)/i.test(q) && info?.campos.length) { const p = await proposePdf(item, q, signal); if (Object.keys(p.valores).length) setPlan(p.valores); else setAnswer(txt("No tengo datos para ninguna casilla. Dime qué pongo, o completa tu perfil.")); } else setAnswer((await askItem(item, q, signal)).respuesta); }, setBad);
  };
  return (
    <Pantalla className="es-root">
      <Cabecera title={now.name.replace(/\.pdf$/i, "")} eyebrow={info?.paginas ? `${info.paginas} ${info.paginas === 1 ? txt("página") : txt("páginas")}` : "PDF"} onBack={() => dirty.current ? setSheet("salir") : onBack()} action={<><button type="button" className="pz-round" aria-label={txt("Firmar")} title={txt("Firmar")} disabled={!src} onClick={() => setSheet("firmar")}><PenLine size={20} /></button><button type="button" className="pz-round" aria-label={txt("Guardar los cambios")} title={txt("Guardar los cambios")} disabled={busy || !src} onClick={() => void save()}><Check size={21} /></button><button type="button" className="pz-round" aria-label={txt("Más opciones")} onClick={() => setSheet("menu")}><MoreVertical size={20} /></button></>} />
      {(bad || note) && <div className="es-body" style={{ paddingBottom: 12 }}><p className="pz-error" role={bad ? "alert" : "status"}>{bad || note}</p></div>}
      <div className="es-pdf">{config && <PDFViewer config={config} style={{ width: "100%", height: "100%" }} onReady={(r) => { viewer.current = r; r.getPlugin<AnnotationPlugin>("annotation")?.provides().onAnnotationEvent((e) => { if (e.type !== "loaded") dirty.current = true; }); r.getPlugin<FormPlugin>("form")?.provides().onFieldValueChange(() => { dirty.current = true; }); }} />}</div>
      <Pedir hint={txt("Pregunta o pide algo sobre este PDF")} busy={ai.busy} onAsk={ask} onStop={ai.stop} chips={[...(info?.campos.length ? [txt("Rellena con mis datos")] : []), txt("Resúmelo"), txt("¿Qué tengo que hacer?"), txt("¿Hay fechas límite?")]}>
        {answer && <Hecho actions={<button type="button" className="pz-second" onClick={() => setAnswer("")}>{txt("Vale")}</button>}>{answer}</Hecho>}
      </Pedir>
      {plan && <Hoja title={txt("Revisa antes de rellenar")} onClose={() => setPlan(null)}>
        {Object.entries(plan).map(([field, value]) => typeof value === "boolean" ? <label className="es-check" key={field}><input type="checkbox" checked={value} onChange={(e) => setPlan({ ...plan, [field]: e.target.checked })} />{field}</label> : <label className="pz-field" key={field}><span>{field}</span><input value={value} onChange={(e) => setPlan({ ...plan, [field]: e.target.value })} /></label>)}
        <p className="pz-quiet">{txt("Se guarda en una copia. La firma y las casillas de «acepto» las pones tú.")}</p>
        <button type="button" className="pz-main" disabled={busy} onClick={() => void run(async () => onOpen(await fillPdf(item, plan)))}><Sparkles size={18} /> {" "}{txt("Rellenar")}</button>
      </Hoja>}
      {sheet === "menu" && <Hoja title={now.name} onClose={() => setSheet(null)}><div className="es-menu">
        <button type="button" onClick={() => setSheet("separar")}><Scissors size={20} />{txt("Sacar unas páginas")}</button>
        <button type="button" onClick={() => { setSheet(null); void run(() => download(now)); }}><Download size={20} />{txt("Descargar")}</button>
        {now.mio && <button type="button" onClick={() => setSheet("compartir")}><Share2 size={20} />{txt("Compartir")}</button>}
      </div></Hoja>}
      {sheet === "firmar" && <Firma last={lastInk} onClose={() => setSheet(null)} onDone={sign} />}
      {sheet === "salir" && <Seguro title={txt("¿Salir sin guardar?")} text={txt("Lo que has escrito o firmado en este PDF se perderá.")} action={txt("Salir sin guardar")} busy={busy} onClose={() => setSheet(null)} onYes={onBack} />}
      {sheet === "separar" && <Separar total={info?.paginas ?? 0} busy={busy} onClose={() => setSheet(null)} onDone={(pages) => void run(async () => { const made = await splitPdf(item, pages); setSheet(null); onOpen(made); })} bad={bad} />}
      {sheet === "compartir" && <Compartir item={now} onClose={() => setSheet(null)} onDone={(n) => { setNow({ ...now, ...(n.share ? { share: n.share } : {}) }); setSheet(null); }} />}
    </Pantalla>
  );
}
function Separar({ total, busy, bad, onClose, onDone }: { total: number; busy: boolean; bad: string; onClose: () => void; onDone: (pages: string) => void }) {
  const [text, setText] = useState("");
  return <Hoja title={txt("Sacar unas páginas")} onClose={onClose}><form style={{ display: "contents" }} onSubmit={(e) => { e.preventDefault(); if (text.trim() && !busy) onDone(text.trim()); }}><label className="pz-field"><span>{txt("Qué páginas")}{total ? txt(", de la 1 a la {total}", { total }) : ""}</span><input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="1-3, 5" /></label>{bad && <p className="pz-error" role="alert">{bad}</p>}<p className="pz-quiet">{txt("Se guardan en un PDF nuevo. El original no cambia.")}</p><button type="submit" className="pz-main" disabled={busy || !text.trim()}>{txt("Crear el PDF")}</button></form></Hoja>;
}
