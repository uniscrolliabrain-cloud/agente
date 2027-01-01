// ESPACIO_V1 - «Pídeselo a la IA»: la misma barra en Drive, documentos, PDF y perfil. Escribiendo o dictando.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useHueco, useSePide } from "../../lib/pulgar-sitio";
import { ArrowUp, Mic, Sparkles, Square } from "lucide-react";
import { local, txt } from "../../i18n";
import { collectSpeech, speechRecognitionConstructor, type SpeechRecognitionLike } from "../../ux/speech-recognition";

export const said = (e: unknown) => e instanceof Error && e.name !== "AbortError" ? e.message : e instanceof Error ? "" : txt("No se ha podido hacer.");

export function Pedir({ hint, busy, onAsk, onStop, chips = [], propia = false, children }: { hint: string; /** La pantalla es para hablar con ella: su caja sale puesta. */ propia?: boolean; busy: boolean; onAsk: (text: string) => void; onStop?: () => void; chips?: string[]; children?: ReactNode }) {
  const [text, setText] = useState(""), [hearing, setHearing] = useState(false), ear = useRef<SpeechRecognitionLike | null>(null), Ear = speechRecognitionConstructor();
  const abajo = useHueco("pide"); useSePide(propia);
  useEffect(() => () => { ear.current?.abort?.(); }, []);
  const ask = (value: string) => { const t = value.trim(); if (!t || busy) return; ear.current?.stop(); onAsk(t); setText(""); };
  const listen = () => {
    if (hearing) { ear.current?.stop(); return; }
    if (!Ear) return;
    const r = new Ear(), before = text.trim(); r.lang = local(); r.continuous = false; r.interimResults = true;
    r.onresult = (e) => setText([before, collectSpeech(e)].filter(Boolean).join(" ")); r.onend = r.onerror = () => { setHearing(false); ear.current = null; };
    ear.current = r; try { r.start(); setHearing(true); } catch { setHearing(false); }
  };
  const caja = (
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); ask(text); }}>
        <Sparkles size={19} aria-hidden="true" />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={busy ? txt("Trabajando…") : hearing ? txt("Te escucho…") : hint} aria-label={hint} maxLength={4000} enterKeyHint="send" disabled={busy} />
        {busy ? onStop && <button type="button" className="es-go" onClick={onStop} aria-label={txt("Parar")}><Square size={16} /></button>
          : text.trim() && !hearing ? <button type="submit" className="es-go" aria-label={txt("Pedir")}><ArrowUp size={20} /></button>
            : Ear ? <button type="button" className="es-go" data-on={hearing || undefined} onClick={listen} aria-label={hearing ? txt("Dejar de dictar") : txt("Dictar")}><Mic size={19} /></button> : null}
      </form>
  );
  return (
    <section className="es-ask" data-pulgar={abajo ? "" : undefined} aria-label={txt("Pídeselo a la IA")} aria-busy={busy}>
      {children}
      {!children && chips.length > 0 && !text && !busy && <div className="es-chips">{chips.map((c) => <button key={c} type="button" onClick={() => ask(c)}>{c}</button>)}</div>}
      {abajo ? createPortal(<section className="es-ask" aria-label={txt("Pídeselo a esta pantalla")} aria-busy={busy}>{caja}</section>, abajo) : caja}
    </section>
  );
}
/** Lo que ha hecho o propone, con sus botones. */
export function Hecho({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return <div className="es-done" role="status"><div>{children}</div><div className="pz-wrap">{actions}</div></div>;
}
/** Una petición cada vez, que se puede parar. */
export function useAsk() {
  const [busy, setBusy] = useState(false), at = useRef<AbortController | null>(null);
  useEffect(() => () => at.current?.abort(), []);
  const run = async (job: (signal: AbortSignal) => Promise<void>, fail: (message: string) => void) => {
    at.current?.abort(); const c = new AbortController(); at.current = c; setBusy(true);
    try { await job(c.signal); } catch (e) { if (!c.signal.aborted) fail(said(e)); } finally { if (at.current === c) { setBusy(false); at.current = null; } }
  };
  return { busy, run, stop: () => { at.current?.abort(); at.current = null; setBusy(false); } };
}
