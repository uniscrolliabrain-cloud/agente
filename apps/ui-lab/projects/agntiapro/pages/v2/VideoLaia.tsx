import { CalendarDays, FileCheck2, MessageCircle, Mic, PhoneOff, ScreenShare, ShieldCheck, UserRound, Video } from "lucide-react";
import { Mark, Screen } from "./kit";
import { laiaVideo } from "./brand";

export default function VideoLaia() {
  return <Screen dark nav={null}><div className="v2b-video" style={{ backgroundImage: `url(${laiaVideo})` }}>
    <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 16px 0" }}>
      <span className="v2b-pill"><Mark size={24} />Laia<span style={{ opacity: .6, fontWeight: 500 }}>| Coordinación</span></span>
      <span className="v2b-pill" style={{ fontSize: 13.5 }}><span style={{ width: 9, height: 9, borderRadius: "50%", background: "#3fdc85", boxShadow: "0 0 10px #3fdc85" }} />EN DIRECTO 12:34</span>
    </div>
    <div style={{ position: "absolute", left: 14, right: 14, bottom: 22, display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "end" }}>
        <div style={{ flex: 1, display: "grid", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><span className="v2b-tag" style={{ color: "#fff" }}><CalendarDays size={14} />Agenda</span><span className="v2b-tag" style={{ color: "#fff" }}><CalendarDays size={14} />Reservas 2</span><span className="v2b-tag" style={{ color: "#fff" }}><FileCheck2 size={14} />VeriFactu ✓</span></div>
          <div className="v2b-bubble"><b>Laia:</b> Anoche cerré dos reservas. ¿Revisamos la agenda de hoy?</div>
        </div>
        <div className="v2b-me"><UserRound size={40} /><span className="v2b-tag" style={{ position: "absolute", marginTop: 104, color: "#fff", padding: "2px 10px" }}>Tú</span></div>
      </div>
      <div className="v2b-bar">
        <button className="c" aria-label="Micro"><Mic size={21} /></button><button className="c" aria-label="Cámara"><Video size={21} /></button>
        <button className="c" aria-label="Compartir"><ScreenShare size={21} /></button><button className="c" aria-label="Chat"><MessageCircle size={21} /></button>
        <button className="c red" aria-label="Colgar"><PhoneOff size={21} /></button>
        <button className="perm"><ShieldCheck size={18} />Permiso</button>
      </div>
    </div>
  </div></Screen>;
}
