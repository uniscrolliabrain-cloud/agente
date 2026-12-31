// COMPOSER_KEYS_V1 - las teclas de la derecha del cajón, iguales en el chat completo y en el panel.
// Vacío: micrófono. Con texto: micrófono pegado a enviar. Dictando: parar. Turno de LAIA: parar.
// Pulsación larga en el micrófono: teléfono; otra larga: cámara; otra: vuelve al micrófono.
// Las llamadas abren la conversación de voz o vídeo; en la demo se dice que no están, no se simulan.
import { useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, Mic, Phone, Square, Video } from "lucide-react";
import { isSyntheticWorkspace } from "../api/client";
import { startCall } from "../lib/call";
import { txt } from "../i18n";
import "./composer-keys.css";

const HOLD_MS = 450;
const MODES = ["voice", "phone", "video"] as const;
export type VoiceMode = (typeof MODES)[number];
export const nextVoiceMode = (mode: VoiceMode): VoiceMode => MODES[(MODES.indexOf(mode) + 1) % MODES.length];

const KEY = {
  voice: { Icon: Mic, label: txt("Dictar. Mantén pulsado para llamar") },
  phone: { Icon: Phone, label: txt("Llamar. Mantén pulsado para videollamada") },
  video: { Icon: Video, label: txt("Videollamada. Mantén pulsado para volver al micrófono") },
} as const;
const HINT = { voice: "", phone: txt("Toca para llamar"), video: txt("Toca para videollamada") } as const;
const SOON = { voice: "", phone: txt("Las llamadas no están en la demo."), video: txt("Las videollamadas no están en la demo.") } as const;

/** Tocar una tecla no quita el foco al texto: con el teclado abierto, nada se mueve bajo el dedo. */
export function keepFocus(event: React.MouseEvent) {
  if ((event.target as Element).closest("button")) event.preventDefault();
}
/** En pantallas táctiles, al enviar se recoge el teclado y la respuesta tiene sitio. */
export function foldKeyboard(field: HTMLTextAreaElement | null) {
  if (window.matchMedia("(pointer: coarse)").matches) field?.blur();
}

/** Si la conversación aún se está abriendo o guardando, el envío espera un momento y sale solo. */
export function useQueuedSend(ready: boolean, threadId: string | null, send: () => void) {
  const [queued, setQueued] = useState(false);
  const [late, setLate] = useState(false);
  const latest = useRef(send);
  latest.current = send;
  // Lo que espera era para esta conversación: si se abre otra, no sale.
  const target = useRef<string | null>(null);
  useEffect(() => {
    if (!queued) return;
    target.current ??= threadId;
    if (target.current !== threadId) { setQueued(false); return; }
    if (ready) { setQueued(false); latest.current(); return; }
    const timer = window.setTimeout(() => { setQueued(false); setLate(true); }, 10_000);
    return () => window.clearTimeout(timer);
  }, [queued, ready, threadId]);
  return { queued, late, queue: () => { target.current = threadId; setLate(false); setQueued(true); }, forget: () => { setQueued(false); setLate(false); } };
}

interface Props {
  empty: boolean;
  /** LAIA está respondiendo. */
  busy: boolean;
  queued: boolean;
  canSend: boolean;
  listening: boolean;
  onDictate: () => void;
  onSend: () => void;
  onStop: () => void;
  notice?: string | null;
}

export default function ComposerKeys({ empty, busy, queued, canSend, listening, onDictate, onSend, onStop, notice }: Props) {
  const [mode, setMode] = useState<VoiceMode>("voice");
  const [soon, setSoon] = useState("");
  const hold = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const release = () => { window.clearTimeout(hold.current); hold.current = undefined; };
  useEffect(() => release, []);
  // Sin usarlo, vuelve a ser micrófono.
  useEffect(() => {
    if (mode === "voice" && !soon) return;
    const timer = window.setTimeout(() => { setMode("voice"); setSoon(""); }, 6000);
    return () => window.clearTimeout(timer);
  }, [mode, soon]);

  const { Icon, label } = KEY[mode];
  const text = listening ? txt("Te escucho…") : notice || soon || HINT[mode];
  const send = !empty && !busy;
  return (
    <div className="composer-keys">
      {text && <span className="composer-note" role="status">{text}</span>}
      {!busy && (
        <button
          type="button"
          className="composer-key composer-voice"
          data-mode={listening ? "listening" : mode}
          aria-label={listening ? txt("Parar el dictado") : label}
          aria-pressed={listening}
          onContextMenu={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            held.current = false;
            release();
            if (listening) return;
            hold.current = window.setTimeout(() => {
              held.current = true;
              setSoon("");
              setMode(nextVoiceMode);
              navigator.vibrate?.(12);
            }, HOLD_MS);
          }}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onClick={(event) => {
            if (event.detail && held.current) { held.current = false; return; }
            if (listening || mode === "voice") { setSoon(""); onDictate(); }
            else {
              if (isSyntheticWorkspace()) setSoon(SOON[mode]);
              else startCall(mode === "video" ? "video" : "voice");
              setMode("voice");
            }
          }}
        >
          <span className="composer-glyph" key={listening ? "stop" : mode}>
            {listening ? <Square size={14} fill="currentColor" aria-hidden="true" /> : <Icon size={19} aria-hidden="true" />}
          </span>
        </button>
      )}
      <button
        type="button"
        className="composer-key composer-send"
        data-open={send || busy ? "true" : undefined}
        data-kind={busy ? "stop" : "send"}
        disabled={busy ? false : !send || !canSend}
        tabIndex={send || busy ? 0 : -1}
        aria-hidden={send || busy ? undefined : true}
        aria-label={busy ? txt("Detener respuesta") : queued ? txt("Enviando") : txt("Enviar mensaje")}
        onClick={busy ? onStop : onSend}
      >
        <span className="composer-glyph" key={busy ? "stop" : queued ? "wait" : "send"}>
          {busy ? <Square size={14} fill="currentColor" aria-hidden="true" />
            : queued ? <LoaderCircle size={17} className="spin" aria-hidden="true" />
            : <ArrowUp size={18} strokeWidth={2.2} aria-hidden="true" />}
        </span>
      </button>
    </div>
  );
}
