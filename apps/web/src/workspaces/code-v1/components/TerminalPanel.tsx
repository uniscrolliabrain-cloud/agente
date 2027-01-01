// CODE_TERMINALS_V1 - el panel de abajo: tirador, terminales deslizando, boton X/+ y teclas.
import { txt } from "../../../i18n";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Plus, X } from "lucide-react";
import { uploadForChat } from "../../../lib/chat-photo";
import { photoToTerminal, terminalLabel } from "../adapters/CodeTerminals";
import { HIDE_BELOW, MIN_PANEL, ownTouches, panelHeight, swipeOffset, swipeResult } from "../adapters/terminal-touch";
import type { CodeTerminals } from "../hooks/useCodeTerminals";
import TerminalScreen, { type ScreenKeys } from "./TerminalScreen";
import "../styles/code-terminal.css";

const KEYS = [[txt("Esc"), "Escape"], ["Tab", "Tab"], [txt("Ctrl"), "ctrl"], ["↑", "ArrowUp"], ["↓", "ArrowDown"], ["←", "ArrowLeft"], ["→", "ArrowRight"], [txt("Ctrl+C"), "\x03"], [txt("Intro"), "Enter"]] as const;
const spoken: Record<string, string> = { ArrowUp: txt("Flecha arriba"), ArrowDown: txt("Flecha abajo"), ArrowLeft: txt("Flecha izquierda"), ArrowRight: txt("Flecha derecha") };

export default function TerminalPanel({ terminals, available, composer, fotos = true }: { fotos?: boolean; terminals: CodeTerminals; available: number; composer: number }) {
  const { visible, index, terminals: all, ratio, max } = terminals;
  const keys = useRef<ScreenKeys | null>(null);
  const [control, setControl] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [swipe, setSwipe] = useState(0);
  const [adding, setAdding] = useState(false);
  const [asking, setAsking] = useState(false);
  const [sending, setSending] = useState(false);
  const photo = useRef<HTMLInputElement>(null);
  const grip = useRef<{ y: number; height: number } | null>(null);
  const hold = useRef<number>(), held = useRef(false);
  useEffect(() => { if (!adding) return; const timer = window.setTimeout(() => setAdding(false), 4000); return () => window.clearTimeout(timer); }, [adding]);
  useEffect(() => { setAsking(false); setAdding(false); setControl(false); }, [visible?.id]);
  useEffect(() => () => window.clearTimeout(hold.current), []);
  const gripRef = useRef<HTMLDivElement>(null);
  const shown = Boolean(visible);
  useEffect(() => gripRef.current ? ownTouches(gripRef.current) : undefined, [shown]);
  if (!visible) return null;
  const height = drag ?? panelHeight(ratio, available, composer);
  const settle = (value: number) => {
    setDrag(null);
    if (value < HIDE_BELOW) terminals.hide();
    else terminals.resize(Math.max(MIN_PANEL, value) / available);
  };
  function gripMove(event: ReactPointerEvent) {
    if (!grip.current) return;
    setDrag(Math.max(40, Math.min(available - composer - 64, grip.current.height + grip.current.y - event.clientY)));
  }
  function gripUp(event: ReactPointerEvent) {
    const from = grip.current;
    grip.current = null;
    if (from) settle(Math.min(available - composer - 64, from.height + from.y - event.clientY));
  }
  function swiped(dx: number, done: boolean, width: number) {
    if (!done) { setSwipe(swipeOffset(dx, index)); return; }
    setSwipe(0);
    const result = swipeResult(dx, width, index, all, max);
    if (result.kind === "go") terminals.select(all[result.index]!.id);
    else if (result.kind === "create") void terminals.create();
    else if (result.why === "limit") terminals.report(txt("Ya tienes {max} terminales abiertos, que es el máximo.", { max }));
    else if (result.why === "unused") terminals.report(txt("Este terminal aún está sin usar."));
  }
  async function sendPhoto(file: File) {
    const id = visible!.id;
    setSending(true);
    try { await photoToTerminal(id, (await uploadForChat(file)).id); }
    catch { terminals.report(visible!.target === "server" ? txt("En el terminal del servidor no se pueden dejar fotos.") : txt("No se pudo dejar la foto en el terminal.")); }
    finally { setSending(false); }
  }
  function corner() {
    if (held.current) { held.current = false; return; }
    if (adding) { setAdding(false); void terminals.create(); }
    else if (visible!.busy || visible!.agent === "asking" || visible!.program === "claude") setAsking(true);
    else void terminals.close();
  }
  const next = all[index + 1], previous = all[index - 1];
  return <section className="agterm" aria-label={txt("Terminal")} style={{ height }} data-dragging={drag !== null || undefined}>
    <div ref={gripRef} className="agterm-grip" role="separator" aria-orientation="horizontal" aria-label={txt("Cambiar el tamaño del terminal")} tabIndex={0}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((height / Math.max(1, available)) * 100)}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); grip.current = { y: event.clientY, height }; }}
      onPointerMove={gripMove} onPointerUp={gripUp} onPointerCancel={() => { grip.current = null; setDrag(null); }}
      onKeyDown={(event) => { const step = { ArrowUp: 40, ArrowDown: -40 }[event.key]; if (step) { event.preventDefault(); settle(height + step); } }}><i/></div>
    <div className="agterm-title"><span>{terminalLabel(visible)}</span>
      <span className="agterm-dots" role="img" aria-label={txt("Terminal {valor} de {length}", { valor: index + 1, length: all.length })}>{all.map((item) => <i key={item.id} data-on={item.id === visible.id || undefined}/>)}</span></div>
    <button type="button" className="agterm-corner" data-adding={adding || undefined} aria-label={adding ? txt("Abrir un terminal nuevo") : txt("Cerrar {name}. Mantén pulsado para abrir otro", { name: visible.name })}
      onPointerDown={() => { held.current = false; window.clearTimeout(hold.current); if (!adding) hold.current = window.setTimeout(() => { held.current = true; navigator.vibrate?.(12); setAdding(true); }, 500); }}
      onPointerUp={() => window.clearTimeout(hold.current)} onPointerCancel={() => window.clearTimeout(hold.current)} onContextMenu={(event) => event.preventDefault()}
      onClick={corner}>{adding ? <Plus size={20}/> : <X size={20}/>}</button>
    <div className="agterm-view">
      {swipe > 0 && <p className="agterm-peek" data-side="left">{previous ? previous.name : ""}</p>}
      {swipe < 0 && <p className="agterm-peek" data-side="right">{next ? next.name : visible.used ? "+ Nuevo terminal" : txt("Sin usar")}</p>}
      <div className="agterm-slide" data-moving={swipe !== 0 || undefined} style={swipe ? { transform: `translateX(${swipe}px)` } : undefined}>
        <TerminalScreen key={visible.id} id={visible.id} keys={keys} onSwipe={swiped} onControl={setControl} onProblem={terminals.report} onClosed={terminals.refresh}/>
      </div>
      {asking && <div className="agterm-confirm" role="alertdialog" aria-label={txt("Cerrar terminal")}>
        <p>{visible.program === "claude" ? txt("Claude está abierto aquí.") : txt("Hay algo en marcha aquí.")}{" "}{txt("Si lo cierras, se corta.")}</p>
        <button type="button" onClick={() => setAsking(false)}>{txt("Dejarlo")}</button><button type="button" data-danger onClick={() => { setAsking(false); void terminals.close(); }}>{txt("Cerrar")}</button>
      </div>}
    </div>
    <div className="agterm-keys" role="toolbar" aria-label={txt("Teclas del terminal")}>
      {fotos && visible.target !== "server" && <><button type="button" disabled={sending} aria-label={txt("Dejar una foto en el terminal")} onClick={() => photo.current?.click()}>{sending ? txt("Subiendo…") : txt("Foto")}</button>
        <input ref={photo} type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void sendPhoto(file); }}/></>}
      {KEYS.map(([label, key]) => <button key={key} type="button" aria-label={spoken[key] ?? label} aria-pressed={key === "ctrl" ? control : undefined}
        onPointerDown={(event) => event.preventDefault()} onMouseDown={(event) => event.preventDefault()}
        onClick={() => { if (key === "ctrl") keys.current?.toggleControl(); else keys.current?.press(key); }}>{label}</button>)}
    </div>
  </section>;
}
