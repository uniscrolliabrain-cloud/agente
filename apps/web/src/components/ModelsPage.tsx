// MOTORES_V1 - Ajustes > Modelos: arriba se pasan los agentes con el dedo; debajo, el modelo del que está en el centro.
import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { Check, Wallet } from "lucide-react";
import { readMotores, setMotor, type Motor, type Motores, type Quien } from "../api/motores";
import GastoSheet from "./GastoSheet";
import { PEOPLE } from "../workspaces/agenda-v1/model";

const GROUPS: { id: Motor["grupo"]; title: string; note: string }[] = [
  { id: "casa", title: txt("En tu servidor"), note: txt("Gratis y nada sale de aquí. Solo conversa: no mira datos ni usa herramientas, y tarda más.") },
  { id: "gratis", title: txt("Gratis"), note: txt("Tienen un cupo al día; si se acaba, prueba otro. Algunos aprenden de lo que leen: mejor sin datos de clientes.") },
  { id: "barato", title: txt("Baratos"), note: txt("Para el día a día.") },
  { id: "potente", title: txt("Potentes"), note: txt("Para un trabajo difícil. Cada respuesta cuesta mucho más.") },
];
const about = (q: Quien) => q.id === "slow" ? txt("Piensa por detrás: notas y resúmenes. Trabaja mucho, así que mejor uno gratis o barato.") : q.id === "elia" ? txt("Vive en Agntia World") : !q.activo ? txt("Todavía no conversa contigo") : PEOPLE.find((p) => p.id === q.id)?.area ?? "";

export default function ModelsPage() {
  const [data, setData] = useState<Motores | null>(null), [at, setAt] = useState(0), [busy, setBusy] = useState(false), [error, setError] = useState(""), [other, setOther] = useState(""), [spending, setSpending] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const load = () => { setError(""); readMotores().then(setData, (e: unknown) => setError(e instanceof Error ? e.message : txt("No se pudo cargar."))); };
  useEffect(load, []);
  const who = data?.quienes[at];
  const save = async (id: string, body: Parameters<typeof setMotor>[1]) => {
    setBusy(true); setError("");
    try { setData(await setMotor(id, body)); setOther(""); } catch (e) { setError(e instanceof Error ? e.message : txt("No se pudo guardar.")); } finally { setBusy(false); }
  };
  const settle = () => {
    const box = strip.current; if (!box) return;
    const middle = box.scrollLeft + box.clientWidth / 2, cards = [...box.children] as HTMLElement[], far = (c: HTMLElement) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - middle);
    setAt(cards.reduce((best, card, i) => far(card) < far(cards[best]!) ? i : best, 0));
  };
  const go = (i: number) => { const box = strip.current, card = box?.children[i] as HTMLElement | undefined; if (box && card) box.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - box.clientWidth / 2, behavior: "smooth" }); };
  const nameOf = (id: string | null) => id ? data?.motores.find((m) => m.id === id)?.nombre ?? id : txt("El de siempre");
  const chip = (id: string | null, name: string) => who && <button key={id ?? "usual"} type="button" role="radio" aria-checked={who.modelo === id} disabled={busy} onClick={() => void save(who.id, { modelo: id })}>{who.modelo === id && <Check size={16} aria-hidden="true" />}{name}</button>;

  return (
    <div className="aj-body mo">
      {error && <p className="aj-message" role="alert">{error}</p>}
      {!data && (error ? <button type="button" className="aj-secondary" onClick={load}>{txt("Reintentar")}</button> : <p className="aj-text">{txt("Cargando…")}</p>)}
      {data && <button type="button" className="aj-secondary mo-spend" onClick={() => setSpending(true)}><Wallet size={18} aria-hidden="true" />{txt("Ver el gasto")}</button>}
      {spending && <GastoSheet onClose={() => setSpending(false)} />}
      {data && <div className="mo-strip" ref={strip} onScroll={settle} role="group" aria-label={txt("Agentes")}>
        {data.quienes.map((q, i) => {
          const photo = PEOPLE.find((p) => p.id === q.id)?.photo;
          return (
            <section key={q.id} className="mo-card" data-on={i === at || undefined} data-off={!q.encendido || undefined} aria-label={q.nombre} onClick={() => i !== at && go(i)}>
              <span className="mo-face" aria-hidden="true">{photo ? <img src={`${import.meta.env.BASE_URL}equipo/${photo}.webp`} alt="" draggable={false} /> : q.nombre[0]}</span>
              <b>{q.nombre}</b>
              <small>{q.encendido ? nameOf(q.modelo) : txt("En pausa")}</small>
              {q.seApaga && <input type="checkbox" role="switch" className="mo-switch" aria-label={txt("{nombre} encendido", { nombre: q.nombre })} checked={q.encendido} disabled={busy} onClick={(e) => e.stopPropagation()} onChange={(e) => void save(q.id, { encendido: e.target.checked })} />}
            </section>
          );
        })}
      </div>}
      {data && who && <>
        <p className="aj-text mo-about">{about(who)}</p>
        <div role="radiogroup" aria-label={txt("Modelo de {nombre}", { nombre: who.nombre })}>
          {who.id !== "elia" && <div className="mo-chips">{chip(null, txt("El de siempre"))}</div>}
          {GROUPS.filter((g) => !(g.id === "casa" && who.id === "slow")).map((g) => {
            const list = data.motores.filter((m) => m.grupo === g.id);
            return list.length > 0 && <div key={g.id}><h3>{g.title}</h3><p>{g.note}</p><div className="mo-chips">{list.map((m) => chip(m.id, m.nombre))}</div></div>;
          })}
          {who.modelo && !data.motores.some((m) => m.id === who.modelo) && <div className="mo-chips">{chip(who.modelo, who.modelo)}</div>}
        </div>
        <button type="button" className="aj-secondary" disabled={busy || data.quienes.every((q) => q.modelo === who.modelo)} onClick={() => void save("todos", { modelo: who.modelo })}>{txt("Poner «")}{nameOf(who.modelo)}{txt("» a todos")}</button>
        <label className="aj-field"><span>{txt("Otro de OpenRouter")}</span><input value={other} maxLength={120} placeholder={txt("autor/modelo")} autoCapitalize="none" autoCorrect="off" onChange={(e) => setOther(e.target.value.trim())} /></label>
        {other && <button type="button" className="aj-primary" disabled={busy || !/^[^/\s]+\/[^/\s]+$/.test(other)} onClick={() => void save(who.id, { modelo: other })}>{txt("Usar con")}{" "}{who.nombre}</button>}
        <p className="aj-text">{txt("Si un modelo falla antes de contestar, responde el de siempre.")}</p>
      </>}
    </div>
  );
}
