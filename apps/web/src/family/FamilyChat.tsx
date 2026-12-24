import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, Volume2, VolumeX } from "lucide-react";
import Markdown from "../components/chat-ux-v2/Markdown";
import { Narrator } from "./narrator";
import { FACES } from "./people";
import type { Language, Message, Source, Speaker } from "./source";

const TONGUES: Record<Language, string> = { francés: "On parle français ?", inglés: "Let's speak English", español: "Ayúdame con lengua" };
const starters = (agent: Speaker, language: Language | null) => agent === "gonzo"
  ? ["Quiero crear un juego", "Inventa conmigo un personaje", "Enséñame a usar bien la IA"]
  : ["Ayúdame con física", TONGUES[language ?? "francés"], "Tengo un examen"];

export default function FamilyChat({ agent, name, language, source, onBack }: { agent: Speaker; name: string; language: Language | null; source: Source; onBack(): void }) {
  const who = FACES[agent];
  const [messages, setMessages] = useState<Message[] | null>(null), [draft, setDraft] = useState(""), [live, setLive] = useState<string | null>(null), [error, setError] = useState("");
  const [talking, setTalking] = useState<string | null>(null);
  const narrator = useRef<Narrator | null>(null), end = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null);
  const sending = live !== null;
  useEffect(() => {
    let current = true;
    source.messages(agent).then((m) => { if (current) setMessages(m); }, (e: Error) => { if (current) { setMessages([]); setError(e.message); } });
    return () => { current = false; narrator.current?.stop(); };
  }, [agent, source]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages, live, error]);
  useEffect(() => { const b = box.current; if (b) { b.style.height = "auto"; b.style.height = `${Math.min(140, b.scrollHeight)}px`; } }, [draft]);

  const send = async (text: string) => {
    const clean = text.trim(); if (!clean || sending || !messages) return;
    const mine: Message = { id: crypto.randomUUID(), role: "user", text: clean };
    setMessages([...messages, mine]); setDraft(""); setError(""); setLive("");
    try { const answer = await source.ask(agent, clean, setLive); setMessages((m) => [...(m ?? []), answer]); }
    // Lo escrito vuelve a la caja: no se pierde ni parece enviado.
    catch (e) { setMessages((m) => (m ?? []).filter((x) => x.id !== mine.id)); setDraft(clean); setError(e instanceof Error ? e.message : "No se pudo enviar"); }
    finally { setLive(null); }
  };
  const listen = async (m: Message) => {
    const n = narrator.current ??= new Narrator();
    if (talking === m.id) { n.stop(); setTalking(null); return; }
    n.stop(); n.unlock(); setTalking(m.id);
    const blob = await source.messageVoice(agent, m.id);
    void n.play(m.text.replace(/[*_#`>]/g, ""), blob, { onProgress: () => undefined, onEnd: () => setTalking((t) => t === m.id ? null : t) });
  };
  return (
    <main className="fam-chat">
      <header><button type="button" aria-label="Volver a mi espacio" onClick={onBack}><ArrowLeft size={22} /></button><img src={who.face} alt="" /><div><strong>{who.name}</strong><small>{who.what}</small></div></header>
      <div className="fam-thread" aria-live="polite">
        {messages?.length === 0 && !sending && <div className="fam-empty"><img src={who.face} alt="" /><h1>{agent === "gonzo" ? `¿Qué juego hacemos, ${name}?` : `¿Con qué empezamos, ${name}?`}</h1>
          {starters(agent, language).map((s) => <button type="button" key={s} onClick={() => void send(s)}>{s}</button>)}</div>}
        {messages?.map((m) => <div key={m.id} className="fam-msg" data-mine={m.role === "user"}>{m.role === "user" ? m.text : <><Markdown text={m.text} />
          <button type="button" aria-label={talking === m.id ? "Parar" : "Escuchar"} onClick={() => void listen(m)}>{talking === m.id ? <VolumeX size={18} /> : <Volume2 size={18} />}</button></>}</div>)}
        {sending && <div className="fam-msg">{live ? <Markdown text={live} /> : <span className="fam-dots" role="status" aria-label={`${who.name} está pensando`}><i /><i /><i /></span>}</div>}
        {error && <p className="fam-error" role="alert">{error}</p>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
        <textarea ref={box} rows={1} value={draft} maxLength={3000} placeholder={`Escribe a ${who.name}…`} aria-label={`Escribe a ${who.name}`} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer: coarse)").matches && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft); } }} />
        <button type="submit" aria-label="Enviar" disabled={!draft.trim() || sending || !messages}><ArrowUp size={21} /></button>
      </form>
    </main>
  );
}
