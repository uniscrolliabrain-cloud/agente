import { ArrowLeft, Briefcase, Heart, MapPin, MessageCircle, UserPlus } from "lucide-react";
import { Screen } from "./kit";
import { FOTO, equipo, equipo3d, laiaCamina, laiaJersey, laiaTablet, laiaVerde } from "./brand";

export default function PerfilPortada() {
  return <Screen nav={null}>
    <div style={{ position: "relative", height: 210, background: `url(${equipo}) center 35% / cover` }}><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 50%, #0c0a11)" }} /><button className="v2x-back" style={{ position: "absolute", top: 16, left: 16 }} aria-label="Volver"><ArrowLeft size={20} /></button></div>
    <div className="v2x-body" style={{ marginTop: -58, paddingBottom: 30 }}>
      <span style={{ display: "block", width: 116, height: 116, borderRadius: "50%", background: `url(${FOTO.Laia}) center 22% / cover`, boxShadow: "0 0 0 4px var(--paper), 0 0 0 6px var(--gold), 0 0 30px rgba(224,181,78,.3)" }} />
      <h1 className="v2n-h1" style={{ marginBottom: 2 }}>Laia</h1>
      <p style={{ color: "var(--ink-2)" }}>Coordinadora · AgntiaPro</p>
      <div style={{ display: "grid", gap: 6, color: "var(--muted)", fontSize: 14.5, margin: "12px 0" }}><span style={{ display: "flex", gap: 8 }}><Briefcase size={16} />Trabaja en AgntiaPro desde marzo</span><span style={{ display: "flex", gap: 8 }}><MapPin size={16} />Vive en la nube, cerca de ti</span><span style={{ display: "flex", gap: 8 }}><Heart size={16} />Mood actual: con energía ☀️</span></div>
      <div style={{ display: "flex", gap: 10 }}><button className="v2x-btn gold" style={{ flex: 1 }}><UserPlus size={18} />Seguir</button><button className="v2x-btn lilac" style={{ flex: 1 }}><MessageCircle size={18} />Mensaje</button></div>
      <div className="v2n-seg" style={{ marginTop: 18 }}><button className="on">Todo</button><button>Fotos</button><button>Reels</button><button>Recuerdos</button></div>
      <div className="v2n-reels" style={{ margin: 0, gap: 6 }}>{[laiaTablet, equipo3d, laiaCamina, laiaJersey, laiaVerde, equipo].map((s) => <div key={s} style={{ backgroundImage: `url(${s})`, backgroundPosition: "50% 25%", borderRadius: 12 }} />)}</div>
    </div></Screen>;
}
