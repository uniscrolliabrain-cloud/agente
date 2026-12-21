import { ArrowLeft, ArrowUp, Check, Copy, Mic, MoreVertical, Plus, SquarePen } from "lucide-react";
import { useEffect, useState } from "react";
import { Mark, Screen } from "./kit";

export default function Chat() {
  const [txt, setTxt] = useState(""); const [hilo, setHilo] = useState<[string, string][]>([]); const [pensando, setPensando] = useState(true);
  useEffect(() => { const t = setTimeout(() => setPensando(false), 2600); return () => clearTimeout(t); }, []);
  const enviar = () => { const m = txt.trim(); if (!m) return; setTxt(""); setHilo(h => [...h, ["u", m]]); setPensando(true);
    setTimeout(() => { setPensando(false); setHilo(h => [...h, ["a", "Entendido. Lo preparo y te enseño el borrador antes de enviar nada."]]); window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); }, 1400); };
  return <Screen nav="LAIA">
    <div className="v2x-topglass"><button className="v2x-back" aria-label="Volver" data-go="inicio"><ArrowLeft size={20} /></button>
      <div className="v2x-pill"><Mark size={28} /><span className="sep" /><div style={{ minWidth: 0 }}><b>Reservas Hotel Brisa</b><br /><span>LAIA · Coordinación</span></div></div>
      <button className="v2x-back" aria-label="Nuevo chat"><SquarePen size={19} /></button><button className="v2x-back" aria-label="Más"><MoreVertical size={19} /></button></div>
    <div className="v2x-body v2x-chatcol" style={{ paddingBottom: 150 }}>
      <div className="v2x-msg-user"><b>Pendiente:</b> confirma las reservas de este fin de semana y avisa a los clientes por WhatsApp.</div>
      <p className="v2x-msg-ai">Voy a revisar la agenda real del hotel, comprobar qué reservas siguen sin confirmar y preparar los avisos. Te pido permiso antes de enviar nada.</p>
      <ul className="v2x-steps">
        <li><Check size={16} />Completado: agenda del hotel · 6 reservas</li>
        <li><Check size={16} />Completado: contactos con permiso · 4</li>
        <li><Check size={16} />Completado: borradores de WhatsApp ›</li>
      </ul>
      <div className="v2x-quote">Hay <b>2 reservas</b> sin confirmar: <span className="v2x-code">Vie 26 – Dom 28</span> y <span className="v2x-code">Sáb 27</span>. Los mensajes están listos para tu OK.</div>
      <button className="v2x-icon-btn" aria-label="Copiar" data-toast="Copiado"><Copy size={19} /></button>
      {hilo.map(([w, t], i) => w === "u" ? <div key={i} className="v2x-msg-user v2x-in">{t}</div> : <p key={i} className="v2x-msg-ai v2x-in">{t}</p>)}
      {pensando && <p className="v2x-thinking" style={{ marginTop: 10 }}>Pensando <i /><i /><i /></p>}
      {!pensando && hilo.length === 0 && <div className="v2x-actions v2x-in" style={{ marginTop: 6 }}><button className="v2x-btn lilac" data-toast="Borradores abiertos">Ver borradores</button><button className="v2x-btn gold" data-toast="Permiso concedido · enviando 2 avisos">Dar OK y enviar</button></div>}
    </div>
    <div className="v2x-dock"><div className="v2x-composer"><button className="v2x-icon-btn" aria-label="Adjuntar" data-toast="Adjunta una foto o un archivo"><Plus size={22} /></button><input placeholder="Escribe a LAIA…" value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => e.key === "Enter" && enviar()} /><button className="v2x-icon-btn" aria-label="Voz" data-toast="Te escucho…"><Mic size={21} /></button><button className="v2x-send" aria-label="Enviar" onClick={enviar}><ArrowUp size={21} /></button></div></div>
  </Screen>;
}
