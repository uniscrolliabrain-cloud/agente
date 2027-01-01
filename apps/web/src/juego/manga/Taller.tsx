// El taller de manga de Maya: ocho prompts seguidos en los que se elige, se juega un duelo de prompts, se dibuja a mano y crece el prompt entero.
//
// TALLER_MANGA_V1 - el contenido está en packages/domain/src/manga/taller.ts. Lo elegido se guarda en la cuenta; los dibujos, en el aparato.
import { txt } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, LayoutPanelLeft, PencilLine, Play, Sparkles } from "lucide-react";
import { CABE_MIA, dicho, historia, NOMBRE_GOLPE, PAGINAS, piezas, prompt, TALLER, type Eleccion, type Elegidas, type Golpe, type PasoManga } from "../../../../../packages/domain/src/manga/taller";
import { cambiaManga, leeManga, type CaminoManga } from "../../api/juego";
import { dictating } from "../../ux/speech-recognition";
import { Copiar } from "../Copiar";
import Musica from "../Musica";
import { CARAS } from "../Piezas";
import { dicho as enSuIdioma, puesto, trae } from "../textos";
import Cuaderno from "./Cuaderno";
import { foto, Recorte } from "./fotos";
import TuPagina from "./Pagina";
import "./manga.css";

const laminasDe = (p: PasoManga) => [{ mano: p.mano, reto: true }, ...(p.calienta ? [{ mano: p.calienta, reto: false }] : [])];
const TODAS = TALLER.flatMap(laminasDe).sort((a, b) => Number(b.reto) - Number(a.reto));
const dichoMal = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");
type Vista = "camino" | "pagina" | "cuaderno" | PasoManga;
const Maya = ({ children }: { children: string }) => <div className="ac-gonzo mg-maya"><img src={CARAS.maya} alt="" /><div><b>Maya</b><p>{children}</p></div></div>;

export default function Taller({ yo, atras, maya, vineta = null, usada }: { /** Una imagen de la galería: se abre la página y se pone en la primera viñeta libre. */ vineta?: Blob | null; usada?: () => void; yo: string; atras: () => void; /** Lleva un texto al chat de Maya, sin mandarlo. */ maya: (texto: string) => void }) {
  const [v, setV] = useState<CaminoManga | null>(null), [mal, setMal] = useState(""), [ve, setVe] = useState<Vista>(vineta ? "pagina" : "camino"), [seguro, setSeguro] = useState(false), arriba = useRef<HTMLDivElement>(null);
  useEffect(() => { let vivo = true; Promise.all([leeManga(), trae("casa")]).then(([x]) => { if (vivo) setV(x); }, (e) => { if (vivo) setMal(dichoMal(e)); }); return () => { vivo = false; }; }, []);
  useEffect(() => { if (vineta) setVe("pagina"); }, [vineta]);
  const cambia = async (x: Parameters<typeof cambiaManga>[0]) => { setMal(""); try { const r = await cambiaManga(x); setV(r); return r; } catch (e) { setMal(dichoMal(e)); return null; } };
  const va = (x: Vista) => { setVe(x); setMal(""); setSeguro(false); arriba.current?.scrollIntoView({ block: "start" }); };
  const cabeza = <header className="mg-cabeza" ref={arriba}><button type="button" className="jg-accion" onClick={() => ve === "camino" ? atras() : va("camino")}><ArrowLeft size={17} aria-hidden="true" />{ve === "camino" ? txt("Todos los cursos", undefined, "juego") : txt("Taller de manga", undefined, "juego")}</button><Musica donde="chat" habla={() => dictating() || Boolean(window.speechSynthesis?.speaking)} /></header>;
  if (!v || !yo) return <div className="jg-hoja mg">{cabeza}<p className="jg-suave" role="status">{mal || txt("Un momento…", undefined, "juego")}</p></div>;
  const e = v.elegidas, pasos = puesto(TALLER), sigue = pasos.find((p) => !v.hechos.includes(p.id));
  if (typeof ve !== "string") { const i = pasos.findIndex((p) => p.id === ve.id), luego = pasos[i + 1]; return <div className="jg-hoja mg">{cabeza}<Paso key={ve.id} p={ve} n={i + 1} e={e} yo={yo} mal={mal} cambia={cambia} maya={maya} acaba={async () => { if (await cambia({ hecho: ve.id })) va(luego ?? "pagina"); }} /></div>; }
  if (ve === "pagina") return <div className="jg-hoja mg">{cabeza}<h2>{txt("Tu página", undefined, "juego")}</h2><TuPagina yo={yo} elegidas={e} maya={maya} vineta={vineta} {...(usada ? { usada } : {})} /></div>;
  if (ve === "cuaderno") return <div className="jg-hoja mg">{cabeza}<h2>{txt("Tu cuaderno", undefined, "juego")}</h2><p className="jg-suave">{txt("Dibuja lo que quieras o ponte una lámina debajo y cálcala. Calcar no es trampa: así se aprende.", undefined, "juego")}</p><Cuaderno yo={yo} laminas={puesto(TODAS)} /></div>;
  const cuento = historia(e, enSuIdioma);
  return (
    <div className="jg-hoja mg">
      {cabeza}
      {foto("portada") && <img className="mg-portada" src={foto("portada")} alt="" width={840} height={560} />}
      <h2>{txt("Crea tu manga", undefined, "juego")}</h2><p>{txt("Ocho prompts. En cada uno eliges, aprendes un truco y dibujas algo. Al final tienes una historia, una página y excusa para no ordenar el cuarto.", undefined, "juego")}</p>
      <span className="jg-avance" role="progressbar" aria-label={txt("Prompts hechos", undefined, "juego")} aria-valuemin={0} aria-valuemax={TALLER.length} aria-valuenow={v.hechos.length}><i style={{ width: `${v.hechos.length / TALLER.length * 100}%` }} /></span>
      <button type="button" className="jg-boton" onClick={() => va(sigue ?? "pagina")}><Play size={20} fill="currentColor" aria-hidden="true" />{!sigue ? txt("Ir a tu página", undefined, "juego") : v.hechos.length ? txt("Seguir con Maya", undefined, "juego") : txt("Empezar con Maya", undefined, "juego")}</button>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <div className="mg-atajos"><button type="button" className="jg-accion" onClick={() => va("pagina")}><LayoutPanelLeft size={17} aria-hidden="true" />{txt("Tu página", undefined, "juego")}</button><button type="button" className="jg-accion" onClick={() => va("cuaderno")}><PencilLine size={17} aria-hidden="true" />{txt("Tu cuaderno", undefined, "juego")}</button></div>
      <section><h2>{txt("Los ocho prompts", undefined, "juego")}</h2><ol className="mg-camino">{pasos.map((p, i) => { const hecho = v.hechos.includes(p.id); return <li key={p.id}><button type="button" aria-current={p === sigue ? "step" : undefined} data-hecho={hecho || undefined} onClick={() => va(p)}><span aria-hidden="true">{hecho ? <Check size={17} /> : i + 1}</span><div><b>{p.titulo}</b><small>{p.elige.map((x) => dicho(e, x.id, enSuIdioma)).filter(Boolean).join(" · ") || p.pieza}</small></div></button></li>; })}</ol></section>
      {cuento && <section><h2>{txt("Tu historia hasta ahora", undefined, "juego")}</h2><p className="mg-cuento">{cuento}</p><div className="mg-atajos"><Copiar texto={cuento}>{txt("Copiar la historia", undefined, "juego")}</Copiar><button type="button" className="jg-copia" onClick={() => maya(txt("Vamos a seguir con mi historia. ¿Qué me propones?", undefined, "juego"))}><Sparkles size={16} aria-hidden="true" />{txt("Contársela a Maya", undefined, "juego")}</button>
        <button type="button" className="jg-copia" onClick={() => { if (seguro) { setSeguro(false); void cambia({ otra: true }); } else setSeguro(true); }}>{seguro ? txt("¿Seguro? Se borra lo elegido", undefined, "juego") : txt("Empezar otra historia", undefined, "juego")}</button></div></section>}
    </div>
  );
}

function Paso({ p, n, e, yo, mal, cambia, maya, acaba }: { p: PasoManga; n: number; e: Elegidas; yo: string; mal: string; cambia: (x: Parameters<typeof cambiaManga>[0]) => Promise<CaminoManga | null>; maya: (texto: string) => void; acaba: () => Promise<void> }) {
  // Primero lo que se elige, luego el duelo, luego a mano y al final el prompt. Se vuelve por donde faltaba algo.
  const total = p.elige.length + 3, falta = p.elige.findIndex((x) => !dicho(e, x.id));
  const [fase, setFase] = useState(falta < 0 ? 0 : falta), [yendo, setYendo] = useState(false), cima = useRef<HTMLDivElement>(null), eleccion = p.elige[fase], k = fase - p.elige.length;
  const pasa = (x: number) => { setFase(x); cima.current?.scrollIntoView({ block: "start" }); };
  const listo = !eleccion || Boolean(dicho(e, eleccion.id));
  return (
    <div className="mg-paso" ref={cima}>
      <header><small>{txt("Prompt", undefined, "juego")}{" "}{n}{" "}{txt("de", undefined, "juego")}{" "}{TALLER.length} · {p.pieza}</small><h2>{p.titulo}</h2><span className="jg-avance" role="progressbar" aria-label={txt("Avance de este prompt", undefined, "juego")} aria-valuemin={0} aria-valuemax={total} aria-valuenow={fase + 1}><i style={{ width: `${(fase + 1) / total * 100}%` }} /></span></header>
      {eleccion && <Elige key={eleccion.id} x={eleccion} e={e} guion={fase === 0 ? p.dice : null} cambia={cambia} />}
      {k === 0 && <Duelo p={p} />}
      {k === 1 && <section className="mg-bloque"><h3>{txt("Ahora a mano", undefined, "juego")}</h3><p className="jg-suave">{p.calienta ? txt("Ve directo al reto o suelta la mano antes con algo corto. En papel o aquí debajo.", undefined, "juego") : txt("En papel o aquí debajo. Si hoy no te apetece, pasa y vuelve otro día.", undefined, "juego")}</p><Cuaderno yo={yo} laminas={laminasDe(p)} puesta={0} /></section>}
      {k === 2 && <Crece e={e} ultimo={n === TALLER.length} maya={maya} />}
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <footer className="mg-pie">
        {fase > 0 && <button type="button" className="jg-accion" onClick={() => pasa(fase - 1)}><ArrowLeft size={17} aria-hidden="true" />{txt("Atrás", undefined, "juego")}</button>}
        <button type="button" className="jg-boton" disabled={!listo || yendo} onClick={() => { if (k < 2) pasa(fase + 1); else { setYendo(true); void acaba().finally(() => setYendo(false)); } }}>{k < 2 ? txt("Seguir", undefined, "juego") : n === TALLER.length ? txt("Montar tu página", undefined, "juego") : txt("Siguiente prompt", undefined, "juego")}</button>
      </footer>
    </div>
  );
}

function Elige({ x, e, guion, cambia }: { x: Eleccion; e: Elegidas; guion: string | null; cambia: (x: Parameters<typeof cambiaManga>[0]) => Promise<CaminoManga | null> }) {
  const puesta = e[x.id], [pulsada, setPulsada] = useState<string | null>(null), op = pulsada ?? puesta?.op, elegida = x.opciones.find((o) => o.id === op);
  const [suya, setSuya] = useState(Boolean(puesta?.mia)), [texto, setTexto] = useState(puesta?.mia ?? ""), [decir, setDecir] = useState(""), conFotos = x.opciones.some((o) => o.foto && foto(o.foto.hoja));
  const elige = async (id: string) => { setPulsada(id); setSuya(false); setDecir(""); await cambia({ elige: { id: x.id, op: id } }); setPulsada(null); };
  const guarda = async () => { const r = await cambia({ elige: { id: x.id, mia: texto.trim() } }); if (r) setDecir(r.decir ?? txt("Eso no lo tenía en mi lista. Me lo apunto, y me da un poco de rabia.", undefined, "juego")); };
  return (
    <section className="mg-bloque">
      {guion && <Maya>{guion}</Maya>}
      <h3>{x.pregunta}</h3>
      <div className="mg-opciones" data-fotos={conFotos || undefined}>
        {x.opciones.map((o) => <button key={o.id} type="button" aria-pressed={!suya && op === o.id} onClick={() => void elige(o.id)}>{o.foto && conFotos && (foto(o.foto.hoja) ? <Recorte f={o.foto} /> : <span className="mg-sinfoto"><Sparkles size={26} aria-hidden="true" /></span>)}{x.id === "pagina" && <Mini id={o.id} />}<b>{o.texto}</b></button>)}
        {x.mia && <button type="button" className="mg-suya" aria-pressed={suya} onClick={() => { setSuya(true); setDecir(""); }}><b>{txt("La mía", undefined, "juego")}</b></button>}
      </div>
      {suya && <form className="mg-mia" onSubmit={(ev) => { ev.preventDefault(); if (texto.trim()) void guarda(); }}><textarea rows={2} maxLength={CABE_MIA} value={texto} placeholder={x.mia} aria-label={x.pregunta} onChange={(ev) => setTexto(ev.target.value)} /><button type="submit" className="jg-accion" disabled={!texto.trim() || texto.trim() === puesta?.mia}>{txt("Guardar la mía", undefined, "juego")}</button></form>}
      <div aria-live="polite">{suya ? decir && <Maya>{decir}</Maya> : elegida && <Maya>{elegida.dice}</Maya>}</div>
    </section>
  );
}
/** La plantilla en pequeñito, con el orden de lectura. */
function Mini({ id }: { id: string }) {
  return <svg className="mg-mini" viewBox="0 0 100 141" aria-hidden="true">{PAGINAS[id]!.map((v, i) => { const ps = v.puntos.map(([x, y]) => [x, y * 1.41] as const), m = [0, 1].map((k) => ps.reduce((s, q) => s + q[k]!, 0) / ps.length); return <g key={v.golpe}><polygon points={ps.map((q) => q.join()).join(" ")} /><text x={m[0]} y={m[1]! + 5}>{i + 1}</text></g>; })}</svg>;
}

function Duelo({ p }: { p: PasoManga }) {
  const [cual, setCual] = useState<number | null>(null), d = p.duelo, x = cual === null ? null : d.prompts[cual]!;
  return (
    <section className="mg-bloque">
      <small className="mg-lema">{txt("Duelo de prompts", undefined, "juego")}</small><h3>{d.pregunta}</h3>
      <div className="ac-opciones">{d.prompts.map((q, i) => <button key={q.texto} type="button" aria-pressed={cual === i} data-bien={cual === i ? Boolean(q.bien) : undefined} onClick={() => setCual(i)}>{q.texto}</button>)}</div>
      <div aria-live="polite">{x && <Maya>{x.dice}</Maya>}{x?.bien && <p className="mg-truco"><b>{txt("El truco", undefined, "juego")}</b>{d.truco}</p>}{x && !x.bien && <p className="jg-suave">{txt("Prueba con otro.", undefined, "juego")}</p>}</div>
    </section>
  );
}

const GOLPES: Golpe[] = ["empieza", "lio", "giro", "final"];
function Crece({ e, ultimo, maya }: { e: Elegidas; ultimo: boolean; maya: (texto: string) => void }) {
  const [golpe, setGolpe] = useState<Golpe>("giro"), entero = prompt(e, golpe, enSuIdioma);
  return (
    <section className="mg-bloque">
      <small className="mg-lema">{txt("Tu prompt", undefined, "juego")}</small><h3>{ultimo ? txt("Ya está entero", undefined, "juego") : txt("Mira cómo crece", undefined, "juego")}</h3>
      {ultimo && <><p className="jg-suave">{txt("Hay uno para cada parte de tu historia. Elige cuál dibuja Maya primero.", undefined, "juego")}</p><div className="jg-tipos" role="group" aria-label={txt("Qué viñeta", undefined, "juego")}>{GOLPES.map((g) => <button key={g} type="button" aria-pressed={golpe === g} onClick={() => setGolpe(g)}>{enSuIdioma(NOMBRE_GOLPE[g])}</button>)}</div></>}
      <dl className="mg-prompt">{piezas(e, golpe, enSuIdioma).map((x) => <div key={x.pieza} data-falta={!x.texto || undefined}><dt>{x.pieza}</dt><dd>{x.texto || txt("Llega en los siguientes", undefined, "juego")}</dd></div>)}</dl>
      <div className="mg-atajos"><button type="button" className="jg-accion" onClick={() => maya(entero)}><Sparkles size={17} aria-hidden="true" />{ultimo ? txt("Que lo dibuje Maya", undefined, "juego") : txt("Probarlo ya con Maya", undefined, "juego")}</button><Copiar texto={entero}>{txt("Copiar el prompt", undefined, "juego")}</Copiar></div>
      <p className="jg-suave">{txt("Se abre su chat con el prompt escrito. Léelo, cambia lo que quieras y envíalo tú. Hay ocho dibujos al día entre Maya y Gonzo.", undefined, "juego")}</p>
    </section>
  );
}
