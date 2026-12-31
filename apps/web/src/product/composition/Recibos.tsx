// RECIBOS_DEL_CHAT_V1 - el recibo de lo que un agente ha hecho en esta respuesta. Lo escribe el servidor; aquí solo se enseña.
import { Check, CircleHelp, Clock3, Hand, X } from "lucide-react";
import type { EstadoRecibo, Recibo } from "../../../../../packages/domain/src/recibo";
import { ChatCard } from "../../workspaces/agenda-v1/ChatCard";
import { personOf } from "../../workspaces/agenda-v1/model";

const ESTADOS: Record<EstadoRecibo, { nombre: string; icono: typeof Check }> = {
  hecho: { nombre: "Hecho", icono: Check }, ya_estaba: { nombre: "Ya estaba; no se ha repetido", icono: Check }, encargado: { nombre: "En marcha", icono: Clock3 }, preparado: { nombre: "Preparado, te espera", icono: Hand },
  espera_si: { nombre: "Espera tu sí. No está hecho", icono: Hand }, a_medias: { nombre: "A medias", icono: CircleHelp }, no_hecho: { nombre: "No se ha hecho", icono: X }, no_se_sabe: { nombre: "No se sabe si salió", icono: CircleHelp } };
const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

export function ReciboCard({ recibos, enter, ajusta }: { recibos: readonly Recibo[]; enter?: boolean; /** Deja escrito en el cajón de qué se habla; lo envía la persona. */ ajusta?: (texto: string) => void }) {
  const person = personOf(recibos[0]!.person as Parameters<typeof personOf>[0]), ultimo = recibos.at(-1)!;
  return (
    <ChatCard className="vw-card vw-recibo" enter={enter} person={person} title={recibos.length === 1 ? "Recibo" : `Recibo de ${recibos.length} cosas`} note={`${person.name} · ${hora(ultimo.at)}`} label={`Recibo de lo que ha hecho ${person.name}`}>
      <ul>{recibos.map((r) => { const { nombre, icono: Icono } = ESTADOS[r.estado]; return (
        <li key={r.id} data-estado={r.estado}>
          <Icono size={18} aria-hidden="true" />
          <div><p>{r.que}</p><small>{r.app} · {nombre}</small>
            {r.motivo && <small>{r.motivo}</small>}
            {r.igualQue && <small>Igual que el recibo del {new Date(r.igualQue).toLocaleDateString("es-ES", { day: "numeric", month: "long" })} a las {hora(r.igualQue)}: puede estar repetido.</small>}
          </div>
          {ajusta && <button type="button" className="ag-soft" aria-label={`Ajustar: ${r.que}`} onClick={() => ajusta(`Sobre esto: «${r.que.slice(0, 160)}». `)}>Ajustar</button>}
        </li>); })}</ul>
    </ChatCard>
  );
}

/** Dice que lo ha hecho y el programa no ha hecho nada. */
export const SinRecibo = () => <p className="vw-sin-recibo" role="status"><X size={16} aria-hidden="true" /> Sin recibo: en esta respuesta no se ha hecho ni cambiado nada.</p>;
