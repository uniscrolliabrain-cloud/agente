import { Briefcase, Calculator, Code2, Megaphone, Sparkles, Users } from "lucide-react";
import { AppHeader, BottomNav, Screen } from "./kit";
import { FOTO, laiaExplica, pedro, marcosSofa } from "./brand";

const G: [string, string, string, JSX.Element, string][] = [
  [laiaExplica, "Laia", "Coordinación", <Sparkles size={16} />, "#a77cf5"], [FOTO.Marcos, "Marcos", "Comercial", <Megaphone size={16} />, "#2bb8cc"],
  [FOTO.Ana, "Ana", "Personas", <Users size={16} />, "#e0569c"], [FOTO.Juan, "Juan", "Finanzas", <Calculator size={16} />, "#f0a330"],
  [pedro, "Pedro", "Tecnología", <Code2 size={16} />, "#5b7cf0"], [marcosSofa, "Marcos", "Fuera de horario", <Briefcase size={16} />, "#2bb8cc"],
];

export default function GaleriaEquipo() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AppHeader title="Fotos del equipo" sub="Las caras de tu empresa" />
    <div className="v2n-grid2">{G.map(([s, n, r, i, c]) => <div key={s} className="v2n-photo" style={{ height: 230, backgroundImage: `url(${s})`, backgroundPosition: "50% 22%", borderColor: `${c}66` }}><div className="shade" />
      <div className="over" style={{ left: 12, right: 12, bottom: 10 }}><b style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ color: c }}>{i}</span>{n}</b><small style={{ color: "var(--ink-2)" }}>{r}</small></div></div>)}</div>
  </div><BottomNav active="Inicio" /></Screen>;
}
