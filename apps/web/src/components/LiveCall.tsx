// CALLS_V1 - llamada y videollamada con los profesionales.
//
// Lo que se dice entra en la conversación de siempre: el mismo hilo, el mismo cerebro de cada
// profesional y los mismos cambios de persona («pásame con Marcos»). Aquí solo se oye y se ve.
import { useEffect, useMemo, useRef, useState } from "react";
import { txt } from "../i18n";
import { Camera, CameraOff, Mic, MicOff, PhoneOff } from "lucide-react";
import { callsStatus, hear, openEar, openFaceToken, saveCallTimes, speech, tellHearing, thinkAhead, type AheadState, type CallAgent, type CallsStatus } from "../api/calls";
import type { SpokenEvent } from "../hooks/useChat";
import { openedAlone, takeOpening, type CallMode } from "../lib/call";
import { loudspeaker, openMic, type Mic as Microphone } from "../lib/call-audio";
import { CallAhead } from "../lib/call-ahead";
import { ahead, LiveEar, patience } from "../lib/call-listen";
import { CallVoice, FILLERS, isNod, type Speaker } from "../lib/call-voice";
import { CallClock, historyOf, keepTimes, reportText, showTimes } from "../lib/call-timing";
import { miniEco } from "../voz-fx/cadena";
import Musica from "../juego/Musica";
import CallTimes from "./CallTimes";
import "./live-call.css";

export interface CallChat {
  threadId: string | null;
  streaming: boolean;
  sendDisabled?: boolean;
  personaId?: string;
  error: string | null;
  reopen?: () => void;
  send: (text: string) => boolean | void;
  listen: (listener: (event: SpokenEvent) => void) => () => void;
  aheadState?: () => AheadState | null;
  /** Se le ha cortado: hasta aquí llegó a oír. */
  interrupted?: (heard: string) => void;
}
/** Lo que se espera una respuesta antes de decir que está en ello. */
const SLOW_ANSWER_MS = 2500;
const SILENCE_MS = 180_000, LONGEST_MS = 30 * 60_000;
const VIDEO_ID = "live-call-face";
export const agentFor = (agents: CallAgent[], key: string): CallAgent | undefined =>
  agents.find((agent) => agent.key === key) ?? (key === "home" ? agents.find((agent) => /^laia$/i.test(agent.name.trim())) : undefined);

export default function LiveCall({ mode, chat, onClose, portraits, ambiente = false }: { mode: CallMode; chat: CallChat; onClose: () => void; /** Retratos de la app, por quien habla. */ portraits?: Record<string, string>; /** MUSICA_LLAMADA_V1 - con música bajita y un poco de sala en la voz. Solo en El Mundo. */ ambiente?: boolean }) {
  const [phase, setPhase] = useState<"opening" | "live" | "failed">("opening");
  const [status, setStatus] = useState<CallsStatus | null>(null);
  const [speaker, setSpeaker] = useState<{ key: string; face: "none" | "opening" | "ready" }>({ key: chat.personaId ?? "home", face: "none" });
  const [talking, setTalking] = useState(false);
  const [hearing, setHearing] = useState<"no" | "listening" | "writing">("no");
  const [caption, setCaption] = useState("");
  /** Lo que la persona va diciendo, según se entiende. */
  const [mine, setMine] = useState("");
  const [problem, setProblem] = useState("");
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [waiting, setWaiting] = useState("");
  const [timed] = useState(showTimes);
  const [, repaint] = useState(0);
  const [alone] = useState(openedAlone);
  const clock = useRef<CallClock | null>(null);
  const latest = useRef(chat);
  latest.current = chat;
  const close = useRef(onClose);
  close.current = onClose;
  const mic = useRef<Microphone | null>(null);
  const slow = useRef<{ start(): void; stop(): void } | null>(null);
  const active = useRef(Date.now());
  const room = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const faceSound = useRef<HTMLAudioElement>(null);
  const own = useRef<HTMLVideoElement>(null);
  const thread = useRef(chat.threadId);

  useEffect(() => {
    const abort = new AbortController();
    let voice: CallVoice | undefined, ear: LiveEar | undefined, context: AudioContext | undefined, unlisten: (() => void) | undefined, opened: Microphone | undefined;
    let ignoring = false, turn = 0, over = false, speaking = false;
    const gone = () => abort.signal.aborted;
    const times = new CallClock(mode, () => {
      if (!timed || gone()) return;
      keepTimes(reportText(times.report));
      repaint((n) => n + 1);
    });
    clock.current = times;
    /** Anota cuándo sale el primer sonido de cada respuesta. */
    const heardBy = (out: Speaker, rate: number): Speaker => ({ ...out, push(pcm) { out.push(pcm); times.sound(out.remaining() - pcm.byteLength / 2 / rate * 1000); } });
    void (async () => {
      try {
        const now = await callsStatus();
        if (gone()) return;
        setStatus(now);
        if (!now.voice) throw new Error(txt("Faltan la voz y el dictado en el servidor."));
        if (mode === "video" && !now.video && !alone) setProblem(txt("Falta la llave de Anam o Simli: seguimos solo con la voz."));
        const faces = mode === "video" && now.video;
        const name = (key: string) => agentFor(now.agents, key)?.name ?? txt("Este profesional");
        const rate = 24000 as const;
        // El altavoz va al ritmo de la voz: convertir cada trozo por separado mete chasquidos.
        try { context = new AudioContext({ sampleRate: rate }); } catch { context = new AudioContext(); }
        void context.resume();
        const out = ambiente ? miniEco(context, context.destination) : context.destination;
        const calls = new CallVoice({
          speech: (key, text, signal) => {
            // «Un momento» no es la respuesta: no cuenta en los tiempos.
            const turn = FILLERS.includes(text) ? null : times.asked();
            return speech(key, text, rate, signal, (server) => { if (turn) turn.speechServer = server; });
          },
          onReadyVoice: () => { times.asked(); },
          sound: heardBy(loudspeaker(context, rate, out, 0.1), rate),
          ...(faces ? { openFace: async (key: string, signal: AbortSignal) => {
            if (!agentFor(now.agents, key)?.face) throw new Error(alone ? "" : txt("{nombre} todavía no tiene cara. Elígesela en Ajustes.", { nombre: name(key) }));
            const from = performance.now();
            const lost = () => { voice?.faceLost(); setProblem(txt("Se cortó su cara. Sigue con la voz.")); };
            const mine = agentFor(now.agents, key)!.face!;
            // CARA_VIVA_V1 - la dibuja este aparato: sin pase, sin servicio de fuera y sin esperar.
            if (mine.provider === "viva") {
              const { openLivingFace } = await import("../lib/call-face-viva");
              video.current!.dataset.provider = "viva";
              const face = await openLivingFace(mine.id, video.current!, context!, rate, signal, out);
              times.face(performance.now() - from);
              return heardBy(face, rate);
            }
            const simli = agentFor(now.agents, key)?.face?.provider === "simli";
            const [open, { token, provider }] = await Promise.all([simli ? import("../lib/call-face-simli") : import("../lib/call-face"), openFaceToken(key, signal)]);
            if ((provider === "simli") !== simli) throw new Error(txt("Su cara acaba de cambiar. Cuelga y vuelve a llamar."));
            video.current!.dataset.provider = provider ?? "anam";
            const face = "openSimliFace" in open ? await open.openSimliFace(token, video.current!, faceSound.current!, signal, lost) : await open.openFace(token, video.current!, signal, lost);
            times.face(performance.now() - from);
            return heardBy(face, rate);
          } } : {}),
          onSpeaker: (key, face) => { setSpeaker({ key, face }); setProblem(""); },
          onTalking: (now) => { active.current = Date.now(); setTalking(now); },
          onCaption: (text) => { setMine(""); setCaption(text); },
          // En el regalo no se enseñan fallos técnicos de la cara: sigue con la voz.
          onProblem: (text) => { if (!alone || /^No se te|micr[oó]fono/i.test(text)) setProblem(text); },
        });
        voice = calls;
        let late = 0;
        slow.current = { stop: () => window.clearTimeout(late), start: () => { window.clearTimeout(late); late = window.setTimeout(() => { if (latest.current.streaming && !speaking) calls.filler(); }, SLOW_ANSWER_MS); } };
        /** Calla y apunta hasta dónde se le oyó. Lo que falte por escribir se termina: así la conversación queda entera. */
        const hush = () => {
          slow.current?.stop();
          const writing = latest.current.streaming, again = ignoring && writing, heard = calls.interrupt(writing);
          ignoring = writing;
          if (heard !== null && !again) latest.current.interrupted?.(heard);
        };
        unlisten = latest.current.listen((event) => {
          if (event.type === "text" || event.type === "end") slow.current?.stop();
          if (event.type === "timing") times.server(event.value);
          else if (event.type === "start") { ignoring = false; calls.speaker(event.key); }
          else if (event.type === "speaker") calls.speaker(event.key);
          else if (ignoring) return;
          else if (event.type === "text") { times.text(); calls.text(event.delta); }
          else calls.flush();
        });
        calls.speaker(latest.current.personaId ?? "home");
        const tell = (text: string) => { if (latest.current.threadId) tellHearing(latest.current.threadId, text, calls.who); };
        const forward = ahead(tell);
        // Al descolgar, Slow ya va leyendo la conversación: la primera frase no llega de nuevas.
        tell("");
        /** RESPUESTA_ADELANTADA_V1 - se piensa y se le pone voz mientras habla; solo suena lo que conteste el turno. */
        const think = async (words: string, signal: AbortSignal, onText: (delta: string) => void) => {
          const { threadId, streaming, aheadState } = latest.current, state = aheadState?.();
          return threadId && state && !streaming ? thinkAhead(threadId, words, calls.who, state, signal, onText) : "nada" as const;
        };
        const next = new CallAhead({ think, expect: (text) => calls.expect(text), forget: () => calls.forget() });
        const warm = () => { void think("", abort.signal, () => {}).catch(() => {}); };
        warm();
        // Lo entendido desde la última pausa: lo de antes no dice si esta frase está terminada.
        let latestWords = "", whole = "";
        const live = ear = new LiveEar({ token: openEar, onWords: (text) => {
          latestWords = text; whole = "";
          // Mientras habla el profesional, puede ser su propia voz.
          if (gone() || (over && (isNod(text) || calls.isEcho(text)))) return;
          whole = text; setMine(text); forward.words(text);
          // Ya se entiende que le hablan: calla sin esperar a que acabe la frase. La última palabra puede estar a medias.
          const sure = text.trim().split(/\s+/).slice(0, -1);
          if (over && calls.talking && sure.length >= 3 && !calls.isEcho(sure.join(" "))) hush();
        } });
        opened = await openMic({
          onReady: (rate) => live.open(rate),
          onAudio: (chunk) => live.push(chunk),
          onResume: () => { latestWords = whole = ""; next.drop(); },
          onPause: (silence) => next.pause(whole, silence, patience(whole) >= 1000),
          patience: () => patience(latestWords, next.meant(whole)),
          talking: () => calls.talking,
          onStart: (before, micRate) => {
            live.start(before, micRate); forward.reset(); latestWords = whole = ""; next.reset(); warm();
            active.current = Date.now();
            setHearing("listening");
            // Puede ser un golpe, un ruido o su propia voz: baja el volumen y solo calla si de verdad le hablan.
            over = calls.talking; speaking = true;
            if (over) calls.hush(true);
          },
          onDrop: () => { speaking = false; live.drop(); next.drop(); setMine(""); setHearing("no"); calls.hush(false); },
          onLevel: (level) => room.current?.style.setProperty("--mic", String(Math.min(1, level * 9))),
          onSaid: (audio, silence) => {
            speaking = false;
            const said = ++turn, during = over, measured = times.said(silence);
            Object.assign(measured, next.outcome);
            setHearing("writing");
            void live.finish().then((text) => text || hear(audio, abort.signal, (server) => { measured.hearServer = server; })).then((text) => {
              if (gone()) return;
              if (!/[\p{L}\p{N}]/u.test(text) || (during && (isNod(text) || calls.isEcho(text)))) { if (said === turn) { calls.hush(false); setMine(""); } return; }
              setMine(text);
              active.current = Date.now();
              times.heard(measured);
              // Deja que termine de escribir: la conversación queda entera.
              if (calls.talking || latest.current.streaming) hush();
              setProblem(""); setWaiting((before) => before ? `${before} ${text}` : text);
            }).catch((error: unknown) => { if (!gone()) calls.hush(false); if (!gone()) setProblem(error instanceof Error ? error.message : txt("No se te ha oído bien.")); })
              .finally(() => { if (!gone() && said === turn) setHearing((state) => state === "writing" ? "no" : state); });
          },
        });
        if (gone()) { opened.close(); return; }
        mic.current = opened;
        // Si la llamada se abrió sola, el altavoz puede haber quedado en pausa hasta dar permiso al micrófono.
        void context.resume();
        setPhase("live");
        const words = takeOpening();
        if (words) setWaiting(words);
      } catch (error) {
        if (gone()) return;
        voice?.close(); ear?.close();
        setPhase("failed");
        const denied = error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "NotFoundError");
        setProblem(denied ? txt("Necesito permiso para usar el micrófono.") : error instanceof Error ? error.message : txt("No se pudo abrir la llamada."));
      }
    })();
    return () => { const history = historyOf(times.report); if (history) saveCallTimes(history); slow.current?.stop(); slow.current = null; abort.abort(); unlisten?.(); voice?.close(); ear?.close(); opened?.close(); mic.current = null; void context?.close().catch(() => {}); };
  }, [mode, ambiente]);

  // Lo dicho sale en cuanto la conversación puede recibirlo.
  useEffect(() => {
    if (!waiting || chat.streaming || chat.sendDisabled) return;
    if (chat.send(waiting) !== false) { clock.current?.sent(); slow.current?.start(); setCaption(""); setWaiting(""); }
  }, [waiting, chat.streaming, chat.sendDisabled, chat.send]);
  useEffect(() => {
    if (!chat.error || phase !== "live") return;
    setProblem(txt("No ha podido contestar. Dímelo otra vez."));
    chat.reopen?.();
  }, [chat.error, phase]);
  // La llamada es de una conversación: si se abre otra, se cuelga.
  useEffect(() => { if (chat.threadId !== thread.current) close.current(); }, [chat.threadId]);
  useEffect(() => {
    if (phase !== "live") return;
    const start = Date.now();
    active.current = start;
    const clock = window.setInterval(() => {
      setSeconds(Math.floor((Date.now() - start) / 1000));
      if (Date.now() - active.current > SILENCE_MS || Date.now() - start > LONGEST_MS) close.current();
    }, 1000);
    let lock: { release(): Promise<void> } | undefined, done = false;
    void navigator.wakeLock?.request("screen").then((held) => { if (done) void held.release(); else lock = held; }).catch(() => {});
    return () => { done = true; window.clearInterval(clock); void lock?.release().catch(() => {}); };
  }, [phase]);
  useEffect(() => {
    if (!camera) return;
    let stream: MediaStream | undefined, off = false;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }).then((result) => {
      if (off) { result.getTracks().forEach((track) => track.stop()); return; }
      stream = result;
      if (own.current) own.current.srcObject = result;
    }).catch(() => { if (!off) { setCamera(false); setProblem(txt("No se pudo abrir la cámara.")); } });
    return () => { off = true; stream?.getTracks().forEach((track) => track.stop()); };
  }, [camera]);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    room.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") close.current(); };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); before?.focus?.({ preventScroll: true }); };
  }, []);

  const who = useMemo(() => status ? agentFor(status.agents, speaker.key) : undefined, [status, speaker.key]);
  const name = who?.name ?? "LAIA";
  const picture = who?.portrait ?? portraits?.[speaker.key] ?? null;
  const state = phase === "failed" ? "" : phase === "opening" ? txt("Llamando…")
    : speaker.face === "opening" && !talking && hearing === "no" && !waiting && !chat.streaming ? txt("{nombre} se está conectando…", { nombre: name })
    : hearing === "listening" ? txt("Te escucho") : hearing === "writing" || waiting || (chat.streaming && !talking) ? txt("Un momento…")
    : talking ? "" : muted ? txt("Tienes el micrófono apagado") : txt("Te escucho");
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div ref={room} className="live-call" role="dialog" aria-modal="true" aria-label={mode === "video" ? txt("Videollamada") : txt("Llamada")} tabIndex={-1}
      data-face={speaker.face === "ready" || undefined} data-talking={talking || undefined} data-hearing={hearing === "listening" || undefined}>
      {/* La cara y su sonido llegan por aquí. */}
      <video ref={video} id={VIDEO_ID} className="live-call-face" autoPlay playsInline aria-hidden="true" />
      <audio ref={faceSound} autoPlay hidden />
      <header>
        <h2 key={speaker.key}>{name}</h2>
        <p>{who?.role}{phase === "live" && <span> · {time}</span>}</p>
      </header>
      {timed && clock.current && <CallTimes report={clock.current.report} />}
      <div className="live-call-stage">
        {speaker.face !== "ready" && (
          <div className="live-call-portrait" key={speaker.key}>
            {picture ? <img src={picture} alt="" /> : <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>}
          </div>
        )}
        {camera && <video ref={own} className="live-call-own" autoPlay playsInline muted aria-label={txt("Tu cámara. Solo la ves tú.")} />}
      </div>
      <div className="live-call-words">
        {mine ? <p className="live-call-mine">{mine}</p> : caption && <p className="live-call-caption">{caption}</p>}
        <p role="status">{state}</p>
        {problem && <p className="live-call-problem" role="alert">{problem}</p>}
      </div>
      <footer>
        {ambiente && phase === "live" && <Musica llamada habla={() => talking || hearing !== "no"} />}
        <button type="button" disabled={phase !== "live"} aria-pressed={muted} aria-label={muted ? txt("Encender el micrófono") : txt("Apagar el micrófono")}
          onClick={() => { mic.current?.mute(!muted); setMuted(!muted); }}>{muted ? <MicOff size={24} aria-hidden="true" /> : <Mic size={24} aria-hidden="true" />}</button>
        <button type="button" className="live-call-end" aria-label={txt("Colgar")} onClick={onClose}><PhoneOff size={26} aria-hidden="true" /></button>
        {mode === "video" && <button type="button" disabled={phase !== "live"} aria-pressed={camera} aria-label={camera ? txt("Apagar tu cámara") : txt("Encender tu cámara. Solo la ves tú")}
          onClick={() => setCamera(!camera)}>{camera ? <Camera size={24} aria-hidden="true" /> : <CameraOff size={24} aria-hidden="true" />}</button>}
      </footer>
    </div>
  );
}
