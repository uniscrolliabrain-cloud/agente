// DRIVE_MINIATURAS_V1 - la foto pequeña de cada archivo en las listas de Drive: la suya si se puede enseñar; si no, una bonita de su tema.
import { useEffect, useRef, useState } from "react";
import { FileArchive, FileText, Play, Presentation, Table2 } from "lucide-react";
import type { DriveItem } from "../../api/espacio";
import { Icono, ICONS } from "./Icono";
import { conMini, miniDe } from "./miniaturas";
import { lookOf } from "./modelo";
import { fotoDe, porTemas } from "./temas";

const FOTOS = porTemas(Object.fromEntries(Object.entries(import.meta.glob<{ default: string }>("./fotos/*.webp", { eager: true, query: "?url" })).map(([k, m]) => [k, m.default])));

/** El dibujito de la esquina dice qué es, también en Word, hojas y presentaciones. */
const tipoDe = (n: DriveItem) => /spreadsheet|csv/.test(n.mime) ? Table2 : /presentation/.test(n.mime) ? Presentation : /wordprocessing/.test(n.mime) ? FileText : n.mime === "application/zip" ? FileArchive : ICONS[lookOf(n)];

export default function Cara({ item }: { item: DriveItem }) {
  const look = lookOf(item), propia = conMini(item), [url, setUrl] = useState<string | null | undefined>(undefined), sitio = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    setUrl(undefined); if (!propia || !sitio.current) return;
    // Solo lo que se ve o está a punto: al pasar deprisa por una lista larga, lo que se aleja deja de pedirse.
    let c: AbortController | null = null, hecho = false;
    const ojo = new IntersectionObserver((e) => {
      if (hecho) return;
      if (!e.at(-1)!.isIntersecting) { c?.abort(); c = null; return; }
      if (c) return; const mia = c = new AbortController();
      void miniDe(item, mia.signal).then((u) => { if (mia.signal.aborted) return; hecho = true; ojo.disconnect(); setUrl(u); });
    }, { rootMargin: "200px" });
    ojo.observe(sitio.current); return () => { ojo.disconnect(); c?.abort(); };
  }, [item.id, item.version, item.updatedAt, propia]); // eslint-disable-line react-hooks/exhaustive-deps
  if (look === "carpeta") return <Icono item={item} />;
  const tema = !propia || url === null ? fotoDe(item, FOTOS) : null, src = url ?? tema, Tipo = tipoDe(item);
  return <span className="es-cara" ref={sitio} data-look={look} aria-hidden="true">{src ? <img src={src} alt="" draggable={false} decoding="async" onError={() => setUrl(null)} /> : <Tipo size={21} />}{src && look !== "foto" && <i>{look === "video" ? <Play size={10} fill="currentColor" /> : <Tipo size={11} strokeWidth={2.4} />}</i>}</span>;
}
