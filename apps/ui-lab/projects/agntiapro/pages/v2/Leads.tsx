import { Search } from "lucide-react";
import { AppHeader, Avatar, Kpis, Screen } from "./kit";

const leads: [string, string, string, string, string][] = [
  ["Clínica Dental Sur", "Web · hace 2 h", "Caliente", "ok", "4.800 €"],
  ["Hotel Brisa", "Llamada · ayer", "Propuesta", "info", "12.400 €"],
  ["Gestoría Ruiz", "Recomendación", "Nuevo", "warn", "2.100 €"],
  ["Taller Moreno", "Formulario · lunes", "Frío", "off", "900 €"],
  ["Óptica Central", "Instagram · lunes", "Nuevo", "warn", "1.650 €"],
];

export default function Leads() {
  return <Screen nav="Mensajes"><div className="v2x-body">
    <AppHeader title="Clientes potenciales" sub="Captados por LAIA esta semana" more />
    <Kpis items={[["14", "nuevos"], ["5", "calientes"], ["3", "en propuesta"]]} money={<>21.850 € en juego</>} />
    <div className="v2x-search" style={{ margin: "16px 0 12px" }}><Search size={18} /><span>Buscar cliente…</span></div>
    <div className="v2x-filters"><button className="on">Todos</button><button>Calientes</button><button>Propuesta</button><button>Nuevos</button><button>Fríos</button></div>
    <div className="v2x-stack">{leads.map(([n, s, st, c, v]) => <div key={n} className="v2x-card v2x-person" style={{ padding: "14px 16px", borderBottom: 0 }}><Avatar name={n} /><div style={{ flex: 1 }}><b>{n}</b><small style={{ display: "block", color: "var(--muted)" }}>{s}</small></div><div style={{ textAlign: "right" }}><span className={`v2x-chip ${c}`}>{st}</span><b style={{ display: "block", marginTop: 6 }}>{v}</b></div></div>)}</div>
  </div></Screen>;
}
