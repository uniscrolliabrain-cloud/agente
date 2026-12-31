import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { txt, local } from "../../i18n";
import { ArrowLeft, RefreshCw, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { getRealWhatsAppConnection, listRealWhatsAppInbox, listRealWhatsAppDrafts, type WhatsAppDraft, type WhatsAppConnection, type WhatsAppInboxMessage } from "../../api/whatsapp";

import {ApiError,captureSession,getSessionRevision,subscribeToSessionChanges} from "../../api/client";
import {draftStatusLabel} from "./whatsapp-read-model";
import {groupMessages,searchConversations,selectedConversation,partitionDrafts,providerLabel,inboundLabel} from "../../product/communications/inbox";
const errorText=(_e:unknown)=>txt("No he podido consultar esta información.");
// Un 503 de la conexión explica qué falta por configurar; el resto de errores no se enseñan en bruto.
const connectionText=(e:unknown)=>e instanceof ApiError&&e.status===503?e.message:errorText(e);
const label=(m:WhatsAppInboxMessage)=>m.from.startsWith("+")?m.from:/^\d+$/.test(m.from)?"+"+m.from:m.from;
const date=(v:string)=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString(local()):txt("Fecha no disponible");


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
  const [draftReload,setDraftReload]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();
    setDraftLoading(true);
    void listRealWhatsAppDrafts(abort.signal,draftPage??undefined).then(page=>{
      if(abort.signal.aborted||!session.isCurrent())return;
      setDrafts(old=>draftPage?[...new Map([...old,...page.drafts].map(d=>[d.id,d])).values()]:page.drafts);
      setDraftCursor(page.nextCursor);setDraftError("");setDraftLoading(false);
    }).catch(e=>{if(!abort.signal.aborted&&session.isCurrent()){setDrafts([]);setDraftCursor(null);setDraftError(errorText(e));setDraftLoading(false);}});
    return ()=>abort.abort();
  },[draftPage,draftReload,session]);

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
        else{setConnection(null);setConnectionError(connectionText(conn.reason));}
        setLoading(false);
      });
    return ()=>abort.abort();
  },[reload,nextPage,session]);
  const groups=useMemo(()=>groupMessages(messages),[messages]);
  const selected=selectedConversation(groups,selectedKey);
  const {linked,other}=partitionDrafts(drafts,selected);
  const [showOther,setShowOther]=useState(false);
  const latest=selected?.items.at(-1);
  const refresh=()=>{setNextPage(null);setReload(x=>x+1);setDraftPage(null);setDraftReload(x=>x+1);setDrafts([]);setDraftCursor(null);};
  if(!session.isCurrent())return null;
  return <div className="comms-layout" data-whatsapp-mode="real-readonly">
    <aside className={"comms-inbox "+(mobile!=="lista"?"comms-mobile-hide":"")}>
      <div className="comms-inbox-top"><div className="comms-section-title"><div><p className="comms-eyebrow">WhatsApp</p><h2>{txt("Conversaciones consultadas")}{" "}<span>{groups.length}</span></h2></div><button aria-label={txt("Actualizar mensajes reales")} disabled={loading} onClick={refresh}><RefreshCw size={17}/></button></div>
        <label className="comms-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={txt("Buscar conversación…")}/></label>
      </div>
      <div className="comms-inbox-list">
        {loading&&<p className="comms-empty" role="status">{txt("Consultando mensajes…")}</p>}
        {inboxError&&<p className="comms-empty" role="alert">{inboxError}</p>}
        {!loading&&!inboxError&&!groups.length&&<p className="comms-empty">{txt("Todavía no hay mensajes reales recibidos.")}</p>}
        {searchConversations(groups,query).map(g=>{
          const m=g.items.at(-1)!;
          return <button key={g.key} className={"comms-contact "+(selected?.key===g.key?"selected":"")} onClick={()=>{setSelectedKey(g.key);setMobile("chat");}}><span className="comms-avatar">WA</span><span className="comms-contact-body"><span className="comms-contact-name">{label(m)}<small>{providerLabel(m.provider)}</small></span><span className="comms-preview">{m.text}</span><span className="comms-status humano">{txt("Recibido")}</span></span></button>;
        })}
        {cursor&&<button className="comms-action" disabled={loading} onClick={()=>setNextPage(cursor)}>{txt("Cargar anteriores")}</button>}
      </div>
    </aside>
    <main className={"comms-chat "+(mobile!=="chat"?"comms-mobile-hide":"")}>
      <div className="comms-chat-head"><button className="comms-back" aria-label={txt("Volver a conversaciones")} onClick={()=>setMobile("lista")}><ArrowLeft size={19}/></button><span className="comms-avatar small">WA</span><div className="comms-chat-person"><strong>{latest?label(latest):txt("WhatsApp Business")}</strong><small>{latest?providerLabel(latest.provider):txt("Sin conversación seleccionada")}</small></div><button className="comms-details-btn" onClick={()=>setMobile("contexto")}><SlidersHorizontal size={17}/>{txt("Contexto")}</button></div>
      <div className="comms-info"><ShieldCheck size={16}/> {" "}{txt("Mensajes recibidos · respuestas aún no disponibles")}</div>
      <div className="comms-messages"><span className="comms-day">{txt("Mensajes recibidos")}</span>{selected?.items.map(m=><div key={m.id} className="comms-message cliente"><p>{m.text}</p><small>{date(m.receivedAt)}</small></div>)}{!selected&&<p className="comms-empty">{txt("Selecciona una conversación de la lista.")}</p>}</div>
      
    </main>
    <aside className={"comms-inspector "+(mobile!=="contexto"?"comms-mobile-hide":"")}>
      <div className="comms-inspector-head"><button className="comms-back" aria-label={txt("Volver al chat")} onClick={()=>setMobile("chat")}><ArrowLeft size={19}/></button><strong>{txt("Supervisión")}</strong></div>
      <div className="comms-inspector-scroll"><div className="comms-inspector-card"><p className="comms-eyebrow">{txt("Canal")}</p><h3>{txt("WhatsApp Business")}</h3><p>{connection?connection.enabled?txt("Conexión configurada"):txt("Conexión desactivada"):txt("Conexión pendiente")}</p>{connectionError&&<p className="comms-muted" role="status">{connectionError}</p>}<p>{connection?.outboundEnabled?txt("Respuestas configuradas, todavía no disponibles aquí."):txt("Envío no disponible.")}</p></div><div className="comms-inspector-card"><p className="comms-eyebrow">{txt("Mensaje de entrada")}</p><p>{latest?label(latest):txt("Sin mensaje seleccionado")}</p>{latest&&<><p>{inboundLabel(latest.status)}</p></>}</div><div className="comms-inspector-card"><p className="comms-eyebrow">{txt("Borradores vinculados")}</p>{draftLoading&&<p role="status">{txt("Consultando borradores…")}</p>}{draftError&&<p role="alert">{draftError}</p>}{!draftLoading&&!draftError&&!linked.length&&<p>{txt("No hay borradores vinculados en la información consultada.")}</p>}{linked.map(d=><div key={d.id}><p><strong>{draftStatusLabel(d)}</strong></p><p>{d.to} · {providerLabel(d.channel?.provider??"")}</p><p>{d.text}</p>{d.requiresReconciliation&&<p>{txt("Revisión del proveedor necesaria. No reintentar.")}</p>}</div>)}{other.length>0&&<><button className="comms-action" aria-expanded={showOther} onClick={()=>setShowOther(v=>!v)}>{showOther?txt("Ocultar"):txt("Ver")} {" "}{txt("otros borradores (")}{other.length})</button>{showOther&&<section aria-label={txt("Borradores generales")}><p>{txt("No están vinculados a la conversación seleccionada.")}</p>{other.map(d=><div key={d.id}><strong>{draftStatusLabel(d)}</strong><p>{d.to}</p><p>{d.text}</p></div>)}</section>}</>}{draftCursor&&<button className="comms-action" disabled={draftLoading} onClick={()=>setDraftPage(draftCursor)}>{txt("Cargar más borradores")}</button>}</div></div>
    </aside>
  </div>;
}
