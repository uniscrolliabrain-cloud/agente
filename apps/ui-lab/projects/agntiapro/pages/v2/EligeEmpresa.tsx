import { ArrowRight, CalendarClock, PlaySquare, ShoppingBag, Users } from "lucide-react";
import { Screen } from "./kit";
import { LOGO_IMG, equipo, logoNeon } from "./brand";

const K: [string, JSX.Element, string, string, boolean?][] = [["#e0569c", <PlaySquare size={21} />, "Infoproducto", "Cursos, ebooks y contenido digital."], ["#2fbf71", <ShoppingBag size={21} />, "Tienda digital", "Vende productos físicos en línea."], ["#f0a330", <CalendarClock size={21} />, "Reservas y citas", "Agenda, servicios y clientes.", true], ["#a77cf5", <Users size={21} />, "Servicios", "Ofrece servicios y crece tu equipo."]];

export default function EligeEmpresa() {
  return <Screen nav={null}><div className="v2x-body" style={{ paddingBottom: 30 }}>
    <div style={{ display: "grid", placeItems: "center", paddingTop: 16 }}>{LOGO_IMG(logoNeon, 80)}</div>
    <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "center", margin: "8px 0 14px" }}><b>Paso 1 <span style={{ color: "var(--muted)", fontWeight: 500 }}>de 3</span></b><div className="v2x-bar" style={{ width: 120, height: 7 }}><i style={{ width: "33%" }} /></div></div>
    <h1 className="v2n-h1" style={{ textAlign: "center", fontSize: 36 }}>Elige tu empresa</h1>
    <p className="v2n-sub" style={{ textAlign: "center" }}>Cuéntanos qué negocio tienes para personalizar tu experiencia.</p>
    <div className="v2n-photo" style={{ height: 170, backgroundImage: `url(${equipo})`, backgroundPosition: "50% 35%", marginBottom: 16 }} />
    <div className="v2n-grid2">{K.map(([c, i, t, s, on]) => <button key={t} className={`v2n-kind${on ? " on" : ""}`} style={{ ["--c" as string]: c }}><i>{i}</i><b>{t}</b><small>{s}</small></button>)}</div>
    <button className="v2b-cta" style={{ marginTop: 18 }}>Crear mi empresa<ArrowRight size={19} /></button>
    <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 13.5, marginTop: 10 }}>Puedes cambiarlo más tarde.</p>
  </div></Screen>;
}
