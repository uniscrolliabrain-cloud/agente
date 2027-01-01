import { speechRecognitionConstructor,collectSpeech,type SpeechRecognitionLike } from "../ux/speech-recognition";
import { local, txt } from "../i18n";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUp, Check, CodeXml, LoaderCircle, MessageCircle, Mic, Paperclip, Plus, Square, Video, X } from "lucide-react";
import { uploadForChat } from "../lib/chat-photo";
import { useChatDraft } from "../shared/drafts/useChatDraft";
import { addSuggestion } from "../shared/drafts/chat-draft";
import type { ChatAttachment } from "../types/api";
import MobileChatActions from "./MobileChatActions";
import ComposerKeys, { foldKeyboard, keepFocus, useQueuedSend } from "./ComposerKeys";
import { isSyntheticWorkspace } from "../api/client";
import { startCall } from "../lib/call";
import type { MobileCallMode } from "./MobileChatCall";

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
  multimodal?: {
    onCall: (mode: MobileCallMode) => void;
    onNote: (blob: Blob, seconds: number) => void;
  };
  /** A quién se escribe, dicho en la propia caja. */
  placeholder?: string;
  /** CODE_WORK_UI_V1 - encarga el borrador al agente de codigo (solo si el tenant lo tiene). */
  onDelegateCode?: (text: string) => Promise<void>;
}

export default function ChatInput({ onSend, onCancel, streaming, sendDisabled, historyBlocked = false, threadId = null, seed, onSeedConsumed, multimodal, onDelegateCode, placeholder = txt("Escribe un mensaje…") }: Props) {
  const [delegating, setDelegating] = useState(false);
  const [videoSelection, setVideoSelection] = useState<File | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const plusRef = useRef<HTMLButtonElement>(null);
  const { value, setValue, attach, clear, pickFile } = useChatDraft(threadId, uploadForChat);
  const [dictationError, setDictationError] = useState(false);
  const availabilityId = useId();
  const SpeechRecognition = speechRecognitionConstructor();
  const [listening, setListening] = useState(false);

  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  // Lo que llegue después de escribir o enviar ya no toca el texto.
  const hush = () => {
    if (!recognitionRef.current) return;
    recognitionRef.current.onresult = null;
    recognitionRef.current.stop();
  };
  useEffect(() => () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognition.onresult = null;
    recognition.onend = null;
    recognition.onerror = null;
    recognition.stop();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    // Vacío no se mide: al abrirse el panel aún es estrecho y salía una caja alta.
    if (value) el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value]);

  useEffect(() => {
    if (seed) {
      // Una sugerencia se añade a lo ya escrito; nunca lo borra.
      setValue((written) => addSuggestion(written, seed));
      onSeedConsumed?.();
    }
  }, [seed, onSeedConsumed, setValue]);

  // El dictado era para la conversación que se deja.
  const heard = useRef(threadId);
  useEffect(() => {
    if (heard.current !== null && heard.current !== threadId) hush();
    heard.current = threadId;
  }, [threadId]);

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
    if (streaming || (multimodal && attach?.kind === "uploading")) return;
    if (!value.trim() && attach?.kind !== "ready") return;
    hush();
    if (historyBlocked) return;
    if (sendDisabled) waiting.queue();
    else deliver();
  };

  const startVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    if (!SpeechRecognition) return;

    setDictationError(false);
    const selectionStart = ref.current?.selectionStart ?? value.length;
    const selectionEnd = ref.current?.selectionEnd ?? selectionStart;
    const prefix = value.slice(0, selectionStart);
    const suffix = value.slice(selectionEnd);
    const recognition = new SpeechRecognition();
    recognition.lang = local();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const insert = collectSpeech(event);
      if (!insert || recognitionRef.current !== recognition) return;
      const before = prefix && !/\s$/.test(prefix) ? `${prefix} ` : prefix;
      const after = suffix && !/^\s/.test(suffix) ? ` ${suffix}` : suffix;
      setValue(`${before}${insert}${after}`);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setDictationError(true);
      recognition.onend?.();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      recognition.onerror();
    }
  };

  const canSend = (Boolean(value.trim()) || attach?.kind === "ready")
    && !(multimodal && attach?.kind === "uploading");
  const canDelegate = Boolean(onDelegateCode) && !streaming && !delegating && !attach && Boolean(value.trim());
  const delegate = async () => {
    if (!onDelegateCode || !canDelegate) return;
    hush();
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
  const closeActions = () => {
    setActionsOpen(false);
    requestAnimationFrame(() => plusRef.current?.focus({ preventScroll: true }));
  };
  const openCall = (mode: MobileCallMode) => {
    recognitionRef.current?.stop();
    if (isSyntheticWorkspace()) multimodal?.onCall(mode);
    else startCall(mode);
  };

  return (
    <div
      className={`v2-composer${multimodal ? " multimodal-composer" : ""}`}
      data-empty={!value.trim() && attach?.kind !== "ready" ? "true" : undefined}
      data-streaming={streaming ? "true" : undefined}
      data-listening={listening ? "true" : undefined}
      onMouseDown={keepFocus}
    >
      {multimodal && actionsOpen && (
        <MobileChatActions
          onClose={closeActions}
          onPick={(accept, capture) => {
            const input = fileRef.current;
            closeActions();
            if (!input) return;
            input.accept = accept;
            if (capture) input.setAttribute("capture", "environment");
            else input.removeAttribute("capture");
            input.click();
          }}
          onCall={(mode) => { closeActions(); openCall(mode); }}
          onDraft={(draft) => {
            setValue((previous) => previous.trim() ? `${previous}\n${draft}` : draft);
            closeActions();
          }}
          {...(onDelegateCode ? { onDelegate: canDelegate ? () => { closeActions(); void delegate(); } : undefined } : {})}
        />
      )}
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => {
          hush();
          waiting.forget();
          setValue(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={placeholder}
        rows={1}
      />

      {attach && (
        <div className="v2-composer-chip v2-attachment-chip" style={{ marginTop: 8 }}>
          {attach.kind === "uploading" && <LoaderCircle size={13} className="spin" />}
          {attach.kind === "ready" && <Check size={13} />}
          {attach.kind === "error" && <X size={13} />}
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {attach.kind === "error" ? attach.message : attach.file.name}
          </span>
          <button
            type="button"
            onClick={clear}
            title={txt("Quitar archivo")}
            style={{ border: 0, background: "transparent", cursor: "pointer", color: "var(--v2-text-3)", display: "grid", placeItems: "center" }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {multimodal && videoSelection && (
        <div className="mobile-video-selection">
          <span>{videoSelection.name} {" "}{txt("· seleccionado en este dispositivo")}</span>
          <button type="button" aria-label={txt("Quitar vídeo")} onClick={() => setVideoSelection(null)}><X size={16} /></button>
        </div>
      )}
      <div className="v2-composer-bottom">
        <div className="v2-composer-tools">
          <input
            ref={fileRef}
            type="file"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                if (multimodal && e.currentTarget.accept === "video/*") setVideoSelection(file);
                else void pickFile(file);
              }
              e.target.value = "";
            }}
          />
          {multimodal ? (
            <>
              <button
                ref={plusRef}
                className="v2-composer-tool"
                type="button"
                aria-label={txt("Abrir acciones")}
                aria-haspopup="dialog"
                aria-expanded={actionsOpen}
                disabled={streaming || attach?.kind === "uploading"}
                onClick={() => {
                  recognitionRef.current?.stop();
                  setActionsOpen(true);
                }}
              >
                <Plus size={21} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                className="v2-composer-tool"
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={streaming || attach?.kind === "uploading"}
                title={txt("Adjuntar archivo")}
              >
                <Paperclip size={16} />
              </button>
              <button
                className="v2-composer-tool"
                type="button"
                disabled
                aria-label={txt("Próximamente: conversación de voz")}
                aria-describedby={availabilityId}
                title={txt("Próximamente: conversación de voz")}
              >
                <MessageCircle size={16} aria-hidden="true" />
              </button>
              <button
                className="v2-composer-tool"
                type="button"
                onClick={startVoice}
                disabled={streaming || !SpeechRecognition}
                aria-label={listening ? txt("Detener dictado") : SpeechRecognition ? txt("Transcribir voz") : txt("Dictado no disponible")}
                aria-pressed={listening}
                title={listening ? txt("Detener dictado") : SpeechRecognition ? txt("Transcribir voz") : txt("Dictado no disponible")}
                style={listening ? { background: "var(--v2-purple-soft)", color: "var(--v2-purple)", borderColor: "var(--v2-purple-border)" } : undefined}
              >
                <Mic size={16} />
              </button>
              <button
                className="v2-composer-tool"
                type="button"
                disabled
                aria-label={txt("Próximamente: videollamada con Anam")}
                aria-describedby={availabilityId}
                title={txt("Próximamente: videollamada con Anam")}
              >
                <Video size={16} aria-hidden="true" />
              </button>
              <button className="v2-composer-chip" type="button">
                {txt("SOPs de Mi empresa")}</button>
              {onDelegateCode && (
                <button
                  className="v2-composer-tool"
                  type="button"
                  onClick={() => void delegate()}
                  disabled={!canDelegate}
                  aria-label={txt("Encargar al agente de código")}
                  title={txt("Encargar al agente de código")}
                >
                  {delegating ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <CodeXml size={16} aria-hidden="true" />}
                </button>
              )}
            </>
          )}
        </div>
        {multimodal ? (
          <ComposerKeys
            empty={!value.trim() && attach?.kind !== "ready"}
            busy={streaming}
            queued={waiting.queued}
            canSend={canSend && !historyBlocked}
            listening={listening}
            onDictate={SpeechRecognition ? startVoice : () => setDictationError(true)}
            onSend={submit}
            onStop={onCancel}
            notice={waiting.late ? txt("La conversación aún no está lista. Tu texto sigue aquí.") : dictationError ? txt("El dictado no está disponible. Revisa el permiso del micrófono.") : null}
          />
        ) : streaming ? (
          <button className="v2-send" type="button" onClick={onCancel} aria-label={txt("Detener")} title={txt("Detener")}>
            <Square size={14} fill="currentColor" />
          </button>
        ) : (
          <button className="v2-send" type="button" disabled={!canSend || sendDisabled} onClick={submit} aria-label={txt("Enviar")} title={txt("Enviar")}>
            <ArrowUp size={17} strokeWidth={2.2} />
          </button>
        )}
      </div>
      {!multimodal && <p id={availabilityId} className="v2-composer-availability">
        {txt("Próximamente: voz bidireccional y vídeo.")}{!SpeechRecognition && " " + txt("Dictado no disponible.")}
      </p>}
      {!multimodal && dictationError && <p className="v2-composer-availability" role="status">{txt("No se pudo iniciar el dictado.")}</p>}
    </div>
  );
}