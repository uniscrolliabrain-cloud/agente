// Los cursos de Gonzo: la portada de cada juego, su camino de módulos y pasitos, y la tira del curso abierto encima del chat.
//
// CURSOS_JUEGO_V1 - cada persona lleva su camino. Gonzo solo recibe el pasito de ahora; «Logrado» abre el siguiente.
import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowLeft, Check, Play, X } from "lucide-react";
import portadaManga from "./img/manga/portada.webp";
import pinchar from "../dj/img/portada.webp";
import { leeCurso, leeCursos, mueveCurso, type Curso, type CursoActivo, type CursoEnLista, type Cursos as Lista } from "../api/juego";

const TallerManga = lazy(() => import("./manga/Taller"));
const PORTADAS = import.meta.glob<{ default: string }>("./img/cursos/*.webp", { eager: true, query: "?url" });
export const portada = (slug: string) => PORTADAS[`./img/cursos/${slug}.webp`]?.default;
const dicho = (e: unknown) => e instanceof Error ? e.message : "No ha salido. Prueba otra vez.";
const alto = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const Avance = ({ hechos, total }: { hechos: number; total: number }) => <span className="jg-avance" role="progressbar" aria-label="Pasitos logrados" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechos}><i style={{ width: `${hechos / total * 100}%` }} /></span>;

const comoVa = (c: CursoEnLista, abierto: boolean) => c.hechos === c.total ? "Acabado" : c.hechos ? `${c.hechos} de ${c.total} pasitos` : abierto ? "Abierto" : c.lema;

/** PORTADA_MURO_V1 - un curso en grande, para la portada. */
export function TarjetaCurso({ c, abierto, abrir }: { c: CursoEnLista; abierto: boolean; abrir: () => void }) {
  return (
    <button type="button" className="jg-tarjeta" onClick={abrir}>
      <img src={portada(c.slug)} alt="" loading="lazy" width={840} height={560} />
      <span><em>{abierto ? "SIGUES AQUÍ" : `CURSO ${c.n}`}</em><b>{c.titulo}</b><small>{comoVa(c, abierto)}</small></span>
      {c.hechos > 0 && <Avance hechos={c.hechos} total={c.total} />}
    </button>);
}

export default function Cursos({ abre = null, hablar, maya, dj, yo }: { /** Abre la mesa con el curso de DJ. */ dj: () => void; /** Entrar directo en uno. */ abre?: number | "manga" | null; hablar: (texto: string) => void; /** Lleva un texto al chat de Maya. */ maya: (texto: string) => void; yo: string }) {
  const [lista, setLista] = useState<Lista | null>(null), [n, setN] = useState<number | "manga" | null>(abre), [mal, setMal] = useState("");
  useEffect(() => { if (n !== null) return; let vivo = true; leeCursos().then((l) => { if (vivo) { setLista(l); setMal(""); } }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, [n]);
  if (n === "manga") return <Suspense fallback={<p className="jg-suave" role="status">Un momento…</p>}><TallerManga yo={yo} atras={() => setN(null)} maya={maya} /></Suspense>;
  if (n !== null) return <Uno key={n} n={n} atras={() => setN(null)} hablar={hablar} />;
  if (mal) return <p className="jg-fallo" role="alert">{mal}</p>;
  if (!lista) return <p className="jg-suave" role="status">Un momento…</p>;
  return (
    <div className="jg-hoja jg-cursos">
      <p>Elige un juego. Lo construyes tú, y Gonzo te lleva pasito a pasito.</p>
      <ul>{lista.cursos.map((c) => <li key={c.n}><button type="button" onClick={() => setN(c.n)}>
        <img src={portada(c.slug)} alt="" loading="lazy" width={840} height={560} />
        <b>{c.n}. {c.titulo}</b><small>{comoVa(c, lista.activo?.n === c.n)}</small>
        {c.hechos > 0 && <Avance hechos={c.hechos} total={c.total} />}
      </button></li>)}
        <li><button type="button" onClick={dj}><img src={pinchar} alt="" loading="lazy" width={840} height={560} /><b>Aprende a pinchar</b><small>Curso de DJ desde cero, en la mesa</small></button></li>
        <li><button type="button" onClick={() => setN("manga")}><img src={portadaManga} alt="" loading="lazy" width={840} height={560} /><b>Crea tu manga</b><small>Con Maya: ocho prompts, dibujar a mano y tu página</small></button></li></ul>
    </div>
  );
}

function Uno({ n, atras, hablar }: { n: number; atras: () => void; hablar: (texto: string) => void }) {
  const [c, setC] = useState<Curso | null>(null), [mal, setMal] = useState(""), [yendo, setYendo] = useState(false);
  useEffect(() => { let vivo = true; leeCurso(n).then((x) => { if (vivo) setC(x); }, (e) => { if (vivo) setMal(dicho(e)); }); return () => { vivo = false; }; }, [n]);
  const mueve = async (hechos?: number) => {
    setYendo(true); setMal("");
    try { await mueveCurso(n, hechos); if (hechos !== undefined) setC((x) => x && { ...x, hechos }); return true; } catch (e) { setMal(dicho(e)); return false; } finally { setYendo(false); }
  };
  const volver = <button type="button" className="jg-accion jg-volver" onClick={atras}><ArrowLeft size={17} aria-hidden="true" />Todos los cursos</button>;
  if (!c) return <div className="jg-hoja">{volver}{mal ? <p className="jg-fallo" role="alert">{mal}</p> : <p className="jg-suave" role="status">Un momento…</p>}</div>;
  const empieza = async () => { if (await mueve()) hablar(c.hechos === c.total ? `He acabado el curso «${c.titulo}». ¿Qué me llevo para mi juego?` : c.hechos ? `Seguimos con el curso «${c.titulo}». ¿Por dónde íbamos?` : `Quiero hacer el curso «${c.titulo}». ¿Por dónde empezamos?`); };
  let cuenta = -1;
  return (
    <div className="jg-hoja jg-curso">
      {volver}
      <img src={portada(c.slug)} alt="" width={840} height={560} />
      <h2>{c.n}. {c.titulo}</h2><p>{c.lema}</p>
      <Avance hechos={c.hechos} total={c.total} />
      <button type="button" className="jg-boton" disabled={yendo} onClick={() => void empieza()}><Play size={20} fill="currentColor" aria-hidden="true" />{c.hechos === c.total ? "Contárselo a Gonzo" : c.hechos ? "Seguir con Gonzo" : "Empezar con Gonzo"}</button>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <section><h2>El camino</h2>{c.modulos.map((m, i) => <div key={m.titulo} className="jg-modulo"><h3>Módulo {i + 1}: {m.titulo}</h3><ol>{m.pasos.map((p) => {
        const k = ++cuenta, estado = k < c.hechos ? "hecho" : k === c.hechos ? "ahora" : "luego";
        return <li key={p.titulo} data-estado={estado} aria-current={estado === "ahora" ? "step" : undefined}>
          <span aria-hidden="true">{estado === "hecho" ? <Check size={16} /> : k + 1}</span>
          <div><b>{p.titulo}</b>{estado === "ahora" && <><p>{alto(p.hace)}.</p><p>Logrado cuando {p.logrado}.</p><button type="button" className="jg-accion" disabled={yendo} onClick={() => void mueve(k + 1)}><Check size={17} aria-hidden="true" />Logrado</button></>}
            {k === c.hechos - 1 && <button type="button" className="jg-deshacer" disabled={yendo} onClick={() => void mueve(k)}>Deshacer</button>}</div></li>;
      })}</ol></div>)}</section>
      <section><h2>Reglas para empezar</h2><p className="jg-suave">Puedes cambiarlas.</p><ul className="jg-puntos">{c.reglas.map((r) => <li key={r}>{r}</li>)}</ul></section>
      <section><h2>El rack</h2><p className="jg-suave">Lo que subes y bajas para que el juego sea tuyo.</p><ul className="jg-rack">{c.rack.map(([sub, ...x]) => <li key={sub}><b>{sub}</b><span>{x.slice(0, 3).map((v) => <em key={v}>{v}</em>)}</span></li>)}</ul></section>
      {c.aprende && <section className="jg-falta"><h2>Solo lo ve quien dirige</h2><p>Al acabar sabe {c.aprende}</p></section>}
    </div>
  );
}

/** Encima del chat de Gonzo: en qué pasito se está. Sin curso abierto no sale nada. */
export function TiraCurso() {
  const [a, setA] = useState<CursoActivo | null>(null), [mal, setMal] = useState(""), [yendo, setYendo] = useState(false);
  useEffect(() => { let vivo = true; leeCursos().then((l) => { if (vivo) setA(l.activo); }, () => undefined); return () => { vivo = false; }; }, []);
  if (!a) return null;
  const mueve = async (activo: number | null, hechos?: number) => { setYendo(true); setMal(""); try { setA((await mueveCurso(activo, hechos)).activo); } catch (e) { setMal(dicho(e)); } finally { setYendo(false); } };
  return (
    <section className="jg-tira" aria-label="Curso abierto">
      <div><b>{a.titulo}</b><small role="status">{mal || (a.pasito ? `Módulo ${a.modulo}, pasito ${a.paso}: ${a.pasito}` : "Curso acabado")}</small></div>
      {a.pasito && <button type="button" className="jg-accion" disabled={yendo} onClick={() => void mueve(a.n, a.hechos + 1)}><Check size={17} aria-hidden="true" />Logrado</button>}
      <button type="button" className="jg-icono" aria-label="Salir del curso" title="Salir del curso" disabled={yendo} onClick={() => void mueve(null)}><X size={18} /></button>
      <Avance hechos={a.hechos} total={a.total} />
    </section>
  );
}
