// ASISTENTE_VOZ_V1 - «hey Laia»: escucha mientras la aplicación está delante y contesta en corto.
//
// Los nombres se reconocen en el móvil. Solo después de oír uno sale la frase, por la misma vía que las llamadas.
// Un profesional contesta desde la conversación de siempre; Claude y Codex, desde su terminal.
import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { createPortal } from "react-dom";
import { Mic, Square, X } from "lucide-react";
import { briefAnswer, callsStatus, hear, speech, type CallAgent } from "../api/calls";
import { ApiError } from "../api/client";
import type { SpokenEvent } from "../hooks/useChat";
import { useCall } from "../lib/call";
import { useVoces } from "../voces/estado";
import { loudspeaker } from "../lib/call-audio";
import { CallVoice } from "../lib/call-voice";
import { dictating, onDictation } from "../ux/speech-recognition";
import { createTerminal, listTerminals, sayInTerminal, terminalEvents, typeInTerminal, type CodeTerminal } from "../workspaces/code-v1/adapters/CodeTerminals";
import { choicesNow, choose, report, SLEEP_MS, useChoices, useRunning } from "./ajustes";
import { matches } from "./huella";
import { Asistente as Motor, QUIET, Told, type Ports, type ToolReply, type View } from "./motor";
import { isTool, labelOf, WAKE_NAMES, type ToolName, type WakeName } from "./nombres";
import { openHearing, type Ear } from "./oido";
import { markOf, readPrint } from "./quien";
import "./asistente.css";

type Ref = { kind: "home" } | { kind: "persona"; personaId: string };
export interface AssistantChat {
  threadId: string | null; streaming: boolean; sendDisabled?: boolean; ready?: boolean; error: string | null; interlocutor?: unknown; personaId?: string;
  send(text: string, attachment?: undefined, chosen?: Ref, again?: undefined, shownAs?: string): boolean | void;
  listen(listener: (event: SpokenEvent) => void): () => void;
  setPersonaId(id: string | undefined): void;
}
interface Props { user: string; chat: AssistantChat; onOpen(screen: string): void }
const RATE = 24000 as const;
const SHORT = txt("(Te lo digo de viva voz y voy a oír la respuesta: contesta en una o dos frases, sin listas.)");
const plain = (name: string) => name.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/\s+/)[0] ?? "";
const sleep = (ms: number, signal: AbortSignal) => new Promise<void>((done) => { const timer = window.setTimeout(done, ms); signal.addEventListener("abort", () => { window.clearTimeout(timer); done(); }, { once: true }); });

/** Quién puede contestar aquí: los profesionales de esta empresa que se llaman así, y Claude y Codex si los hay. */
export function reachable(agents: readonly CallAgent[], tools: readonly CallAgent[] = []): Map<WakeName, string> {
  const found = new Map<WakeName, string>();
  for (const { key } of WAKE_NAMES) { const who = isTool(key) ? tools.find((tool) => tool.key === key) : agents.find((agent) => plain(agent.name) === key); if (who) found.set(key, who.key); }
  return found;
}
async function tellTool(name: ToolName, text: string, signal: AbortSignal): Promise<ToolReply> {
  const label = labelOf(name), missing = () => new Told(txt("{label} no está abierto en ningún terminal.", { label }), "start-tool");
  let list: Awaited<ReturnType<typeof listTerminals>>;
  try { list = await listTerminals(); } catch { throw new Told(txt("No llego a Agntia Code. Prueba en un momento.")); }
  if (!list.enabled) throw new Told(txt("El terminal de Agntia Code está apagado."), "open-code");
  const saved = (() => { try { return (JSON.parse(localStorage.getItem("agntia-code.terminal.v1") ?? "null") as { visible?: string } | null)?.visible; } catch { return undefined; } })();
  // Con varios abiertos, el que se estaba viendo; si no, el último.
  const mine = list.terminals.filter((terminal: CodeTerminal) => terminal.program === name), terminal = mine.find((item) => item.id === saved) ?? mine.at(-1);
  if (!terminal) throw missing();
  let seq: number;
  try { ({ seq } = await sayInTerminal(terminal.id, name, text)); } catch (error) {
    const code = error instanceof ApiError ? error.message : "";
    if (code === "terminal_agent_asking") return { kind: "asking", text: "" };
    if (code === "terminal_agent_gone" || code === "terminal_closed") throw missing();
    throw new Told(txt("No he podido decírselo a {label}. Mira el terminal antes de repetirlo.", { label }), "open-code");
  }
  let lost = 0;
  while (!signal.aborted) {
    await sleep(document.visibilityState === "visible" ? 1500 : 5000, signal);
    if (signal.aborted) break;
    try {
      const { events } = await terminalEvents(terminal.id, seq), end = events.find((event) => event.kind !== "prompt");
      lost = 0;
      if (end) return { kind: end.kind === "stop" ? "stop" : end.kind === "asking" ? "asking" : "gone", text: end.message };
    } catch (error) {
      if (error instanceof ApiError && error.message === "terminal_closed") return { kind: "gone", text: "" };
      if ((lost += 1) > 20) throw new Told(txt("He perdido la conexión con {label}. Sigue trabajando en su terminal.", { label }), "open-code");
    }
  }
  return { kind: "gone", text: "" };
}

export default function Asistente(props: Props) {
  const { on, awake } = useChoices(), call = useCall(), { talking: trying } = useVoces(), { state } = useRunning();
  const [view, setView] = useState<View>(QUIET);
  const [visible, setVisible] = useState(() => document.visibilityState === "visible");
  const [busyMic, setBusyMic] = useState(dictating);
  const [touched, setTouched] = useState(() => navigator.userActivation?.isActive ?? false);
  const latest = useRef(props);
  latest.current = props;
  const motor = useRef<Motor | null>(null);
  const waiting = useRef<{ signal: AbortSignal; send(): boolean; failed(message: string): void } | null>(null);
  const listening = on && visible && !busyMic && !call && !trying;

  useEffect(() => { const change = () => setVisible(document.visibilityState === "visible"); document.addEventListener("visibilitychange", change); return () => document.removeEventListener("visibilitychange", change); }, []);
  useEffect(() => onDictation(() => setBusyMic(dictating())), []);
  // El navegador no deja sonar nada hasta el primer toque.
  useEffect(() => {
    if (!on || touched) return;
    report({ state: "needs-touch" });
    const touch = () => setTouched(true);
    window.addEventListener("pointerup", touch, { once: true });
    window.addEventListener("keydown", touch, { once: true });
    return () => { window.removeEventListener("pointerup", touch); window.removeEventListener("keydown", touch); };
  }, [on, touched]);

  useEffect(() => {
    if (!on || !touched) { if (!on) report({ state: "off" }); return; }
    let off = false, sound: AudioContext | undefined;
    const who = new Map<WakeName, string>();
    try { sound = new AudioContext({ sampleRate: RATE }); } catch { sound = new AudioContext(); }
    void sound.resume();
    const out = loudspeaker(sound, RATE);
    const voice = new CallVoice({
      speech: (key, text, signal) => speech(key, text, RATE, signal), sound: out,
      onSpeaker() {}, onCaption() {}, onTalking() {},
      // Sin voz se lee: la respuesta ya está en la tarjeta.
      onProblem() {},
    });
    const beep = (kind: "heard" | "done") => {
      void sound!.resume();
      const at = sound!.currentTime, tone = sound!.createOscillator(), level = sound!.createGain();
      tone.frequency.setValueAtTime(kind === "heard" ? 660 : 520, at); tone.frequency.setValueAtTime(kind === "heard" ? 880 : 660, at + 0.07);
      level.gain.setValueAtTime(0.0001, at); level.gain.exponentialRampToValueAtTime(0.08, at + 0.02); level.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
      tone.connect(level).connect(sound!.destination); tone.start(at); tone.stop(at + 0.2);
      navigator.vibrate?.(kind === "heard" ? 18 : 8);
    };
    const ports: Ports = {
      names: () => new Set([...who.keys()].filter((key) => !choicesNow().off.includes(key))),
      written: () => choicesNow().written, follow: () => choicesNow().follow,
      isMe: async (said) => {
        if (!choicesNow().mine) return true;
        const print = readPrint(latest.current.user);
        return print ? matches(print, await markOf(said.sound, said.rate)) : false;
      },
      transcribe: (audio, signal) => hear(audio, signal),
      ask: (name, text, onText, signal) => new Promise<void>((done, reject) => {
        const key = who.get(name)!, home = key === "home";
        let unlisten: (() => void) | undefined, spoke = "";
        const end = (error?: Error) => { waiting.current = null; unlisten?.(); window.clearTimeout(late); if (error) reject(error); else done(); };
        const late = window.setTimeout(() => end(new Told(txt("La conversación está ocupada. Prueba en un momento."))), 25_000);
        signal.addEventListener("abort", () => end(), { once: true });
        waiting.current = { signal, failed: (message) => end(new Told(message)), send: () => {
          const { chat } = latest.current;
          // Sin cambio de persona dentro del hilo, primero se elige y se envía cuando conste.
          if (!chat.interlocutor && (chat.personaId ?? "home") !== key) { chat.setPersonaId(home ? undefined : key); return false; }
          unlisten = chat.listen((event) => {
            if (event.type === "text") { spoke += event.delta; onText(event.delta); }
            else if (event.type === "end" && spoke) end();
          });
          if (chat.send(`${text}\n\n${SHORT}`, undefined, chat.interlocutor ? home ? { kind: "home" } : { kind: "persona", personaId: key } : undefined, undefined, text) === false) { unlisten(); unlisten = undefined; return false; }
          window.clearTimeout(late);
          return true;
        } };
        kick((n) => n + 1);
      }),
      tell: tellTool, brief: briefAnswer,
      voice: { start: (name) => { void sound?.resume(); voice.speaker(who.get(name)!); }, text: (delta) => voice.text(delta), stop: () => voice.interrupt(), get talking() { return voice.talking; },
        end: async () => { voice.flush(); while (!off && voice.talking) await new Promise((next) => window.setTimeout(next, 120)); } },
      open: (screen) => latest.current.onOpen(screen),
      off: () => choose({ on: false }), beep, show: setView,
    };
    const engine = motor.current = new Motor(ports);
    void callsStatus().then((status) => {
      if (off) return;
      if (!status.voice) { report({ problem: txt("Faltan la voz y el dictado en el servidor."), state: "off" }); choose({ on: false }); return; }
      for (const [name, key] of reachable(status.agents, status.tools)) who.set(name, key);
      report({ available: [...who.keys()] });
    }).catch(() => { if (!off) report({ problem: txt("No he podido saber quién está disponible. Apágalo y enciéndelo.") }); });
    const clock = window.setInterval(() => { if (Date.now() - engine.used > SLEEP_MS && !engine.waitingFor.length) { report({ problem: txt("Me apagué porque nadie me llamaba.") }); choose({ on: false }); } }, 30_000);
    return () => { off = true; window.clearInterval(clock); engine.close(); motor.current = null; waiting.current = null; voice.close(); void sound?.close().catch(() => {}); setView(QUIET); };
  }, [on, touched, props.user]);

  // El micrófono se suelta al dictar, en una llamada o si la aplicación no está delante.
  useEffect(() => {
    if (!on || !touched) return;
    if (!listening) { report({ state: "paused" }); return; }
    let off = false, ear: Ear | undefined;
    report({ state: "loading", problem: "" });
    void openHearing({
      talking: () => motor.current?.talking ?? false,
      patience: () => 750,
      onPartial: (words) => { if (!choicesNow().mine) motor.current?.partial(words); },
      onHeard: (said) => { void motor.current?.heard(said); },
    }).then((opened) => { if (off) opened.close(); else { ear = opened; report({ state: "on" }); } })
      .catch((error: unknown) => {
        if (off) return;
        const denied = error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "NotFoundError");
        report({ state: "off", problem: denied ? txt("Necesito permiso para usar el micrófono.") : error instanceof Error ? error.message : txt("No se pudo encender.") });
        choose({ on: false });
      });
    return () => { off = true; ear?.close(); };
  }, [on, touched, listening]);
  useEffect(() => {
    if (!listening || !awake || !touched) return;
    let lock: { release(): Promise<void> } | undefined, done = false;
    void navigator.wakeLock?.request("screen").then((held) => { if (done) void held.release(); else lock = held; }).catch(() => {});
    return () => { done = true; void lock?.release().catch(() => {}); };
  }, [listening, awake, touched]);

  // Lo pedido sale en cuanto la conversación puede recibirlo.
  const [, kick] = useState(0);
  const { chat } = props;
  useEffect(() => {
    const next = waiting.current;
    if (!next || next.signal.aborted || chat.streaming || chat.sendDisabled) return;
    if (next.send()) waiting.current = { ...next, send: () => false };
  });
  useEffect(() => { if (chat.error) waiting.current?.failed(txt("No ha podido contestar. Dímelo otra vez.")); }, [chat.error]);

  if (!on) return null;
  const name = view.name && labelOf(view.name);
  const say = view.phase === "called" || view.phase === "listening" ? txt("Te escucho") : view.phase === "thinking" ? view.name && isTool(view.name) && view.asked ? txt("Está trabajando…") : txt("Un momento…") : "";
  const startTool = async () => {
    const tool = view.name;
    if (!tool || !isTool(tool)) return;
    motor.current?.stop();
    try { const made = await createTerminal("computer", 48, 14); await typeInTerminal(made.id, `${tool}\r`); } catch { /* en Agntia Code se ve qué pasa */ }
    props.onOpen("code");
  };
  return createPortal(
    view.phase === "waiting"
      ? <div className="asv-dot" data-state={state} role="status"><Mic size={15} aria-hidden="true" /><span>{state === "on" ? txt("Te escucho si me llamas") : state === "needs-touch" ? txt("Toca la pantalla y te escucho") : state === "loading" ? txt("Preparándome…") : txt("En pausa")}</span></div>
      : <section className="asv-card" data-phase={view.phase} aria-label={txt("Asistente")} aria-live="polite">
        <header><i className="asv-wave" aria-hidden="true"><b /><b /><b /><b /></i><strong>{name}</strong><span>{say}</span>
          <button type="button" aria-label={view.phase === "answering" ? txt("Callar") : txt("Cerrar")} onClick={() => motor.current?.stop()}>{view.phase === "answering" ? <Square size={17} aria-hidden="true" /> : <X size={19} aria-hidden="true" />}</button></header>
        {view.asked && <p className="asv-asked">{view.asked}</p>}
        {view.answer && <p className="asv-answer">{view.answer}</p>}
        {view.problem && <p className="asv-answer" role="alert">{view.problem}</p>}
        {view.touch === "open-code" && <button type="button" className="asv-go" onClick={() => { motor.current?.stop(); props.onOpen("code"); }}>{txt("Ver el terminal")}</button>}
        {view.touch === "start-tool" && <button type="button" className="asv-go" onClick={() => void startTool()}>{txt("Abrir")}{" "}{name}</button>}
      </section>, document.body);
}
