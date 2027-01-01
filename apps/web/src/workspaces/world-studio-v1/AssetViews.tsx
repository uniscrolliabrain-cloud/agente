// WORLD_STUDIO_V1 - recursos: carrusel, biblioteca y ficha. Todo sale del mismo catálogo.
import { txt, txtDato } from "../../i18n";
import { nombrePieza } from "./live/nombre-pieza";
import { useEffect, useMemo, useRef, useState } from "react";
import { picture } from "./live/catalog";
import { ArrowRight, Package, Search } from "lucide-react";
import type { AssetCategory, WorldAsset } from "./contracts";
import { CATEGORIES } from "./fixtures";
import { HOLD_MS, SLOP_PX } from "./gestures";
import { nudge, useCascade } from "./motion";
import { Chips, Sheet } from "./parts";

const STATUS: Record<WorldAsset["status"], string> = { disponible: txt("Disponible"), catalogado: txt("En catálogo, sin importar"), ejemplo: txt("Ejemplo de diseño") };
/** Las miniaturas del servidor piden sesión: se traen cuando van a verse. */
function PrivateThumb({ url }: { url: string }) {
  const box = useRef<HTMLSpanElement>(null), [src, setSrc] = useState("");
  useEffect(() => {
    let alive = true; const eye = new IntersectionObserver(([e]) => { if (!e?.isIntersecting) return; eye.disconnect(); picture(url).then((s) => { if (alive) setSrc(s); }, () => undefined); }, { rootMargin: "200px" });
    if (box.current) eye.observe(box.current); return () => { alive = false; eye.disconnect(); };
  }, [url]);
  return src ? <img src={src} alt="" draggable={false} /> : <span ref={box} className="ws-nothumb"><Package size={26} /></span>;
}
export const Thumb = ({ asset }: { asset: Pick<WorldAsset, "thumb"> }) => (asset.thumb?.startsWith("/api/") ? <PrivateThumb url={asset.thumb} /> : asset.thumb ? <img src={asset.thumb} alt="" draggable={false} loading="lazy" /> : <span className="ws-nothumb"><Package size={26} /></span>);

/** Tocar elige; tocar otra vez o mantener pulsado abre la ficha. */
function AssetCard({ asset, on, onPick, onOpen }: { asset: WorldAsset; on: boolean; onPick: () => void; onOpen: () => void }) {
  const hold = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null), used = useRef(false);
  const stop = () => { if (hold.current) clearTimeout(hold.current.t); hold.current = null; };
  return (
    <button type="button" className="ws-asset" aria-pressed={on} aria-label={`${nombrePieza(asset.name)}${on ? txt(", elegido. Toca otra vez para ver sus variantes") : ""}`}
      onPointerDown={(ev) => {
        used.current = false; stop();
        hold.current = { x: ev.clientX, y: ev.clientY, t: setTimeout(() => { used.current = true; hold.current = null; navigator.vibrate?.(10); onOpen(); }, HOLD_MS) };
      }}
      onPointerMove={(ev) => { if (hold.current && Math.hypot(ev.clientX - hold.current.x, ev.clientY - hold.current.y) > SLOP_PX) stop(); }}
      onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop} onContextMenu={(ev) => ev.preventDefault()}
      onClick={(ev) => { if (used.current) { used.current = false; return; } if (on) { onOpen(); return; } nudge(ev.currentTarget, "x"); onPick(); }}>
      <Thumb asset={asset} /><span>{nombrePieza(asset.name)}</span>
    </button>
  );
}
export function AssetCarousel({ assets, picked, onPick, onOpen, onAll }: { assets: WorldAsset[]; picked: string | null; onPick: (id: string) => void; onOpen: (id: string) => void; onAll: () => void }) {
  return (
    <div className="ws-carousel" data-noswipe role="group" aria-label={txt("Piezas para construir")}>
      {assets.map((a) => <AssetCard key={a.id} asset={a} on={a.id === picked} onPick={() => onPick(a.id)} onOpen={() => onOpen(a.id)} />)}
      <button type="button" className="ws-asset ws-all" onClick={onAll}><span className="ws-nothumb"><ArrowRight size={24} /></span><span>{txt("Ver todo")}</span></button>
    </div>
  );
}
export function AssetLibrary({ assets, category, onCategory, picked, onOpen }: { assets: WorldAsset[]; category: AssetCategory | null; onCategory: (c: AssetCategory | null) => void; picked: string | null; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const found = useMemo(() => { const n = q.trim().toLocaleLowerCase("es"); return assets.filter((a) => (!category || a.category === category) && (!n || `${a.name} ${nombrePieza(a.name)} ${a.variants.join(" ")}`.toLocaleLowerCase("es").includes(n))); }, [assets, category, q]);
  const [many, setMany] = useState(48);
  useEffect(() => setMany(48), [category, q]);
  const root = useRef<HTMLDivElement>(null);
  useCascade(root, ".ws-piece, .ws-none > *", category);
  return (
    <div ref={root} className="ws-library">
      <label className="ws-search"><Search size={19} aria-hidden="true" /><span className="ws-sr">{txt("Buscar piezas")}</span><input type="search" value={q} placeholder={txt("Busca una casa, un coche…")} onChange={(ev) => setQ(ev.target.value)} /></label>
      <Chips label={txt("Categoría")} options={["Todo", ...CATEGORIES] as const} value={category ?? "Todo"} onChange={(c) => onCategory(c === "Todo" ? null : c)} />
      {found.length ? <div className="ws-grid">{found.slice(0, many).map((a) => <button key={a.id} type="button" className="ws-piece" aria-pressed={a.id === picked} onClick={() => onOpen(a.id)}><Thumb asset={a} /><b>{nombrePieza(a.name)}</b><small>{a.variants.length > 1 ? txt("{n} variantes", { n: a.variants.length }) : txtDato(a.category)}</small></button>)}{found.length > many && <button type="button" className="ws-soft-btn" style={{ gridColumn: "1 / -1" }} onClick={() => setMany((n) => n + 60)}>{txt("Ver más (")}{found.length - many})</button>}</div>
        : <div className="ws-none"><Package size={30} /><b>{txt("Aún no hay piezas aquí")}</b><p>{txt("Prueba otra palabra o mira en «Todo».")}</p></div>}
    </div>
  );
}
export function AssetSheet({ asset, onClose, onPlace, onImport }: { asset: WorldAsset; onClose: () => void; onPlace: (variant: string | undefined) => void; onImport: () => void }) {
  const [variant, setVariant] = useState<string | null>(asset.variants[0] ?? null);
  return (
    <Sheet title={nombrePieza(asset.name)} note={`${txtDato(asset.category)} · ${STATUS[asset.status]}`} onClose={onClose}>
      <div className="ws-asset-hero"><Thumb asset={asset} /></div>
      {asset.variants.length > 0 && <div className="ws-field"><span>{txt("Variante")}</span><Chips label={txt("Variante")} options={asset.variants} value={variant} onChange={setVariant} /></div>}
      {asset.status === "catalogado" ? <button type="button" className="ws-main-btn" onClick={onImport}>{txt("Importar")}</button> : <button type="button" className="ws-main-btn" onClick={() => onPlace(variant ?? undefined)}>{txt("Colocar en el mundo")}</button>}
    </Sheet>
  );
}
