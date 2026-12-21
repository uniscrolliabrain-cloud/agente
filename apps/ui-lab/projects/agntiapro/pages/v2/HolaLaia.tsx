import { Menu, MessageCircle, Play, Sparkles } from "lucide-react";
import { Mark, Screen } from "./kit";
import { FOTO } from "./brand";

export default function HolaLaia() {
  return <Screen nav={null}><div className="v2x-body v2x-wide" style={{ paddingBottom: 110 }}>
    <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 0" }}><Mark size={36} /><span style={{ flex: 1 }}><b style={{ fontSize: 20 }}>AgntiaPro</b><small className="v2n-cap" style={{ display: "block", fontSize: 10.5 }}>Laia</small></span><button className="v2x-btn gold" style={{ flex: "none", height: 42, padding: "0 16px" }}>Reservar</button><Menu size={24} style={{ marginLeft: 8 }} /></header>
    <div className="v2n-photo l tall v2n-hero" style={{ borderRadius: "200px 200px 26px 26px", backgroundImage: `url(${FOTO.Laia})`, backgroundPosition: "50% 20%", marginTop: 10 }}><div className="shade" />
      <div className="over" style={{ bottom: 22 }}><p className="v2n-cap" style={{ color: "var(--ink-2)" }}>Tu punto de encuentro</p><h1 style={{ fontSize: 32, fontWeight: 800, margin: "4px 0", paddingRight: 64 }}>Hola, soy LAIA.</h1><p style={{ color: "var(--ink-2)" }}>Tu empresa, en una conversación.</p></div>
      <button className="v2x-play" style={{ inset: "auto 18px 30px auto", margin: 0, width: 54, height: 54 }} aria-label="Ver vídeo" data-toast="Reproduciendo: Hola, soy LAIA (0:42)"><Play size={22} fill="currentColor" /></button></div>
    <div className="v2x-card r" data-go="perfil" style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, marginTop: 14 }}><span className="v2x-ico"><Sparkles size={20} /></span><div><small className="v2n-cap">Así trabaja tu equipo</small><b style={{ display: "block", fontSize: 18 }}>Todo conectado.</b></div></div>
  </div>
  <button className="v2b-cta v2x-fab" data-go="chat" style={{ position: "fixed", right: 16, bottom: 20, width: "auto", padding: "0 22px", zIndex: 20 }}><MessageCircle size={20} />Hablar con LAIA</button></Screen>;
}
