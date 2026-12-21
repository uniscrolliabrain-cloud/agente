import { Captions, Mic, PhoneOff, ScreenShare, Video } from "lucide-react";
import { Mark, Screen } from "./kit";

export default function Videollamada() {
  return <Screen nav={null}><div className="v2x-video" style={{ margin: "-1px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 20px", position: "relative", zIndex: 2 }}><span className="v2x-pill v2x-glass">Hotel Brisa · 12:04</span><span className="v2x-live" style={{ color: "#f3d27a" }}>GRABANDO</span></div>
    <div className="v2x-face" style={{ top: "14%", width: 250, height: 250 }}><span style={{ fontSize: 80, fontWeight: 800, opacity: .9 }}>R</span></div>
    <div className="v2x-glass" style={{ position: "absolute", right: 18, top: "46%", width: 110, height: 150, borderRadius: 20, display: "grid", placeItems: "center" }}><Mark size={54} /></div>
    <div className="v2x-glass" style={{ position: "absolute", left: 18, right: 18, bottom: 150, borderRadius: 20, padding: "12px 16px" }}>
      <small style={{ color: "var(--violet)", fontWeight: 800 }}>LAIA · notas en vivo</small>
      <p style={{ marginTop: 4 }}>Ramón quiere 6 dobles del 14 al 16. Pendiente: precio de grupo y parking.</p>
    </div>
    <div className="v2x-controls" style={{ position: "absolute", left: 14, right: 14, bottom: 34, color: "#fff" }}>
      {([[<Mic size={24} />, "Micro"], [<Video size={24} />, "Cámara"], [<Captions size={24} />, "Subtítulos"], [<ScreenShare size={24} />, "Pantalla"]] as [JSX.Element, string][]).map(([i, t]) => <div key={t} style={{ color: "#fff", width: 64 }}><span className="v2x-ctrl" style={{ width: 54, height: 54 }}>{i}</span>{t}</div>)}
      <div style={{ color: "#fff", width: 64 }}><span className="v2x-ctrl red" style={{ width: 54, height: 54 }}><PhoneOff size={24} /></span>Salir</div>
    </div>
  </div></Screen>;
}
