import { Copy, Download, Link2, Mail, MessageCircle, Printer, Send, Users } from "lucide-react";
import Presupuesto from "./Presupuesto";

const apps: [JSX.Element, string][] = [[<MessageCircle size={24} />, "WhatsApp"], [<Mail size={24} />, "Correo"], [<Users size={24} />, "Equipo"], [<Send size={24} />, "Telegram"]];
const rows: [JSX.Element, string][] = [[<Link2 size={20} />, "Copiar enlace seguro"], [<Download size={20} />, "Descargar PDF"], [<Printer size={20} />, "Imprimir"], [<Copy size={20} />, "Duplicar como plantilla"]];

export default function Compartir() {
  return <>
    <Presupuesto />
    <div className="v2x dark v2x-modal-shade" style={{ alignItems: "end", padding: 0 }}>
      <div className="v2x-sheet"><div className="grab" />
        <b style={{ fontSize: 20, display: "block", textAlign: "center" }}>Compartir presupuesto</b>
        <span style={{ display: "block", textAlign: "center", color: "var(--muted)", fontSize: 14.5 }}>P-2026-031 · Clínica Dental Sur</span>
        <div className="v2x-apps">{apps.map(([i, t]) => <div key={t}><i>{i}</i>{t}</div>)}</div>
        <div className="v2x-card">{rows.map(([i, t]) => <div key={t} className="v2x-radio-row" style={{ padding: "15px 18px" }}><span className="v2x-ico">{i}</span><b style={{ fontSize: 16.5 }}>{t}</b></div>)}</div>
      </div>
    </div>
  </>;
}
