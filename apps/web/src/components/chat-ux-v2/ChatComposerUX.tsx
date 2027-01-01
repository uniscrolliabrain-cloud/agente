// CHAT_UX_V2_COMPOSER - copia adaptada de apps/web/src/components/ChatInput.tsx
// (main d7260009). Conserva props, atajos, dictado, adjunto, chip SOP y envio.
// Unicas diferencias: la subida se inyecta (fixture sin red) y Enter respeta la
// composicion IME. Documentado en matriz-paridad.md.

import { Check, CodeXml, LoaderCircle, Plus, X } from "lucide-react";
import { local, txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import type { ChatAttachment } from "../../types/api";
import ComposerKeys, { foldKeyboard, keepFocus, useQueuedSend } from "../ComposerKeys";
import { useChatDraft } from "../../shared/drafts/useChatDraft";
import { addSuggestion } from "../../shared/drafts/chat-draft";

interface Props {
  seed?: string;
  onSeedConsumed?: () => void;
  /** Devuelve false si el mensaje no se ha admitido: el borrador se conserva. */
  onSend: (text: string, attachment?: ChatAttachment) => boolean | void;
  onCancel: () => void;
  streaming: boolean;
  sendDisabled?: boolean;
  /** Bloqueo que no se resuelve esperando: el aviso del chat ofrece volver a abrir. */
  historyBlocked?: boolean;
  threadId?: string | null;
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

export default function ChatComposerUX({ onSend, onCancel, streaming, sendDisabled = false, historyBlocked = false, threadId = null, seed, onSeedConsumed, upload, onDelegateCode }: Props) {
  const [delegating, setDelegating] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const { value, setValue, attach, clear, pickFile, blocked } = useChatDraft(threadId, upload);

  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseRef = useRef<string>("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value]);

  useEffect(() => {
    if (seed) {
      // Una sugerencia se añade a lo ya escrito; nunca lo borra.
      setValue((written) => addSuggestion(written, seed));
      onSeedConsumed?.();
    }
  }, [seed, onSeedConsumed, setValue]);

  useEffect(() => () => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (!recognition) return;
    recognition.onresult = null;
    recognition.onend = null;
    recognition.onerror = null;
    try { recognition.stop(); } catch { /* already stopped */ }
  }, []);

  // Lo que llegue después de escribir o enviar ya no toca el texto.
  const endVoice = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    setListening(false);
    try { recognition.stop(); } catch { /* already stopped */ }
  };

  // El dictado era para la conversación que se deja.
  const heard = useRef(threadId);
  useEffect(() => {
    if (heard.current !== null && heard.current !== threadId) endVoice();
    heard.current = threadId;
  }, [threadId]);

  const empty = !value.trim() && attach?.kind !== "ready";
  const deliver = () => {
    const attachment = attach?.kind === "ready" ? attach.attachment : undefined;
    if (onSend(value.trim(), attachment) === false) return;
    setValue("");
    clear();
    if (ref.current) ref.current.style.height = "auto";
    foldKeyboard(ref.current);
  };
  const waiting = useQueuedSend(!sendDisabled && !streaming, threadId, deliver);
  const submit = () => {
    // CHAT_DRAFT_ADMISSION_V1 (core-07 PS-04, F35): keep draft until thread is ready.
    if (streaming || blocked || empty) return;
    endVoice();
    if (historyBlocked) return;
    if (sendDisabled) waiting.queue();
    else deliver();
  };

  const startVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    setVoiceError(null);
    if (!SpeechRecognition) {
      setVoiceError(txt("El dictado no está disponible en este navegador."));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = local();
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
      setVoiceError(txt("No se pudo completar el dictado. Comprueba el permiso del micrófono."));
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
      setVoiceError(txt("No se pudo iniciar el dictado."));
    }
  };

  const delegate = async () => {
    if (!onDelegateCode || delegating || streaming || attach || !value.trim()) return;
    endVoice();
    setDelegating(true);
    try {
      await onDelegateCode(value.trim());
      setValue("");
    } catch {
      // El error lo muestra la vista de trabajos; el borrador se conserva.
    } finally {
      setDelegating(false);
    }
  };

  return (
    <div
      className="v2-composer cux-composer"
      data-listening={listening ? "true" : undefined}
      data-empty={empty ? "true" : undefined}
      data-streaming={streaming ? "true" : undefined}
      onMouseDown={keepFocus}
    >
      <textarea
        ref={ref}
        value={value}
        aria-label={txt("Escribe tu mensaje")}
        onChange={(e) => { endVoice(); waiting.forget(); setValue(e.target.value); }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={txt("Escribe un mensaje…")}
        rows={1}
      />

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
            title={txt("Quitar archivo")}
            aria-label={txt("Quitar archivo")}
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="v2-composer-bottom cux-composer-bottom">
        <div className="v2-composer-tools cux-composer-tools">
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
            title={txt("Adjuntar archivo")}
            aria-label={txt("Adjuntar archivo")}
          >
            <Plus size={21} aria-hidden="true" />
          </button>
          {onDelegateCode && (
            <button
              className="v2-composer-tool cux-tool"
              type="button"
              onClick={() => void delegate()}
              disabled={streaming || delegating || Boolean(attach) || !value.trim()}
              title={txt("Encargar al agente de código")}
              aria-label={txt("Encargar al agente de código")}
            >
              {delegating ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <CodeXml size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
        <ComposerKeys
          empty={empty}
          busy={streaming}
          queued={waiting.queued}
          canSend={!blocked && !historyBlocked}
          listening={listening}
          onDictate={startVoice}
          onSend={submit}
          onStop={onCancel}
          notice={waiting.late ? txt("La conversación aún no está lista. Tu texto sigue aquí.") : voiceError}
        />
      </div>
    </div>
  );
}
