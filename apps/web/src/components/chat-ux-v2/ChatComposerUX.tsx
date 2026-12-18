// CHAT_UX_V2_COMPOSER - copia adaptada de apps/web/src/components/ChatInput.tsx
// (main d7260009). Conserva props, atajos, dictado, adjunto, chip SOP y envio.
// Unicas diferencias: la subida se inyecta (fixture sin red) y Enter respeta la
// composicion IME. Documentado en matriz-paridad.md.

import { ArrowUp, Camera, Check, CodeXml, LoaderCircle, Mic, Paperclip, Square, X } from "lucide-react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { useEffect, useRef, useState } from "react";
import type { ChatAttachment } from "../../types/api";
import { useAttachment } from "../../shared/attachments/useAttachment";

const dictation = registerPlugin<{ dictate(): Promise<{ text: string }> }>("AgntiaDictation");

interface Props {
  seed?: string;
  onSeedConsumed?: () => void;
  onSend: (text: string, attachment?: ChatAttachment) => void;
  onCancel: () => void;
  streaming: boolean;
  sendDisabled?: boolean;
  upload: (file: File) => Promise<ChatAttachment>;
  /** CODE_WORK_UI_V1 - encarga el borrador al agente de codigo (solo si el tenant lo tiene). */
  onDelegateCode?: (text: string) => Promise<void>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult:
    | ((event: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; [key: number]: { transcript: string } }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

export default function ChatComposerUX({ onSend, onCancel, streaming, sendDisabled = false, seed, onSeedConsumed, upload, onDelegateCode }: Props) {
  const [delegating, setDelegating] = useState(false);
  const [value, setValue] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const { attach, clear, pickFile, blocked } = useAttachment(upload);

  const ref = useRef<HTMLTextAreaElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const nativeAndroid = Capacitor.getPlatform() === "android";
  const fileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseRef = useRef<string>("");
  const voiceEpoch = useRef(0);
  const stopVoice = () => {
    voiceEpoch.current++;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) { recognition.onresult = null; recognition.onend = null; recognition.onerror = null; try { recognition.stop(); } catch {} }
    setListening(false);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value]);

  useEffect(() => {
    if (seed) {
      setValue(seed);
      onSeedConsumed?.();
    }
  }, [seed, onSeedConsumed]);

  useEffect(() => () => {
    voiceEpoch.current++;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (!recognition) return;
    recognition.onresult = null;
    recognition.onend = null;
    recognition.onerror = null;
    try { recognition.stop(); } catch { /* already stopped */ }
  }, []);

  const submit = () => {
    // CHAT_DRAFT_ADMISSION_V1 (core-07 PS-04, F35): keep draft until thread is ready.
    if (streaming || blocked || sendDisabled) return;
    if (!value.trim() && attach?.kind !== "ready") return;
    const attachment = attach?.kind === "ready" ? attach.attachment : undefined;
    stopVoice();
    onSend(value.trim(), attachment);
    setValue("");
    clear();
    if (ref.current) ref.current.style.height = "auto";
  };

  const startVoice = () => {
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    // Prefer the existing continuous web dictation; native intent is fallback only.
    if (nativeAndroid && !SpeechRecognition) {
      if (listening) return;
      setVoiceError(null);
      setListening(true);
      const epoch = ++voiceEpoch.current;
      void dictation.dictate().then(({ text }) => {
        if (epoch !== voiceEpoch.current) return;
        if (typeof text === "string" && text.trim()) setValue(previous => [previous.trimEnd(), text.trim()].filter(Boolean).join(" "));
      }).catch(() => { if (epoch === voiceEpoch.current) setVoiceError("Dictado no disponible en este dispositivo."); }).finally(() => { if (epoch === voiceEpoch.current) setListening(false); });
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    setVoiceError(null);
    if (!SpeechRecognition) {
      setVoiceError("El dictado no está disponible en este navegador.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "es-ES";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) final += result[0].transcript;
        else interim += result[0].transcript;
      }
      if (final) {
        const base = voiceBaseRef.current.replace(/\s+$/, "");
        voiceBaseRef.current = base ? `${base} ${final.trim()}` : final.trim();
      }
      const base = voiceBaseRef.current;
      const tail = interim.trim();
      setValue(base ? (tail ? `${base} ${tail}` : base) : tail);
    };
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      if (recognitionRef.current !== recognition) return;
      setVoiceError("No se pudo completar el dictado. Comprueba el permiso del micrófono.");
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    voiceBaseRef.current = value;
    setListening(true);
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setVoiceError("No se pudo iniciar el dictado.");
    }
  };

  const canSend = !sendDisabled && !blocked && (Boolean(value.trim()) || attach?.kind === "ready");
  const delegate = async () => {
    if (!onDelegateCode || delegating || streaming || attach || !value.trim()) return;
    setDelegating(true);
    try {
      stopVoice();
      await onDelegateCode(value.trim());
      setValue("");
    } catch {
      // El error lo muestra la vista de trabajos; el borrador se conserva.
    } finally {
      setDelegating(false);
    }
  };

  return (
    <div className="v2-composer cux-composer" data-listening={listening ? "true" : undefined}>
      <textarea
        ref={ref}
        value={value}
        aria-label="Escribe tu mensaje"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder="Escribe un mensaje…"
        rows={1}
        disabled={streaming}
      />

      {voiceError && <div role="status" className="cux-chat-error">{voiceError}</div>}

      {attach && (
        <div className="v2-composer-chip cux-attach" data-kind={attach.kind}>
          {attach.kind === "uploading" && <LoaderCircle size={13} className="spin" aria-hidden="true" />}
          {attach.kind === "ready" && <Check size={13} aria-hidden="true" />}
          {attach.kind === "error" && <X size={13} aria-hidden="true" />}
          <span className="cux-attach-name">{attach.kind === "error" ? attach.message : attach.file.name}</span>
          <button
            type="button"
            className="cux-attach-remove"
            onClick={clear}
            title="Quitar archivo"
            aria-label="Quitar archivo"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="v2-composer-bottom cux-composer-bottom">
        <div className="v2-composer-tools cux-composer-tools">
          {nativeAndroid && <>
            <input ref={photoRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void pickFile(file);
              e.target.value = "";
            }} />
            <button type="button" className="v2-composer-tool cux-tool" disabled={streaming || blocked || sendDisabled} onClick={() => photoRef.current?.click()} title="Tomar foto y adjuntar" aria-label="Tomar foto y adjuntar"><Camera size={16} aria-hidden="true" /></button>
          </>}
          <input
            ref={fileRef}
            type="file"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void pickFile(file);
              e.target.value = "";
            }}
          />
          <button
            className="v2-composer-tool cux-tool"
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={streaming || attach?.kind === "uploading"}
            title="Adjuntar archivo"
            aria-label="Adjuntar archivo"
          >
            <Paperclip size={16} aria-hidden="true" />
          </button>
          <button
            className="v2-composer-tool cux-tool"
            type="button"
            onClick={startVoice}
            disabled={streaming || (nativeAndroid && listening && !recognitionRef.current)}
            title="Transcribir voz"
            aria-label="Transcribir voz"
            aria-pressed={listening}
          >
            <Mic size={16} aria-hidden="true" />
          </button>
          {onDelegateCode && (
            <button
              className="v2-composer-tool cux-tool"
              type="button"
              onClick={() => void delegate()}
              disabled={streaming || delegating || Boolean(attach) || !value.trim()}
              title="Encargar al agente de código"
              aria-label="Encargar al agente de código"
            >
              {delegating ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <CodeXml size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
        {streaming ? (
          <button
            className="v2-send cux-send"
            type="button"
            onClick={onCancel}
            title="Detener"
            aria-label="Detener respuesta"
          >
            <Square size={14} fill="currentColor" aria-hidden="true" />
          </button>
        ) : (
          <button
            className="v2-send cux-send"
            type="button"
            disabled={!canSend}
            onClick={submit}
            title="Enviar"
            aria-label="Enviar mensaje"
          >
            <ArrowUp size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
