import { useState } from "react";
import { BookOpen, CheckSquare, ClipboardList, Gauge, MessageSquare, Plug, Plus, Search, Settings, SquarePen, Users } from "lucide-react";
import { Mark, Screen, useTheme } from "./kit";
import Inicio from "./Inicio";

const tabs = [["Chat principal", MessageSquare], ["Centro de mando", Gauge], ["Equipo", Users], ["Objetivos", CheckSquare], ["Biblioteca", BookOpen]] as const;
const chats = [["Reservas Hotel Brisa", true], ["Auditoría juguetería", false], ["Nómina de Laia", false], ["Presupuesto Clínica Dental Sur", true]] as const;

export default function Menu() {
  const [tab, setTab] = useState("Chat principal");
  const [chat, setChat] = useState("Reservas Hotel Brisa");
  return <div style={{ position: "relative" }}><Inicio />
    <div className={`${useTheme()} v2x-drawer`} style={{ position: "fixed", padding: 0, maxWidth: "none", background: "transparent", minHeight: 0 }}>
      <aside className="v2x-drawer-panel" aria-label="Menú">
        <div className="v2x-drawer-brand"><Mark size={42} />AgntiaPro</div>
        <div className="v2x-sec">PESTAÑAS</div><div className="v2x-sec-hint">Mantén pulsado para reordenar</div>
        {tabs.map(([label, Icon]) => <button key={label} className={"v2x-item" + (tab === label ? " on" : "")} onClick={() => setTab(label)}><Icon size={24} />{label}</button>)}
        <div className="v2x-divider" />
        <div className="v2x-sec">MÁS</div>
        <button className="v2x-item"><Plug size={24} />Conectores</button>
        <button className="v2x-item"><ClipboardList size={24} />Clientes y presupuestos</button>
        <button className="v2x-item muted"><Plus size={24} />Crear un espacio</button>
        <div className="v2x-divider" />
        <div className="v2x-sec">CHATS PARALELOS</div>
        <div style={{ overflowY: "auto" }}>{chats.map(([name, live]) => <button key={name} className={"v2x-chat-item" + (chat === name ? " on" : "")} onClick={() => setChat(name)}>{live && <span className="live" aria-label="generando" />}{name}</button>)}</div>
        <div className="v2x-drawer-foot"><button className="v2x-round" aria-label="Ajustes"><Settings size={22} /></button><div className="v2x-search"><Search size={20} />Buscar</div><button className="v2x-round gold" aria-label="Nuevo chat"><SquarePen size={21} /></button></div>
      </aside><button className="v2x-drawer-shade" aria-label="Cerrar menú" />
    </div></div>;
}
