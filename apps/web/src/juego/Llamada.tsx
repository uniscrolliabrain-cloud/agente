// LLAMADA_GRUPO_V1 - la pantalla de la llamada de la familia. En pequeño se queda arriba mientras se juega.
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Mic, MicOff, Minimize2, PhoneOff } from "lucide-react";
import { leeRetratos, type Casa, type Quien, type Retrato } from "../api/juego";
import { anima, type Rasgos } from "../lib/cara-viva";
import { RETRATOS } from "./caras";
import { AGENTE_VOZ, AGENTES, Grupo, type Vista } from "./grupo";
import Musica from "./Musica";
import { CARAS } from "./Piezas";

/** Un retrato que se mueve con lo que diga `onda`. Si el aparato no puede, se ve quieto. */
export function CaraViva({ foto, rasgos, onda, nombre }: { foto: string; rasgos: Rasgos; onda: (papel: Float32Array<ArrayBuffer>) => number | null; nombre: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), oye = useRef(onda), [quieto, setQuieto] = useState(false); oye.current = onda;
  useEffect(() => {
    let para: (() => void) | undefined, vivo = true; const img = new Image(); img.src = foto; setQuieto(false);
    img.decode().then(() => { if (vivo && canvas.current) para = anima(canvas.current, img, rasgos, (papel) => oye.current(papel)); }).catch(() => { if (vivo) setQuieto(true); });
    return () => { vivo = false; para?.(); };
  }, [foto, rasgos]);
  return quieto ? <img src={foto} alt={nombre} /> : <canvas key={foto} ref={canvas} width={440} height={440} role="img" aria-label={nombre} />;
}

export default function Llamada({ casa, jugando, cierra }: { casa: Casa; /** El juego ya lleva su música. */ jugando: boolean; cierra: () => void }) {
  const [vista, setVista] = useState<Vista>({ gente: [], agentes: [], pensando: null, fallo: "" }), [retratos, setRetratos] = useState<Retrato[]>([]), [chica, setChica] = useState(false), [callado, setCallado] = useState(false);
  const yo = casa.personas.find((p) => p.id === casa.yo), grupo = useRef<Grupo | null>(null), raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const g = grupo.current = new Grupo({ id: casa.yo, nombre: yo?.nombre ?? txt("Alguien", undefined, "juego") }, setVista); void g.entra();
    const adios = () => g.sale(); window.addEventListener("pagehide", adios);
    return () => { window.removeEventListener("pagehide", adios); g.sale(); grupo.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const quienes = vista.gente.map((g) => g.persona).join();
  useEffect(() => { void leeRetratos().then(setRetratos, () => undefined); }, [quienes]);
  // Quién habla ahora: se mira el sonido, sin volver a pintar toda la pantalla.
  useEffect(() => {
    const papel = new Float32Array(1024), t = setInterval(() => raiz.current?.querySelectorAll<HTMLElement>("[data-de]").forEach((el) => {
      const hz = grupo.current?.onda(el.dataset.de!, papel); let s = 0; if (hz) for (const v of papel) s += v * v;
      el.toggleAttribute("data-habla", Math.sqrt(s / papel.length) > 0.012);
    }), 120);
    return () => clearInterval(t);
  }, []);
  const ficha = (de: string, nombre: string, cara: { foto: string; rasgos: Rasgos } | undefined, foto: string | null, nota: string) => (
    <li key={de} data-de={de}><span>{cara ? <CaraViva {...cara} nombre={nombre} onda={(papel) => grupo.current?.onda(de, papel) ?? null} /> : foto ? <img src={foto} alt={nombre} /> : <b aria-hidden="true">{nombre.trim()[0]?.toUpperCase() ?? "·"}</b>}</span><p>{nombre}{nota && <small>{nota}</small>}</p></li>);
  const total = vista.gente.length + vista.agentes.length;
  return (
    <section ref={raiz} className="jg-llamada" data-chica={chica || undefined} role="dialog" aria-label={txt("Llamada de la familia", undefined, "juego")}>
      <header><h2>{txt("Llamada de la familia", undefined, "juego")}</h2><p role="status">{vista.fallo || (vista.pensando ? txt("{nombre} está pensando…", { nombre: AGENTES[vista.pensando] }, "juego") : total < 2 ? txt("Esperando a que entre alguien", undefined, "juego") : txt("{n} en la llamada", { n: total }, "juego"))}</p></header>
      <ul data-n={Math.min(total, 6)}>
        {vista.gente.map((g) => { const p = casa.personas.find((x) => x.id === g.persona), r = retratos.find((x) => x.id === g.persona && !x.regalo); return ficha(g.de, g.persona === casa.yo ? txt("Tú", undefined, "juego") : p?.nombre.split(" ")[0] ?? txt("Alguien", undefined, "juego"), r, p?.foto ?? null, g.callado ? txt("Sin micro", undefined, "juego") : ""); })}
        {vista.agentes.map((q) => ficha(AGENTE_VOZ[q], AGENTES[q], RETRATOS[q], CARAS[q], "IA"))}
      </ul>
      {vista.agentes.length > 0 && <p className="jg-llamada-nota">{txt("Para hablarle, di su nombre: «{nombre}, ¿jugamos?»", { nombre: AGENTES[vista.agentes[0]!] }, "juego")}</p>}
      <div className="jg-invita">{(["maya", "gonzo"] as Quien[]).map((q) => <button key={q} type="button" aria-pressed={vista.agentes.includes(q)} onClick={() => grupo.current?.invita(q)}><img src={CARAS[q]} alt="" />{vista.agentes.includes(q) ? txt("Quitar a {nombre}", { nombre: AGENTES[q] }, "juego") : txt("Traer a {nombre}", { nombre: AGENTES[q] }, "juego")}</button>)}</div>
      <footer>
        {vista.agentes.length > 0 && !jugando && <Musica llamada habla={() => Boolean(raiz.current?.querySelector("[data-habla]"))} />}
        <button type="button" aria-pressed={callado} aria-label={callado ? txt("Activar mi micro", undefined, "juego") : txt("Silenciar mi micro", undefined, "juego")} onClick={() => { setCallado(!callado); grupo.current?.calla(!callado); }}>{callado ? <MicOff size={24} /> : <Mic size={24} />}</button>
        <button type="button" className="jg-cuelga" aria-label={txt("Salir de la llamada", undefined, "juego")} onClick={cierra}><PhoneOff size={26} /></button>
        <button type="button" aria-label={chica ? txt("Ver la llamada grande", undefined, "juego") : txt("Hacerla pequeña y seguir jugando", undefined, "juego")} onClick={() => setChica(!chica)}>{chica ? <Maximize2 size={22} /> : <Minimize2 size={22} />}</button>
      </footer>
    </section>
  );
}
