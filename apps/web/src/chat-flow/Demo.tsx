// CHAT_FLOW_V1 - página de demo (/chat-flow-demo.html, solo en desarrollo). Usa la misma
// lista de mensajes que el chat; únicamente la red es simulada. Mide los fotogramas aquí mismo.
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import "../design-system/claro-v3.css";
import "../design-system/motion-v1.css";
import ChatErrorNotice from "../components/ChatErrorNotice";
import { ChatUXFrame } from "../components/chat-ux-v2/ChatUXFrame";
import MessageListUX from "../components/chat-ux-v2/MessageListUX";
import type { ChatMessage } from "../types/api";
import { CHAT_FLOW } from "./config";
import { type Pattern, sampleText, schedule } from "./demo-stream";

const PATTERNS: { label: string; pattern: Pattern; words: number }[] = [
  { label: "Lento", pattern: "lento", words: 90 }, { label: "Rápido", pattern: "rápido", words: 220 },
  { label: "A tirones", pattern: "a tirones", words: 220 }, { label: "De golpe", pattern: "de golpe", words: 160 },
  { label: "Cortado", pattern: "cortado", words: 160 }, { label: "2.000 palabras", pattern: "rápido", words: 2000 },
];
const DIALS = [
  { key: "wordsPerSecond", label: "Palabras por segundo", min: 3, max: 30, step: 1 },
  { key: "wordFade", label: "Fundido (ms)", min: 0, max: 600, step: 20 },
  { key: "maxLag", label: "Retraso máximo (ms)", min: 500, max: 60000, step: 500 },
  { key: "drain", label: "Cierre (ms)", min: 200, max: 60000, step: 200 },
] as const;

function Demo() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "h1", role: "user", content: "Este mensaje ya estaba" }, { id: "h2", role: "assistant", content: "Y esta respuesta es del historial: **aparece sin animación**." }]);
  const [buf, setBuf] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meter, setMeter] = useState("Elige un ritmo. Aquí verás los fotogramas por segundo.");
  const [, repaint] = useState(0);
  const stop = useRef<((partial: "stopped" | "failed") => void) | null>(null);
  const last = useRef(PATTERNS[0]);
  useEffect(() => () => stop.current?.("stopped"), []);

  const play = (choice: (typeof PATTERNS)[number]) => {
    if (stop.current) return;
    last.current = choice;
    const text = sampleText(choice.words), steps = schedule(text, choice.pattern), id = `${Date.now()}`;
    setMessages((m) => [...m, { id: `u${id}`, role: "user", content: `Prueba: ${choice.label.toLowerCase()}` }]);
    setError(null); setBuf(""); setStreaming(true);
    let sent = 0, got = "", frame = 0, painted = 0;
    const from = performance.now(), gaps: number[] = [];
    let before = from;
    const close = (partial?: "stopped" | "failed") => {
      stop.current = null;
      if (got.trim()) setMessages((m) => [...m, { id: `a${id}`, role: "assistant", content: got.trim(), ...(partial ? { partial } : {}) }]);
      setBuf(""); setStreaming(false);
      if (partial === "failed") setError("Conexión interrumpida (simulada)");
      if (partial === "stopped") setError("Cancelado por el usuario");
      const until = performance.now() + CHAT_FLOW.drain + 400;
      const rest = (now: number) => {
        gaps.push(now - before); before = now;
        if (now < until) { requestAnimationFrame(rest); return; }
        const sorted = [...gaps].sort((a, b) => a - b), sum = gaps.reduce((a, b) => a + b, 0);
        setMeter(`${Math.round((gaps.length * 1000) / sum)} fps de media · 1 de cada 100 fotogramas tarda más de ${Math.round(sorted[Math.floor(sorted.length * 0.99)])} ms · el peor, ${Math.round(sorted.at(-1)!)} ms`);
      };
      requestAnimationFrame(rest);
    };
    const tick = (now: number) => {
      gaps.push(now - before); before = now;
      const due = now - from;
      while (sent < steps.length && steps[sent].at <= due) got += steps[sent++].text;
      // Como en el chat real: la red entrega a la pantalla cada 80 ms.
      if (got && (now - painted >= 80 || sent === steps.length)) { painted = now; setBuf(got); }
      if (sent === steps.length) { close(choice.pattern === "cortado" ? "failed" : undefined); return; }
      frame = requestAnimationFrame(tick);
    };
    stop.current = (partial) => { cancelAnimationFrame(frame); close(partial); };
    frame = requestAnimationFrame(tick);
  };

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ChatUXFrame><div className="cux-stage" data-phase="conv">
          <MessageListUX messages={messages} streaming={streaming} streamBuf={buf} tools={[]} />
          {error && <ChatErrorNotice error={error} blocked={false} className="cux-chat-error" onRetry={() => play(last.current)} />}
        </div></ChatUXFrame>
      </div>
      <footer style={{ padding: "10px 14px 14px", borderTop: "1px solid var(--v2-border)", background: "var(--v2-bg-card)", color: "var(--v2-text)", fontSize: 13 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {PATTERNS.map((p) => <button key={p.label} type="button" className="v2-pill" disabled={streaming} onClick={() => play(p)}>{p.label}</button>)}
          {streaming && <button type="button" className="v2-pill" onClick={() => stop.current?.("stopped")}>Detener</button>}
        </div>
        <p id="meter" style={{ margin: "8px 0" }}>{meter}</p>
        {DIALS.map(({ key, label, ...range }) => (
          <label key={key} style={{ display: "grid", gridTemplateColumns: "150px 1fr 52px", gap: 8, alignItems: "center" }}>
            {label}
            <input type="range" {...range} value={CHAT_FLOW[key]} onChange={(e) => { CHAT_FLOW[key] = Number(e.target.value); if (key === "maxLag") CHAT_FLOW.aimLag = CHAT_FLOW.maxLag * 0.8; repaint((n) => n + 1); }} />
            <b>{CHAT_FLOW[key]}</b>
          </label>
        ))}
      </footer>
    </div>
  );
}

document.documentElement.setAttribute("data-agntia-visual", "");
document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
createRoot(document.getElementById("root")!).render(<Demo />);
