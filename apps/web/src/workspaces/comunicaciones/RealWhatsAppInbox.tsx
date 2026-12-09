import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, RefreshCw, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { getRealWhatsAppConnection, listRealWhatsAppInbox, listRealWhatsAppDrafts, type WhatsAppDraft, type WhatsAppConnection, type WhatsAppInboxMessage } from "../../api/whatsapp";

import {captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {draftStatusLabel} from "./whatsapp-read-model";
const errorText=(e:unknown)=>e instanceof Error?e.message:"No se pudo consultar el canal";
const label=(m:WhatsAppInboxMessage)=>m.from.startsWith("+")?m.from:/^\d+$/.test(m.from)?"+"+m.from:m.from;
const date=(v:string)=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString("es-ES"):"Fecha no disponible";
const groupKey=(m:WhatsAppInboxMessage)=>JSON.stringify([m.provider,m.from]);

/** Read-only pilot. Real messages never enter the local fixture state.
 * Sender/provider grouping is a presentation projection, not a provider thread ID.
 * No fake summaries, read receipts, agent assignments or external writes. */
export default function RealWhatsAppInbox(){
  const revision=useSyncExternalStore(subscribeToSessionChanges,getSessionRevision,getSessionRevision);
  return <ScopedInbox key={revision}/>;
}
function ScopedInbox(){
  const [session]=useState(captureSession);
  const [drafts,setDrafts]=useState<WhatsAppDraft[]>([]);
  const [draftError,setDraftError]=useState("");
  const [draftCursor,setDraftCursor]=useState<string|null>(null);
  const [draftPage,setDraftPage]=useState<string|null>(null);
  const [draftLoading,setDraftLoading]=useState(true);
  useEffect(()=>{
    const abort=new AbortController();
    setDraftLoading(true);
    void listRealWhatsAppDrafts(abort.signal,draftPage??undefined).then(page=>{
      if(abort.signal.aborted||!session.isCurrent())return;
      setDrafts(old=>draftPage?[...new Map([...old,...page.drafts].map(d=>[d.id,d])).values()]:page.drafts);
      setDraftCursor(page.nextCursor);setDraftError("");setDraftLoading(false);
    }).catch(e=>{if(!abort.signal.aborted&&session.isCurrent()){setDrafts([]);setDraftCursor(null);setDraftError(errorText(e));setDraftLoading(false);}});
    return ()=>abort.abort();
  },[draftPage,session]);

  const [messages,setMessages]=useState<WhatsAppInboxMessage[]>([]);
  const [connection,setConnection]=useState<WhatsAppConnection|null>(null);
  const [inboxError,setInboxError]=useState("");
  const [connectionError,setConnectionError]=useState("");
  const [loading,setLoading]=useState(true);
  const [reload,setReload]=useState(0);
  const [query,setQuery]=useState("");
  const [selectedKey,setSelectedKey]=useState("");
  const [mobile,setMobile]=useState<"lista"|"chat"|"contexto">("lista");
  const [cursor,setCursor]=useState<string|null>(null);
  const [nextPage,setNextPage]=useState<string|null>(null);
  useEffect(()=>{
    const abort=new AbortController();
    setLoading(true);
    void Promise.allSettled([listRealWhatsAppInbox(abort.signal,nextPage??undefined),getRealWhatsAppConnection(abort.signal)])
      .then(([inbox,conn])=>{
        if(abort.signal.aborted||!session.isCurrent())return;
        if(inbox.status==="fulfilled"){
          setMessages(old=>nextPage?[...new Map([...old,...inbox.value.messages].map(m=>[m.id,m])).values()]:inbox.value.messages);
          setCursor(inbox.value.nextCursor);setInboxError("");
        }else{setInboxError(errorText(inbox.reason));setMessages([]);setCursor(null);}
        if(conn.status==="fulfilled"){setConnection(conn.value);setConnectionError("");}
        else{setConnection(null);setConnectionError(errorText(conn.reason));}
        setLoading(false);
      });
    return ()=>abort.abort();
  },[reload,nextPage,session]);
  const groups=useMemo(()=>{
    const result=new Map<string,WhatsAppInboxMessage[]>();
    for(const m of messages){const key=groupKey(m);result.set(key,[...(result.get(key)??[]),m]);}
    return [...result].map(([key,items])=>({key,items:items.sort((a,b)=>a.receivedAt.localeCompare(b.receivedAt))}))
      .sort((a,b)=>(b.items.at(-1)?.receivedAt??"").localeCompare(a.items.at(-1)?.receivedAt??""));
  },[messages]);
  const selected=groups.find(g=>g.key===selectedKey)??groups[0];
  const latest=selected?.items.at(-1);
  const refresh=()=>{setNextPage(null);setReload(x=>x+1);};
  if(!session.isCurrent())return null;
  return <div className="comms-layout" data-whatsapp-mode="real-readonly">
    <aside className={"comms-inbox "+(mobile!=="lista"?"comms-mobile-hide":"")}>
      <div className="comms-inbox-top"><div className="comms-section-title"><div><p className="comms-eyebrow">BANDEJA REAL</p><h2>Conversaciones cargadas <span>{groups.length}</span></h2></div><button aria-label="Actualizar mensajes reales" disabled={loading} onClick={refresh}><RefreshCw size={17}/></button></div>
        <label className="comms-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar conversación…"/></label>
      </div>
      <div className="comms-inbox-list">
        {loading&&<p className="comms-empty" role="status">Consultando mensajes…</p>}
        {inboxError&&<p className="comms-empty" role="alert">{inboxError}</p>}
        {!loading&&!inboxError&&!groups.length&&<p className="comms-empty">Todavía no hay mensajes reales recibidos.</p>}
        {groups.filter(g=>g.items.some(m=>(m.from+" "+m.text).toLowerCase().includes(query.toLowerCase()))).map(g=>{
          const m=g.items.at(-1)!;
          return <button key={g.key} className={"comms-contact "+(selected?.key===g.key?"selected":"")} onClick={()=>{setSelectedKey(g.key);setMobile("chat");}}><span className="comms-avatar">WA</span><span className="comms-contact-body"><span className="comms-contact-name">{label(m)}<small>{m.provider}</small></span><span className="comms-preview">{m.text}</span><span className="comms-status humano">Recibido</span></span></button>;
        })}
        {cursor&&<button className="comms-action" disabled={loading} onClick={()=>setNextPage(cursor)}>Cargar anteriores</button>}
      </div>
    </aside>
    <main className={"comms-chat "+(mobile!=="chat"?"comms-mobile-hide":"")}>
      <div className="comms-chat-head"><button className="comms-back" aria-label="Volver a conversaciones" onClick={()=>setMobile("lista")}><ArrowLeft size={19}/></button><span className="comms-avatar small">WA</span><div className="comms-chat-person"><strong>{latest?label(latest):"WhatsApp Business"}</strong><small>{latest?.provider??"Sin conversación seleccionada"}</small></div><button className="comms-details-btn" onClick={()=>setMobile("contexto")}><SlidersHorizontal size={17}/>Contexto</button></div>
      <div className="comms-info"><ShieldCheck size={16}/> Canal real · recepción y revisión humana</div>
      <div className="comms-messages"><span className="comms-day">MENSAJES RECIBIDOS · DATOS REALES</span>{selected?.items.map(m=><div key={m.id} className="comms-message cliente"><p>{m.text}</p><small>{date(m.receivedAt)}</small></div>)}{!selected&&<p className="comms-empty">Selecciona una conversación cuando llegue un mensaje.</p>}</div>
      <div className="comms-compose"><div className="comms-compose-label">RESPUESTA SUPERVISADA <span>Salida no activada en esta vista</span></div><div className="comms-compose-row"><textarea rows={2} disabled placeholder="Envío pendiente de validación del piloto."/></div></div>
    </main>
    <aside className={"comms-inspector "+(mobile!=="contexto"?"comms-mobile-hide":"")}>
      <div className="comms-inspector-head"><button className="comms-back" aria-label="Volver al chat" onClick={()=>setMobile("chat")}><ArrowLeft size={19}/></button><strong>Supervisión</strong></div>
      <div className="comms-inspector-scroll"><div className="comms-inspector-card"><p className="comms-eyebrow">CANAL</p><h3>WhatsApp Business</h3><p>{connection?connection.enabled?"Conexión provisionada":"Conexión desactivada":"Conexión pendiente"}</p>{connectionError&&<p className="comms-muted" role="status">{connectionError}</p>}<p>{connection?.outboundEnabled?"Salida configurada en el servidor; no habilitada en esta vista.":"Salida no confirmada o deshabilitada."}</p></div><div className="comms-inspector-card"><p className="comms-eyebrow">MENSAJE DE ENTRADA</p><p>{latest?label(latest):"Sin mensaje seleccionado"}</p>{latest&&<><p>Proveedor: {latest.provider}</p><p>Estado de entrada: {latest.status}</p>{latest.taskId&&<p>Tarea: {latest.taskId}</p>}</>}</div><div className="comms-inspector-card soft"><p className="comms-eyebrow">CONTROL HUMANO</p><p>No se generan respuestas ni se ejecutan aprobaciones desde esta bandeja. No se muestran datos de ejemplo.</p></div><div className="comms-inspector-card"><p className="comms-eyebrow">BORRADORES Y DECISIONES · SOLO LECTURA</p>{draftLoading&&<p role="status">Consultando borradores…</p>}{draftError&&<p role="alert">{draftError}</p>}{!draftLoading&&!draftError&&!drafts.length&&<p>No hay borradores en esta consulta.</p>}{drafts.map(d=><div key={d.id}><p><strong>{draftStatusLabel(d)}</strong></p><p>{d.to} · {d.channel?.provider??"Canal no verificado"}</p><p>{d.text}</p>{d.providerId&&<p>Referencia del proveedor: {d.providerId}</p>}{d.requiresReconciliation&&<p>Revisión del proveedor necesaria. No reintentar.</p>}</div>)}{draftCursor&&<button className="comms-action" disabled={draftLoading} onClick={()=>setDraftPage(draftCursor)}>Cargar más borradores</button>}</div></div>
    </aside>
  </div>;
}
