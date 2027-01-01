// Ventanita flotante para hablar en directo con tres voces y cambiar de una a otra sin colgar ni dejar de usar la app.
// VOZ_DIRECTA_V1 - experimento del fundador. No tapa la pantalla: se mueve, se encoge y sigue al cambiar de sitio.
import { txt, local } from "../i18n";
import { useEffect, useRef, useState, type PointerEvent as Drag } from "react";
import { Maximize2, Mic, MicOff, Minus, PhoneOff, X } from "lucide-react";
import { abrirVoz, direccion, soplar, voces, type Voz } from "../api/voces";
import type { SpokenEvent } from "../hooks/useChat";
import { useCall } from "../lib/call";
import { Charla, type Enchufe, type Vista } from "./charla";
import { setTalking, showVoces } from "./estado";
import { openSound, type Sonido } from "./sonido";
import "./voces.css";

export interface ChatVoces {
  threadId: string | null | undefined;
  ready: boolean; busy: boolean; sendDisabled: boolean;
  confirmedPersonaId?: string | undefined;
  send(text: string, attachment?: undefined, chosen?: undefined, again?: undefined, shownAs?: string): boolean;
  listen(listener: (event: SpokenEvent) => void): () => void;
}
const WAIT_MS = 25_000, ANSWER_MS = 90_000;
const seconds = (ms: number) => `${(ms / 1000).toLocaleString(local(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
const usual = (times: number[]) => [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)]!;
const clock = (total: number) => `${Math.floor(total / 60)}:${String(Math.floor(total % 60)).padStart(2, "0")}`;

export default function Voces({ chat }: { chat: ChatVoces }) {
  const [list, setList] = useState<Voz[] | null>(null), [problem, setProblem] = useState("");
  const [view, setView] = useState<Vista | null>(null), [muted, setMuted] = useState(false), [small, setSmall] = useState(false);
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null), [, tick] = useState(0);
  const latest = useRef(chat), talk = useRef<Charla | null>(null), sound = useRef<Sonido | null>(null), box = useRef<HTMLElement>(null), lines = useRef<HTMLDivElement>(null);
  const starting = useRef(0), phone = useCall();
  latest.current = chat;

  /** Lo manda al chat de siempre y espera su respuesta. */
  const ask = (words: string, shown: string, signal: AbortSignal) => new Promise<string>((done, fail) => {
    let spoke = "", mine = false, unlisten: (() => void) | undefined;
    const end = (error?: Error) => { window.clearInterval(retry); window.clearTimeout(limit); unlisten?.(); if (error) fail(error); else done(spoke); };
    let limit = window.setTimeout(() => end(new Error("ocupado")), WAIT_MS);
    const go = () => {
      const now = latest.current;
      if (unlisten || !now.ready || now.busy || now.sendDisabled) return;
      unlisten = now.listen((event) => {
        if (event.type === "start") mine = true;
        else if (!mine) return;
        else if (event.type === "text") spoke += event.delta;
        // Lo que se corta a medias no se cuenta como hecho.
        else if (event.type === "end") end(event.ok && spoke.trim() ? undefined : new Error(txt("sin respuesta")));
      });
      if (!now.send(words, undefined, undefined, undefined, shown)) { unlisten(); unlisten = undefined; return; }
      window.clearInterval(retry); window.clearTimeout(limit);
      limit = window.setTimeout(() => end(new Error("tarde")), ANSWER_MS);
    };
    const retry = window.setInterval(go, 200);
    signal.addEventListener("abort", () => end(new Error("colgado")), { once: true });
    go();
  });
  const calling = () => talk.current ??= new Charla({
    open: abrirVoz, connect: (token) => new WebSocket(direccion(token)) as unknown as Enchufe, whisper: soplar, ask,
    play: (pcm) => sound.current?.play(pcm), hush: () => sound.current?.hush(), left: () => sound.current?.left() ?? 0,
    where: () => ({ ...(latest.current.threadId ? { threadId: latest.current.threadId } : {}), agent: latest.current.confirmedPersonaId ?? "home" }),
    show: (next) => {
      setView(next); setTalking(next.state !== "off");
      if (next.state === "off") { sound.current?.close(); sound.current = null; setMuted(false); }
    },
  });

  useEffect(() => {
    let off = false;
    voces().then((found) => { if (off) return; setList(found.voices); if (!found.on) setProblem(txt("Falta la llave de OpenRouter en el servidor.")); })
      .catch((error: unknown) => { if (!off) setProblem(error instanceof Error ? error.message : txt("No se han podido cargar las voces.")); });
    return () => { off = true; starting.current += 1; talk.current?.hang(); talk.current = null; sound.current?.close(); sound.current = null; setTalking(false); };
  }, []);
  const on = Boolean(view && view.state !== "off");
  useEffect(() => { if (!on) return; const timer = window.setInterval(() => tick((n) => n + 1), 1000); return () => window.clearInterval(timer); }, [on]);
  // Dos llamadas a la vez se oirían la una a la otra.
  useEffect(() => { if (phone) { starting.current += 1; talk.current?.hang(); } }, [phone]);
  useEffect(() => { const el = lines.current; if (el) el.scrollTop = el.scrollHeight; }, [view?.lines, small]);
  // Si pasa a atender otra persona, la voz se vuelve a abrir siendo ella.
  const who = chat.ready ? chat.confirmedPersonaId ?? "home" : null, attending = useRef<string | null>(null);
  useEffect(() => {
    if (!who || who === attending.current) return;
    const changed = attending.current !== null; attending.current = who;
    const { current } = talk, voice = current?.view.voice;
    // Mientras se espera un encargo no se corta: se cambia después.
    if (!changed || !current || !voice || current.view.state === "off") return;
    if (current.view.asking) { attending.current = null; return; }
    void current.use(voice, true);
  }, [who, view?.asking]);

  const pick = async (voice: string) => {
    if (phone) return;
    setProblem("");
    const turn = ++starting.current;
    if (!sound.current) {
      try {
        const opened = await openSound((pcm, level, ms) => talk.current?.mic(pcm, level, ms), () => talk.current?.hang());
        if (turn !== starting.current) { opened.close(); return; }
        sound.current = opened;
      } catch { if (turn === starting.current) setProblem(txt("No puedo usar el micrófono. Dale permiso en el navegador y prueba otra vez.")); return; }
    }
    void calling().use(voice);
  };
  const hang = () => { starting.current += 1; talk.current?.hang(); };
  const close = () => { hang(); showVoces(false); };
  const move = (event: Drag<HTMLElement>) => {
    if (event.button || (event.target as Element).closest("button") || !box.current) return;
    const rect = box.current.getBoundingClientRect(), dx = event.clientX - rect.left, dy = event.clientY - rect.top, target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const drag = (e: PointerEvent) => setPlace({ x: Math.max(8, Math.min(window.innerWidth - rect.width - 8, e.clientX - dx)), y: Math.max(8, Math.min(window.innerHeight - 64, e.clientY - dy)) });
    const drop = () => { target.removeEventListener("pointermove", drag); target.removeEventListener("pointerup", drop); target.removeEventListener("pointercancel", drop); };
    target.addEventListener("pointermove", drag); target.addEventListener("pointerup", drop); target.addEventListener("pointercancel", drop);
  };

  const spent = talk.current?.spent() ?? {}, total = Object.values(spent).reduce((sum, value) => sum + value, 0);
  const cost = (list ?? []).reduce((sum, voice) => sum + (spent[voice.id] ?? 0) / 60 * voice.perMinute, 0);
  const current = list?.find((voice) => voice.id === view?.voice), warning = problem || view?.problem || (phone ? txt("Cuelga la llamada para probar estas voces.") : "");
  const doing = !on ? txt("Elige una voz y habla") : view!.state === "opening" ? txt("Conectando…") : view!.asking ? txt("Agntia lo está mirando…") : muted ? txt("Micrófono apagado") : txt("Te escucha");
  return (
    <section ref={box} className="voces" data-small={small || undefined} data-on={on || undefined} aria-label={txt("Probar voces en directo")}
      style={place ? { left: place.x, top: place.y, right: "auto", bottom: "auto" } : undefined}>
      <header onPointerDown={move}>
        <i aria-hidden="true" />
        <div><b>{on && current ? current.name : txt("Voces en directo")}</b><span role="status">{doing}</span></div>
        {small && on && <button type="button" className="voces-end" aria-label={txt("Colgar")} onClick={hang}><PhoneOff size={17} /></button>}
        <button type="button" aria-label={small ? txt("Abrir la ventana de voces") : txt("Encoger")} aria-expanded={!small} onClick={() => setSmall(!small)}>{small ? <Maximize2 size={16} /> : <Minus size={17} />}</button>
        <button type="button" aria-label={txt("Cerrar")} onClick={close}><X size={17} /></button>
      </header>
      {!small && <>
        <div className="voces-pick" role="group" aria-label={txt("Con qué voz hablas")}>
          {(list ?? []).map((voice) => { const times = view?.times[voice.id]; return (
            <button key={voice.id} type="button" aria-pressed={on && view!.voice === voice.id} disabled={Boolean(phone)} onClick={() => void pick(voice.id)}>
              <b>{voice.name}</b><small>{times?.length ? `tarda ${seconds(usual(times))} · ` : ""}{voice.perMinute.toLocaleString(local(), { minimumFractionDigits: 2 })}{" "}{txt("$/min")}</small>
            </button>); })}
          {!list && !problem && <p>{txt("Cargando voces…")}</p>}
        </div>
        {Boolean(view?.lines.length) && <div className="voces-lines" ref={lines} tabIndex={0} aria-label={txt("Lo que se va diciendo")}>
          {view!.lines.map((line, index) => <p key={index} data-who={line.who}>{line.text}</p>)}
        </div>}
        {warning && <p className="voces-problem" role="alert">{warning}</p>}
        {(on || total > 0) && <footer>
          <span>{clock(total)}{" "}{txt("· unos")}{" "}{cost.toLocaleString(local(), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $</span>
          {on && <><button type="button" aria-pressed={muted} aria-label={muted ? txt("Encender el micrófono") : txt("Apagar el micrófono")} onClick={() => { sound.current?.mute(!muted); setMuted(!muted); }}>{muted ? <MicOff size={19} /> : <Mic size={19} />}</button>
            <button type="button" className="voces-end" aria-label={txt("Colgar")} onClick={hang}><PhoneOff size={19} /></button></>}
        </footer>}
      </>}
    </section>
  );
}
