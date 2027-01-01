// WORLD_STUDIO_V1 - taller de personajes. El cerebro de aquí es el del personaje del juego, no el de Lucas.
import { txt, txtDato } from "../../i18n";
import { useEffect, useRef, type ReactNode } from "react";
import { Bot, Gamepad2, ScrollText } from "lucide-react";
import type { BrainKind, CharacterBrain, CharacterDraft } from "./contracts";
import { Avatar3D } from "./Avatar3D";
import { COLORS, EYES, HAIR_COLORS, SKINS } from "./fixtures";
import { useCascade } from "./motion";
import { Chips, Swatches, Toggle } from "./parts";
import { figuraDe, FIGURAS } from "./personas";

export const SECTIONS = ["Cuerpo", "Cara", "Pelo", "Ropa", "Extras", "Gestos", "Cerebro"] as const;
export type Section = (typeof SECTIONS)[number];
const BRAINS: { id: BrainKind; name: string; text: string; icon: typeof Bot }[] = [
  { id: "jugador", name: txt("Lo llevas tú"), text: txt("Se mueve con el joystick"), icon: Gamepad2 },
  { id: "script", name: txt("Sigue una rutina"), text: txt("Hace siempre lo mismo"), icon: ScrollText },
  { id: "ia", name: txt("Piensa solo"), text: txt("Conversa y decide con IA"), icon: Bot },
];

export function CharacterPage({ extra, who, section, onSection, onChange, onSave }: { extra?: (who: CharacterDraft, onChange: (c: CharacterDraft) => void) => ReactNode; who: CharacterDraft; section: Section; onSection: (s: Section) => void; onChange: (c: CharacterDraft) => void; onSave: () => void }) {
  const set = <K extends keyof CharacterDraft>(k: K) => (v: CharacterDraft[K]) => onChange({ ...who, [k]: v });
  const brain = <K extends keyof CharacterBrain>(k: K, v: CharacterBrain[K]) => onChange({ ...who, brain: { ...who.brain, [k]: v } });
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = tabs.current, on = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && on) row.scrollTo({ left: on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  }, [section]);
  const options = useRef<HTMLDivElement>(null);
  useCascade(options, ".ws-field > span, .ws-chips > *, .ws-swatches > *, .ws-field > :is(input, textarea), .ws-brains > *, .ws-more > summary", `${section}/${who.brain.kind}`, { from: "right" });
  const b = who.brain;
  const area = (k: "personality" | "story" | "goals" | "prompt" | "knowledge", label: string, placeholder: string) => (
    <label className="ws-field"><span>{label}</span><textarea rows={2} value={b[k]} placeholder={placeholder} onChange={(ev) => brain(k, ev.target.value)} /></label>
  );
  return (
    <div className="ws-character">
      <div className="ws-stage-doll"><Avatar3D who={who} />
        <label className="ws-name"><span className="ws-sr">{txt("Nombre del personaje")}</span><input value={who.name} maxLength={24} placeholder={txt("Ponle nombre")} onChange={(ev) => set("name")(ev.target.value)} /></label>
      </div>
      <div className="ws-custom">
        <div ref={tabs} className="ws-chips ws-sections" data-noswipe role="group" aria-label={txt("Qué cambiar")}>{SECTIONS.map((s) => <button key={s} type="button" aria-pressed={s === section} onClick={() => onSection(s)}>{txtDato(s)}</button>)}</div>
        <div ref={options} className="ws-options" key={section}>
          {section === "Cuerpo" && <><div className="ws-field"><span>{txt("Figura")}</span><Chips label={txt("Figura")} pinta={(n) => n === "Sol" ? n : txtDato(n)} options={["Muñeco", ...FIGURAS.map((f) => f.nombre)]} value={figuraDe(who.modelo)?.nombre ?? "Muñeco"} onChange={(n) => { const { modelo: _, ...resto } = who, f = FIGURAS.find((x) => x.nombre === n); onChange(f ? { ...resto, modelo: f.id } : resto); }} /></div><Swatches label={txt("Tono de piel")} colors={SKINS} value={who.skin} onChange={set("skin")} />
            <label className="ws-field"><span>{txt("Papel en el juego")}</span><input value={who.role} maxLength={40} placeholder={txt("Camarero, vecina, guardián…")} onChange={(ev) => set("role")(ev.target.value)} /></label></>}
          {section === "Cara" && <><div className="ws-field"><span>{txt("Expresión")}</span><Chips label={txt("Expresión")} options={["Alegre", "Risa", "Tranquilo", "Sorpresa", "Travieso", "Serio"]} value={who.face} onChange={set("face")} /></div>
            <div className="ws-field"><span>{txt("Barba")}</span><Chips label={txt("Barba")} options={["Sin barba", "Corta", "Larga"]} value={who.beard ?? "Sin barba"} onChange={set("beard")} /></div><Swatches label={txt("Ojos")} colors={EYES} value={who.eyes ?? EYES[0]!} onChange={set("eyes")} /></>}
          {section === "Pelo" && <><div className="ws-field"><span>{txt("Peinado")}</span><Chips label={txt("Peinado")} options={["Despeinado", "Rizado", "Flequillo", "Largo", "Moño", "Rapado"]} value={who.hair} onChange={set("hair")} /></div><Swatches label={txt("Color de pelo")} colors={HAIR_COLORS} value={who.hairColor} onChange={set("hairColor")} /></>}
          {section === "Ropa" && <><div className="ws-field"><span>{txt("Arriba")}</span><Chips label={txt("Parte de arriba")} options={["Sudadera", "Camiseta", "Chaqueta", "Camisa con corbata"]} value={who.top} onChange={set("top")} /></div>
            <Swatches label={txt("Color de arriba")} colors={COLORS} value={who.topColor} onChange={set("topColor")} /><Swatches label={txt("Pantalón")} colors={COLORS} value={who.bottomColor} onChange={set("bottomColor")} /><Swatches label={txt("Zapatillas")} colors={COLORS} value={who.shoeColor} onChange={set("shoeColor")} /></>}
          {section === "Extras" && <div className="ws-field"><span>{txt("Accesorio")}</span><Chips label={txt("Accesorio")} options={["Nada", "Gorra", "Gafas", "Cascos", "Mochila"]} value={who.accessory} onChange={set("accessory")} /></div>}
          {section === "Gestos" && <div className="ws-field"><span>{txt("Animación")}</span><Chips label={txt("Animación")} options={["Quieto", "Saludar", "Caminar", "Bailar"]} value={who.animation} onChange={set("animation")} /></div>}
          {section === "Cerebro" && <>
            <div className="ws-brains" role="group" aria-label={txt("Quién lo controla")}>{BRAINS.map(({ id, name, text, icon: Icon }) => <button key={id} type="button" aria-pressed={b.kind === id} onClick={() => brain("kind", id)}><Icon size={22} /><span><b>{name}</b><small>{text}</small></span></button>)}</div>
            {b.kind === "script" && <div className="ws-field"><span>{txt("Rutina")}</span><Chips label={txt("Rutina")} options={["Pasea por la plaza", "Atiende un local", "Vigila", "Sigue al jugador"]} value={b.routine} onChange={(v) => brain("routine", v)} /></div>}
            {b.kind === "ia" && <>{area("personality", txt("Personalidad"), txt("Curioso, despistado, muy amable…"))}{area("goals", txt("Qué quiere"), txt("Vender el mejor café de la plaza"))}
              <details className="ws-more"><summary>{txt("Avanzado")}</summary>{area("story", txt("Historia"), txt("De dónde viene y a quién conoce"))}{area("knowledge", txt("Qué sabe"), txt("El menú, el mapa, los secretos…"))}{area("prompt", txt("Instrucciones del sistema"), txt("Habla siempre en frases cortas"))}<Toggle label={txt("Recuerda a los jugadores")} value={b.memory} onChange={(v) => brain("memory", v)} />
                <label className="ws-field"><span>{txt("Modelo")}</span><input value={b.model} onChange={(ev) => brain("model", ev.target.value)} /></label></details></>}
            {b.kind === "ia" && extra?.(who, onChange)}
          </>}
        </div>
        <button type="button" className="ws-main-btn" onClick={onSave}>{txt("Guardar personaje")}</button>
      </div>
    </div>
  );
}
