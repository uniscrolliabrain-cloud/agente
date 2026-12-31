// MUSICA_LLAMADA_V1 - el botón de música de una llamada: abre un reproductor pequeño encima, sin salir de ella.
import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { Music, Pause, Play, SkipForward } from "lucide-react";
import { DE_CASA, guardaGustos, leeGustos, MusicaFondo, siguienteDe, volumen, type Tema } from "./musica-fondo";
import "./musica.css";

/** `habla`: si alguien está hablando ahora. Se mira a menudo para bajar la música. */
export default function Musica({ habla }: { habla: () => boolean }) {
  const [gustos, setGustos] = useState(leeGustos), [temas, setTemas] = useState<readonly Tema[]>(DE_CASA), [abierto, setAbierto] = useState(false), [fallo, setFallo] = useState("");
  const fondo = useRef<MusicaFondo | null>(null), oye = useRef(habla), ahora = useRef(gustos), caja = useRef<HTMLDivElement>(null); oye.current = habla; ahora.current = gustos;
  const cambia = (x: Partial<typeof gustos>) => setGustos((g) => { const n = { ...g, ...x }; guardaGustos(n); return n; });
  const todos = useRef(temas); todos.current = temas;
  const otra = () => { const t = siguienteDe(todos.current, ahora.current.cual); cambia({ cual: t.id, on: true }); };
  useEffect(() => {
    let m: MusicaFondo; try { m = new MusicaFondo(() => otra()); } catch { setFallo(txt("Este navegador no deja poner música.")); return; }
    fondo.current = m; void m.temas().then((t) => { if (fondo.current === m) setTemas(t); });
    const reloj = window.setInterval(() => m.nivel(ahora.current.on ? volumen(ahora.current.vol, oye.current()) : 0), 120);
    return () => { window.clearInterval(reloj); fondo.current = null; m.cierra(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const m = fondo.current; if (!m) return; setFallo("");
    if (!gustos.on) { m.calla(); return; }
    let vale = true; m.pon(gustos.cual).catch((e: unknown) => { if (vale) setFallo(e instanceof Error ? e.message : txt("No he podido poner la música.")); });
    return () => { vale = false; };
  }, [gustos.on, gustos.cual]);
  useEffect(() => {
    if (!abierto) return; const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener("pointerdown", fuera); return () => document.removeEventListener("pointerdown", fuera);
  }, [abierto]);
  const nombre = temas.find((t) => t.id === gustos.cual)?.nombre ?? txt("Música");
  return (
    // Escape cierra el reproductor, no la llamada.
    <div ref={caja} className="mus" onKeyDown={(e) => { if (abierto && e.key === "Escape") { e.stopPropagation(); setAbierto(false); } }}>
      <button type="button" aria-label={txt("Música")} aria-expanded={abierto} data-suena={(gustos.on && !fallo) || undefined} onClick={() => setAbierto(!abierto)}><Music size={24} aria-hidden="true" /></button>
      {abierto && <div className="mus-caja" role="group" aria-label={txt("Reproductor de música")}>
        <div><p><b>{nombre}</b><small role="status">{fallo || (gustos.on ? txt("Baja sola cuando habláis") : txt("En pausa"))}</small></p>
          <button type="button" aria-label={gustos.on ? txt("Parar la música") : txt("Poner la música")} onClick={() => cambia({ on: !gustos.on })}>{gustos.on ? <Pause size={22} /> : <Play size={22} />}</button>
          <button type="button" aria-label={txt("Otra canción")} onClick={otra}><SkipForward size={22} /></button></div>
        <label><span>{txt("Volumen")}</span><input type="range" min={0} max={100} value={gustos.vol} onChange={(e) => cambia({ vol: Number(e.target.value) })} /></label>
      </div>}
    </div>
  );
}
