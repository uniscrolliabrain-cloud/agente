import { AppHeader, Screen } from "./kit";

const curso = (t: string, p: number, l: string, dark?: boolean) => <div key={t} className="v2x-course"><div className={`v2x-art${dark ? " dark" : ""}`}>{t}</div><footer><div className="v2x-bar"><i style={{ width: `${p}%` }} /></div><div><span>{l}</span><b>{p}%</b></div></footer></div>;

export default function Cursos() {
  return <Screen nav="Apps"><div className="v2x-body">
    <AppHeader title="Cursos" sub="Para ti y para tu equipo" more />
    <div className="v2x-filters"><button className="on">Todos</button><button>Ventas</button><button>Finanzas</button><button>Equipo</button><button>IA</button></div>
    <div className="v2x-sechead"><h2>Seguir viendo</h2><button>Ver todo</button></div>
    <div className="v2x-rail">{curso("Cobrar a tiempo", 64, "4 de 6 lecciones", true)}{curso("Trabajar con LAIA", 30, "2 de 7 lecciones")}{curso("Precios que venden", 12, "1 de 8 lecciones", true)}</div>
    <div className="v2x-sechead"><h2>Recomendados</h2><button>Ver todo</button></div>
    <div className="v2x-rail">{curso("Liderar sin estar", 0, "45 min")}{curso("VERI*FACTU fácil", 0, "20 min", true)}{curso("Atención por WhatsApp", 0, "30 min")}</div>
  </div></Screen>;
}
