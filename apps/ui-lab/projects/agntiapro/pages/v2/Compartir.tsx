import { SheetHead, useTheme } from "./kit";
import { Copy, Download, Link2, Mail, MessageCircle, Printer, Send, Users } from "lucide-react";
import Presupuesto from "./Presupuesto";

const apps: [JSX.Element, string][] = [[<MessageCircle size={24} />, "WhatsApp"], [<Mail size={24} />, "Correo"], [<Users size={24} />, "Equipo"], [<Send size={24} />, "Telegram"]];
const rows: [JSX.Element, string][] = [[<Link2 size={20} />, "Copiar enlace seguro"], [<Download size={20} />, "Descargar PDF"], [<Printer size={20} />, "Imprimir"], [<Copy size={20} />, "Duplicar como plantilla"]];

export default function Compartir() {
  return <>
    <Presupuesto />
    <div className={`${useTheme()} v2x-modal-shade`} style={{ alignItems: "end", padding: 0 }}>
      <div className="v2x-sheet"><div className="grab" />
        <SheetHead title="Compartir" back={false} />
        <p className="v2x-sheetsub">Presupuesto P-2026-031 · Clínica Dental Sur</p>
        <div className="v2x-apps">{apps.map(([i, t]) => <div key={t}><i>{i}</i>{t}</div>)}</div>
        <div className="v2x-sheetlist">{rows.map(([i, t]) => <button key={t}>{i}<span>{t}</span></button>)}</div>
      </div>
    </div>
  </>;
}
