// CODE_VOICE_V1 - dictar y que se envie solo tras una pausa. Usa el mismo reconocimiento que el chat normal.
import { local, txt } from "../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { speechRecognitionConstructor, type SpeechRecognitionLike } from "../../../ux/speech-recognition";
import { joinSpeech, SEND_AFTER_MS, spokenCommand } from "../adapters/hands-free";

const QUIET_OFF_MS = 120_000;
export type VoiceState = "off" | "listening" | "sending" | "waiting";
export function useHandsFree(options: { draft: string; onDraft: (text: string) => void; canSend: boolean; onSend: () => void; onStop: () => void }) {
  const latest = useRef(options);
  latest.current = options;
  const [state, setState] = useState<VoiceState>("off");
  const [error, setError] = useState("");
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const on = useRef(false), base = useRef(""), said = useRef(""), pause = useRef<number>(), quiet = useRef<number>(), restarts = useRef(0);
  const supported = Boolean(speechRecognitionConstructor());

  const release = useCallback(() => {
    const current = recognition.current;
    recognition.current = null;
    if (!current) return;
    current.onresult = null; current.onend = null; current.onerror = null;
    try { if (current.abort) current.abort(); else current.stop(); } catch { /* ya estaba parado */ }
  }, []);
  const stop = useCallback(() => {
    on.current = false;
    window.clearTimeout(pause.current);
    window.clearTimeout(quiet.current);
    release();
    setState("off");
  }, [release]);
  useEffect(() => stop, [stop]);

  const listen = useCallback(() => {
    const Recognition = speechRecognitionConstructor();
    if (!on.current || !Recognition) return;
    const current = new Recognition();
    recognition.current = current;
    current.lang = local(); current.continuous = true; current.interimResults = true;
    said.current = "";
    const wake = () => { window.clearTimeout(quiet.current); quiet.current = window.setTimeout(stop, QUIET_OFF_MS); };
    wake();
    current.onresult = (event) => {
      if (recognition.current !== current) return;
      wake();
      restarts.current = 0;
      // Se mira al empezar a hablar: tras un envio el campo tarda un momento en vaciarse.
      if (!said.current) base.current = latest.current.draft.trim();
      said.current = joinSpeech(Array.from(event.results, (result) => result[0].transcript));
      window.clearTimeout(pause.current);
      const settled = Array.from(event.results).every((result) => result.isFinal);
      const command = settled ? spokenCommand(said.current) : null;
      if (command) {
        latest.current.onDraft(command === "stop" ? base.current : "");
        if (command === "stop") latest.current.onStop();
        setState("listening");
        release();
        listen();
        return;
      }
      latest.current.onDraft([base.current, said.current].filter(Boolean).join(" "));
      setState("sending");
      pause.current = window.setTimeout(() => setState("waiting"), SEND_AFTER_MS);
    };
    // Android corta la escucha a cada silencio: mientras siga encendido, vuelve a escuchar.
    current.onend = () => {
      if (recognition.current !== current) return;
      recognition.current = null;
      if (++restarts.current > 40) { stop(); return; }
      window.setTimeout(() => { if (on.current && !recognition.current) listen(); }, 250);
    };
    current.onerror = ((event?: { error?: string }) => {
      if (recognition.current !== current || event?.error === "no-speech" || event?.error === "aborted") return;
      setError(event?.error === "not-allowed" ? txt("Da permiso al micrófono para hablar.") : txt("Se cortó el dictado. Revisa el micrófono o la conexión."));
      stop();
    }) as SpeechRecognitionLike["onerror"];
    try { current.start(); } catch { setError(txt("No se pudo encender el micrófono.")); stop(); }
  }, [release, stop]);

  // Pasada la pausa se envia; si Codex aun trabaja, espera a que acabe.
  useEffect(() => {
    if (state !== "waiting" || !options.canSend) return;
    setState("listening");
    if (!latest.current.draft.trim()) return;
    release();
    latest.current.onSend();
    window.setTimeout(() => { if (on.current && !recognition.current) listen(); }, 400);
  }, [state, options.canSend, listen, release]);

  return {
    supported, state, error,
    toggle() {
      if (on.current) { stop(); return; }
      setError("");
      if (!supported) { setError(txt("Este navegador no permite dictar.")); return; }
      on.current = true;
      restarts.current = 0;
      setState("listening");
      listen();
    },
    /** Deja lo dictado en el campo, sin enviarlo. */
    hold() { window.clearTimeout(pause.current); if (on.current) setState("listening"); },
    clearError() { setError(""); },
  };
}
export type HandsFree = ReturnType<typeof useHandsFree>;
