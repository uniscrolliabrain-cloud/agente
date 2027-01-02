// CURSO_DJ_V1 - el curso en la mesa: Gonzo o Maya en pequeñito, la hoja con las ocho partes y la línea de la clase, que cuenta, enseña y mide.
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { Check, Disc3, GraduationCap, Hand, Library, LoaderCircle, Mic, RotateCcw, Send, Square, X } from "lucide-react";
import { CLASES, CURSO_DJ, sigueClase, type Clase } from "./curso-textos";
import { ordenes } from "../../../../packages/domain/src/dj/ordenes";
import { guardaDj, hablaDj, leeDj, type Quien } from "../api/juego";
import { RETRATOS } from "../juego/caras";
import { CaraViva } from "../juego/CaraViva";
import { mideReto } from "./clases";
import type { Nota } from "./coach";
import { duerme, mesaDicha, monta, mueve } from "./manos";
import { Profe } from "./profe";
import type { SesionDJ } from "./sesion";

export const NOMBRE: Record<Quien, string> = { gonzo: "Gonzo", maya: "Maya" };
const FOTOS = import.meta.glob<{ default: string }>("./img/*.webp", { eager: true, query: "?url" }), foto = (id: string) => FOTOS[`./img/${id}.webp`]?.default;
const EN_CASA = "agntia.dj.curso";
interface Llevo { hechas: string[]; profe: Quien }
const local = (): Llevo => { try { const x = JSON.parse(localStorage.getItem(EN_CASA) ?? "{}") as Partial<Llevo>; return { hechas: Array.isArray(x.hechas) ? x.hechas.filter((y) => CLASES.some((k) => k.id === y)) : [], profe: x.profe === "maya" ? "maya" : "gonzo" }; } catch { return { hechas: [], profe: "gonzo" }; } };
/** Lo hecho se guarda en la cuenta. Fuera de El Mundo, o sin conexión, en este aparato. */
export function useCurso() {
  const [llevo, setLlevo] = useState<Llevo>({ hechas: [], profe: "gonzo" }), servidor = useRef(false);
  useEffect(() => { let vivo = true; leeDj().then((x) => { if (vivo) { servidor.current = true; setLlevo({ hechas: x.hechas, profe: x.profe }); } }, () => { if (vivo) setLlevo(local()); }); return () => { vivo = false; }; }, []);
  const guarda = (x: { hecha?: string; profe?: Quien }) => setLlevo((v) => { const y = { hechas: x.hecha ? [...new Set([...v.hechas, x.hecha])] : v.hechas, profe: x.profe ?? v.profe }; if (servidor.current) void guardaDj(x).catch(() => undefined); else try { localStorage.setItem(EN_CASA, JSON.stringify(y)); } catch { /* solo se olvida al salir */ } return y; });
  return { ...llevo, guarda };
}
export function useProfe(s: SesionDJ) { const [p, setP] = useState<Profe | null>(null); useEffect(() => { const x = new Profe(s); setP(x); return () => x.cierra(); }, [s]); return p; }

/** Como en una videollamada, pero en pequeñito: su cara, y un botón para hablarle. */
export function Pequeno({ s, profe, quien, clase, dice, fuera }: { s: SesionDJ; profe: Profe; quien: Quien; clase: string | null; /** Lo que contesta, para que se lea. */ dice: (t: string) => void; fuera: () => void }) {
  const [estado, setEstado] = useState<"quieto" | "abre" | "oye" | "piensa">("quieto"), [escribe, setEscribe] = useState(false), [texto, setTexto] = useState(""), dichos = useRef<{ de: string; texto: string }[]>([]), corte = useRef<AbortController | null>(null), manda = useRef<() => void>(() => undefined), claseRef = useRef(clase); claseRef.current = clase;
  useEffect(() => () => corte.current?.abort(), []); useEffect(() => { corte.current?.abort(); setEstado("quieto"); dichos.current = []; }, [clase, quien]);
  const pregunta = async (dicho: string) => {
    const c = corte.current = new AbortController(); setEstado("piensa");
    try { const r = await hablaDj({ quien, dicho, antes: dichos.current.slice(-8), ...(claseRef.current ? { clase: claseRef.current } : {}), mesa: mesaDicha(s) }, c.signal); if (c.signal.aborted) return; dichos.current = [...dichos.current, { de: "Quien aprende", texto: dicho }, { de: NOMBRE[quien], texto: r.decir.slice(0, 600) }].slice(-8); dice(r.decir); setEstado("quieto"); await Promise.all([profe.di(quien, r.decir), mueve(s, r.hace, c.signal)]); }
    catch (e) { if (!c.signal.aborted) { setEstado("quieto"); dice(e instanceof Error && e.message ? e.message : txt("Ahora no puedo contestarte.")); } }
  };
  const micro = async () => {
    if (estado === "oye") { const c = corte.current = new AbortController(); setEstado("piensa"); try { const t = await profe.entiende(c.signal); if (c.signal.aborted) return; if (!/[\p{L}\p{N}]/u.test(t)) { setEstado("quieto"); dice(txt("No te he oído. Toca, habla y vuelve a tocar.")); return; } await pregunta(t); } catch { if (!c.signal.aborted) { setEstado("quieto"); dice(txt("No te he entendido. Prueba otra vez o escríbeme.")); setEscribe(true); } } return; }
    corte.current?.abort(); if (s.mesa.ctx.state !== "running") void s.mesa.ctx.resume(); setEstado("abre"); try { await profe.oye(() => manda.current()); setEstado("oye"); } catch { setEstado("quieto"); setEscribe(true); dice(txt("No tengo permiso para oírte. Escríbeme.")); }
  };
  manda.current = () => void micro(); const { foto: cara, rasgos } = RETRATOS[quien]!, n = NOMBRE[quien];
  return <aside className="dj-profe" data-estado={estado} aria-label={txt("{n}, tu profe", { n })}><div className="dj-cara"><CaraViva key={quien} foto={cara} rasgos={rasgos} nombre={n} onda={(papel) => profe.onda(papel)}/></div>
    <button type="button" className="dj-fuera" aria-label={txt("Que se vaya {n}", { n })} onClick={fuera}><X size={14}/></button>
    <button type="button" className="dj-micro" aria-label={estado === "oye" ? txt("Ya está, contéstame") : txt("Hablar con {n}", { n })} aria-pressed={estado === "oye"} disabled={estado === "piensa" || estado === "abre"} onClick={() => void micro()}>{estado === "piensa" || estado === "abre" ? <LoaderCircle size={17} className="dj-gira"/> : estado === "oye" ? <Square size={14} fill="currentColor"/> : <Mic size={17}/>}<span>{estado === "oye" ? txt("Listo") : estado === "piensa" ? txt("Piensa") : n}</span></button>
    {escribe && <form className="dj-escribe" onSubmit={(e) => { e.preventDefault(); const t = texto.trim(); if (t && estado === "quieto") { setTexto(""); void pregunta(t); } }}><input value={texto} maxLength={600} autoFocus placeholder={txt("Escribe a {n}", { n })} aria-label={txt("Escribe a {n}", { n })} onChange={(e) => setTexto(e.target.value)}/><button type="submit" aria-label={txt("Enviar")}><Send size={16}/></button><button type="button" aria-label={txt("Cerrar")} onClick={() => setEscribe(false)}><X size={16}/></button></form>}
  </aside>;
}

export function Curso({ hechas, quien, elige, cambia, ensena, cierra }: { hechas: readonly string[]; quien: Quien; elige: (clase: string) => void; cambia: (q: Quien) => void; ensena: () => void; cierra: () => void }) {
  const sigue = sigueClase(hechas), portada = foto("portada");
  return <section className="dj-hoja dj-curso" aria-label={txt("Curso de DJ")}><header><h2>{txt("Aprende DJ")}</h2><button type="button" aria-label={txt("Cerrar")} onClick={cierra}><X size={20}/></button></header>
    {portada && <img className="dj-portada" src={portada} alt="" width={840} height={560}/>}
    <p>{txt("Desde cero hasta tu primera sesión.")}{" "}{NOMBRE[quien]}{" "}{txt("te lo cuenta, te lo enseña en la mesa y luego te toca.")}{" "}{hechas.length > 0 && txt("Llevas {length} de {lengthb}.", { length: hechas.length, lengthb: CLASES.length })}</p>
    <div className="dj-quien" role="group" aria-label={txt("Quién te enseña")}>{(["gonzo", "maya"] as const).map((q) => <button key={q} type="button" aria-pressed={q === quien} onClick={() => cambia(q)}><img src={RETRATOS[q]!.foto} alt=""/>{txt("Con")}{" "}{NOMBRE[q]}</button>)}</div>
    <div className="dj-empieza"><button type="button" className="dj-gordo" onClick={() => elige((sigue ?? CLASES[0]!).id)}><GraduationCap size={18}/>{!sigue ? txt("Repasar desde el principio") : hechas.length ? txt("Seguir: {titulo}", { titulo: sigue.titulo }) : txt("Empezar desde cero")}</button><button type="button" className="dj-gordo" data-flojo onClick={ensena}><Disc3 size={18}/>{txt("Ver pinchar al DJ")}</button></div>
    {CURSO_DJ.map((p, i) => <section key={p.id} className="dj-parte"><h3>{i + 1}. {p.titulo}</h3><p>{p.lema}</p><ol>{p.clases.map((k) => <li key={k.id}><button type="button" data-ahora={k.id === sigue?.id || undefined} onClick={() => elige(k.id)}>{foto(k.id) && <img src={foto(k.id)} alt="" loading="lazy" width={720} height={480}/>}<b>{k.titulo}</b><small>{k.haz}</small>{hechas.includes(k.id) && <em><Check size={13} aria-hidden="true"/>{txt("Hecha")}</em>}</button></li>)}</ol></section>)}
  </section>;
}

type Fase = "cuenta" | "ensena" | "prepara" | "haces" | "hecha";
/** Una clase: lo cuenta, lo enseña si se lo pides y mide lo que haces. */
export function LineaClase({ s, clase: k, profe, quien, respuesta, hecha, sigue, sale, musica }: { s: SesionDJ; clase: Clase; profe: Profe; quien: Quien; respuesta: string; hecha: () => void; sigue: (id: string) => void; sale: () => void; musica: () => void }) {
  const [fase, setFase] = useState<Fase>("cuenta"), [nota, setNota] = useState<Nota>({ dice: k.dice, va: 0 }), corte = useRef(new AbortController()), alHacer = useRef(hecha); alHacer.current = hecha;
  const otra = CLASES[CLASES.indexOf(k) + 1], i = CLASES.indexOf(k), nuevo = () => { corte.current.abort(); corte.current = new AbortController(); return corte.current.signal; };
  useEffect(() => { const c = corte.current = new AbortController(); void profe.di(quien, k.dice); return () => { c.abort(); corte.current.abort(); profe.calla(); }; }, [k, profe, quien]);
  const ensena = async () => { const g = nuevo(); setFase("ensena"); setNota({ dice: k.mientras, va: 0 }); try { await monta(s, k.monta.filter((x) => x === "iguala" || x === "clara" || x === "sinBucle"), g); if (g.aborted) return; await Promise.all([profe.di(quien, k.mientras), mueve(s, ordenes(k.ensena), g)]); await duerme(300, g); if (!g.aborted) { setFase("cuenta"); setNota({ dice: txt("Ahora tú. {haz}", { haz: k.haz }), va: 0 }); } } catch (e) { if (!g.aborted) { setFase("cuenta"); setNota({ dice: e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez."), va: 0 }); } } };
  const practica = async () => { const g = nuevo(); profe.calla(); setFase("prepara"); setNota({ dice: k.haz, va: 0 }); try { await monta(s, k.monta, g); if (!g.aborted) setFase("haces"); } catch (e) { if (!g.aborted) { setFase("cuenta"); setNota({ dice: e instanceof Error ? e.message : txt("No he podido preparar la mesa."), va: 0 }); } } };
  useEffect(() => {
    if (fase !== "haces") return; const mide = mideReto(k.reto)(), desde = performance.now(); let dicha = false;
    const t = window.setInterval(() => { const x = mide({ e: s.mesa.estado, a: s.mesa.donde("a"), b: s.mesa.donde("b"), t: performance.now() / 1000 }); if (x.hecho) { window.clearInterval(t); setNota(x); setFase("hecha"); alHacer.current(); void profe.di(quien, x.dice); return; }
      setNota((y) => y.dice === x.dice && Math.abs(y.va - x.va) < 0.02 ? y : x); if (!dicha && performance.now() - desde > 45_000) { dicha = true; void profe.di(quien, k.pista); } }, 90); return () => window.clearInterval(t);
  }, [fase, k, s, profe, quien]);
  return <div className="dj-linea" data-clase data-fase={fase} data-hecho={nota.hecho || undefined} role="status"><p>{!respuesta && <b>{i + 1}. {k.titulo}</b>} {respuesta || nota.dice}</p>
    {fase === "haces" && k.reto === "pega" && <button type="button" onClick={musica}><span><Library size={15}/>{txt("Música")}</span></button>}
    {fase === "cuenta" && <><button type="button" data-flojo onClick={() => void ensena()}>{txt("Enséñame")}</button><button type="button" onClick={() => void practica()}><span><Hand size={15}/>{txt("Me toca")}</span></button></>}
    {fase === "ensena" && <button type="button" onClick={() => void practica()}><span><Hand size={15}/>{txt("Me toca")}</span></button>}
    {fase === "prepara" && <LoaderCircle size={18} className="dj-gira"/>}
    {fase === "haces" && <button type="button" aria-label={txt("Volver a empezar")} onClick={() => void practica()}><RotateCcw size={16}/></button>}
    {fase === "hecha" && (otra ? <button type="button" onClick={() => sigue(otra.id)}>{txt("Siguiente")}</button> : <button type="button" onClick={sale}>{txt("Curso acabado")}</button>)}
    <button type="button" aria-label={txt("Dejar la clase")} onClick={sale}><X size={16}/></button><i style={{ width: `${Math.round(nota.va * 100)}%` }}/></div>;
}
