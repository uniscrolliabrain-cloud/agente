// MUSICA_LLAMADA_V1 - el botón de música y su reproductor pequeño, que se abre encima. Es el mismo en el chat, en las llamadas y en el juego.
import { txt, txtDato } from "../i18n";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Disc3, Music, Pause, Play, SkipForward } from "lucide-react";
import { musica } from "./musica-fondo";
import "./musica.css";

interface Props { donde: "llamada" | "chat" | "juego"; nombre: string; nota: string; on: boolean; movida: boolean; vol: number; /** ESTILOS_DJ_V1 - los que hay ahora y el elegido. */ estilos: readonly string[]; estilo: string; onEstilo(estilo: string): void; /** Abre la mesa con el curso. */ onAprende?: (() => void) | undefined; onOn(on: boolean): void; onMovida(movida: boolean): void; onVol(vol: number): void; onOtra(): void }
export function Mandos({ donde, nombre, nota, on, movida, vol, estilos, estilo, onOn, onMovida, onVol, onOtra, onEstilo, onAprende }: Props) {
  const [abierto, setAbierto] = useState(false), caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return; const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener("pointerdown", fuera, true); return () => document.removeEventListener("pointerdown", fuera, true);
  }, [abierto]);
  return (
    // Escape cierra el reproductor, no la llamada.
    <div ref={caja} className="mus" data-donde={donde} onKeyDown={(e) => { if (abierto && e.key === "Escape") { e.stopPropagation(); setAbierto(false); } }}>
      <button type="button" className={donde === "chat" ? "jg-icono" : "mus-abre"} aria-label={txt("Música")} aria-expanded={abierto} data-suena={on || undefined} onClick={() => setAbierto(!abierto)}><Music size={donde === "llamada" ? 24 : 20} aria-hidden="true" /></button>
      {abierto && <div className="mus-caja" role="group" aria-label={txt("Reproductor de música")}>
        <div><p><b>{nombre}</b><small role="status">{nota}</small></p>
          <button type="button" aria-label={on ? txt("Parar la música", undefined, "juego") : txt("Poner la música", undefined, "juego")} onClick={() => onOn(!on)}>{on ? <Pause size={22} /> : <Play size={22} />}</button>
          <button type="button" aria-label={txt("Otra canción", undefined, "juego")} onClick={onOtra}><SkipForward size={22} /></button></div>
        <div className="mus-aire" role="group" aria-label={txt("Qué música", undefined, "juego")}>{([[true, txt("Movida", undefined, "juego")], [false, txt("Tranquila", undefined, "juego")]] as const).map(([x, texto]) => <button key={texto} type="button" aria-pressed={movida === x} onClick={() => onMovida(x)}>{texto}</button>)}</div>
        {estilos.length > 1 && <div className="mus-estilos" role="group" aria-label={txt("Estilo", undefined, "juego")}>{["", ...estilos].map((x) => <button key={x} type="button" aria-pressed={estilo === x} onClick={() => onEstilo(x)}>{x ? txtDato(x) : txt("Todo", undefined, "juego")}</button>)}</div>}
        <label><span>{txt("Volumen", undefined, "juego")}</span><input type="range" min={0} max={100} value={vol} onChange={(e) => onVol(Number(e.target.value))} /></label>
        {onAprende && <button type="button" className="mus-aprende" onClick={() => { setAbierto(false); onAprende(); }}><Disc3 size={18} aria-hidden="true" />{txt("Aprender DJ", undefined, "juego")}</button>}
      </div>}
    </div>
  );
}

/** `habla`: si alguien está hablando ahora. Se mira a menudo para bajar la música. */
export default function Musica({ habla, llamada = false, donde = "llamada", aprende }: { habla: () => boolean; llamada?: boolean; donde?: "llamada" | "chat"; aprende?: () => void }) {
  useSyncExternalStore(musica.suscribe, musica.version); const oye = useRef(habla); oye.current = habla;
  useEffect(() => musica.usa({ habla: () => oye.current(), llamada }), [llamada]);
  const { on, movida, vol, estilo } = musica.gustos;
  return <Mandos donde={donde} nombre={musica.nombre} nota={musica.fallo || (on ? txt("Baja sola cuando habláis", undefined, "juego") : txt("En pausa", undefined, "juego"))} on={on} movida={movida} vol={vol} estilos={musica.estilos} estilo={estilo} onEstilo={(x) => musica.cambia({ estilo: x, on: true })} onAprende={aprende}
    onOn={(x) => musica.cambia({ on: x })} onMovida={(x) => musica.cambia({ movida: x, estilo: "", on: true })} onVol={(x) => musica.cambia({ vol: x })} onOtra={() => musica.otra()} />;
}
