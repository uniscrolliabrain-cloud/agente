import { Clock3, MapPin, Users } from "lucide-react";
import { AgendaHead, Av, BottomNav, Screen, color } from "./kit";

const REQ: [string, string, string, string, JSX.Element][] = [
  ["Laia", "Coordinación", "1 h", "Disponible para unirse", <Clock3 size={14} />],
  ["Marcos", "Comercial", "5 h", "8 conexiones en común", <Users size={14} />],
  ["Ana", "Personas", "2 sem", "Con sede en Madrid", <MapPin size={14} />],
  ["Juan", "Finanzas", "47 sem", "4 contactos en común", <Users size={14} />],
];

export default function Solicitudes() {
  return <Screen dark nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AgendaHead sub="Equipo y red" />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "16px 0 18px" }}><div><h1 style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>Solicitudes para unirse</h1><p style={{ color: "var(--muted)", marginTop: 6 }}>Nuevos empleados digitales quieren entrar en tu equipo</p></div><span style={{ flex: "none", border: "1px solid var(--gold-line)", borderRadius: 16, padding: "6px 16px", fontSize: 28, fontWeight: 800, color: "var(--gold)" }}>4</span></div>
    <div style={{ display: "grid", gap: 12 }}>{REQ.map(([n, r, a, s, ic]) => <article key={n} className="v2d-req" style={{ ["--c" as string]: color(n) }}>
      <header><Av n={n} size={74} /><div><b>{n}</b><span className="role">{r}</span><small style={{ display: "flex", gap: 6, alignItems: "center" }}>{ic}Hace {a} · {s}</small></div><span className="ago">{a}</span></header>
      <div className="row"><button>Confirmar</button><button>Suprimir</button></div>
    </article>)}</div>
  </div><BottomNav active="Mensajes" /></Screen>;
}
