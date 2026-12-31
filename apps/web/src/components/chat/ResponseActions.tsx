import { useEffect, useRef, useState } from "react";
import { txt } from "../../i18n";
import { Share2, Volume2, Square } from "lucide-react";

// SpeechSynthesis is page-global: a single owner prevents stale controls.
let active: { utterance: SpeechSynthesisUtterance; release: () => void } | null = null;

export default function ResponseActions({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    setSpeaking(false);
    setStatus("");
    return () => {
    if (utterance.current) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      if (active?.utterance === utterance.current) {
        active = null;
        window.speechSynthesis?.cancel();
      }
      utterance.current = null;
    }
    };
  }, [text]);
  const share = async () => {
    setStatus("");
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare({ text }))) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setStatus(txt("Respuesta copiada para compartir"));
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setStatus(txt("No se pudo compartir la respuesta"));
    }
  };
  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
      setStatus(txt("Lectura en voz alta no disponible"));
      return;
    }
    if (utterance.current) {
      if (active?.utterance === utterance.current) { active = null; synth.cancel(); }
      utterance.current = null;
      setSpeaking(false);
      return;
    }
    active?.release();
    active = null;
    synth.cancel();
    const next = new SpeechSynthesisUtterance(text);
    next.lang = document.documentElement.lang || "es-ES";
    utterance.current = next;
    const finish = () => {
      if (utterance.current === next) {
        if (active?.utterance === next) active = null;
        utterance.current = null;
        setSpeaking(false);
      }
    };
    next.onend = finish;
    next.onerror = finish;
    active = { utterance: next, release: finish };
    setSpeaking(true);
    try { synth.speak(next); } catch { finish(); setStatus(txt("No se pudo iniciar la lectura")); }
  };
  const style = { width: 26, height: 26, border: "none", background: "transparent", color: "var(--v2-text-3)", display: "grid", placeItems: "center", cursor: "pointer" } as const;
  return <>
    <button type="button" style={style} onClick={() => void share()} title={txt("Compartir respuesta")} aria-label={txt("Compartir respuesta")}><Share2 size={13} /></button>
    <button type="button" style={style} onClick={speak} title={speaking ? txt("Detener lectura") : txt("Escuchar respuesta")} aria-label={speaking ? txt("Detener lectura") : txt("Escuchar respuesta")} aria-pressed={speaking}>{speaking ? <Square size={13} /> : <Volume2 size={13} />}</button>
    {status && <span role="status" style={{ fontSize: 12 }}>{status}</span>}
  </>;
}
