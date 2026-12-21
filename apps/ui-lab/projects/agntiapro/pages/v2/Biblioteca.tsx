import { ArrowLeft, MoreVertical, Plus, Search } from "lucide-react";
import { Screen } from "./kit";
import { ajedrez, equipo, laia3d, laiaCamina, logoNeon, equipo3d } from "./brand";

const FILES: [string, string, string][] = [[ajedrez, "portada_agntia.png", "10 dic · 324 kB"], [laia3d, "laia_panel.mp4", "6 dic · 2,1 MB"], [equipo, "equipo_agntia.png", "6 dic · 1,8 MB"], [logoNeon, "logo_neon.webp", "6 dic · 37 kB"], [laiaCamina, "laia_oficina.png", "5 dic · 412 kB"], [equipo3d, "curso_equipo.mp4", "5 dic · 3,4 MB"]];

export default function Biblioteca() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 100 }}>
    <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 0 12px" }}><button className="v2x-back" aria-label="Volver"><ArrowLeft size={20} /></button><b style={{ fontSize: 22, flex: 1, textAlign: "center", marginRight: 42 }}>Biblioteca</b></header>
    <div className="v2n-seg"><button className="on">Todos</button><button>Multimedia</button><button>Aplicaciones</button></div>
    <div className="v2n-grid2">{FILES.map(([src, n, s]) => <div key={n} className="v2n-tile"><div className="img" style={{ backgroundImage: `url(${src})` }} /><footer><b>{n}</b><small>{s}</small></footer></div>)}</div>
  </div>
  <div style={{ position: "fixed", left: 0, right: 0, bottom: 14, display: "flex", gap: 10, padding: "0 16px", zIndex: 20, maxWidth: 520, margin: "0 auto" }}>
    <button className="v2x-round" aria-label="Más"><MoreVertical size={20} /></button>
    <div className="v2x-search" style={{ background: "var(--card)" }}><Search size={19} />Buscar</div>
    <button className="v2x-roundgold" aria-label="Añadir"><Plus size={24} /></button>
  </div></Screen>;
}
