// Lo que distingue al Agntia Code de El Mundo: los botones de Estudio, Vídeo y Terminal y el inicio de gaming y Roblox.
//
// JUEGO_ESTUDIO_V1 - se usa dentro de su app, con sus botones de abajo y su barra lateral siempre a la vista.
import { Blocks, Box, Clapperboard, Gamepad2, Music, PersonStanding, Shapes, SquareTerminal, type LucideIcon } from "lucide-react";
import { txt } from "../i18n";
import "./code-gaming.css";

type Panel = "estudio" | "video" | "terminal";
export type Paneles = { [p in Panel]?: { abierto: boolean; toca: () => void } };
const MANDOS: [Panel, string, LucideIcon][] = [["estudio", txt("Estudio", undefined, "juego"), Shapes], ["video", txt("Vídeo", undefined, "juego"), Clapperboard], ["terminal", txt("Terminal", undefined, "juego"), SquareTerminal]];

/** Arriba, junto a las conversaciones. Solo salen los que están encendidos en el servidor. */
export function MandosGaming({ paneles }: { paneles: Paneles }) {
  return <div className="jc-mandos" role="group" aria-label={txt("Paneles", undefined, "juego")}>{MANDOS.map(([id, nombre, Icon]) => { const p = paneles[id]; return p && <button key={id} type="button" aria-pressed={p.abierto} onClick={p.toca}><Icon size={18} aria-hidden="true" /><span>{nombre}</span></button>; })}</div>;
}

/** Sin conversación abierta: con qué se empieza. Lo que se escribe queda en el mensaje, sin enviar. */
export function InicioGaming({ escribe, estudio, video }: { escribe: (texto: string) => void; estudio?: (que: "personaje" | "musica" | "escena") => void; video?: () => void }) {
  const pon = (texto: string) => { escribe(texto); document.querySelector<HTMLTextAreaElement>(".agcode-shell[data-juego] .agcode-composer textarea")?.focus(); };
  const pieza = (Icon: LucideIcon, nombre: string, que: string, toca: () => void, grande = false) => <button type="button" data-grande={grande || undefined} onClick={toca}><Icon size={grande ? 26 : 21} aria-hidden="true" /><b>{nombre}</b><small>{que}</small></button>;
  return <div className="jc-inicio">
    <h2>{txt("¿Qué creamos hoy?", undefined, "juego")}</h2>
    <div>
      {pieza(Blocks, "Roblox", txt("Scripts, mapas y personajes", undefined, "juego"), () => pon(txt("Hazme un juego de Roblox: ", undefined, "juego")), true)}
      {pieza(Gamepad2, "El Mundo", txt("Un juego para jugarlo aquí", undefined, "juego"), () => pon(txt("Hazme un juego de El Mundo: ", undefined, "juego")), true)}
      {estudio && pieza(PersonStanding, txt("Personaje", undefined, "juego"), txt("En el Estudio", undefined, "juego"), () => estudio("personaje"))}
      {estudio && pieza(Box, txt("Objeto 3D", undefined, "juego"), txt("En el Estudio", undefined, "juego"), () => estudio("escena"))}
      {estudio && pieza(Music, txt("Música", undefined, "juego"), txt("En el Estudio", undefined, "juego"), () => estudio("musica"))}
      {video && pieza(Clapperboard, txt("Tráiler", undefined, "juego"), txt("Con tus partidas", undefined, "juego"), video)}
    </div>
  </div>;
}
