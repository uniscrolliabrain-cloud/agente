// RECIBOS_DEL_CHAT_V1 - el recibo de lo que un agente ha hecho en esta respuesta. Lo escribe el servidor; aquí solo se enseña.
import { BookOpen, Box, BriefcaseBusiness, CalendarDays, Check, Cpu, Eye, FileText, FolderOpen, Gem, GitBranch, Image, Mail, MessageCircle, Pencil, Table2, Target, UsersRound, X, type LucideIcon } from "lucide-react";
import type { EstadoRecibo, Recibo } from "../../../../../packages/domain/src/recibo";
import { local, txt } from "../../i18n";
import { ChatCard } from "../../workspaces/agenda-v1/ChatCard";
import { personOf } from "../../workspaces/agenda-v1/model";

const ICONOS: Record<string, LucideIcon> = { Agenda: CalendarDays, Calendario: CalendarDays, Hojas: Table2, Drive: FolderOpen, Documentos: FileText, Correo: Mail, WhatsApp: MessageCircle, Fichas: UsersRound, Patrimonio: Gem, Memoria: BookOpen, Trabajos: BriefcaseBusiness, Objetivos: Target, Vigilancias: Eye, Mediateca: Image, "Agntia Render": Box, GitHub: GitBranch, Ordenador: Cpu };
const ESTADOS: Record<EstadoRecibo, string> = { hecho: txt("Hecho"), ya_estaba: txt("Ya estaba hecho"), encargado: txt("En marcha"), preparado: txt("Preparado, te espera"), espera_si: txt("Espera tu sí"), a_medias: txt("A medias"), no_hecho: txt("No se ha hecho"), no_se_sabe: txt("No se sabe si salió") };
const hora = (iso: string) => new Date(iso).toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" });

export function ReciboCard({ recibos, enter, ajusta }: { recibos: readonly Recibo[]; enter?: boolean; /** Deja escrito en el cajón de qué se habla; lo envía la persona. */ ajusta?: (texto: string) => void }) {
  const person = personOf(recibos[0]!.person as Parameters<typeof personOf>[0]);
  return (
    <ChatCard className="vw-card vw-recibo" enter={enter} person={person} title={txt("Recibo")} note={`${person.name} · ${hora(recibos.at(-1)!.at)}`} label={txt("Recibo de lo que ha hecho {nombre}", { nombre: person.name })}>
      <ul>{recibos.map((r) => { const Icono = ICONOS[r.app] ?? Check; return (
        <li key={r.id} data-estado={r.estado}>
          <span className="vw-recibo-icono" aria-hidden="true"><Icono size={20} /></span>
          <div><strong>{r.que}</strong><p className="vw-recibo-estado"><i aria-hidden="true" />{ESTADOS[r.estado]} · {r.app}</p>
            {r.motivo && <p>{r.motivo}</p>}
            {r.igualQue && <p>{txt("Igual que el del {fecha}: puede estar repetido.", { fecha: new Date(r.igualQue).toLocaleString(local(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) })}</p>}
          </div>
          {ajusta && <button type="button" className="cce-volumen" title={txt("Ajustar")} aria-label={txt("Ajustar: {que}", { que: r.que })} onClick={() => ajusta(txt("Sobre esto: {que}. ", { que: r.que.slice(0, 160) }))}><Pencil size={17} aria-hidden="true" /></button>}
        </li>); })}</ul>
    </ChatCard>
  );
}

/** Dice que lo ha hecho y el programa no ha hecho nada. */
export const SinRecibo = () => <p className="vw-sin-recibo" role="status"><span aria-hidden="true"><X size={17} /></span>{txt("Sin recibo: en esta respuesta no se ha hecho ni cambiado nada.")}</p>;
