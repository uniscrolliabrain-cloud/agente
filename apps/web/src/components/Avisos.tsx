// Los avisos en una hoja que sube desde abajo: tocar uno lo marca como leído y abre su trabajo.
import { local, txt } from "../i18n";
import { ArrowUp, Bell, Check, CheckCheck, CircleHelp, TriangleAlert } from "lucide-react";
import type { AgentNotification } from "../hooks/useNotifications";
import { Hoja } from "../workspaces/piel-v1/Piel";

const DIBUJO: Record<string, typeof Bell> = { "task-done": Check, review: CircleHelp, input: CircleHelp, escalate: ArrowUp, "watch-error": TriangleAlert };
export default function Avisos({ items, onClose, onRead, onAll, onOpen }: { items: AgentNotification[]; onClose: () => void; onRead: (id: string) => void; onAll: () => void; onOpen: (taskId: string) => void }) {
  return <Hoja title={txt("Avisos")} onClose={onClose}>
    {items.some((n) => !n.read) && <button type="button" className="pz-second" onClick={onAll}><CheckCheck size={17} />{" "}{txt("Marcar todo como leído")}</button>}
    {!items.length && <p className="pz-quiet">{txt("No tienes avisos.")}</p>}
    <div className="pu-avisos">{items.slice(0, 40).map((n) => { const Icono = DIBUJO[n.type ?? ""] ?? Bell; return (
      <button key={n.id} type="button" data-tipo={n.type} data-leido={n.read || undefined} onClick={() => { onRead(n.id); if (n.taskId) { onClose(); onOpen(n.taskId); } }}>
        <i aria-hidden="true"><Icono size={19} /></i>
        <span><b>{n.title}</b>{n.body && <span>{n.body}</span>}<small>{new Date(n.createdAt).toLocaleString(local(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></span>
      </button>); })}</div>
  </Hoja>;
}
