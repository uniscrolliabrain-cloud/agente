// WORLD_STUDIO_V1 - taller de personajes. El cerebro de aquí es el del personaje del juego, no el de Lucas.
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
  { id: "jugador", name: "Lo llevas tú", text: "Se mueve con el joystick", icon: Gamepad2 },
  { id: "script", name: "Sigue una rutina", text: "Hace siempre lo mismo", icon: ScrollText },
  { id: "ia", name: "Piensa solo", text: "Conversa y decide con IA", icon: Bot },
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
        <label className="ws-name"><span className="ws-sr">Nombre del personaje</span><input value={who.name} maxLength={24} placeholder="Ponle nombre" onChange={(ev) => set("name")(ev.target.value)} /></label>
      </div>
      <div className="ws-custom">
        <div ref={tabs} className="ws-chips ws-sections" data-noswipe role="group" aria-label="Qué cambiar">{SECTIONS.map((s) => <button key={s} type="button" aria-pressed={s === section} onClick={() => onSection(s)}>{s}</button>)}</div>
        <div ref={options} className="ws-options" key={section}>
          {section === "Cuerpo" && <><div className="ws-field"><span>Figura</span><Chips label="Figura" options={["Muñeco", ...FIGURAS.map((f) => f.nombre)]} value={figuraDe(who.modelo)?.nombre ?? "Muñeco"} onChange={(n) => { const { modelo: _, ...resto } = who, f = FIGURAS.find((x) => x.nombre === n); onChange(f ? { ...resto, modelo: f.id } : resto); }} /></div><Swatches label="Tono de piel" colors={SKINS} value={who.skin} onChange={set("skin")} />
            <label className="ws-field"><span>Papel en el juego</span><input value={who.role} maxLength={40} placeholder="Camarero, vecina, guardián…" onChange={(ev) => set("role")(ev.target.value)} /></label></>}
          {section === "Cara" && <><div className="ws-field"><span>Expresión</span><Chips label="Expresión" options={["Alegre", "Risa", "Tranquilo", "Sorpresa", "Travieso", "Serio"]} value={who.face} onChange={set("face")} /></div>
            <div className="ws-field"><span>Barba</span><Chips label="Barba" options={["Sin barba", "Corta", "Larga"]} value={who.beard ?? "Sin barba"} onChange={set("beard")} /></div><Swatches label="Ojos" colors={EYES} value={who.eyes ?? EYES[0]!} onChange={set("eyes")} /></>}
          {section === "Pelo" && <><div className="ws-field"><span>Peinado</span><Chips label="Peinado" options={["Despeinado", "Rizado", "Flequillo", "Largo", "Moño", "Rapado"]} value={who.hair} onChange={set("hair")} /></div><Swatches label="Color de pelo" colors={HAIR_COLORS} value={who.hairColor} onChange={set("hairColor")} /></>}
          {section === "Ropa" && <><div className="ws-field"><span>Arriba</span><Chips label="Parte de arriba" options={["Sudadera", "Camiseta", "Chaqueta", "Camisa con corbata"]} value={who.top} onChange={set("top")} /></div>
            <Swatches label="Color de arriba" colors={COLORS} value={who.topColor} onChange={set("topColor")} /><Swatches label="Pantalón" colors={COLORS} value={who.bottomColor} onChange={set("bottomColor")} /><Swatches label="Zapatillas" colors={COLORS} value={who.shoeColor} onChange={set("shoeColor")} /></>}
          {section === "Extras" && <div className="ws-field"><span>Accesorio</span><Chips label="Accesorio" options={["Nada", "Gorra", "Gafas", "Cascos", "Mochila"]} value={who.accessory} onChange={set("accessory")} /></div>}
          {section === "Gestos" && <div className="ws-field"><span>Animación</span><Chips label="Animación" options={["Quieto", "Saludar", "Caminar", "Bailar"]} value={who.animation} onChange={set("animation")} /></div>}
          {section === "Cerebro" && <>
            <div className="ws-brains" role="group" aria-label="Quién lo controla">{BRAINS.map(({ id, name, text, icon: Icon }) => <button key={id} type="button" aria-pressed={b.kind === id} onClick={() => brain("kind", id)}><Icon size={22} /><span><b>{name}</b><small>{text}</small></span></button>)}</div>
            {b.kind === "script" && <div className="ws-field"><span>Rutina</span><Chips label="Rutina" options={["Pasea por la plaza", "Atiende un local", "Vigila", "Sigue al jugador"]} value={b.routine} onChange={(v) => brain("routine", v)} /></div>}
            {b.kind === "ia" && <>{area("personality", "Personalidad", "Curioso, despistado, muy amable…")}{area("goals", "Qué quiere", "Vender el mejor café de la plaza")}
              <details className="ws-more"><summary>Avanzado</summary>{area("story", "Historia", "De dónde viene y a quién conoce")}{area("knowledge", "Qué sabe", "El menú, el mapa, los secretos…")}{area("prompt", "Instrucciones del sistema", "Habla siempre en frases cortas")}<Toggle label="Recuerda a los jugadores" value={b.memory} onChange={(v) => brain("memory", v)} />
                <label className="ws-field"><span>Modelo</span><input value={b.model} onChange={(ev) => brain("model", ev.target.value)} /></label></details></>}
            {b.kind === "ia" && extra?.(who, onChange)}
          </>}
        </div>
        <button type="button" className="ws-main-btn" onClick={onSave}>Guardar personaje</button>
      </div>
    </div>
  );
}
