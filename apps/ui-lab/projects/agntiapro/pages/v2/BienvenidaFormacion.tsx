import { ArrowRight } from "lucide-react";
import { Screen } from "./kit";
import { FOTO, LOGO_IMG, equipo3d, laiaExplica, laiaTablet, logoNeon, marcosSofa, pedro } from "./brand";

const M = [laiaExplica, FOTO.Marcos, equipo3d, laiaTablet, FOTO.Ana, marcosSofa, FOTO.Juan, pedro, FOTO.Laia];

export default function BienvenidaFormacion() {
  return <Screen nav={null}><div style={{ position: "relative" }}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4, transform: "rotate(-6deg) scale(1.2)", transformOrigin: "50% 40%", height: 470, overflow: "hidden" }}>{M.map((s, i) => <div key={i} style={{ height: 150, borderRadius: 12, background: `#15121c url(${s}) center 25% / cover` }} />)}</div>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(12,10,17,.1), rgba(12,10,17,.6) 60%, #0c0a11)" }} />
  </div>
  <div className="v2x-body" style={{ textAlign: "center", marginTop: -90, position: "relative", paddingBottom: 30 }}>
    <div style={{ display: "grid", placeItems: "center" }}>{LOGO_IMG(logoNeon, 84)}</div>
    <p className="v2n-cap" style={{ letterSpacing: ".3em" }}>Agntia Formación</p>
    <h1 className="v2n-h1" style={{ fontSize: 30 }}>Más de <em>100 lecciones</em><br />para tu equipo</h1>
    <p className="v2n-sub">Series cortas, prácticas y con Laia a tu lado.</p>
    <button className="v2b-cta">Iniciar sesión<ArrowRight size={19} /></button>
    <p style={{ color: "var(--muted)", marginTop: 14 }}>¿Nuevo aquí? <b style={{ color: "var(--gold)" }}>Crea tu cuenta</b></p>
  </div></Screen>;
}
