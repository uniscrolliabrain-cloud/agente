// FAMILIA_V1 - la bienvenida: un vídeo contado por LAIA y Gonzo, escena a escena, que se puede parar y repetir.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import Christmas, { gift, preloadChristmas } from "./Christmas";
import { Narrator } from "./narrator";
import { COLORS, FACES } from "./people";
import Snow from "./Snow";
import type { Color, Language, Source, Space, Speaker } from "./source";

interface Props { space: Space; source: Source; onChange(change: { language?: Language; color?: Color }): void; onDone(next: Speaker | "home"): void }
const LANGUAGES: [Language, string][] = [["francés", "Français"], ["inglés", "English"], ["español", "Español"]];

export default function Welcome({ space, source, onChange, onDone }: Props) {
  const { steps } = space;
  const [at, setAt] = useState(() => Math.max(0, steps.findIndex((s) => s.id === space.welcome.step)));
  const [open, setOpen] = useState(false), [paused, setPaused] = useState(false), [muted, setMuted] = useState(false);
  const [done, setDone] = useState(0), [ended, setEnded] = useState(false);
  const narrator = useMemo(() => new Narrator(), []);
  const voices = useRef(new Map<string, Promise<Blob | null>>());
  const step = steps[at]!, who = FACES[step.speaker], last = at === steps.length - 1;
  const voice = useCallback((id: string) => {
    const known = voices.current.get(id); if (known) return known;
    const asked = source.stepVoice(id); voices.current.set(id, asked); return asked;
  }, [source]);

  // La primera frase se pide antes de abrir el regalo: así suena nada más tocarlo.
  useEffect(() => { void voice(steps[at]!.id); preloadChristmas(); }, []);
  useEffect(() => () => narrator.stop(), [narrator]);
  useEffect(() => {
    const hide = () => { if (document.hidden) { narrator.pause(); setPaused(true); } };
    document.addEventListener("visibilitychange", hide); return () => document.removeEventListener("visibilitychange", hide);
  }, [narrator]);

  useEffect(() => {
    if (!open) return;
    let current = true;
    setDone(0); setEnded(false); setPaused(false);
    void source.save({ step: step.id }).catch(() => undefined);
    const next = steps[at + 1]; if (next) void voice(next.id);
    // Una voz que tarda no deja la pantalla parada.
    void Promise.race([voice(step.id), new Promise<null>((r) => setTimeout(() => r(null), 9000))]).then((blob) => {
      if (current) void narrator.play(step.text, blob, { onProgress: setDone, onEnd: () => setEnded(true) });
    });
    return () => { current = false; narrator.stop(); };
  }, [open, at, step, steps, narrator, source, voice]);
  useEffect(() => {
    if (!ended || last || step.ask || paused) return;
    const timer = setTimeout(() => setAt((n) => n + 1), 1100); return () => clearTimeout(timer);
  }, [ended, last, step.ask, paused]);

  const words = useMemo(() => step.text.split(" "), [step.text]), said = Math.ceil(done * words.length);
  const festive = words.findIndex((w) => w.startsWith("Navidad")), christmas = festive >= 0 && said > festive;
  const start = () => { narrator.unlock(); setOpen(true); };
  const finish = (next: Speaker | "home") => { narrator.stop(); void source.save({ done: true }).catch(() => undefined); onDone(next); };
  const toggle = () => { if (paused) narrator.resume(); else narrator.pause(); setPaused(!paused); };

  if (!open) return (
    <main className="fam-stage fam-gift" data-who="laia">
      <img className="fam-back" src={FACES.laia.back} alt="" /><Snow />
      <button type="button" className="fam-box" onClick={start} aria-label="Abrir mi regalo"><i /><i /><img src={gift} alt="" /></button>
      <h1>{space.name}, hay algo para ti</h1>
      <p>Sube el volumen y ábrelo.</p>
      <button type="button" className="fam-cta" onClick={start}>Abrir mi regalo</button>
    </main>
  );
  return (
    <main className="fam-stage" data-who={step.speaker} data-talking={!paused && !ended}>
      <img key={who.back} className="fam-back" src={who.back} alt="" /><Snow />
      <div className="fam-progress" role="progressbar" aria-label="Bienvenida" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1}>
        {steps.map((s, i) => <i key={s.id}><b style={{ width: `${i < at ? 100 : i === at ? done * 100 : 0}%` }} /></i>)}
      </div>
      <header className="fam-tools">
        <button type="button" aria-label="Anterior" disabled={at === 0} onClick={() => setAt(at - 1)}><ArrowLeft size={21} /></button>
        <span>{who.name}</span>
        <button type="button" aria-label={muted ? "Activar la voz" : "Quitar la voz"} onClick={() => { narrator.mute(!muted); setMuted(!muted); }}>{muted ? <VolumeX size={21} /> : <Volume2 size={21} />}</button>
        <button type="button" aria-label={paused ? "Seguir" : "Pausar"} onClick={toggle}>{paused ? <Play size={21} /> : <Pause size={21} />}</button>
      </header>
      {christmas && <Christmas />}
      <div className="fam-face" key={step.speaker}><i /><i /><img src={who.face} alt={who.name} /></div>
      <section className="fam-say" key={step.id}>
        <h1>{step.title}</h1>
        <p aria-live="polite" aria-label={step.text}><span aria-hidden="true">{words.map((w, i) => <span key={i} data-said={i < said}>{w} </span>)}</span></p>
      </section>
      <footer className="fam-acts">
        {step.ask === "idioma" && <div className="fam-picks">{LANGUAGES.map(([id, label]) => <button type="button" key={id} aria-pressed={space.language === id} onClick={() => { onChange({ language: id }); setAt(at + 1); }}>{label}</button>)}</div>}
        {step.ask === "color" && <div className="fam-colors">{COLORS.map(([id, hex]) => <button type="button" key={id} aria-label={id} aria-pressed={space.color === id} style={{ background: hex }} onClick={() => onChange({ color: id })} />)}</div>}
        {last ? <div className="fam-picks"><button type="button" onClick={() => finish("laia")}>Hablar con LAIA</button><button type="button" onClick={() => finish("gonzo")}>Crear con Gonzo</button></div>
          : step.ask !== "idioma" && <button type="button" className="fam-cta" onClick={() => setAt(at + 1)}>{ended || step.ask ? "Seguir" : "Siguiente"}<ArrowRight size={19} aria-hidden="true" /></button>}
        {last && <button type="button" className="fam-link" onClick={() => finish("home")}>Ver mi espacio</button>}
      </footer>
    </main>
  );
}
