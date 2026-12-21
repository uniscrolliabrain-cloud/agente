import { CalendarDays, MessageSquareText, MoonStar } from "lucide-react";
import { Actions, AppHeader, Avatar, Note, Screen } from "./kit";

const team = [
  ["Laia", "Coordinación y atención al cliente", "En línea · atendiendo llamadas del hotel", "var(--ok)", true],
  ["Marcos M", "Comercial", "En línea · preparando auditoría de la juguetería", "var(--ok)", false],
  ["Juan J", "Administración y gestoría", "Revisando · factura VeriFactu enviada", "var(--gold)", false],
  ["Ana A", "Personas", "Fuera de turno · vuelve a las 17:00", "#c7b2f0", false],
  ["Pedro P", "Tecnología", "De guardia · solo si algo falla", "var(--off)", false],
] as const;

export default function Equipo() {
  return <Screen><div className="v2x-body">
    <AppHeader title="Tu equipo" sub="Empresa AGNTIA · domingo, turno de mañana" />
    <div className="v2x-stack">{team.map(([n, role, st, c, brand]) => <article key={n} className="v2x-card v2x-member"><Avatar name={n} brand={brand} /><div style={{ minWidth: 0 }}><b>{n}</b><span className="role">{role}</span><span className="v2x-status" style={{ ["--c" as string]: c }}>{st}</span></div></article>)}</div>
    <div style={{ marginTop: 16 }}><Note icon={<MoonStar size={22} />}><b>Fuera del trabajo tienen su vida.</b> La empresa nunca entra ahí.</Note></div>
    <Actions secondary={<><MessageSquareText size={19} />Hablar con el equipo</>} primary="Ver turnos" primaryIcon={<CalendarDays size={19} />} />
  </div></Screen>;
}
