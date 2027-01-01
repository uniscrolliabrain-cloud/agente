// Las pantallas propias del espacio de juegos: chat de la familia, charla con Maya y Gonzo, crear juego y lo que solo ve quien dirige.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronRight, Lightbulb, SendHorizontal, Square } from "lucide-react";
import { apiFetch } from "../api/client";
import { enviaMensaje, guardaAgente, leeAgente, leeChat, leeChats, leeDibujos, leeJuegos, type Agente, type Aviso, type Casa, type ChatsDe, type Mensaje, type Quien } from "../api/juego";
import type { Creacion } from "../api/chat-views";
import Markdown from "../components/chat-ux-v2/Markdown";
import type { ChatMessage } from "../types/api";
import { conversacion, Copiar } from "./Copiar";
import InformeSemana from "./InformeSemana";
import { CARAS, Dibujo, Globo, hora } from "./Piezas";

export interface Charla { messages: ChatMessage[]; streaming: boolean; streamBuf: string; sendDisabled?: boolean; error: string | null; send: (texto: string) => boolean | void; cancel: () => void }
const dicho = (e: unknown) => e instanceof Error ? e.message : "No ha salido. Prueba otra vez.";

/** Lo que cabe en un mensaje. El servidor guarda hasta 32.000 letras. */
const CABE = 30_000, CABE_FAMILIA = 1000;
function Escribir({ pista, texto, cambia, envia, parado, para, cabe = CABE }: { cabe?: number; pista: string; texto: string; cambia: (t: string) => void; envia: () => void; parado: boolean; para?: (() => void) | undefined }) {
  return <>
    {texto.length >= cabe && <p className="jg-suave jg-tope" role="status">Has llegado al máximo de un mensaje. Si has pegado algo más largo, falta el final: mándalo en dos veces.</p>}
    <form className="jg-escribir" onSubmit={(e: FormEvent) => { e.preventDefault(); if (!parado && texto.trim()) envia(); }}>
      <textarea rows={1} value={texto} maxLength={cabe} placeholder={pista} aria-label={pista} onChange={(e) => cambia(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      {para ? <button type="button" aria-label="Parar" onClick={para}><Square size={17} fill="currentColor" /></button> : <button type="submit" aria-label="Enviar" disabled={parado || !texto.trim()}><SendHorizontal size={20} /></button>}
    </form>
  </>;
}
/** Baja al final cuando llega algo nuevo. */
function useFinal(cambia: unknown) { const fin = useRef<HTMLDivElement>(null); useEffect(() => { fin.current?.scrollIntoView({ block: "end" }); }, [cambia]); return fin; }

export function Familia({ casa, fallo, anotar }: { casa: Casa | null; fallo: string; anotar: (m: Mensaje) => void }) {
  const [texto, setTexto] = useState(""), [mal, setMal] = useState(""), [enviando, setEnviando] = useState(false), id = useRef(crypto.randomUUID()), fin = useFinal(casa?.mensajes.length);
  const envia = async () => {
    setEnviando(true); setMal("");
    // Si falla, se repite con el mismo número: no puede salir dos veces.
    try { anotar(await enviaMensaje(id.current, texto.trim())); id.current = crypto.randomUUID(); setTexto(""); } catch (e) { setMal(dicho(e)); } finally { setEnviando(false); }
  };
  return <>
    <div className="jg-hilo" role="log" aria-label="Chat">{casa && !casa.mensajes.length && <p className="jg-suave">Este chat es solo vuestro. Escribe el primero.</p>}{casa?.mensajes.map((m) => <Globo key={m.id} m={m} casa={casa} />)}<div ref={fin} /></div>
    {(mal || fallo) && <p className="jg-fallo" role="alert">{mal || fallo}</p>}
    <Escribir pista="Escribe un mensaje" texto={texto} cabe={CABE_FAMILIA} cambia={setTexto} envia={() => void envia()} parado={enviando || !casa} />
  </>;
}

const EMPEZAR: Record<Quien, string[]> = {
  maya: ["Explícame las fracciones", "Quiero practicar francés. Dame tres opciones", "Hazme preguntas para un examen", "Ayúdame a organizar la semana"],
  gonzo: ["Haz un script que dé una moneda al tocar una pieza", "¿Qué es un RemoteEvent?", "Ponme un reto para hoy"],
};
/** Los dibujos del chat abierto. Mientras se hace uno, se mira cada poco. */
function useDibujos(hilo: string | null, hablando: boolean): Creacion[] {
  const [todos, setTodos] = useState<{ hilo: string; lista: Creacion[] } | null>(null), lista = hilo && todos?.hilo === hilo ? todos.lista : [], espera = lista.some((d) => d.estado === "marcha");
  useEffect(() => {
    if (!hilo || hablando) return;
    let vivo = true; const mira = () => { if (document.visibilityState === "visible") void leeDibujos(hilo).then((r) => { if (vivo) setTodos({ hilo, lista: r.dibujos }); }, () => undefined); };
    mira(); const t = espera ? setInterval(mira, 3000) : undefined;
    return () => { vivo = false; clearInterval(t); };
  }, [hilo, hablando, espera]);
  return lista;
}
/** Cada dibujo va detrás de la respuesta al mensaje que lo pidió. */
export function conDibujos<M extends { id?: string | undefined; role?: string | undefined }>(mensajes: readonly M[], dibujos: readonly Creacion[]): (M | { dibujo: Creacion })[] {
  const sale: (M | { dibujo: Creacion })[] = []; let suyos: Creacion[] = [];
  const suelta = () => { for (const dibujo of suyos) sale.push({ dibujo }); suyos = []; };
  for (const m of mensajes) { if (m.role === "user") { suelta(); suyos = dibujos.filter((d) => d.messageId === m.id); } sale.push(m); }
  suelta(); return sale;
}
export function Hablar({ quien, charla, hilo, listo, idea, gastada, frase, ajedrez }: { ajedrez: () => void; quien: Quien; charla: Charla; hilo: string | null; listo: boolean; idea: string; gastada: () => void; frase?: string }) {
  const [texto, setTexto] = useState(idea), nombre = quien === "maya" ? "Maya" : "Gonzo", mensajes = listo ? charla.messages : [], dibujos = useDibujos(listo ? hilo : null, charla.streaming), fin = useFinal(`${mensajes.length}/${charla.streamBuf.length}/${dibujos.map((d) => d.estado).join()}`);
  useEffect(() => { if (idea) { setTexto(idea); gastada(); } }, [idea]); // eslint-disable-line react-hooks/exhaustive-deps
  const envia = (t = texto) => { if (charla.send(t.trim()) !== false) setTexto(""); };
  const suyo = (id: string, contenido: string, entero = true) => <div key={id} className="jg-globo"><span className="jg-cara" style={{ width: 34, height: 34 }}><img src={CARAS[quien]} alt="" /></span><div className="jg-dice"><Markdown text={contenido} />{entero && <Copiar texto={contenido} />}</div></div>;
  const todo = conversacion(mensajes.map((m) => ({ role: m.role, texto: m.content })), "Yo", nombre);
  return <>
    <div className="jg-hilo" role="log" aria-label={`Charla con ${nombre}`} aria-busy={charla.streaming}>
      {!mensajes.length && !charla.streaming && <div className="jg-hola"><img src={CARAS[quien]} alt="" /><h2>{nombre}</h2>{frase && <p>{frase}</p>}{EMPEZAR[quien].map((t) => <button key={t} type="button" onClick={() => setTexto(t)}>{t}</button>)}<button type="button" onClick={ajedrez}>Jugar al ajedrez</button></div>}
      {conDibujos(mensajes, dibujos).map((m) => "dibujo" in m ? <Dibujo key={m.dibujo.id} d={m.dibujo} quien={quien} /> : m.role === "user" ? <div key={m.id} className="jg-globo" data-mio><div><p>{m.content}</p><Copiar texto={m.content} /></div></div> : m.role === "assistant" && m.content ? suyo(m.id, m.content) : null)}
      {listo && charla.streaming && (charla.streamBuf ? suyo("ahora", charla.streamBuf, false) : <p className="jg-suave" role="status">{nombre} está pensando…</p>)}
      {todo && !charla.streaming && <div className="jg-copias jg-todo"><Copiar texto={todo}>Copiar toda la conversación</Copiar></div>}
      <div ref={fin} />
    </div>
    {listo && charla.error && <p className="jg-fallo" role="alert">{charla.error}</p>}
    <Escribir pista={`Habla con ${nombre}`} texto={texto} cambia={setTexto} envia={() => envia()} parado={!listo || Boolean(charla.sendDisabled) || charla.streaming} para={listo && charla.streaming ? charla.cancel : undefined} />
  </>;
}

const TIPOS = ["Obby de saltos", "Tycoon", "Simulador", "Aventura con misiones", "Carreras", "Supervivencia"];
/** Lo que en otros sitios se hace en Roblox Studio. Hoy se diseña y se escribe con Gonzo; guardar y publicar aún no está. */
export function CrearJuego({ hablar }: { hablar: (q: Quien, texto?: string) => void }) {
  const [tipo, setTipo] = useState(TIPOS[0]!), [idea, setIdea] = useState("");
  // Con Agntia Code puesto se piensa con Gonzo y se construye allí; el juego se abre en El Mundo.
  const [conCode, setConCode] = useState(false); useEffect(() => { let vivo = true; leeJuegos().then((d) => { if (vivo) setConCode(d.conectado); }, () => undefined); return () => { vivo = false; }; }, []);
  const mia = idea.trim() ? ` Mi idea: ${idea.trim().replace(/[.\s]+$/, "")}.` : "";
  const pide = conCode ? `Quiero crear un juego. Tipo: ${tipo}.${mia} Pregúntame si es para El Mundo o para Roblox, ayúdame a decidir lo más pequeño que ya se pueda jugar y dame el encargo para Agntia Code.` : `Quiero crear un juego de Roblox. Tipo: ${tipo}.${mia} Empieza por lo más pequeño que ya se pueda jugar.`;
  return (
    <div className="jg-hoja">
      <p>{conCode ? "Lo piensas con Gonzo, copias su encargo, lo pegas en Código y lo juegas aquí." : "Aquí se crean juegos de Roblox escribiendo código, sin Roblox Studio."}</p>
      <h2>¿Qué juego quieres?</h2>
      <div className="jg-tipos">{TIPOS.map((t) => <button key={t} type="button" aria-pressed={t === tipo} onClick={() => setTipo(t)}>{t}</button>)}</div>
      <label>Tu idea<textarea rows={3} maxLength={600} value={idea} placeholder="Un volcán que sube y hay que escapar saltando" onChange={(e) => setIdea(e.target.value)} /></label>
      <button type="button" className="jg-boton" onClick={() => hablar("gonzo", pide)}>Empezar con Gonzo</button>
      <button type="button" className="jg-accion" onClick={() => hablar("gonzo", `Ayúdame a pensar un juego de tipo ${tipo}.${mia}`)}><Lightbulb size={17} aria-hidden="true" />Pensar antes la idea</button>
      <section className="jg-falta"><h2>Publicar en Roblox</h2><p>Todavía no conectado. {conCode ? "Agntia Code escribe los scripts y los copias desde Código; publicarlos con un botón viene después." : "Cuando lo esté, el juego se guardará aquí y saldrá en Roblox con un botón."}</p></section>
    </div>
  );
}
export function SinCode({ code, cerrar, hablar }: { code: (cerrar: () => void) => ReactNode; cerrar: () => void; hablar: () => void }) {
  const [hay, setHay] = useState<boolean | null>(null);
  useEffect(() => { let vivo = true; apiFetch("/api/code/health", { realCode: true }).then(() => { if (vivo) setHay(true); }, () => { if (vivo) setHay(false); }); return () => { vivo = false; }; }, []);
  if (hay === null) return <p className="jg-suave" role="status">Un momento…</p>;
  if (hay) return <div className="jg-code">{code(cerrar)}</div>;
  return <div className="jg-hoja"><section className="jg-falta"><h2>Todavía no conectado</h2><p>Agntia Code de este espacio necesita su propio sitio en el servidor, separado del de Agntia.</p></section><button type="button" className="jg-boton" onClick={hablar}>Programar con Gonzo</button></div>;
}

/** Solo quien dirige: los chats de cada persona con Maya y con Gonzo, para leer. */
export function Vigilar({ avisos, visto }: { avisos: Aviso[]; visto: (id: string) => void }) {
  const [personas, setPersonas] = useState<ChatsDe[] | null>(null), [abierto, setAbierto] = useState<{ title: string; de: string; quien: Quien; mensajes: ({ id?: string; role?: string; texto: string } | { dibujo: Creacion })[] } | null>(null), [mal, setMal] = useState("");
  useEffect(() => { leeChats().then((r) => setPersonas(r.personas), (e) => setMal(dicho(e))); }, []);
  // El aviso se da por leído cuando su chat se abre de verdad.
  const atiende = async (a: Aviso) => { const p = personas?.find((x) => x.id === a.persona); if (a.chat && !(p && await abre(p, a.chat))) return; visto(a.id); };
  const abre = async (p: ChatsDe, id: string): Promise<boolean> => { setMal(""); try { const c = await leeChat(p.id, id); setAbierto({ title: c.title, de: p.nombre, quien: c.quien, mensajes: conDibujos(c.messages.flatMap((m) => typeof m.content === "string" && m.content && (m.role === "user" || m.role === "assistant") ? [{ ...(m.id ? { id: m.id } : {}), role: m.role, texto: m.content }] : []), c.dibujos ?? []) }); return true; } catch (e) { setMal(dicho(e)); return false; } };
  if (abierto) return <div className="jg-hilo"><button type="button" className="jg-accion" onClick={() => setAbierto(null)}><ArrowLeft size={17} aria-hidden="true" />{abierto.de}: {abierto.title}</button>{abierto.mensajes.map((m, i) => "dibujo" in m ? <Dibujo key={i} d={m.dibujo} quien={abierto.quien} /> : <div key={i} className="jg-globo" data-mio={m.role === "user" || undefined}><div className={m.role === "user" ? undefined : "jg-dice"}>{m.role === "user" ? <p>{m.texto}</p> : <Markdown text={m.texto} />}</div></div>)}<div className="jg-copias jg-todo"><Copiar texto={conversacion(abierto.mensajes.flatMap((m) => "dibujo" in m ? [] : [m]), abierto.de, abierto.quien === "maya" ? "Maya" : "Gonzo")}>Copiar toda la conversación</Copiar></div></div>;
  return (
    <div className="jg-hoja">
      <p>Solo lo ve quien dirige. Lo de otra persona que también dirige no sale aquí. Los archivos están en Drive, en «Compartido conmigo», y sus hojas en Hojas de cálculo.</p>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}{!personas && !mal && <p className="jg-suave" role="status">Un momento…</p>}
      {avisos.some((a) => !a.leido) && <section><h2>Avisos</h2>{avisos.filter((a) => !a.leido).map((a) => <button key={a.id} type="button" className="jg-fila" disabled={!personas} onClick={() => void atiende(a)}><span><b>{a.titulo}</b><small>{a.texto}</small><small>{hora(a.at)}{a.chat ? "" : " · Toca para darlo por leído"}</small></span>{a.chat && <ChevronRight size={18} aria-hidden="true" />}</button>)}</section>}
      {personas?.filter((p) => !p.yo).map((p) => <section key={p.id}><h2>{p.nombre}</h2>{!p.chats.some((c) => c.messageCount) && <p className="jg-suave">Todavía no ha hablado con nadie.</p>}
        {p.chats.filter((c) => c.messageCount).map((c) => <button key={c.id} type="button" className="jg-fila" onClick={() => void abre(p, c.id)}><span><b>{c.title}</b><small>{hora(c.updatedAt)} · {c.messageCount} mensajes</small></span><ChevronRight size={18} aria-hidden="true" /></button>)}</section>)}
      <InformeSemana />
    </div>
  );
}
/** Solo quien dirige: el carácter y lo que saben Maya y Gonzo. */
export function ComoSon() {
  const [quien, setQuien] = useState<Quien>("maya"), [datos, setDatos] = useState<Agente | null>(null), [sabe, setSabe] = useState(""), [aviso, setAviso] = useState(""), [guarda, setGuarda] = useState(false);
  useEffect(() => { let vivo = true; setDatos(null); setAviso(""); leeAgente(quien).then((a) => { if (vivo) { setDatos(a); setSabe(a.recuerdos.join("\n")); } }, (e) => { if (vivo) setAviso(dicho(e)); }); return () => { vivo = false; }; }, [quien]);
  const guardar = async (e: FormEvent) => {
    e.preventDefault(); if (!datos) return; setGuarda(true); setAviso("");
    try { const a = await guardaAgente(quien, { ...datos, recuerdos: sabe.split("\n").map((x) => x.trim()).filter(Boolean) }); setDatos(a); setSabe(a.recuerdos.join("\n")); setAviso("Guardado. Vale desde el siguiente mensaje."); } catch (x) { setAviso(dicho(x)); } finally { setGuarda(false); }
  };
  return (
    <form className="jg-hoja" onSubmit={(e) => void guardar(e)}>
      <div className="jg-tipos">{(["maya", "gonzo"] as const).map((q) => <button key={q} type="button" aria-pressed={q === quien} disabled={guarda} onClick={() => setQuien(q)}>{q === "maya" ? "Maya" : "Gonzo"}</button>)}</div>
      {datos && <><label>Frase de su tarjeta<input maxLength={80} value={datos.frase} onChange={(e) => setDatos({ ...datos, frase: e.target.value })} /></label>
        <label>Cómo es y qué hace<textarea rows={12} maxLength={8000} value={datos.como} onChange={(e) => setDatos({ ...datos, como: e.target.value })} /></label>
        <label>Lo que sabe (una cosa por línea)<textarea rows={6} value={sabe} onChange={(e) => setSabe(e.target.value)} /></label>
        <p className="jg-suave">Las normas de seguridad, y en Gonzo cómo se programa en Roblox, van siempre detrás y no se cambian aquí.</p>
        <button type="submit" className="jg-boton" disabled={guarda}>{guarda ? "Un momento…" : "Guardar"}</button></>}
      {aviso && <p role="status">{aviso}</p>}
    </form>
  );
}
