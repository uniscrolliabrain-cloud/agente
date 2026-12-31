// Un borrador por aprobar o programado. Sale en la bandeja y dentro de su conversación.
import { Clock3 } from "lucide-react";
import { txt, local } from "../../i18n";
import type { MailDraft, MailHome } from "../../api/correo";
import { Avatar } from "./parts";

const LONG = 420;
export function DraftCard({ draft: d, home, onOpen, onApprove }: { draft: MailDraft; home: MailHome | null; onOpen: () => void; onApprove: () => void }) {
  const by = d.author.kind === "agente" ? home?.agents.find((a) => a.id === d.author.id) : undefined, waits = d.state === "por_aprobar", long = d.text.length > LONG || d.text.split("\n").length > 12, ready = d.to.length > 0;
  return (
    <article className="co-card">
      <header><Avatar name={by?.name ?? d.author.name} email={by && home ? `${by.direccion}@${home.domain}` : d.box ?? ""} home={home} /><div><h3>{d.subject || txt("Sin asunto")}</h3><p>{ready ? txt("Para {nombres}", { nombres: d.to.join(", ") }) : txt("Falta a quién va")}</p></div></header>
      {d.error && <p className="co-problem" role="alert">{d.error}</p>}
      {d.state === "programado" && d.sendAt && <p className="co-when"><Clock3 size={17} />{new Date(d.sendAt).toLocaleString(local(), { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>}
      <p className="co-body" data-long={long || undefined}>{d.text || txt("Sin texto")}</p>
      {/* Se aprueba lo que se ha leído: si no cabe entero o lleva algo más, primero se abre. */}
      <footer>{waits && d.canSend !== false && ready && !long && !d.attachments.length && !d.html && !d.cc.length && !d.bcc.length ? <><button type="button" className="co-main" onClick={onApprove}>{txt("Aprobar")}</button><button type="button" className="co-line" onClick={onOpen}>{txt("Editar")}</button></> : <button type="button" className={waits ? "co-main" : "co-line"} onClick={onOpen}>{waits ? txt("Leer entero") : txt("Abrir")}</button>}</footer>
    </article>
  );
}
