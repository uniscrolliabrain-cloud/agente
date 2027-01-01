// CHARLA_V3 - la charla del juego, a la izquierda: los globos que van saliendo mientras se habla y la conversación entera dentro de la cortina.
//
// Nadie lleva ya un bocadillo encima de la cabeza. Los globos se escriben al ritmo de la voz, con la misma técnica que el chat.
import { txt } from "../../../i18n";
import { useEffect, useRef, useState } from "react";
import { Mic, SendHorizontal } from "lucide-react";
import { useTypewriter } from "../../../hooks/useTypewriter";
import { PEOPLE } from "../../agenda-v1/model";
import gonzo from "../../../juego/img/gonzo.webp";

export interface Dicho { n: number; quien: string; texto: string; mio: boolean; /** Quien lo dice, si es uno de tus agentes. */ agente?: string }
export interface Globo { key: string; name: string; text: string; mio?: boolean; agente?: string; /** Aún se está diciendo: el texto sigue creciendo. */ live?: boolean; /** Suena a la vez: se escribe al ritmo de la voz. */ spoken?: boolean }

/** Lo que se tarda en decir una letra, más o menos, con las voces del juego. */
export const LETRA_MS = 62;
function useVoicePace(text: string, on: boolean): string {
  const [n, setN] = useState(0);
  useEffect(() => { if (!on) return; const from = performance.now(), t = window.setInterval(() => { const k = Math.ceil((performance.now() - from) / LETRA_MS); setN(k); if (k >= text.length) window.clearInterval(t); }, 50); return () => window.clearInterval(t); }, [text, on]);
  return text.slice(0, n);
}
const TONOS = ["#8b54c9", "#3d9488", "#cc6f9c", "#5574c8", "#b58a35", "#c4764c", "#5f9e3f"];
/** La cara de quien habla: su foto si es del equipo; si no, su inicial con su color. */
export function Rostro({ name, agente, size = 30 }: { name: string; agente?: string | undefined; size?: number }) {
  const p = PEOPLE.find((x) => x.id === agente), foto = agente === "lucas" ? gonzo : p?.photo ? `/equipo/${p.photo}.webp` : null;
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return <span className="gm-rostro" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.44, background: p?.tone ?? TONOS[h % TONOS.length] }}>{foto ? <img src={foto} alt="" /> : (name.trim()[0] ?? "·").toUpperCase()}</span>;
}

function UnGlobo({ g, onAbre }: { g: Globo; onAbre: () => void }) {
  const fast = useTypewriter(g.text, !g.live), slow = useVoicePace(g.text, g.spoken ?? false), typed = g.spoken ? slow : fast.text, typing = g.spoken ? slow.length < g.text.length : fast.typing, cuerpo = useRef<HTMLSpanElement>(null);
  // Lo largo se va corriendo: siempre se lee lo último que se está diciendo.
  useEffect(() => { const el = cuerpo.current; if (el && typing) el.scrollTop = el.scrollHeight; }, [typed, typing]);
  return (
    <button type="button" className="gm-globo" data-mio={g.mio || undefined} aria-label={txt("{name}: {text}. Abrir la charla", { name: g.name, text: g.text })} onClick={onAbre}>
      {!g.mio && <Rostro name={g.name} agente={g.agente} size={28} />}
      <span aria-hidden="true">{!g.mio && <b>{g.name}</b>}<span ref={cuerpo} className="gm-globo-texto">{g.text === "…" ? <i className="gm-piensa"><i /><i /><i /></i> : typed}{typing && g.text !== "…" && <span className="stream-cursor" />}</span></span>
    </button>
  );
}
/** Los últimos globos, sobre el mundo. Tocarlos abre la charla. */
export function Globos({ globos, onAbre }: { globos: readonly Globo[]; onAbre: () => void }) {
  return <div className="gm-globos" role="log" aria-label={txt("Lo que se dice")}>{globos.slice(-3).map((g) => <UnGlobo key={g.key} g={g} onAbre={onAbre} />)}</div>;
}

export interface Conversa { id: string; nombre: string; agente?: string; /** Le hablas esté donde esté. */ lejos?: boolean }
/** Lo que dices y lo que te dicen, para leerlo con calma, y a quién se lo dices. */
export function Charla({ gente, con, onCon, dichos, viva, piensa, listening, onVoice, onSay }: {
  gente: readonly Conversa[]; con: string | null; onCon: (id: string | null) => void; dichos: readonly Dicho[]; /** Lo que estás diciendo ahora mismo. */ viva: string; /** Quién está pensando la respuesta. */ piensa: string | null;
  listening: boolean; onVoice: () => void; onSay: (text: string) => void;
}) {
  const [text, setText] = useState(""), list = useRef<HTMLDivElement>(null), quien = gente.find((g) => g.id === con) ?? gente[0];
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [dichos.length, viva, piensa]);
  return (
    <section className="gm-charla" aria-label={txt("Charla")}>
      <div className="gm-charla-gente" role="group" aria-label={txt("Con quién hablas")}>{gente.map((g) => <button key={g.id} type="button" aria-pressed={g === quien} onClick={() => onCon(g.lejos ? g.id : null)}><Rostro name={g.nombre} agente={g.agente} size={26} /><span>{g.nombre}</span></button>)}</div>
      <div className="gm-charla-list" ref={list} role="log" aria-label={txt("Conversación")}>
        {!dichos.length && !viva && <p>{txt("Aquí queda escrito lo que habláis. Dile algo a")}{" "}{quien?.nombre ?? "quien tengas cerca"}.</p>}
        {dichos.map((d) => <div key={d.n} data-mio={d.mio}>{!d.mio && <Rostro name={d.quien} agente={d.agente} size={26} />}<span>{!d.mio && <b>{d.quien}</b>}{d.texto}</span></div>)}
        {viva && <div data-mio="true" data-viva="true"><span>{viva}<span className="stream-cursor" aria-hidden="true" /></span></div>}
        {piensa && !viva && <div data-mio="false"><Rostro name={piensa} agente={gente.find((g) => g.nombre === piensa)?.agente} size={26} /><span role="status" aria-label={txt("{piensa} está pensando", { piensa })}><i className="gm-piensa"><i /><i /><i /></i></span></div>}
      </div>
      <form onSubmit={(ev) => { ev.preventDefault(); const t = text.trim(); if (!t) return; onSay(t); setText(""); }}>
        <input value={text} maxLength={1500} aria-label={txt("Escribe a {cerca}", { cerca: quien?.nombre ?? "quien tienes cerca" })} placeholder={quien ? txt("Dile a {nombre}…", { nombre: quien.nombre }) : txt("Escribe aquí…")} enterKeyHint="send" onChange={(ev) => setText(ev.target.value)} />
        <button type="button" aria-label={listening ? txt("Cerrar el micrófono") : txt("Hablar con la voz")} aria-pressed={listening} onClick={onVoice}><Mic size={18} /></button>
        <button type="submit" aria-label={txt("Enviar")} disabled={!text.trim()}><SendHorizontal size={18} /></button>
      </form>
    </section>
  );
}
