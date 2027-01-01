// Pedir una pieza 3D sin montarla: con palabras o con una foto. La hacen los modelos de este servidor, sin gastar.
import { txt } from "../../../i18n";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Undo2 } from "lucide-react";
import type { Encargo3D } from "@agente/domain/render";
import { said } from "../../piel-v1/Pedir";
import { Hoja } from "../../piel-v1/Piel";
import { caja, LADO, quitaFondo, type Foto } from "./recorta";

type Manda = { onClose: () => void; manda: (e: Encargo3D) => Promise<unknown> };
function useManda(manda: Manda["manda"]) {
  const [va, setVa] = useState(false), [mal, setMal] = useState("");
  return { va, mal, setMal, haz: (e: Encargo3D) => { setVa(true); setMal(""); manda(e).catch((x: unknown) => { setMal(said(x)); setVa(false); }); } };
}
export function DesdePalabras({ onClose, manda }: Manda) {
  const [t, setT] = useState(""), { va, mal, haz } = useManda(manda);
  return <Hoja title={txt("Con palabras")} onClose={onClose}><form className="r3-form" onSubmit={(e: FormEvent) => { e.preventDefault(); if (t.trim().length > 2 && !va) haz({ pide: t.trim() }); }}>
    <label>{txt("¿Qué quieres?")}<textarea value={t} onChange={(e) => setT(e.target.value)} maxLength={500} rows={4} autoFocus placeholder={txt("Un cofre de madera con herrajes de metal, un poco abierto")} /></label>
    <p className="pz-quiet">{txt("Mejor un solo objeto sencillo. Lo hace un modelo pequeño del servidor: tarda unos 20 minutos, no gasta dinero y no siempre acierta. Puedes salir: te avisa al acabar.")}</p>
    {mal && <p className="pz-error" role="alert">{mal}</p>}<button type="submit" className="pz-main" disabled={t.trim().length < 3 || va}>{va ? txt("Un momento…") : txt("Hacer la pieza")}</button>
  </form></Hoja>;
}

async function abre(f: File): Promise<Foto> {
  const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(b, 0, 0, c.width, c.height); b.close(); return { an: c.width, al: c.height, d: x.getImageData(0, 0, c.width, c.height).data };
}
export function DesdeFoto({ onClose, manda }: Manda) {
  const [foto, setFoto] = useState<Foto | null>(null), [fuerza, setFuerza] = useState(0.1), [toques, setToques] = useState<{ x: number; y: number }[]>([]), [queda, setQueda] = useState(1), tela = useRef<HTMLCanvasElement>(null), sitio = useRef({ x: 0, y: 0, k: 1 }), { va, mal, setMal, haz } = useManda(manda);
  useEffect(() => {
    if (!foto || !tela.current) return;
    const f = { ...foto, d: new Uint8ClampedArray(foto.d) }, q = quitaFondo(f, fuerza, toques), de = caja(f), c = tela.current, x = c.getContext("2d")!; c.width = c.height = LADO; setQueda(de ? q : 0); if (!de) return;
    const s = document.createElement("canvas"); s.width = f.an; s.height = f.al; s.getContext("2d")!.putImageData(new ImageData(f.d, f.an, f.al), 0, 0);
    const k = (LADO * 0.88) / Math.max(de.an, de.al), an = de.an * k, al = de.al * k; sitio.current = { x: de.x - (LADO - an) / 2 / k, y: de.y - (LADO - al) / 2 / k, k }; x.imageSmoothingQuality = "high"; x.drawImage(s, de.x, de.y, de.an, de.al, (LADO - an) / 2, (LADO - al) / 2, an, al);
  }, [foto, fuerza, toques]);
  const toca = (e: MouseEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(), m = Math.min(r.width, r.height) / LADO, s = sitio.current, a = (v: number, de: number, w: number, o: number) => Math.floor((v - de - (w - LADO * m) / 2) / m / s.k + o); setToques((t) => [...t, { x: a(e.clientX, r.left, r.width, s.x), y: a(e.clientY, r.top, r.height, s.y) }].slice(-40)); };
  const vale = foto && queda > 0.01 && queda < 0.97;
  return <Hoja title={txt("Con una foto")} onClose={onClose}><div className="r3-form">
    <p className="pz-quiet">{txt("Un solo objeto, entero, de frente y sobre un fondo liso.")}</p>
    <label className="pz-second r3-elige">{foto ? txt("Elegir otra foto") : txt("Elegir la foto")}<input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setMal(""); abre(f).then((x) => { setToques([]); setFoto(x); }, () => setMal(txt("No he podido abrir esa foto."))); }} /></label>
    {foto && <><div className="r3-recorte"><canvas ref={tela} role="img" aria-label={txt("El objeto sin el fondo")} onClick={toca} /></div>
      <label className="r3-barra r3-quita"><span>{txt("Quitar fondo")}</span><input type="range" min={0} max={1} step={0.05} value={fuerza} onChange={(e) => setFuerza(Number(e.target.value))} /></label>
      <p className="pz-quiet">{vale ? txt("Toca el fondo que haya quedado para borrarlo, o mueve la barra. Tarda unos 5 minutos, no gasta dinero y te avisa al acabar.") : queda >= 0.97 ? txt("No distingo el fondo. Tócalo, sube la barra o usa una foto con el fondo liso.") : txt("Se ha borrado todo. Baja la barra.")}</p></>}
    {toques.length > 0 && <button type="button" className="pz-second" onClick={() => setToques((t) => t.slice(0, -1))}><Undo2 size={17} />{txt("Deshacer el último toque")}</button>}
    {mal && <p className="pz-error" role="alert">{mal}</p>}
    <button type="button" className="pz-main" disabled={!vale || va} onClick={() => haz({ foto: tela.current!.toDataURL("image/png").split(",")[1]! })}>{va ? txt("Un momento…") : txt("Hacer la pieza")}</button>
  </div></Hoja>;
}
