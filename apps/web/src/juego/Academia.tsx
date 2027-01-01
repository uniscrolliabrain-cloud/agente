// La Academia: las escuelas (Luau con Gonzo, las materias con Maya), el mapa de mundos, la clase con ejercicios y el resumen de fin.
// LUAU_ACADEMIA_V1 - una pregunta por pantalla; el servidor corrige, da el XP y guarda el avance.
import { txt } from "../i18n";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, Blocks, BookOpen, Check, CodeXml, Flame, Folder, GitBranch, Lightbulb, Lock, MessageCircleMore, Play, Repeat, Rocket, Shield, Star, Table, Trophy, Users, Wrench, type LucideIcon } from "lucide-react";
import { abreAcademia, leeAcademia, respondeAcademia, type Academia as Vista, type EscuelaAcademia, type EstadoAcademia, type FinAcademia, type InsigniaAcademia, type MundoAcademia, type Quien, type RespuestaAcademia, type SesionAcademia } from "../api/juego";
import { CARAS } from "./Piezas";

const PORTADAS = import.meta.glob<{ default: string }>("./img/academia/*.webp", { eager: true, query: "?url" });
const portada = (mundo: string) => PORTADAS[`./img/academia/${mundo}.webp`]?.default;
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");
const ESTADO: Record<EstadoAcademia, string> = { introducida: txt("Empezando", undefined, "juego"), practicando: txt("Practicando", undefined, "juego"), consolidando: txt("Consolidando", undefined, "juego"), dominada: txt("Dominada", undefined, "juego"), necesita_repaso: txt("Para repasar", undefined, "juego") };
const NODO: Record<Vista["mundos"][number]["nodos"][number]["estado"], string> = { hecho: txt("hecho", undefined, "juego"), ahora: txt("ahora", undefined, "juego"), disponible: txt("disponible", undefined, "juego"), bloqueado: txt("bloqueado", undefined, "juego") };

/** PORTADA_MURO_V1 - un mundo en grande, para la portada del espacio. */
export function TarjetaMundo({ m, sigue, abrir }: { m: MundoAcademia; sigue: boolean; abrir: () => void }) {
  return (
    <button type="button" className="jg-tarjeta" onClick={abrir}>
      <img src={portada(m.id)} alt="" loading="lazy" width={840} height={560} />
      <span><em>{m.pronto ? txt("LUAU ACADEMY · PRÓXIMAMENTE", undefined, "juego") : sigue ? txt("LUAU ACADEMY · SIGUES AQUÍ", undefined, "juego") : txt("LUAU ACADEMY · MUNDO {n}", { n: m.n }, "juego")}</em><b>{m.titulo}</b><small>{m.hechos === 0 ? m.lema : m.hechos === m.total ? txt("Acabado", undefined, "juego") : txt("{hechos} de {total} lecciones", { hechos: m.hechos, total: m.total }, "juego")}</small></span>
      {m.hechos > 0 && <span className="jg-avance" role="progressbar" aria-label={txt("Lecciones hechas", undefined, "juego")} aria-valuemin={0} aria-valuemax={m.total} aria-valuenow={m.hechos}><i style={{ width: `${m.hechos / m.total * 100}%` }} /></span>}
    </button>);
}

const ICONO_MUNDO: Record<string, LucideIcon> = {
  code: CodeXml, print: MessageCircleMore, calc: Star, box: BookOpen, split: GitBranch, repeat: Repeat, function: CodeXml,
  table: Table, blocks: Blocks, wrench: Wrench, users: Users, folder: Folder, shield: Shield, rocket: Rocket,
};
function IconoMundo({ nombre }: { nombre: string }) {
  const Icono = ICONO_MUNDO[nombre] ?? BookOpen;
  return <Icono size={22} aria-hidden="true" />;
}

const ULTIMA = "agntia.juego.escuela";
const ultima = () => { try { return localStorage.getItem(ULTIMA) ?? "luau"; } catch { return "luau"; } };
/** `abre`: un mundo de Luau, o «escuela» o «escuela/mundo» para las demás. */
export default function Academia({ abre = null, hablar }: { abre?: string | null; hablar: (texto: string, quien: Quien) => void }) {
  const [pide, mundoPedido = null] = !abre ? [null] : abre.includes("/") ? abre.split("/") : /^m\d+$/.test(abre) ? ["luau", abre] : [abre];
  const [escuela, setEscuela] = useState(() => pide ?? ultima());
  const cambia = (id: string) => { setEscuela(id); try { localStorage.setItem(ULTIMA, id); } catch { /* solo se olvida la pestaña */ } };
  return <Escuela key={escuela} escuela={escuela} mundo={escuela === pide ? mundoPedido : null} cambia={cambia} hablar={hablar} />;
}

function Pestanas({ escuelas, puesta, cambia }: { escuelas: EscuelaAcademia[]; puesta: string; cambia: (id: string) => void }) {
  return <div className="ac-escuelas" role="group" aria-label={txt("Qué quieres aprender", undefined, "juego")}>{escuelas.map((e) => <button key={e.id} type="button" aria-pressed={e.id === puesta} onClick={() => { if (e.id !== puesta) cambia(e.id); }}><img src={CARAS[e.profe]} alt="" />{e.nombre}</button>)}</div>;
}

function Escuela({ escuela, mundo, cambia, hablar }: { escuela: string; /** Entrar con este mundo delante. */ mundo: string | null; cambia: (id: string) => void; hablar: (texto: string, quien: Quien) => void }) {
  const [vista, setVista] = useState<Vista | null>(null), [mal, setMal] = useState(""), [yendo, setYendo] = useState(false), [fin, setFin] = useState<FinAcademia | null>(null), [detalle, setDetalle] = useState<string | null>(null);
  // Tocar en el muro otro mundo distinto del de la clase abierta enseña el mapa; la clase queda en pausa.
  useEffect(() => { let vivo = true; leeAcademia(escuela).then((v) => { if (vivo) { setVista(mundo && v.sesion?.mundo !== mundo ? { ...v, sesion: null } : v); setMal(""); } }, (e) => { if (!vivo) return; if (escuela !== "luau" && !mundo) cambia("luau"); else setMal(dicho(e)); }); return () => { vivo = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Al venir del muro, el mapa se abre por el mundo que se ha tocado, una sola vez.
  const mapa = useRef<HTMLOListElement>(null), visto = useRef(false), cargado = Boolean(vista);
  useEffect(() => { if (!cargado || !mundo || visto.current) return; visto.current = true; mapa.current?.querySelector(`[data-mundo="${mundo}"]`)?.scrollIntoView({ block: "start" }); }, [cargado, mundo]);
  const abre = async (nodo: string) => {
    setYendo(true); setMal("");
    try { setFin(null); setVista(await abreAcademia(escuela, nodo)); } catch (e) { setMal(dicho(e)); } finally { setYendo(false); }
  };
  if (!vista) return <div className="ac"><p className="jg-suave" role="status">{mal || txt("Un momento…", undefined, "juego")}</p></div>;
  if (!fin && vista.sesion) return (
    <div key="clase" className="ac">
      <Clase key={vista.sesion.ejercicio.id} escuela={vista.escuela} sesion={vista.sesion} mundoN={vista.mundos.find((m) => m.id === vista.sesion!.mundo)?.n ?? 0} yendo={yendo} mal={mal} hablar={(t) => hablar(t, vista.escuela.profe)}
        alPausar={() => { setMal(""); setVista((v) => v && { ...v, sesion: null }); }}
        responde={async (respuesta, pista) => { setYendo(true); setMal(""); try { return await respondeAcademia(escuela, vista.sesion!.ejercicio.id, respuesta, pista); } catch (e) { setMal(dicho(e)); return null; } finally { setYendo(false); } }}
        alSeguir={(r) => { setVista(r.vista); if (r.fin) setFin(r.fin); }} />
    </div>
  );
  if (fin) return <div key="fin" className="ac"><Fin fin={fin} yendo={yendo} alSeguir={() => fin.siguiente ? void abre(fin.siguiente.id) : setFin(null)} alMapa={() => setFin(null)} /></div>;
  const ganadas = vista.insignias.filter((i) => i.ganada).length, conDatos = vista.competencias.filter((c) => c.intentos > 0);
  return (
    <div key="mapa" className="ac">
      <Pestanas escuelas={vista.escuelas} puesta={escuela} cambia={cambia} />
      <header className="ac-cabeza">
        <div><h2>{txt("Tu camino", undefined, "juego")}</h2><p>{vista.escuela.lema}</p></div>
        <div className="ac-datos" aria-label={txt("Tu progreso", undefined, "juego")}>
          <span><Star size={15} aria-hidden="true" /><b>{vista.xp}</b><small>XP</small></span>
          <span data-apagada={vista.racha === 0 || undefined}><Flame size={15} aria-hidden="true" /><b>{vista.racha}</b><small>{txt("racha", undefined, "juego")}</small></span>
          <span><Trophy size={15} aria-hidden="true" /><b>{ganadas}</b><small>{txt("insignias", undefined, "juego")}</small></span>
        </div>
      </header>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <ol className="ac-mundos" ref={mapa}>
        {vista.mundos.map((m) => (
          <li key={m.id} className="ac-mundo" data-mundo={m.id} data-pronto={m.pronto || undefined} style={{ "--ac-color": m.color } as CSSProperties}>
            {portada(m.id) && <img className="ac-portada" src={portada(m.id)} alt="" loading="lazy" width={840} height={560} />}
            <header>
              <span className="ac-mundo-icono"><IconoMundo nombre={m.icono} /></span>
              <div><small>{txt("Mundo {n}", { n: m.n }, "juego")}</small><h3>{m.titulo}</h3><p>{m.lema}</p></div>
              {m.total > 0 && <em>{m.hechos}/{m.total}</em>}
            </header>
            {m.total > 0 && <span className="jg-avance" role="progressbar" aria-label={txt("Avance del Mundo {n}", { n: m.n }, "juego")} aria-valuemin={0} aria-valuemax={m.total} aria-valuenow={m.hechos}><i style={{ width: `${m.hechos / m.total * 100}%` }} /></span>}
            <ol className="ac-camino">
              {m.nodos.map((n, i) => {
                const seAbre = n.estado === "ahora" || n.estado === "disponible" || n.estado === "hecho";
                return <li key={n.id} data-lado={i % 2 ? "derecha" : "izquierda"} data-estado={n.estado}>
                  <button type="button" disabled={yendo} aria-label={`${n.titulo}: ${NODO[n.estado]}`} onClick={() => { setMal(""); if (seAbre) void abre(n.id); else setDetalle(detalle === n.id ? null : n.id); }}>
                    <span className="ac-nodo">{n.estado === "hecho" ? <Check size={20} aria-hidden="true" /> : !seAbre ? <Lock size={17} aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" />}</span>
                    <span className="ac-nodo-texto"><b>{n.titulo}</b>{n.tipo !== "leccion" && <small>{n.tipo === "reto" ? txt("Reto", undefined, "juego") : n.tipo === "repaso" ? txt("Repaso", undefined, "juego") : txt("Muy pronto", undefined, "juego")}</small>}</span>
                  </button>
                  {detalle === n.id && <p className="ac-detalle">{n.descripcion}</p>}
                </li>;
              })}
            </ol>
          </li>
        ))}
      </ol>
      <section className="ac-insignias">
        <h2>{txt("Tus insignias", undefined, "juego")}</h2>
        <ul>{vista.insignias.map((i) => <li key={i.id} data-ganada={i.ganada || undefined}><Insignia i={i} /></li>)}</ul>
      </section>
      <section className="ac-competencias">
        <h2>{txt("Lo que vas dominando", undefined, "juego")}</h2>
        {conDatos.length === 0 ? <p className="jg-suave">{txt("Todavía no hay nada medido. Empieza por la primera lección.", undefined, "juego")}</p> : <ul>{conDatos.map((c) => <li key={c.id} data-estado={c.estado}><b>{c.nombre}</b><small>{ESTADO[c.estado]}</small></li>)}</ul>}
      </section>
    </div>
  );
}

function Insignia({ i }: { i: InsigniaAcademia }) {
  return <span className="ac-insignia">{i.ganada ? <Trophy size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}<b>{i.nombre}</b><small>{i.como}</small></span>;
}

function Clase({ escuela, sesion, mundoN, yendo, mal, hablar, alPausar, responde, alSeguir }: {
  escuela: Vista["escuela"]; sesion: SesionAcademia; mundoN: number; yendo: boolean; mal: string; hablar: (texto: string) => void; alPausar: () => void;
  responde: (respuesta: unknown, pista: number) => Promise<RespuestaAcademia | null>; alSeguir: (r: RespuestaAcademia) => void;
}) {
  const e = sesion.ejercicio, profe = escuela.profe === "maya" ? "Maya" : "Gonzo";
  const [sel, setSel] = useState(""), [texto, setTexto] = useState(""), [pila, setPila] = useState<number[]>([]), [pares, setPares] = useState<Record<string, string>>({}), [activa, setActiva] = useState<string | null>(null), [pista, setPista] = useState(0), [resultado, setResultado] = useState<RespuestaAcademia | null>(null);
  const esOpcion = ["opcion", "verdad", "predecir", "huecos"].includes(e.tipo), esOrden = e.tipo === "ordenar" || e.tipo === "lineas", esParejas = e.tipo === "parejas", esEscribir = e.tipo === "escribir";
  const respuesta = esOpcion ? sel : esEscribir ? texto : esOrden ? pila.map((i) => e.piezas![i]!) : Object.entries(pares).map(([a, b]) => [a, b]);
  const listo = esOpcion ? Boolean(sel) : esEscribir ? texto.trim().length > 0 : esOrden ? pila.length === (e.piezas?.length ?? 0) : esParejas ? Object.keys(pares).length === (e.izquierda?.length ?? 0) : false;
  const envia = async () => { if (!listo || yendo || resultado) return; const r = await responde(respuesta, pista); if (r) setResultado(r); };
  const caja = useRef<HTMLTextAreaElement>(null);
  /** Una letra con acento donde esté el cursor, para quien no la encuentra en su teclado. */
  const mete = (l: string) => { const c = caja.current, a = c?.selectionStart ?? texto.length, b = c?.selectionEnd ?? a; setTexto(texto.slice(0, a) + l + texto.slice(b)); requestAnimationFrame(() => { c?.focus(); c?.setSelectionRange(a + 1, a + 1); }); };
  const banco = (e.piezas ?? []).map((p, i) => ({ p, i })).filter(({ i }) => !pila.includes(i));
  const hechos = sesion.indice + (resultado?.correcto ? 1 : 0);
  return (
    <div className="ac-clase">
      <header className="ac-clase-cabeza">
        <button type="button" className="jg-icono" aria-label={txt("Pausar y volver al mapa", undefined, "juego")} title={txt("Pausar (puedes continuar después)", undefined, "juego")} onClick={alPausar}><ArrowLeft size={20} /></button>
        <div><small>{sesion.tipo === "leccion" ? txt("Lección", undefined, "juego") : sesion.tipo === "reto" ? txt("Reto", undefined, "juego") : txt("Repaso", undefined, "juego")} · {txt("Mundo {n}", { n: mundoN }, "juego")}</small><b>{sesion.titulo}</b></div>
        <span className="ac-cuenta">{Math.min(hechos + 1, sesion.total)}/{sesion.total}</span>
      </header>
      <span className="jg-avance ac-progreso" role="progressbar" aria-label={txt("Avance de la lección", undefined, "juego")} aria-valuemin={0} aria-valuemax={sesion.total} aria-valuenow={hechos}><i style={{ width: `${hechos / sesion.total * 100}%` }} /></span>
      {sesion.indice === 0 && <div className="ac-gonzo"><img src={CARAS[escuela.profe]} alt="" /><div><b>{profe}</b><p>{sesion.guion}</p></div></div>}
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}
      <div className="ac-pregunta">
        <small>{e.tipo === "escribir" ? txt("Escribe tu respuesta", undefined, "juego") : e.tipo === "parejas" ? txt("Une las parejas", undefined, "juego") : esOrden ? txt("Toca en orden", undefined, "juego") : txt("Elige una respuesta", undefined, "juego")}</small>
        <h2>{e.pregunta}</h2>
        {e.codigo && (escuela.id === "luau" ? <pre><code>{e.codigo}</code></pre> : <p className="ac-frase">{e.codigo.replace(/_{4,}/g, "\u00a0____\u00a0")}</p>)}
      </div>
      {esOpcion && e.opciones && <div className="ac-opciones">{e.opciones.map((o, i) => <button key={i} type="button" aria-pressed={sel === o} disabled={Boolean(resultado) || yendo} onClick={() => setSel(o)}>{e.tipo === "huecos" && escuela.id === "luau" ? <code>{o}</code> : o}</button>)}</div>}
      {esParejas && <div className="ac-parejas">
        <div>{e.izquierda?.map((izq) => { const par = pares[izq]; return <button key={izq} type="button" aria-pressed={activa === izq} data-par={par || undefined} disabled={Boolean(resultado) || yendo} onClick={() => { if (par) { const copia = { ...pares }; delete copia[izq]; setPares(copia); setActiva(izq); } else setActiva(izq); }}><span>{izq}</span>{par && <small>→ {par}</small>}</button>; })}</div>
        <div>{e.derecha?.map((der) => { const usado = Object.values(pares).includes(der); return <button key={der} type="button" disabled={Boolean(resultado) || yendo || usado || !activa} onClick={() => { if (!activa) return; setPares({ ...pares, [activa]: der }); setActiva(null); }}>{der}</button>; })}</div>
      </div>}
      {esOrden && <>
        <div className="ac-pila" aria-label={txt("Tu respuesta", undefined, "juego")}>{pila.length === 0 ? <p className="jg-suave">{txt("Toca las piezas de abajo en el orden correcto.", undefined, "juego")}</p> : pila.map((i) => <button key={i} type="button" disabled={Boolean(resultado) || yendo} onClick={() => setPila(pila.filter((x) => x !== i))}>{e.tipo === "lineas" ? <code>{e.piezas![i]}</code> : e.piezas![i]}</button>)}</div>
        <div className="ac-banco">{banco.map(({ p, i }) => <button key={i} type="button" disabled={Boolean(resultado) || yendo} onClick={() => setPila([...pila, i])}>{e.tipo === "lineas" ? <code>{p}</code> : p}</button>)}</div>
      </>}
      {esEscribir && <textarea className="ac-codigo" data-idioma={e.idioma || undefined} {...(e.idioma ? { autoCorrect: "off", autoCapitalize: "off", spellCheck: false } : {})} rows={2} value={texto} maxLength={2000} ref={caja} disabled={Boolean(resultado) || yendo} placeholder={e.idioma ? txt("Escríbelo en francés", undefined, "juego") : escuela.id === "luau" ? 'print("Hola")' : txt("Tu respuesta", undefined, "juego")} aria-label={txt("Tu respuesta", undefined, "juego")} onChange={(ev) => setTexto(ev.target.value)} />}
      {esEscribir && e.idioma && !resultado && <div className="ac-letras" role="group" aria-label={txt("Letras con acento", undefined, "juego")}>{[..."éèêàçùîôœ'"].map((l) => <button key={l} type="button" aria-label={txt("Escribir {l}", { l }, "juego")} onClick={() => mete(l)}>{l}</button>)}</div>}
      {pista > 0 && <p className="ac-pista" role="status"><Lightbulb size={16} aria-hidden="true" /><span><b>{txt("Pista", undefined, "juego")}{" "}{pista}{" "}{txt("de", undefined, "juego")}{" "}{e.pistas.length}:</b> {e.pistas[Math.min(pista, e.pistas.length) - 1]}</span></p>}
      {!resultado && <div className="ac-acciones">
        <button type="button" className="jg-boton" disabled={!listo || yendo} onClick={() => void envia()}>{yendo ? txt("Corrigiendo…", undefined, "juego") : txt("Comprobar", undefined, "juego")}</button>
        <div className="ac-ayuda">
          <button type="button" className="jg-accion" disabled={pista >= e.pistas.length || yendo} onClick={() => setPista(Math.min(e.pistas.length, pista + 1))}><Lightbulb size={16} aria-hidden="true" />{pista ? txt("Otra pista", undefined, "juego") : txt("Pista", undefined, "juego")}</button>
          <button type="button" className="jg-accion" onClick={() => hablar(txt("Estoy en {escuela}, en «{titulo}». {pregunta} ¿Me lo explicas de otra forma?", { escuela: escuela.nombre, titulo: sesion.titulo, pregunta: `${e.pregunta}${e.codigo && escuela.id !== "luau" ? ` «${e.codigo}»` : ""}` }, "juego"))}><MessageCircleMore size={17} aria-hidden="true" />{txt("Preguntar a", undefined, "juego")}{" "}{profe}</button>
        </div>
      </div>}
      {resultado && <div className="ac-resultado" data-bien={resultado.correcto || undefined} role="status" aria-live="polite">
        <b>{resultado.feedback}</b><p>{resultado.explicacion}</p>
        {resultado.correcto && resultado.xpGanado > 0 && <small>+{resultado.xpGanado}{" "}XP</small>}
        {resultado.correcto && resultado.nuevasInsignias.length > 0 && <p>{txt("Nueva insignia: {nombres}", { nombres: resultado.nuevasInsignias.map((i) => i.nombre).join(", ") }, "juego")}</p>}
        {resultado.correcto ? <button type="button" className="jg-boton" disabled={yendo} onClick={() => alSeguir(resultado)}>{resultado.fin ? txt("Ver el resumen", undefined, "juego") : txt("Continuar", undefined, "juego")}</button> : <button type="button" className="jg-accion" onClick={() => setResultado(null)}>{txt("Intentar otra vez", undefined, "juego")}</button>}
      </div>}
    </div>
  );
}

function Fin({ fin, yendo, alSeguir, alMapa }: { fin: FinAcademia; yendo: boolean; alSeguir: () => void; alMapa: () => void }) {
  return (
    <div className="ac-fin">
      <span className="ac-fin-icono"><Trophy size={34} aria-hidden="true" /></span>
      <h2>{txt("¡{titulo} conseguido!", { titulo: fin.titulo }, "juego")}</h2>
      <p>{fin.tipo === "reto" ? txt("Reto superado. Se abre lo siguiente que ya está disponible.", undefined, "juego") : txt("Buen trabajo. El mapa ya tiene esto marcado.", undefined, "juego")}</p>
      <ul className="ac-resumen">
        <li><b>+{fin.xpGanado}</b><small>{txt("XP en esta clase", undefined, "juego")}</small></li>
        <li><b>{fin.errores}</b><small>{txt("fallos", undefined, "juego")}</small></li>
        <li><b>{fin.pistas}</b><small>{txt("pistas", undefined, "juego")}</small></li>
      </ul>
      <section><h2>{txt("Lo que has practicado", undefined, "juego")}</h2><ul className="ac-comps">{fin.competencias.map((c) => <li key={c.id} data-estado={c.estado}><b>{c.nombre}</b><small>{ESTADO[c.estado]}</small></li>)}</ul></section>
      {fin.siguiente ? <button type="button" className="jg-boton" disabled={yendo} onClick={alSeguir}><Play size={19} fill="currentColor" aria-hidden="true" />{yendo ? txt("Abriendo…", undefined, "juego") : txt("Siguiente: {titulo}", { titulo: fin.siguiente.titulo }, "juego")}</button> : <p className="jg-suave">{txt("Has acabado todo lo que hay abierto por ahora. Los demás mundos llegarán.", undefined, "juego")}</p>}
      <button type="button" className="jg-accion" onClick={alMapa}><ArrowLeft size={17} aria-hidden="true" />{txt("Volver al mapa", undefined, "juego")}</button>
    </div>
  );
}
