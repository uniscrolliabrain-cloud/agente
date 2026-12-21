import { ArrowRight, Gamepad2, Users } from "lucide-react";
import { Screen } from "./kit";
import { LOGO_IMG, equipo, logoNeon } from "./brand";

export default function Precios() {
  return <Screen nav={null}><div className="v2x-body" style={{ textAlign: "center", paddingBottom: 30 }}>
    <div style={{ display: "grid", placeItems: "center", paddingTop: 22 }}>{LOGO_IMG(logoNeon, 96)}<p className="v2n-cap" style={{ marginTop: 4, letterSpacing: ".34em" }}>Agntia Pro</p></div>
    <span className="v2x-chip" style={{ border: "1px solid var(--gold-line)", color: "var(--gold)", marginTop: 18, letterSpacing: ".14em", fontSize: 12.5 }}>SOLO PARA VALIENTES</span>
    <h1 className="v2n-h1" style={{ fontSize: 30 }}>Deja de aprender la IA.<br />Empieza a trabajar con <em>LAIA</em>.</h1>
    <div className="v2n-photo" style={{ height: 180, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 35%", margin: "16px 0 20px" }} />
    <div className="v2n-grid2" style={{ textAlign: "left" }}>
      <div className="v2n-price"><span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}><Gamepad2 size={19} />Curso-juego</span><b>30 € <small>/mes</small></b><small style={{ color: "var(--muted)" }}>Aprende jugando con LAIA, a tu ritmo.</small></div>
      <div className="v2n-price best"><span className="flag">Más elegido</span><span style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 700 }}><Users size={19} />Equipo en vivo</span><b>50 € <small>/mes</small></b><small style={{ color: "var(--muted)" }}>Sesiones en directo y práctica real.</small></div>
    </div>
    <p style={{ margin: "20px 0 14px", fontSize: 17 }}>Tu empresa llave en mano, <b style={{ color: "var(--gold)" }}>gratis</b>.</p>
    <button className="v2b-cta" style={{ width: "70%", margin: "0 auto" }}>Entrar<ArrowRight size={19} /></button>
  </div></Screen>;
}
