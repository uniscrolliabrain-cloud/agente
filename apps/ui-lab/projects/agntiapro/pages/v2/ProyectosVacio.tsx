import { FolderPlus } from "lucide-react";
import { AppHeader, BottomNav, Screen } from "./kit";
import { LOGO_IMG, equipo, logoPrisma } from "./brand";

export default function ProyectosVacio() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 110 }}>
    <AppHeader title="Proyectos" sub="Todo lo que tu equipo construye" />
    <div className="v2n-ring" style={{ width: 170, height: 170 }}>{LOGO_IMG(logoPrisma, 130)}</div>
    <h2 style={{ textAlign: "center", fontSize: 24, fontWeight: 800, marginTop: 10 }}>Aún no hay proyectos</h2>
    <p style={{ textAlign: "center", color: "var(--muted)", margin: "6px 10px 18px" }}>Crea uno y tu equipo empieza a trabajar en él hoy mismo.</p>
    <div className="v2n-photo" style={{ height: 180, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 35%" }}><div className="shade" /><div className="over"><small className="v2n-cap" style={{ color: "var(--ink-2)" }}>Listos para empezar</small></div></div>
    <button className="v2b-cta" style={{ marginTop: 18 }}><FolderPlus size={20} />Nuevo proyecto</button>
  </div><BottomNav active="Apps" /></Screen>;
}
