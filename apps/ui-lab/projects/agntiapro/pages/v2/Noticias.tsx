import { Pause, Search } from "lucide-react";
import { AppHeader, Screen } from "./kit";

const news: [string, string, string][] = [
  ["FISCAL", "Hacienda aplaza VERI*FACTU para autónomos hasta julio", "Expansión · 6 min"],
  ["TU SECTOR", "Las clínicas dentales suben un 8 % sus citas online", "Laia te lo resume · 3 min"],
  ["AYUDAS", "Kit Digital abre nueva convocatoria en enero", "BOE · 4 min"],
];

export default function Noticias() {
  return <Screen nav="Apps"><div className="v2x-body">
    <AppHeader title="Noticias" sub="Elegidas para tu negocio" more />
    <div className="v2x-filters"><button className="on">Para ti</button><button>Fiscal</button><button>Tu sector</button><button>Ayudas</button><button>Tecnología</button></div>
    <div className="v2x-art dark v2x-hero-dark"><span className="v2x-tag gold">DESTACADO</span><h2>Lo que cambia para tu negocio en 2027</h2><p>Salario mínimo, cuotas y facturación electrónica en 4 minutos.</p></div>
    <div className="v2x-card v2x-player"><div className="v2x-art" /><div style={{ flex: 1 }}><b>Resumen de hoy</b><small style={{ display: "block", color: "var(--muted)" }}>Narrado por Laia · 2:10 / 4:05</small><div className="v2x-bar" style={{ height: 5, marginTop: 8 }}><i style={{ width: "52%" }} /></div></div><button className="v2x-roundgold" aria-label="Pausa"><Pause size={22} fill="#fff" /></button></div>
    <div className="v2x-sechead"><h2>Más noticias</h2><button><Search size={18} /></button></div>
    <div className="v2x-stack">{news.map(([t, h, s]) => <article key={h} className="v2x-card v2x-news"><div><span className="v2x-tag">{t}</span><h3>{h}</h3><small>{s}</small></div><div className="v2x-art" /></article>)}</div>
  </div></Screen>;
}
