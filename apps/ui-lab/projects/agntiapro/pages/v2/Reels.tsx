import { Bookmark, Heart, MessageCircle, Send, X } from "lucide-react";
import { Mark, Screen } from "./kit";

export default function Reels() {
  return <Screen nav={null}><div className="v2x-video" style={{ margin: "-1px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 20px", position: "relative", zIndex: 2 }}><b style={{ fontSize: 20 }}>Aprende en 1 minuto</b><X size={24} /></div>
    <div className="v2x-face"><Mark size={90} /></div>
    <div style={{ position: "absolute", right: 16, bottom: 210, display: "grid", gap: 22, justifyItems: "center", fontSize: 13, fontWeight: 700 }}>
      <span style={{ display: "grid", justifyItems: "center", gap: 4 }}><Heart size={30} />1,2 k</span>
      <span style={{ display: "grid", justifyItems: "center", gap: 4 }}><MessageCircle size={30} />48</span>
      <span style={{ display: "grid", justifyItems: "center", gap: 4 }}><Bookmark size={30} />Guardar</span>
      <span style={{ display: "grid", justifyItems: "center", gap: 4 }}><Send size={28} />Enviar</span>
    </div>
    <div style={{ position: "absolute", left: 20, right: 90, bottom: 60 }}>
      <span className="v2x-tag gold">FACTURACIÓN</span>
      <h2 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.15, margin: "10px 0 8px" }}>Cómo cobrar antes sin parecer pesado</h2>
      <p style={{ opacity: .85 }}>3 frases que puedes copiar hoy. Laia ya las usa por ti.</p>
      <div className="v2x-bar" style={{ height: 4, marginTop: 16, background: "rgba(255,255,255,.25)" }}><i style={{ width: "38%" }} /></div>
    </div>
  </div></Screen>;
}
