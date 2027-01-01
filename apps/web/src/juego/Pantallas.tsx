// Las pantallas propias del espacio de juegos: el chat, charla con Maya y Gonzo, crear juego y lo que solo ve quien dirige.
import { txt } from "../i18n";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronRight, ImagePlus, Images, Lightbulb, Phone, SendHorizontal, Square } from "lucide-react";
import { apiFetch } from "../api/client";
import { enviaMensaje, guardaAgente, leeAgente, leeChat, leeChats, leeDibujos, leeJuegos, nombres, type Agente, type Casa, type ChatsDe, type Mensaje, type Quien } from "../api/juego";
import type { Creacion } from "../api/chat-views";
import Markdown from "../components/chat-ux-v2/Markdown";
import { uploadFile } from "../api/files";
import type { ChatAttachment, ChatMessage } from "../types/api";
import { conversacion, Copiar } from "./Copiar";
import { ADMITE, FotoDicha, parteAdjunto, paraChat } from "./foto-chat";
import InformeSemana from "./InformeSemana";
import { CARAS, Dibujo, Globo, hora } from "./Piezas";

export interface Charla { messages: ChatMessage[]; streaming: boolean; streamBuf: string; sendDisabled?: boolean; error: string | null; send: (texto: string, adjunto?: ChatAttachment) => boolean | void; cancel: () => void }
const dicho = (e: unknown) => e instanceof Error ? e.message : txt("No ha salido. Prueba otra vez.", undefined, "juego");

/** Lo que cabe en un mensaje. El servidor guarda hasta 32.000 letras. */
const CABE = 30_000, CABE_FAMILIA = 1000;
function Escribir({ pista, texto, cambia, envia, parado, para, cabe = CABE, antes, conFoto }: { /** Un botón delante de la caja. */ antes?: ReactNode; /** Lleva una imagen: se puede mandar sin texto. */ conFoto?: boolean; cabe?: number; pista: string; texto: string; cambia: (t: string) => void; envia: () => void; parado: boolean; para?: (() => void) | undefined }) {
  return <>
    {texto.length >= cabe && <p className="jg-suave jg-tope" role="status">{txt("Has llegado al máximo de un mensaje. Si has pegado algo más largo, falta el final: mándalo en dos veces.", undefined, "juego")}</p>}
    <form className="jg-escribir" onSubmit={(e: FormEvent) => { e.preventDefault(); if (!parado && (texto.trim() || conFoto)) envia(); }}>
      {antes}
      <textarea rows={1} value={texto} maxLength={cabe} placeholder={pista} aria-label={pista} onChange={(e) => cambia(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      {para ? <button type="button" aria-label={txt("Parar", undefined, "juego")} onClick={para}><Square size={17} fill="currentColor" /></button> : <button type="submit" aria-label={txt("Enviar", undefined, "juego")} disabled={parado || (!texto.trim() && !conFoto)}><SendHorizontal size={20} /></button>}
    </form>
  </>;
}
/** Baja al final cuando llega algo nuevo. */
function useFinal(cambia: unknown) { const fin = useRef<HTMLDivElement>(null); useEffect(() => { fin.current?.scrollIntoView({ block: "end" }); }, [cambia]); return fin; }

export function Familia({ casa, fallo, anotar, entrar }: { casa: Casa | null; fallo: string; anotar: (m: Mensaje) => void; /** Solo cuando alguien está ya en la llamada. */ entrar: (() => void) | null }) {
  const [texto, setTexto] = useState(""), [mal, setMal] = useState(""), [enviando, setEnviando] = useState(false), id = useRef(crypto.randomUUID()), fin = useFinal(casa?.mensajes.length);
  const envia = async () => {
    setEnviando(true); setMal("");
    // Si falla, se repite con el mismo número: no puede salir dos veces.
    try { anotar(await enviaMensaje(id.current, texto.trim())); id.current = crypto.randomUUID(); setTexto(""); } catch (e) { setMal(dicho(e)); } finally { setEnviando(false); }
  };
  const dentro = casa?.personas.filter((p) => p.id !== casa.yo && casa.enLlamada.includes(p.id)) ?? [];
  return <>
    {entrar && <button type="button" className="jg-aviso-llamada jg-entrar" data-viva onClick={entrar}><Phone size={20} aria-hidden="true" /><span><b>{dentro.length > 1 ? txt("{nombres} están en la llamada", { nombres: nombres(dentro) }, "juego") : txt("{nombres} está en la llamada", { nombres: nombres(dentro) }, "juego")}</b><small>{txt("Toca para entrar", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>}
    <div className="jg-hilo" role="log" aria-label="Chat">{casa && !casa.mensajes.length && <p className="jg-suave">{txt("Todavía no hay mensajes. Escribe el primero.", undefined, "juego")}</p>}{casa?.mensajes.map((m) => <Globo key={m.id} m={m} casa={casa} />)}<div ref={fin} /></div>
    {(mal || fallo) && <p className="jg-fallo" role="alert">{mal || fallo}</p>}
    <Escribir pista={txt("Escribe un mensaje", undefined, "juego")} texto={texto} cabe={CABE_FAMILIA} cambia={setTexto} envia={() => void envia()} parado={enviando || !casa} />
  </>;
}

const EMPEZAR: Record<Quien, string[]> = {
  maya: [txt("Explícame las fracciones", undefined, "juego"), txt("Quiero practicar francés. Dame tres opciones", undefined, "juego"), txt("Hazme preguntas para un examen", undefined, "juego"), txt("Ayúdame a organizar la semana", undefined, "juego")],
  gonzo: [txt("Haz un script que dé una moneda al tocar una pieza", undefined, "juego"), txt("¿Qué es un RemoteEvent?", undefined, "juego"), txt("Ponme un reto para hoy", undefined, "juego")],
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
export function Hablar({ quien, charla, hilo, listo, idea, gastada, frase, ajedrez, galeria, puesta, pon, quita }: { /** Una foto elegida en el propio aparato. */ pon: (foto: Blob) => void; galeria: () => void; /** La imagen elegida en la galería. Sale con el próximo mensaje. */ puesta: Blob | null; quita: () => void; ajedrez: () => void; quien: Quien; charla: Charla; hilo: string | null; listo: boolean; idea: string; gastada: () => void; frase?: string }) {
  const [texto, setTexto] = useState(idea), nombre = quien === "maya" ? "Maya" : "Gonzo", mensajes = listo ? charla.messages : [], dibujos = useDibujos(listo ? hilo : null, charla.streaming), fin = useFinal(`${mensajes.length}/${charla.streamBuf.length}/${dibujos.map((d) => d.estado).join()}`);
  useEffect(() => { if (idea) { setTexto(idea); gastada(); } }, [idea]); // eslint-disable-line react-hooks/exhaustive-deps
  const [vista, setVista] = useState(""), [subiendo, setSubiendo] = useState(false), [mal, setMal] = useState(""), subida = useRef<{ de: Blob; adjunto: ChatAttachment } | null>(null);
  useEffect(() => { setMal(""); if (!puesta) { setVista(""); return; } const u = URL.createObjectURL(puesta); setVista(u); return () => URL.revokeObjectURL(u); }, [puesta]);
  const envia = async (t = texto) => {
    if (!puesta) { if (charla.send(t.trim()) !== false) setTexto(""); return; }
    setMal(""); setSubiendo(true);
    // Si el envío falla después de subirla, al repetir no se sube otra vez.
    try {
      if (subida.current?.de !== puesta) { const f = await uploadFile(await paraChat(puesta)); subida.current = { de: puesta, adjunto: { id: f.id, name: f.name } }; }
      if (enviaYa.current(t.trim() || txt("Mira esta imagen. ¿Qué podemos crear con ella?", undefined, "juego"), subida.current.adjunto) !== false) { setTexto(""); quita(); } else setMal(txt("No ha salido. Prueba otra vez.", undefined, "juego"));
    } catch (e) { setMal(dicho(e)); } finally { setSubiendo(false); }
  };
  const elige = useRef<HTMLInputElement>(null), delAparato = async (f: File) => { setMal(""); try { pon(await paraChat(f)); } catch (e) { setMal(dicho(e)); } };
  const enviaYa = useRef(charla.send); enviaYa.current = charla.send;
  const suyo = (id: string, contenido: string, entero = true) => <div key={id} className="jg-globo"><span className="jg-cara" style={{ width: 34, height: 34 }}><img src={CARAS[quien]} alt="" /></span><div className="jg-dice"><Markdown text={contenido} />{entero && <Copiar texto={contenido} />}</div></div>;
  const todo = conversacion(mensajes.map((m) => ({ role: m.role, texto: m.content })), txt("Yo", undefined, "juego"), nombre);
  return <>
    <div className="jg-hilo" role="log" aria-label={txt("Charla con {nombre}", { nombre }, "juego")} aria-busy={charla.streaming}>
      {!mensajes.length && !charla.streaming && <div className="jg-hola"><img src={CARAS[quien]} alt="" /><h2>{nombre}</h2>{frase && <p>{frase}</p>}{EMPEZAR[quien].map((t) => <button key={t} type="button" onClick={() => setTexto(t)}>{t}</button>)}<button type="button" onClick={ajedrez}>{txt("Jugar al ajedrez", undefined, "juego")}</button></div>}
      {conDibujos(mensajes, dibujos).map((m) => "dibujo" in m ? <Dibujo key={m.dibujo.id} d={m.dibujo} quien={quien} /> : m.role === "user" ? <Mio key={m.id} m={m} /> : m.role === "assistant" && m.content ? suyo(m.id, m.content) : null)}
      {listo && charla.streaming && (charla.streamBuf ? suyo("ahora", charla.streamBuf, false) : <p className="jg-suave" role="status">{txt("{nombre} está pensando…", { nombre }, "juego")}</p>)}
      {todo && !charla.streaming && <div className="jg-copias jg-todo"><Copiar texto={todo}>{txt("Copiar toda la conversación", undefined, "juego")}</Copiar></div>}
      <div ref={fin} />
    </div>
    {listo && charla.error && <p className="jg-fallo" role="alert">{charla.error}</p>}
    {mal && <p className="jg-fallo" role="alert">{mal}</p>}
    {puesta && vista && <div className="jg-puesta"><img src={vista} alt={txt("La imagen que va con tu mensaje", undefined, "juego")} /><span>{subiendo ? txt("Poniendo la imagen…", undefined, "juego") : txt("Di qué quieres crear con ella", undefined, "juego")}</span><button type="button" className="jg-copia" disabled={subiendo} onClick={quita}>{txt("Quitar", undefined, "juego")}</button></div>}
    <Escribir conFoto={Boolean(puesta)} antes={<>
      <button type="button" className="jg-foto" aria-label={txt("Subir una foto de tu aparato", undefined, "juego")} title={txt("Subir una foto de tu aparato", undefined, "juego")} disabled={subiendo} onClick={() => elige.current?.click()}><ImagePlus size={20} /></button>
      <input ref={elige} type="file" accept={ADMITE} hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void delAparato(f); }} />
      <button type="button" className="jg-foto" aria-label={txt("Poner una imagen de la galería", undefined, "juego")} title={txt("Poner una imagen de la galería", undefined, "juego")} disabled={subiendo} onClick={galeria}><Images size={20} /></button></>} pista={txt("Habla con {nombre}", { nombre }, "juego")} texto={texto} cambia={setTexto} envia={() => void envia()} parado={subiendo || !listo || Boolean(charla.sendDisabled) || charla.streaming} para={listo && charla.streaming ? charla.cancel : undefined} />
  </>;
}

/** Para quien lee el chat de otro: que había una imagen, sin la marca interna. */
const dichoCon = (m: Parameters<typeof parteAdjunto>[0]) => { const { texto, id } = parteAdjunto(m); return id ? [txt("(Ha puesto una imagen)", undefined, "juego"), texto].filter(Boolean).join("\n") : texto; };
/** Lo que ha escrito, con su imagen si llevaba una. */
function Mio({ m }: { m: ChatMessage }) {
  const { texto, id } = parteAdjunto(m);
  return <div className="jg-globo" data-mio><div>{id && <FotoDicha id={id} />}{texto && <><p>{texto}</p><Copiar texto={texto} /></>}</div></div>;
}

const TIPOS = [txt("Obby de saltos", undefined, "juego"), txt("Tycoon", undefined, "juego"), txt("Simulador", undefined, "juego"), txt("Aventura con misiones", undefined, "juego"), txt("Carreras", undefined, "juego"), txt("Supervivencia", undefined, "juego")];
/** Lo que en otros sitios se hace en Roblox Studio. Hoy se diseña y se escribe con Gonzo; guardar y publicar aún no está. */
export function CrearJuego({ hablar }: { hablar: (q: Quien, texto?: string) => void }) {
  const [tipo, setTipo] = useState(TIPOS[0]!), [idea, setIdea] = useState("");
  // Con Agntia Code puesto se piensa con Gonzo y se construye allí; el juego se abre en El Mundo.
  const [conCode, setConCode] = useState(false); useEffect(() => { let vivo = true; leeJuegos().then((d) => { if (vivo) setConCode(d.conectado); }, () => undefined); return () => { vivo = false; }; }, []);
  const mia = idea.trim() ? " " + txt("Mi idea: {idea}.", { idea: idea.trim().replace(/[.\s]+$/, "") }, "juego") : "";
  const pide = conCode ? txt("Quiero crear un juego. Tipo: {tipo}.{idea} Pregúntame si es para El Mundo o para Roblox, ayúdame a decidir lo más pequeño que ya se pueda jugar y dame el encargo para Agntia Code.", { tipo, idea: mia }, "juego") : txt("Quiero crear un juego de Roblox. Tipo: {tipo}.{idea} Empieza por lo más pequeño que ya se pueda jugar.", { tipo, idea: mia }, "juego");
  return (
    <div className="jg-hoja">
      <p>{conCode ? txt("Lo piensas con Gonzo, copias su encargo, lo pegas en Código y lo juegas aquí.", undefined, "juego") : txt("Aquí se crean juegos de Roblox escribiendo código, sin Roblox Studio.", undefined, "juego")}</p>
      <h2>{txt("¿Qué juego quieres?", undefined, "juego")}</h2>
      <div className="jg-tipos">{TIPOS.map((t) => <button key={t} type="button" aria-pressed={t === tipo} onClick={() => setTipo(t)}>{t}</button>)}</div>
      <label>{txt("Tu idea", undefined, "juego")}<textarea rows={3} maxLength={600} value={idea} placeholder={txt("Un volcán que sube y hay que escapar saltando", undefined, "juego")} onChange={(e) => setIdea(e.target.value)} /></label>
      <button type="button" className="jg-boton" onClick={() => hablar("gonzo", pide)}>{txt("Empezar con Gonzo", undefined, "juego")}</button>
      <button type="button" className="jg-accion" onClick={() => hablar("gonzo", txt("Ayúdame a pensar un juego de tipo {tipo}.{idea}", { tipo, idea: mia }, "juego"))}><Lightbulb size={17} aria-hidden="true" />{txt("Pensar antes la idea", undefined, "juego")}</button>
      <section className="jg-falta"><h2>{txt("Publicar en Roblox", undefined, "juego")}</h2><p>{txt("Todavía no conectado.", undefined, "juego")}{" "}{conCode ? txt("Agntia Code escribe los scripts y los copias desde Código; publicarlos con un botón viene después.", undefined, "juego") : txt("Cuando lo esté, el juego se guardará aquí y saldrá en Roblox con un botón.", undefined, "juego")}</p></section>
    </div>
  );
}
export function SinCode({ code, cerrar, hablar }: { code: (cerrar: () => void) => ReactNode; cerrar: () => void; hablar: () => void }) {
  const [hay, setHay] = useState<boolean | null>(null);
  useEffect(() => { let vivo = true; apiFetch("/api/code/health", { realCode: true }).then(() => { if (vivo) setHay(true); }, () => { if (vivo) setHay(false); }); return () => { vivo = false; }; }, []);
  if (hay === null) return <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>;
  if (hay) return <div className="jg-code">{code(cerrar)}</div>;
  return <div className="jg-hoja"><section className="jg-falta"><h2>{txt("Todavía no conectado", undefined, "juego")}</h2><p>{txt("Agntia Code de este espacio necesita su propio sitio en el servidor, separado del de Agntia.", undefined, "juego")}</p></section><button type="button" className="jg-boton" onClick={hablar}>{txt("Programar con Gonzo", undefined, "juego")}</button></div>;
}

/** Solo quien dirige: los chats de cada persona con Maya y con Gonzo, para leer. */
export function Vigilar() {
  const [personas, setPersonas] = useState<ChatsDe[] | null>(null), [abierto, setAbierto] = useState<{ title: string; de: string; quien: Quien; mensajes: ({ id?: string; role?: string; texto: string } | { dibujo: Creacion })[] } | null>(null), [mal, setMal] = useState("");
  useEffect(() => { leeChats().then((r) => setPersonas(r.personas), (e) => setMal(dicho(e))); }, []);
  const abre = async (p: ChatsDe, id: string): Promise<boolean> => { setMal(""); try { const c = await leeChat(p.id, id); setAbierto({ title: c.title, de: p.nombre, quien: c.quien, mensajes: conDibujos(c.messages.flatMap((m) => typeof m.content === "string" && m.content && (m.role === "user" || m.role === "assistant") ? [{ ...(m.id ? { id: m.id } : {}), role: m.role, texto: m.role === "user" ? dichoCon({ content: m.content }) : m.content }] : []), c.dibujos ?? []) }); return true; } catch (e) { setMal(dicho(e)); return false; } };
  if (abierto) return <div className="jg-hilo"><button type="button" className="jg-accion" onClick={() => setAbierto(null)}><ArrowLeft size={17} aria-hidden="true" />{abierto.de}: {abierto.title}</button>{abierto.mensajes.map((m, i) => "dibujo" in m ? <Dibujo key={i} d={m.dibujo} quien={abierto.quien} /> : <div key={i} className="jg-globo" data-mio={m.role === "user" || undefined}><div className={m.role === "user" ? undefined : "jg-dice"}>{m.role === "user" ? <p>{m.texto}</p> : <Markdown text={m.texto} />}</div></div>)}<div className="jg-copias jg-todo"><Copiar texto={conversacion(abierto.mensajes.flatMap((m) => "dibujo" in m ? [] : [m]), abierto.de, abierto.quien === "maya" ? "Maya" : "Gonzo")}>{txt("Copiar toda la conversación", undefined, "juego")}</Copiar></div></div>;
  return (
    <div className="jg-hoja">
      <p>{txt("Solo lo ve quien dirige. Lo de otra persona que también dirige no sale aquí. Los archivos están en Drive, en «Compartido conmigo», y sus hojas en Hojas de cálculo.", undefined, "juego")}</p>
      {mal && <p className="jg-fallo" role="alert">{mal}</p>}{!personas && !mal && <p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}
      {personas?.filter((p) => !p.yo).map((p) => <section key={p.id}><h2>{p.nombre}</h2>{!p.chats.some((c) => c.messageCount) && <p className="jg-suave">{txt("Todavía no ha hablado con nadie.", undefined, "juego")}</p>}
        {p.chats.filter((c) => c.messageCount).map((c) => <button key={c.id} type="button" className="jg-fila" onClick={() => void abre(p, c.id)}><span><b>{c.title}</b><small>{hora(c.updatedAt)} · {c.messageCount}{" "}{txt("mensajes", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>)}</section>)}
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
    try { const a = await guardaAgente(quien, { ...datos, recuerdos: sabe.split("\n").map((x) => x.trim()).filter(Boolean) }); setDatos(a); setSabe(a.recuerdos.join("\n")); setAviso(txt("Guardado. Vale desde el siguiente mensaje.", undefined, "juego")); } catch (x) { setAviso(dicho(x)); } finally { setGuarda(false); }
  };
  return (
    <form className="jg-hoja" onSubmit={(e) => void guardar(e)}>
      <div className="jg-tipos">{(["maya", "gonzo"] as const).map((q) => <button key={q} type="button" aria-pressed={q === quien} disabled={guarda} onClick={() => setQuien(q)}>{q === "maya" ? "Maya" : "Gonzo"}</button>)}</div>
      {datos && <><label>{txt("Frase de su tarjeta", undefined, "juego")}<input maxLength={80} value={datos.frase} onChange={(e) => setDatos({ ...datos, frase: e.target.value })} /></label>
        <label>{txt("Cómo es y qué hace", undefined, "juego")}<textarea rows={12} maxLength={8000} value={datos.como} onChange={(e) => setDatos({ ...datos, como: e.target.value })} /></label>
        <label>{txt("Lo que sabe (una cosa por línea)", undefined, "juego")}<textarea rows={6} value={sabe} onChange={(e) => setSabe(e.target.value)} /></label>
        <p className="jg-suave">{txt("Las normas de seguridad, y en Gonzo cómo se programa en Roblox, van siempre detrás y no se cambian aquí.", undefined, "juego")}</p>
        <button type="submit" className="jg-boton" disabled={guarda}>{guarda ? txt("Un momento…", undefined, "juego") : txt("Guardar", undefined, "juego")}</button></>}
      {aviso && <p role="status">{aviso}</p>}
    </form>
  );
}
