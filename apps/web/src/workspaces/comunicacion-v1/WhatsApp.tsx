// COMUNICACION_V1 - WhatsApp con la misma lista que el correo. En una empresa real solo se lee: responder aún no está abierto.
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { txt } from "../../i18n";
import { RefreshCw, Search } from "lucide-react";
import { getSessionRevision } from "../../api/client";
import { listRealWhatsAppDrafts, listRealWhatsAppInbox, type WhatsAppDraft, type WhatsAppInboxMessage } from "../../api/whatsapp";
import { groupMessages, partitionDrafts, searchConversations, selectedConversation } from "../../product/communications/inbox";
import { draftStatusLabel } from "../comunicaciones/whatsapp-read-model";
import { BackButton } from "./MailThread";
import { grouped, shortTime } from "./model";
import { Avatar, Empty, message } from "./parts";

const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const example = (): WhatsAppInboxMessage[] => ([["34600000101", txt("Hola, ¿me pasáis la propuesta con los precios nuevos?"), 1], ["34600000101", txt("Es para enseñársela a mi socio esta tarde."), 0.9], ["34600000102", txt("¿Podemos ver una demostración el jueves?"), 5], ["34600000104", txt("¿Cómo va lo de la licencia?"), 28]] as const)
  .map(([from, text, hours], i) => ({ id: `ejemplo-${i}`, from, text, receivedAt: ago(hours), provider: "meta" as const, accountId: "ejemplo", status: "received", canReply: false }));
const phone = (from: string) => (/^\d+$/.test(from) ? `+${from}` : from).replace(/^\+34(\d{3})(\d{3})(\d{3})$/, "+34 $1 $2 $3");

export default function WhatsApp({ channels, real }: { channels: ReactNode; real: boolean }) {
  const [messages, setMessages] = useState<WhatsAppInboxMessage[] | null>(real ? null : example), [drafts, setDrafts] = useState<WhatsAppDraft[]>([]), [next, setNext] = useState<string | null>(null), [error, setError] = useState(""), [query, setQuery] = useState(""), [key, setKey] = useState("");
  const load = useCallback(async (cursor?: string) => {
    if (!real) return; const session = getSessionRevision(); setError("");
    try {
      const [inbox, pending] = await Promise.all([listRealWhatsAppInbox(undefined, cursor), cursor ? null : listRealWhatsAppDrafts().catch(() => null)]);
      if (session !== getSessionRevision()) return;
      setMessages((old) => (cursor ? [...new Map([...(old ?? []), ...inbox.messages].map((m) => [m.id, m])).values()] : inbox.messages)); setNext(inbox.nextCursor); if (pending) setDrafts(pending.drafts);
    } catch (e) { if (session === getSessionRevision()) setError(message(e)); }
  }, [real]);
  useEffect(() => { void load(); }, [load]);
  const groups = useMemo(() => groupMessages(messages ?? []), [messages]), open = selectedConversation(groups, key), found = searchConversations(groups, query);
  return (
    <div className="co-root" data-detail={open ? true : undefined}>
      <div className="co-list" {...(open ? { "data-behind": "" } : {})}>
        {channels}
        <div className="co-find"><label className="co-search"><Search size={21} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={txt("Buscar en WhatsApp…")} aria-label={txt("Buscar en WhatsApp")} /></label>{real && <button type="button" className="co-box" aria-label={txt("Actualizar")} onClick={() => void load()}><RefreshCw size={21} /></button>}</div>
        {error ? <Empty title={txt("No he podido traer los mensajes")}><p>{error}</p><button type="button" className="co-soft" onClick={() => void load()}>{txt("Reintentar")}</button></Empty>
          : !messages ? <p className="co-wait" role="status">{txt("Trayendo los mensajes…")}</p>
          : !found.length ? <Empty title={query ? txt("No encuentro nada con eso") : txt("Aún no hay mensajes")}>{!query && <p>{txt("Cuando alguien te escriba por WhatsApp, lo verás aquí.")}</p>}</Empty>
          : <>{grouped(found, (g) => g.items.at(-1)!.receivedAt).map((day) => <section key={day.name} className="co-group"><h2>{day.name}</h2>{day.items.map((g) => { const m = g.items.at(-1)!; return (
              <div key={g.key} className="co-swipe"><button type="button" className="co-row" aria-current={g.key === key || undefined} onClick={() => setKey(g.key)}><Avatar name="W" email={m.from} home={null} /><span className="co-text"><span className="co-who"><b>{phone(m.from)}</b><time dateTime={m.receivedAt}>{shortTime(m.receivedAt)}</time></span><span className="co-snippet">{m.text}</span></span></button></div>); })}</section>)}
            {next && <button type="button" className="co-soft co-more" onClick={() => void load(next)}>{txt("Ver más")}</button>}</>}
      </div>
      <div className="co-detail-slot">{open ? <article className="co-detail"><BackButton onClick={() => setKey("")} label={txt("Volver a las conversaciones")} />
        <header className="co-title"><h1>{phone(open.items[0]!.from)}</h1></header>
        <div className="co-bubbles">{open.items.map((m) => <p key={m.id}>{m.text}<time dateTime={m.receivedAt}>{shortTime(m.receivedAt)}</time></p>)}{partitionDrafts(drafts, open).linked.map((d) => <p key={d.id} data-mine>{d.text}<time>{draftStatusLabel(d)}</time></p>)}</div>
        <p className="co-note">{txt("Por ahora aquí solo se lee. Para contestar, usa tu WhatsApp.")}</p></article> : <div className="co-nothing"><p>{txt("Elige una conversación")}</p></div>}</div>
    </div>
  );
}
