// MODELOS_CHAT_V1 - la aplicación de un modelo: se habla con él directamente, con sus chats, sus proyectos y sus ajustes.
import { useCallback, useEffect, useRef, useState } from "react";
import { local, txt } from "../../i18n";
import { ArrowUp, CodeXml, Copy, ImagePlus, Menu, Mic, Pencil, Plus, RefreshCw, Settings2, Square, SquarePen, X } from "lucide-react";
import { type AjustesModelo, APP_MODELO, type ChatModelo, type MensajeChat, type ModeloAppId, NIVELES, type VistaModelo } from "@agente/domain/modelos-chat";
import { decir, type Envio, readChat, readModelo, setAjustes } from "../../api/modelos";
import ResponseActions from "../../components/chat/ResponseActions";
import LiveInk from "../../components/chat-ux-v2/LiveInk";
import Markdown from "../../components/chat-ux-v2/Markdown";
import "../../components/chat-ux-v2/chat-ux-v2.css";
import { useAppBridge } from "../../lib/app-bridge";
import { uploadForChat } from "../../lib/chat-photo";
import { collectSpeech, speechRecognitionConstructor, type SpeechRecognitionLike } from "../../ux/speech-recognition";
import { said } from "../piel-v1/Pedir";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { Ajustes, Lista } from "./Hojas";
import "../piel-v1/espacio.css";
import "./modelos.css";

const IDEAS = [txt("Ayúdame a escribir un mensaje"), txt("Explícame algo fácil"), txt("Dame ideas para mi negocio"), txt("Resume un texto")];
interface Vivo { texto: string; piensa: boolean; acaba: boolean }

export default function Modelo({ app: id }: { app: ModeloAppId }) {
  const app = APP_MODELO[id], bridge = useAppBridge();
  const [vista, setVista] = useState<VistaModelo | null>(null), [chat, setChat] = useState<ChatModelo | null>(null), [mensajes, setMensajes] = useState<MensajeChat[]>([]), [proyecto, setProyecto] = useState<string | null>(null);
  const [vivo, setVivo] = useState<Vivo | null>(null), [bad, setBad] = useState(""), [hoja, setHoja] = useState<"lista" | "ajustes" | "mas" | null>(null), [coding, setCoding] = useState(false);
  const [texto, setTexto] = useState(""), [foto, setFoto] = useState<{ id: string; nombre: string } | null>(null), [subiendo, setSubiendo] = useState(false), [desde, setDesde] = useState<string | null>(null), [copiado, setCopiado] = useState<string | null>(null);
  const corte = useRef<AbortController | null>(null), abre = useRef<AbortController | null>(null), fin = useRef<HTMLDivElement>(null), charla = useRef<HTMLDivElement>(null), caja = useRef<HTMLTextAreaElement>(null), pegado = useRef(true);

  const relee = useCallback(() => readModelo(id).then(setVista, (e) => setBad(said(e))), [id]);
  useEffect(() => { void relee(); return () => { corte.current?.abort(); abre.current?.abort(); }; }, [relee]);
  // Sigue el final mientras escribe, salvo que la persona haya subido a leer.
  useEffect(() => {
    const mira = () => { const y = fin.current?.getBoundingClientRect().top; if (y !== undefined) pegado.current = y < window.innerHeight + 90; };
    const crece = new ResizeObserver(() => { if (pegado.current) fin.current?.scrollIntoView({ block: "end" }); });
    document.addEventListener("scroll", mira, { capture: true, passive: true }); if (charla.current) crece.observe(charla.current);
    return () => { document.removeEventListener("scroll", mira, { capture: true }); crece.disconnect(); };
  }, []);
  useEffect(() => { const el = caja.current; if (el) { el.style.height = "auto"; el.style.height = `${Math.min(el.scrollHeight, 180)}px`; } }, [texto]);

  const para = () => { corte.current?.abort(); corte.current = null; };
  const limpia = () => { para(); abre.current?.abort(); setVivo(null); setBad(""); setDesde(null); setTexto(""); setFoto(null); };
  const nuevo = (p: string | null = null) => { limpia(); setChat(null); setMensajes([]); setProyecto(p); setHoja(null); setCoding(false); };
  const abrir = async (c: ChatModelo) => {
    limpia(); setHoja(null); const a = new AbortController(); abre.current = a;
    try { const r = await readChat(id, c.id, a.signal); if (a.signal.aborted) return; pegado.current = true; setChat(r.chat); setProyecto(r.chat.proyecto); setCoding(Boolean(r.chat.coding)); setMensajes(r.mensajes); } catch (e) { if (!a.signal.aborted) setBad(said(e)); }
  };
  const envia = async (input: Envio) => {
    if (corte.current) return;
    const c = new AbortController(); corte.current = c; let dicho = "", este = chat;
    const mio = { id: "mio", de: "persona" as const, texto: input.texto, at: "", ...(foto && !input.desde ? { foto } : {}) }, antes = mensajes, borrador = { texto, foto, desde };
    setBad(""); setDesde(null); setTexto(""); setFoto(null); pegado.current = true; setVivo({ texto: "", piensa: false, acaba: false });
    setMensajes((all) => { const cut = input.desde ? all.findIndex((m) => m.id === input.desde) : -1; return [...(cut >= 0 ? all.slice(0, cut) : all), { ...mio, ...(cut >= 0 && all[cut]!.foto ? { foto: all[cut]!.foto } : {}) }]; });
    const guarda = (m: MensajeChat) => { setMensajes((all) => [...all, m]); setVivo(null); };
    let empezado = false;
    try {
      await decir(id, { ...input, coding }, (p) => {
        if (c.signal.aborted) return;
        if (p.empieza) { empezado = true; este = p.empieza.chat; setChat(este); setProyecto(este.proyecto); setMensajes((all) => all.map((m) => m.id === "mio" ? p.empieza!.mensaje : m)); }
        if (p.piensa) setVivo((v) => v && { ...v, piensa: true });
        if (p.t) { dicho += p.t; setVivo((v) => v && { ...v, texto: dicho }); }
        if (p.acaba) { if (p.acaba.fallo) setBad(p.acaba.fallo); if (p.acaba.mensaje) guarda(p.acaba.mensaje); else setVivo(null); }
      }, c.signal);
    } catch (e) {
      const parado = c.signal.aborted;
      if (parado && corte.current !== null && corte.current !== c) return;
      if (dicho) guarda({ id: `corte-${Date.now()}`, de: "modelo", texto: dicho, at: new Date().toISOString(), parada: true }); else setVivo(null);
      // Si no llegó a salir, lo escrito vuelve a su sitio.
      if (!empezado) { setMensajes(antes); setTexto((t) => t || borrador.texto || input.texto); setFoto((f) => f ?? borrador.foto); setDesde(borrador.desde); }
      if (!parado) setBad(said(e) || txt("Se ha cortado. Prueba otra vez."));
    } finally { if (corte.current === c) corte.current = null; void relee(); }
  };
  const manda = () => { const t = texto.trim(); if ((!t && !foto) || vivo || subiendo) return; oido.current?.stop(); void envia({ texto: t, ...(chat ? { chat: chat.id } : proyecto ? { proyecto } : {}), ...(foto && !desde ? { foto: foto.id } : {}), ...(desde ? { desde } : {}) }); };
  const ultima = [...mensajes].reverse().find((m) => m.de === "persona");
  const repite = () => { if (chat && ultima && ultima.id !== "mio") void envia({ chat: chat.id, texto: ultima.texto, desde: ultima.id }); };
  const ajusta = async (next: Partial<AjustesModelo>) => { try { const a = await setAjustes(id, next); setVista((v) => v && { ...v, ajustes: a }); } catch (e) { setBad(said(e)); } };
  const copia = async (m: MensajeChat) => { try { await navigator.clipboard.writeText(m.texto); setCopiado(m.id); setTimeout(() => setCopiado(null), 1500); } catch { setBad(txt("No se ha podido copiar.")); } };
  const pon = async (file: File | undefined) => { if (!file) return; setSubiendo(true); setBad(""); try { const f = await uploadForChat(file); setFoto({ id: f.id, nombre: f.name }); } catch (e) { setBad(said(e)); } finally { setSubiendo(false); } };

  const oido = useRef<SpeechRecognitionLike | null>(null), [oye, setOye] = useState(false), Ear = speechRecognitionConstructor();
  useEffect(() => () => oido.current?.abort?.(), []);
  const dicta = () => {
    if (oye) { oido.current?.stop(); return; } if (!Ear) return;
    const r = new Ear(), before = texto.trim(); r.lang = local(); r.continuous = false; r.interimResults = true;
    r.onresult = (e) => setTexto([before, collectSpeech(e)].filter(Boolean).join(" ")); r.onend = r.onerror = () => { setOye(false); oido.current = null; };
    oido.current = r; try { r.start(); setOye(true); } catch { setOye(false); }
  };

  const modelo = vista?.modelos.find((m) => m.id === vista.ajustes.modelo), suProyecto = vista?.proyectos.find((p) => p.id === proyecto), vacio = !mensajes.length && !vivo, sin = vista && !vista.modelos.length;
  const nombreDe = (x?: string) => app.modelos.find((m) => m.id === x)?.nombre;
  const lista = vista && <Lista app={app} vista={vista} abierto={chat?.id} proyecto={proyecto} onChat={(c) => void abrir(c)} onNuevo={nuevo} onCambio={relee} onBorrado={(x) => { if (x === null || x === chat?.id) nuevo(); }} onMovido={(c) => { if (c.id === chat?.id) { setChat(c); setProyecto(c.proyecto); } }} />;
  return (
    <Pantalla className="es-root mc-root">
      <Cabecera title={app.nombre} eyebrow={suProyecto ? `${modelo?.nombre ?? app.casa} · ${suProyecto.nombre}` : modelo?.nombre ?? app.casa} onBack={() => bridge?.go("apps")} action={<>
        <button type="button" className="pz-round mc-menu" aria-label={txt("Tus chats")} title={txt("Tus chats")} onClick={() => setHoja("lista")}><Menu size={20} /></button>
        <button type="button" className="pz-round" aria-label={txt("Chat nuevo")} title={txt("Chat nuevo")} onClick={() => nuevo(proyecto)}><SquarePen size={19} /></button>
        <button type="button" className="pz-round" aria-label={txt("Ajustes")} title={txt("Ajustes")} disabled={!vista} onClick={() => setHoja("ajustes")}><Settings2 size={20} /></button></>} />
      <div className="mc-cols">
        <aside className="mc-side" aria-label={txt("Tus chats")}>{lista}</aside>
        <div className="mc-main">
          <div className="es-body mc-talk" ref={charla} role="log" aria-label={txt("Charla con {app}", { app: app.nombre })} aria-busy={Boolean(vivo)}>
            {vacio && vista && <div className="mc-first"><h2>{sin ? txt("{app} no está disponible", { app: app.nombre }) : txt("¿En qué te ayudo?")}</h2><p>{sin ? txt("Falta su llave en el servidor.") : modelo?.nota}</p></div>}
            {mensajes.map((m) => m.de === "persona"
              ? <div key={m.id} className="mc-mine"><p>{m.foto && <span className="mc-photo"><ImagePlus size={15} aria-hidden="true" />{m.foto.nombre}</span>}{m.texto}</p>{!vivo && chat && <button type="button" className="mc-act" aria-label={txt("Corregir este mensaje")} title={txt("Corregir")} onClick={() => { setDesde(m.id); setTexto(m.texto); caja.current?.focus(); }}><Pencil size={15} /></button>}</div>
              : <div key={m.id} className="mc-his"><Markdown text={m.texto} />{m.parada && <small className="pz-quiet">{txt("Se paró aquí.")}</small>}
                <div className="mc-acts"><button type="button" className="mc-act" aria-label={txt("Copiar")} title={txt("Copiar")} onClick={() => void copia(m)}><Copy size={15} /></button>{m === mensajes.at(-1) && !vivo && <button type="button" className="mc-act" aria-label={txt("Contestar otra vez")} title={txt("Contestar otra vez")} onClick={repite}><RefreshCw size={15} /></button>}<ResponseActions text={m.texto} /><small>{copiado === m.id ? txt("Copiado") : nombreDe(m.modelo)}</small></div></div>)}
            {vivo && <div className="mc-his">{vivo.texto ? <LiveInk text={vivo.texto} done={vivo.acaba} onSettled={() => undefined} /> : <p className="mc-wait" role="status">{vivo.piensa ? txt("Está pensando…") : txt("Un momento…")}</p>}</div>}
            {bad && <div className="mc-bad"><p className="pz-error" role="alert">{bad}</p>{!vivo && chat && mensajes.at(-1)?.de === "persona" && <button type="button" className="pz-second" onClick={repite}>{txt("Probar otra vez")}</button>}</div>}
            <div ref={fin} className="mc-end" />
          </div>
          <section className="es-ask mc-ask" aria-label={txt("Escribir a {app}", { app: app.nombre })} aria-busy={Boolean(vivo)}>
            {vacio && !texto && !sin && <div className="es-chips">{(vista?.modelos.length ?? 0) > 1 ? vista!.modelos.map((m) => <button key={m.id} type="button" aria-pressed={m.id === modelo?.id} onClick={() => void ajusta({ modelo: m.id })}>{m.nombre}<small>{NIVELES[m.nivel]}</small></button>) : IDEAS.map((x) => <button key={x} type="button" onClick={() => { setTexto(`${x}: `); caja.current?.focus(); }}>{x}</button>)}</div>}
            {(foto || subiendo || desde) && <div className="mc-with">{desde ? txt("Corrigiendo un mensaje. Se quita lo que venía después.") : subiendo ? txt("Subiendo la foto…") : foto!.nombre}{!subiendo && <button type="button" className="mc-act" aria-label={desde ? txt("Dejar de corregir") : txt("Quitar la foto")} onClick={() => { if (desde) { setDesde(null); setTexto(""); } else setFoto(null); }}><X size={16} /></button>}</div>}
            <form onSubmit={(e) => { e.preventDefault(); manda(); }}>
              <button type="button" className="es-go" data-on={coding || undefined} disabled={Boolean(vivo) || Boolean(sin)} aria-haspopup="dialog" aria-label={coding ? txt("Añadir. Coding está encendido") : txt("Añadir")} title={txt("Añadir")} onClick={() => setHoja("mas")}>{coding ? <CodeXml size={19} /> : <Plus size={20} />}</button>
              <textarea ref={caja} rows={1} value={texto} maxLength={60_000} disabled={Boolean(sin)} placeholder={oye ? txt("Te escucho…") : txt("Escribe a {app}", { app: app.nombre })} aria-label={txt("Escribe a {app}", { app: app.nombre })} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) { e.preventDefault(); manda(); } }} />
              {vivo ? <button type="button" className="es-go" data-on onClick={para} aria-label={txt("Parar")}><Square size={16} /></button>
                : (texto.trim() || foto) && !oye ? <button type="submit" className="es-go" aria-label={txt("Enviar")} disabled={subiendo}><ArrowUp size={20} /></button>
                  : Ear ? <button type="button" className="es-go" data-on={oye || undefined} onClick={dicta} aria-label={oye ? txt("Dejar de dictar") : txt("Dictar")}><Mic size={19} /></button> : null}
            </form>
          </section>
        </div>
      </div>
      {hoja === "ajustes" && vista && <Ajustes app={app} vista={vista} onAjusta={ajusta} onClose={() => setHoja(null)} onVacio={() => { nuevo(); void relee(); }} />}
      {hoja === "mas" && <Hoja title={txt("Añadir")} onClose={() => setHoja(null)}>
        <div>
          {modelo?.fotos && !desde && <label className="mc-model mc-pick"><ImagePlus size={20} aria-hidden="true" /><span><b>{txt("Foto")}</b></span><input type="file" accept="image/*" aria-label={txt("Añadir una foto")} disabled={subiendo} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { setHoja(null); void pon(f); } }} /></label>}
          <button type="button" role="switch" aria-checked={coding} className="mc-model" onClick={() => { setCoding(!coding); setHoja(null); }}><CodeXml size={20} aria-hidden="true" /><span><b>Coding</b><small>{txt("Lee tus repos de GitHub, guarda en su rama y abre pull requests. Gasta más.")}</small></span><i /></button>
        </div>
      </Hoja>}
      {hoja === "lista" && vista && <Lista enHoja onClose={() => setHoja(null)} {...lista!.props} />}
    </Pantalla>
  );
}
