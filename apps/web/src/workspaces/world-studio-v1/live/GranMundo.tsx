// GRAN_MUNDO_V2 - la pantalla para jugar el gran mundo: el prado, el muelle, el lago y la isla.
// Es la misma ventana del estudio: solo cambia el motor que dibuja dentro.
import { useCallback, useEffect, useRef, useState, type PointerEvent as Ptr } from "react";
import type { BigDoc, WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import type { CharacterDraft } from "../contracts";
import { PlayControls } from "../PlayMode";
import { useCovered } from "../useCovered";
import { BigEngine, type BigStats } from "./open-engine";
import type { Quality } from "./worldgen";
import { worldsFor } from "./worlds";

const ORDER: ("auto" | Quality)[] = ["auto", "alta", "media", "baja"];
const NAMES: Record<string, string> = { auto: "Calidad: sola", alta: "Calidad: alta", media: "Calidad: media", baja: "Calidad: baja" };
interface Props { summary: WorldSummary; doc: BigDoc; who: CharacterDraft; onExit: () => void }

export default function GranMundo({ summary, doc, who, onExit }: Props) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engine = useRef<BigEngine | null>(null);
  const [stats, setStats] = useState<BigStats | null>(null), [prompt, setPrompt] = useState("Saltar"), [quality, setQuality] = useState<"auto" | Quality>("auto");
  const [saving, setSaving] = useState<"guardado" | "guardando" | "error">("guardado"), [problem, setProblem] = useState<string | null>(null);
  useCovered(root, true);

  // Guardar solo lo que cambia: los elementos quitados del terreno. El resto sale siempre de la semilla.
  const api = useRef(worldsFor()), version = useRef(summary.version), cut = useRef(doc.cut.slice()), alive = useRef(true), timer = useRef(0), chain = useRef<Promise<void>>(Promise.resolve());
  const save = useCallback(async () => {
    window.clearTimeout(timer.current);
    const run = async () => {
      try {
        setSaving("guardando");
        const next: BigDoc = { ...doc, cut: cut.current.slice() };
        const res = await api.current.save(summary.id, version.current, next); version.current = res.version;
        if (alive.current) { setSaving("guardado"); setProblem(null); }
      } catch (e) { if (alive.current) { setSaving("error"); setProblem(e instanceof Error && e.message ? e.message : "No se ha podido guardar"); } }
    };
    chain.current = chain.current.then(run, run); return chain.current;
  }, [doc, summary.id]);
  const soon = useCallback(() => { window.clearTimeout(timer.current); setSaving("guardando"); timer.current = window.setTimeout(() => void save(), 1200); }, [save]);

  const initial = useRef({ seed: doc.seed, who, cut: doc.cut, soon });
  useEffect(() => {
    const el = canvas.current, parent = root.current; if (!el || !parent) return;
    alive.current = true;
    let made: BigEngine | null = null;
    try {
      made = new BigEngine(el, { seed: initial.current.seed, who: initial.current.who, cut: initial.current.cut, quality: "auto",
        hooks: { onStats: (s) => setStats(s), onPrompt: (t) => setPrompt(t), onCut: (id) => { cut.current.push(id); initial.current.soon(); } } });
    } catch (e) { console.error("El gran mundo no ha arrancado", e); setProblem("El móvil no puede con el 3D ahora mismo."); return; }
    engine.current = made;
    const lost = (ev: Event) => { ev.preventDefault(); setProblem("El móvil ha cerrado el 3D. Sal de Gaming y vuelve a entrar."); };
    el.addEventListener("webglcontextlost", lost);
    const down = (ev: KeyboardEvent) => { if (ev.repeat) return; made?.key(ev.code, true); if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(ev.code)) ev.preventDefault(); };
    const up = (ev: KeyboardEvent) => made?.key(ev.code, false);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    const hide = () => { if (document.visibilityState === "hidden") void save(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      alive.current = false; el.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); document.removeEventListener("visibilitychange", hide);
      engine.current = null; made?.destroy(); void save();
    };
  }, [save]);

  // Un dedo gira la cámara; dos dedos la acercan o la alejan.
  const pointers = useRef(new Map<number, { x: number; y: number }>()), pinch = useRef(0);
  const onDown = (ev: Ptr<HTMLDivElement>) => { if (ev.pointerType === "mouse" && ev.button !== 0) return; ev.currentTarget.setPointerCapture?.(ev.pointerId); pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()]; pinch.current = Math.hypot(a!.x - b!.x, a!.y - b!.y); } };
  const onMove = (ev: Ptr<HTMLDivElement>) => {
    const p = pointers.current.get(ev.pointerId); if (!p) return; const before = { x: p.x, y: p.y }; pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()], gap = Math.hypot(a!.x - b!.x, a!.y - b!.y); if (pinch.current > 10 && gap > 10) engine.current?.zoom(pinch.current / gap); pinch.current = gap; }
    else engine.current?.rotate(ev.clientX - before.x, ev.clientY - before.y);
  };
  const onUp = (ev: Ptr<HTMLDivElement>) => { pointers.current.delete(ev.pointerId); pinch.current = 0; };
  const cycle = () => { const next = ORDER[(ORDER.indexOf(quality) + 1) % ORDER.length]!; setQuality(next); engine.current?.setQuality(next); };

  return (
    <div ref={root} className="ws-root gm-root">
      <div className="ws-photo ws-live gm-play" role="application" aria-label={`${doc.name} en 3D`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(ev) => ev.preventDefault()}>
        <canvas ref={canvas} />
        <div className="gm-hud" role="status">
          <button type="button" onClick={cycle} aria-label="Cambiar la calidad de imagen">{NAMES[quality]}</button>
          {stats && <span>{stats.fps} fps · {stats.chunks} trozos · {stats.drawCalls} dibujos{stats.memoryMB ? ` · ${stats.memoryMB} MB` : ""}</span>}
        </div>
        {stats && <div className="gm-where" aria-live="polite"><b>{stats.heading}</b><span>{stats.at}</span></div>}
        {saving !== "guardado" && <div className="gm-save" data-state={saving} role="status">{saving === "guardando" ? "Guardando…" : "No se ha podido guardar"}</div>}
        {problem && <div className="ws-state" role="status">{problem}</div>}
        <span className="gm-prompt" aria-hidden="true">{prompt}</span>
      </div>
      {!problem && <PlayControls talk={false} exitLabel="Salir" onMove={(x, y) => engine.current?.move(x, y)} onExit={() => { void save().then(() => onExit()); }} onUse={() => engine.current?.use()} onSay={() => undefined} onVoice={() => undefined} />}
    </div>
  );
}
