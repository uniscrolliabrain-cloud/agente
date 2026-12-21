import { useState } from "react";
import { SheetHead, useTheme } from "./kit";
import { Copy, Download, Link2, Mail, MessageCircle, Printer, Send, Users } from "lucide-react";
import Presupuesto from "./Presupuesto";

const apps: [JSX.Element, string][] = [[<MessageCircle size={24} />, "WhatsApp"], [<Mail size={24} />, "Correo"], [<Users size={24} />, "Equipo"], [<Send size={24} />, "Telegram"]];
const rows: [JSX.Element, string][] = [[<Link2 size={20} />, "Copiar enlace seguro"], [<Download size={20} />, "Descargar PDF"], [<Printer size={20} />, "Imprimir"], [<Copy size={20} />, "Duplicar como plantilla"]];

export default function Compartir() {
  const [abierto, setAbierto] = useState(true); const [msg, setMsg] = useState(""); const tema = useTheme();
  const di = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2000); };
  return <>
    <Presupuesto />
    {abierto ? <div className={`${tema} v2x-modal-shade`} onClick={e => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest('[aria-label="Cerrar"]')) setAbierto(false); }}>
      <div className="v2x-sheet"><div className="grab" />
        <SheetHead title="Compartir" back={false} />
        <p className="v2x-sheetsub">Presupuesto P-2026-031 · Clínica Dental Sur</p>
        <div className="v2x-apps">{apps.map(([i, t]) => <div key={t} role="button" onClick={() => di(`Enviando por ${t}…`)}><i>{i}</i>{t}</div>)}</div>
        <div className="v2x-sheetlist">{rows.map(([i, t]) => <button key={t} onClick={() => di(t === "Copiar enlace seguro" ? "Enlace copiado" : `${t}: hecho`)}>{i}<span>{t}</span></button>)}</div>
      </div>
    </div> : <button className="v2x-btn gold" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 30, zIndex: 30 }} onClick={() => setAbierto(true)}>Compartir</button>}
    <div className={`${tema} v2x-toastwrap`}><div className={`v2x-toast${msg ? " show" : ""}`} role="status">{msg}</div></div>
  </>;
}
