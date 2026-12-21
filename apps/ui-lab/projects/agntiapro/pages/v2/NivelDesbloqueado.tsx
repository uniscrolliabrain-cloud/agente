import { ArrowRight, BookOpen, Check, Cpu, FolderOpen, Settings2 } from "lucide-react";
import { Screen } from "./kit";
import { LOGO_IMG, equipo, logoEclipse } from "./brand";

export default function NivelDesbloqueado() {
  const items: [JSX.Element, string][] = [[<Settings2 size={19} />, "Automatizaciones"], [<BookOpen size={19} />, "Biblioteca"], [<FolderOpen size={19} />, "Proyectos"], [<Cpu size={19} />, "Kernel"]];
  return <Screen nav={null}><div className="v2x-body" style={{ textAlign: "center", paddingBottom: 30 }}>
    <div className="v2n-ring" style={{ marginTop: 30 }}>{LOGO_IMG(logoEclipse, 170)}</div>
    <h1 style={{ fontSize: 32, fontWeight: 700, marginTop: 16 }}>Nivel desbloqueado</h1>
    <p className="v2n-cap" style={{ color: "var(--violet)", marginTop: 6, letterSpacing: ".28em" }}>Pedro · Tecnología</p>
    <div className="v2n-photo" style={{ width: 180, height: 110, margin: "18px auto", backgroundImage: `url(${equipo})` }} />
    <div style={{ textAlign: "left" }}>{items.map(([i, t], k) => <div key={t} className="v2n-unlock" style={k === 3 ? { border: "1px solid var(--gold-line)", borderRadius: 18, padding: "12px 12px", marginTop: 6 } : undefined}><i>{i}</i><span>{t}</span><Check size={20} color={k === 3 ? "var(--gold)" : "var(--violet)"} /></div>)}</div>
    <button className="v2b-cta" style={{ marginTop: 22 }}>Entrar al Kernel<ArrowRight size={19} /></button>
  </div></Screen>;
}
