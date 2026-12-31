// Podcast: te entrevistan con cara o grabas solo tu voz, le pones efectos y lo llevas al editor de vídeo.
// PODCAST_V1 - lo grabado vive en este aparato hasta que la persona lo lleva al editor. Aquí no se publica nada.
import { useCallback, useEffect, useRef, useState } from "react";
import { AudioLines, Clapperboard, Download, Mic, Play, Square, Trash2, Video } from "lucide-react";
import { useAppBridge } from "../../lib/app-bridge";
import { MandosVoz, type Receta } from "../../voz-fx/MandosVoz";
import { download, fileName } from "../world-studio-v1/live/rodaje-salida";
import { Chips, Segments, Slider, Toggle } from "../world-studio-v1/parts";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { borra, DE_SERIE, guarda, pelicula, sitio, tomas, type Toma } from "./almacen";
import { abreNuance, estado, type Cara, type Encargo } from "./cara";
import { aMp3, ligero } from "./comprime";
import { alEditor } from "./entrega";
import { abreMicro, Grabadora, HZ, MINUTO } from "./grabadora";
import { prueba, saca } from "./mezcla";
import type { Quien } from "./turnos";
import "../piel-v1/espacio.css";
import "../world-studio-v1/world-studio.css";
import "./podcast.css";

type Clase = Toma["clase"];
interface EnMarcha { corta: AbortController; micro?: MediaStream; cara?: Cara; ctx?: AudioContext; graba?: Grabadora }
interface Borrador extends Encargo { cascos: boolean; camara: boolean }
const CLAVE = "agntia-podcast.borrador.v1", RECETAS = "agntia-podcast.voces.v1", MINUTOS = [5, 10, 20, 30] as const;
const NUEVO: Borrador = { titulo: "", briefing: "", texto: "", minutos: 10, agntia: true, cascos: true, camara: true };
const lee = <T,>(clave: string, serie: T): T => { try { const v: unknown = JSON.parse(localStorage.getItem(clave) ?? "null"); return v === null ? serie : Array.isArray(serie) ? (v as T) : { ...serie, ...(v as object) }; } catch { return serie; } };
const escribe = (clave: string, v: unknown) => { try { localStorage.setItem(clave, JSON.stringify(v)); } catch { /* solo esta vez */ } };
const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const porque = (e: unknown, serie: string) => e instanceof Error && e.message ? e.message : serie;
const megas = (n: number) => `${(n / 1e6).toLocaleString("es-ES", { maximumFractionDigits: n < 1e7 ? 1 : 0 })} MB`;
const cuando = (at: number) => new Date(at).toLocaleDateString("es-ES", { day: "numeric", month: "long" });

export default function Podcast() {
  const bridge = useAppBridge(), [ve, setVe] = useState<"inicio" | Clase | "toma">("inicio"), [todas, setTodas] = useState<Toma[] | null>(null), [abierta, setAbierta] = useState<Toma | null>(null), [mal, setMal] = useState(""), [grabando, setGrabando] = useState(false);
  const recarga = useCallback(() => tomas().then(setTodas, (e: unknown) => { setTodas([]); setMal(porque(e, "Este navegador no deja guardar.")); }), []);
  useEffect(() => { void recarga(); }, [recarga]);
  const atras = () => { if (ve === "inicio") bridge?.go("apps"); else { setVe("inicio"); setAbierta(null); void recarga(); } };
  const hecha = (t: Toma) => { setAbierta(t); setVe("toma"); void recarga(); };
  return (
    <Pantalla className="pc-root">
      {!grabando && <Cabecera title={ve === "toma" && abierta ? abierta.titulo : ve === "voz" ? "Solo mi voz" : ve === "entrevista" ? "Entrevista" : "Podcast"} star={ve === "inicio"} onBack={atras} action={null} />}
      <div className="pc-body" data-grabando={grabando || undefined}>
        {mal && <p className="pz-error" role="alert">{mal}</p>}
        {ve === "inicio" && <>
          <div className="pc-puertas">
            <button type="button" onClick={() => setVe("entrevista")}><span><Video size={24} /></span><b>Entrevista</b><small>Te pregunta una cara y os grabo a los dos</small></button>
            <button type="button" onClick={() => setVe("voz")}><span><Mic size={24} /></span><b>Solo mi voz</b><small>Habla o canta, y ponle efectos</small></button>
          </div>
          {todas && todas.length > 0 && <><h2 className="pc-titulo">Lo que has grabado</h2><div className="pz-list">{todas.map((t) => <button type="button" key={t.id} onClick={() => { setAbierta(t); setVe("toma"); }}><span className="pc-icono">{t.clase === "voz" ? <AudioLines size={20} /> : <Clapperboard size={20} />}</span><span><b>{t.titulo}</b><small>{reloj(t.muestras / t.hz)} · {cuando(t.at)}{t.estado === "grabando" ? " · se cortó, pero está guardado" : ""}</small></span></button>)}</div></>}
        </>}
        {(ve === "entrevista" || ve === "voz") && <Graba key={ve} clase={ve} onGrabando={setGrabando} onHecha={hecha} />}
        {ve === "toma" && abierta && <Edita key={abierta.id} toma={abierta} onBorrada={() => { setAbierta(null); setVe("inicio"); void recarga(); }} />}
      </div>
    </Pantalla>
  );
}

function Graba({ clase, onGrabando, onHecha }: { clase: Clase; onGrabando(si: boolean): void; onHecha(t: Toma): void }) {
  const [b, setB] = useState<Borrador>(() => lee(CLAVE, NUEVO)), [fase, setFase] = useState<"prepara" | "abre" | "graba" | "guarda">("prepara"), [mal, setMal] = useState(""), [aviso, setAviso] = useState(""), [seg, setSeg] = useState(0), [quedan, setQuedan] = useState<number | null>(null), [dice, setDice] = useState("");
  const yo = useRef<HTMLVideoElement>(null), suya = useRef<HTMLVideoElement>(null), voz = useRef<HTMLAudioElement>(null), nivel = useRef<Record<Quien, HTMLSpanElement | null>>({ tu: null, ella: null });
  const va = useRef<EnMarcha | null>(null), acabando = useRef(false), entrevista = clase === "entrevista", con = entrevista || b.camara;
  const pon = (c: Partial<Borrador>) => setB((v) => { const n = { ...v, ...c }; escribe(CLAVE, n); return n; });
  useEffect(() => { if (!entrevista) return; let vivo = true; estado().then((e) => { if (!vivo) return; setQuedan(e.quedan); if (!e.listo) setAviso("Falta poner la llave de Nuance en el servidor. Mientras, puedes grabar solo tu voz."); }, (e: unknown) => { if (vivo) setAviso(porque(e, "No se puede hablar con el servidor.")); }); return () => { vivo = false; }; }, [entrevista]);
  const suelta = () => { const x = va.current; va.current = null; if (!x) return; x.corta.abort(); x.cara?.cuelga(); for (const t of x.micro?.getTracks() ?? []) t.stop(); void x.ctx?.close().catch(() => undefined); };
  useEffect(() => () => { const g = va.current?.graba; if (g) void g.para().catch(() => undefined).finally(suelta); else suelta(); onGrabando(false); }, []);

  const para = async () => {
    const x = va.current; if (!x || acabando.current) return; acabando.current = true;
    if (!x.graba) { suelta(); setFase("prepara"); onGrabando(false); acabando.current = false; return; }
    setFase("guarda");
    try { const t = await x.graba.para(); suelta(); onGrabando(false); onHecha(t); } catch (e) { suelta(); onGrabando(false); setFase("prepara"); setMal(porque(e, "No se ha podido cerrar la grabación. Lo grabado está en la lista.")); } finally { acabando.current = false; }
  };
  const empieza = async () => {
    if (va.current) return; setMal(""); setDice(""); setSeg(0);
    const minutos = entrevista ? b.minutos : 10, libre = await sitio();
    if (libre !== null && libre < (con ? MINUTO : HZ * 4 * 60) * minutos) { setMal(`En este aparato no cabe una grabación de ${minutos} minutos. Borra alguna toma o haz una más corta.`); return; }
    const x: EnMarcha = { corta: new AbortController() }; va.current = x; setFase("abre"); onGrabando(true);
    try {
      const ctx = x.ctx = new AudioContext({ sampleRate: HZ, latencyHint: "interactive" }); void ctx.resume().catch(() => undefined);
      const micro = await abreMicro(b.cascos, con); if (va.current !== x) { for (const t of micro.getTracks()) t.stop(); return; }
      x.micro = micro; if (yo.current && con) { yo.current.srcObject = new MediaStream(micro.getVideoTracks()); void yo.current.play().catch(() => undefined); }
      if (entrevista) {
        const { titulo, briefing, texto, minutos: m, agntia } = b;
        x.cara = await abreNuance({ titulo: titulo.trim(), briefing: briefing.trim(), texto: texto.trim(), minutos: m, agntia }, { video: suya.current!, audio: voz.current! }, { fin: () => void para(), escribe: (quien, t) => setDice((d) => ((d.startsWith(quien) ? d : `${quien}|`) + t).slice(0, 5000)) }, x.corta.signal);
        if (va.current !== x) { x.cara.cuelga(); return; }
      }
      const toma: Toma = { id: crypto.randomUUID(), at: Date.now(), titulo: b.titulo.trim() && entrevista ? b.titulo.trim() : entrevista ? "Entrevista" : `Voz del ${cuando(Date.now())}`, clase, hz: HZ, estado: "grabando", muestras: 0, video: {}, ajustes: DE_SERIE() };
      const g = new Grabadora(ctx, toma, setMal); await g.empiezaYa({ tu: micro, ...(x.cara ? { ella: x.cara.stream } : {}) }); x.graba = g;
      if (va.current !== x) { await g.para(); return; }
      setFase("graba"); await x.cara?.saluda();
    } catch (e) { if (va.current !== x) return; const g = x.graba; if (g) await g.para().catch(() => undefined); suelta(); onGrabando(false); setFase("prepara"); setMal(porque(e, "No se ha podido empezar.")); }
  };
  useEffect(() => {
    if (fase !== "graba") return; let raf = 0; const datos = new Uint8Array(512);
    const pinta = () => { const g = va.current?.graba; if (g) { setSeg((s) => Math.floor(g.segundos()) === s ? s : Math.floor(g.segundos())); for (const q of ["tu", "ella"] as const) { const el = nivel.current[q]; if (!el) continue; g.mide[q].getByteTimeDomainData(datos); let p = 0; for (const v of datos) p = Math.max(p, Math.abs(v - 128) / 128); el.style.transform = `scaleX(${Math.min(1, p * 1.6)})`; } } raf = requestAnimationFrame(pinta); };
    pinta(); return () => cancelAnimationFrame(raf);
  }, [fase]);

  const puede = !entrevista || (b.titulo.trim() !== "" && b.briefing.trim() !== "" && (quedan === null || quedan >= b.minutos)), linea = dice.slice(dice.indexOf("|") + 1).split(/(?<=[.!?])\s+/).slice(-2).join(" ");
  if (fase !== "prepara") return (
    <section className="pc-plato" aria-label="Grabación">
      <div className="pc-caras" data-una={!entrevista || undefined}>
        {entrevista && <figure><video ref={suya} autoPlay playsInline muted /><audio ref={voz} autoPlay /><figcaption>Mira<i><span ref={(el) => { nivel.current.ella = el; }} /></i></figcaption></figure>}
        <figure data-voz={!con || undefined}>{con ? <video ref={yo} className="pc-espejo" autoPlay playsInline muted /> : <Mic size={54} />}<figcaption>Tú<i><span ref={(el) => { nivel.current.tu = el; }} /></i></figcaption></figure>
      </div>
      {mal && <p className="pc-mal" role="alert">{mal}</p>}
      {fase === "graba" && linea && <p className="pc-dice">{linea}</p>}
      <div className="pc-pie"><span className="pc-reloj" data-on={fase === "graba" || undefined} role="status">{fase === "abre" ? entrevista ? "Llamando…" : "Preparando…" : fase === "guarda" ? "Guardando…" : reloj(seg)}</span>
        <button type="button" className="pc-parar" disabled={fase === "guarda"} onClick={() => void para()}>{fase === "abre" ? "Cancelar" : <><Square size={18} />Terminar</>}</button></div>
    </section>
  );
  return (
    <form className="ws-root pc-form" onSubmit={(e) => { e.preventDefault(); void empieza(); }}>
      {(mal || aviso) && <p className="pz-error" role="alert">{mal || aviso}</p>}
      {entrevista && <>
        <label className="ws-field"><span>Título</span><input value={b.titulo} maxLength={120} placeholder="De qué va el episodio" onChange={(e) => pon({ titulo: e.target.value })} /></label>
        <label className="ws-field"><span>Briefing</span><textarea rows={4} maxLength={3000} value={b.briefing} placeholder="Qué temas tiene que tocar y qué tono quieres" onChange={(e) => pon({ briefing: e.target.value })} /></label>
        <label className="ws-field"><span>Texto</span><textarea rows={6} maxLength={9000} value={b.texto} placeholder="Pega aquí lo que tiene que saber" onChange={(e) => pon({ texto: e.target.value })} /></label>
        <div className="ws-field"><span>Como mucho</span><Chips label="Minutos" options={MINUTOS.map((m) => `${m} min`)} value={`${b.minutos} min`} onChange={(v) => pon({ minutos: Number.parseInt(v, 10) })} /></div>
        <Toggle label="Que sepa lo que sabe Agntia" note="Le ayuda a preguntar. Se envía a Nuance." value={b.agntia} onChange={(agntia) => pon({ agntia })} />
      </>}
      {!entrevista && <Toggle label="Grabar también la cámara" value={b.camara} onChange={(camara) => pon({ camara })} />}
      <Toggle label="Llevo cascos" note={b.cascos ? "Tu voz se graba tal cual: es como mejor suena." : "Sin cascos la voz pierde calidad, para que no se cuele el altavoz."} value={b.cascos} onChange={(cascos) => pon({ cascos })} />
      <button type="submit" className="pz-main" disabled={!puede}>{entrevista ? <Video size={20} /> : <Mic size={20} />}Empezar a grabar</button>
      {entrevista && <p className="pz-quiet">Habla en inglés. {quedan === null ? "" : `Hoy quedan ${quedan} minutos de entrevista.`}</p>}
    </form>
  );
}

const PISTAS: Record<Quien, string> = { tu: "Tu voz", ella: "Su voz" }, TROZO = 12;
function Edita({ toma: inicial, onBorrada }: { toma: Toma; onBorrada(): void }) {
  const bridge = useAppBridge(), [t, setT] = useState(inicial), [quien, setQuien] = useState<Quien>("tu"), [desde, setDesde] = useState(0), [mias, setMias] = useState<Receta[]>(() => lee(RECETAS, [] as Receta[])), [hace, setHace] = useState(""), [dicho, setDicho] = useState(""), [mal, setMal] = useState(""), [suena, setSuena] = useState(false), [seguro, setSeguro] = useState(false), [lleva, setLleva] = useState(false), [baja, setBaja] = useState(false);
  const ctx = useRef<AudioContext | null>(null), fuente = useRef<AudioBufferSourceNode | null>(null), corta = useRef<AbortController | null>(null), ahora = useRef(t); ahora.current = t;
  const dura = t.muestras / t.hz, a = t.ajustes, dos = t.clase === "entrevista", tope = Math.max(0, Math.floor(dura - 1));
  useEffect(() => () => { corta.current?.abort(); fuente.current?.stop(); void ctx.current?.close().catch(() => undefined); }, []);
  // Los mandos se mueven muchas veces por segundo: se guarda al parar.
  useEffect(() => { if (t === inicial) return; const w = setTimeout(() => void guarda(t).catch((e: unknown) => setMal(porque(e, "No se han podido guardar los mandos."))), 400); return () => { clearTimeout(w); void guarda(ahora.current).catch(() => undefined); }; }, [t, inicial]);
  const pon = <K extends keyof Toma["ajustes"]>(k: K, v: Toma["ajustes"][K][Quien]) => setT((x) => ({ ...x, ajustes: { ...x.ajustes, [k]: { ...x.ajustes[k], [quien]: v } } }));
  const sonido = async () => { const c = ctx.current ??= new AudioContext({ sampleRate: t.hz }); await c.resume().catch(() => undefined); return { ctx: c, sale: c.destination as AudioNode }; };
  const trozo = async (conEfectos: boolean): Promise<AudioBuffer> => {
    const { ctx: c } = await sonido(), ajustes = conEfectos ? a : { ...a, fx: { tu: {}, ella: {} }, volumen: { tu: quien === "tu" ? a.volumen.tu : 0, ella: quien === "ella" ? a.volumen.ella : 0 } };
    const y = await prueba(t, ajustes, Math.min(desde, tope), TROZO), b = c.createBuffer(1, y.length, t.hz); b.copyToChannel(y as Float32Array<ArrayBuffer>, 0); return b;
  };
  const juntas = async () => {
    if (suena) { fuente.current?.stop(); return; } setMal(""); setSuena(true);
    try { const b = await trozo(true), { ctx: c, sale } = await sonido(), f = fuente.current = c.createBufferSource(); f.buffer = b; f.connect(sale); f.onended = () => setSuena(false); f.start(); } catch (e) { setSuena(false); setMal(porque(e, "No ha podido sonar.")); }
  };
  const trabaja = async (que: (s: AbortSignal) => Promise<string>) => { if (corta.current) return; const c = corta.current = new AbortController(); setMal(""); setDicho(""); setHace("Preparando…"); try { const r = await que(c.signal); if (!c.signal.aborted) setDicho(r); } catch (e) { if (!c.signal.aborted) setMal(porque(e, "No se ha podido terminar.")); } finally { corta.current = null; setHace(""); } };
  const base = fileName(t.titulo), alSacar = (p: number) => setHace(`Preparando el sonido: ${Math.round(p * 100)} %`);
  const bajaSonido = (mp3: boolean) => { setBaja(false); void trabaja(async (s) => { const wav = await saca(t, a, alSacar, s), b = mp3 ? await aMp3(wav, (p) => setHace(`Comprimiendo: ${Math.round(p * 100)} %`), s) : wav; await download(b, `${base}.${mp3 ? "mp3" : "wav"}`); return `Descargado: ${megas(b.size)}.`; }); };
  const bajaVideo = (q: Quien, comprimido: boolean) => { setBaja(false); void trabaja(async (s) => { const v = await pelicula(t, q); if (!v) throw new Error("Este vídeo no se guardó."); const b = comprimido ? await ligero(v, (p) => setHace(`Comprimiendo el vídeo: ${Math.round(p * 100)} %`), s) : v; await download(b, `${base}-${q}.${b.type.includes("mp4") ? "mp4" : "webm"}`); return `Descargado: ${megas(b.size)}.`; }); };
  const edita = (formato: "horizontal" | "vertical") => { setLleva(false); void trabaja(async (s) => `Listo: abre «${await alEditor(t, formato, setHace, s)}» en Vídeo, dentro de Agntia Code.`); };
  return (
    <div className="pc-edita">
      {dura > TROZO && <div className="ws-root pc-mandos"><Slider label={`Oír desde ${reloj(desde)}`} value={desde} max={tope} onChange={setDesde} /></div>}
      <div className="pc-fila">
        <button type="button" className="pz-second" onClick={() => void juntas()}>{suena ? <Square size={18} /> : <Play size={18} />}{suena ? "Parar" : dos ? "Oír las dos" : "Oír cómo queda"}</button>
        {dos || t.video.tu ? <button type="button" className="pz-main" disabled={hace !== ""} onClick={() => setLleva(true)}><Clapperboard size={18} />Llevar al editor</button> : null}
        <button type="button" className={dos || t.video.tu ? "pz-second" : "pz-main"} disabled={hace !== ""} onClick={() => setBaja(true)}><Download size={18} />Descargar</button>
      </div>
      {hace && <p className="pc-hace" role="status">{hace}<button type="button" onClick={() => corta.current?.abort()}>Cancelar</button></p>}
      {dicho && <p className="pc-hace" role="status">{dicho}{dicho.startsWith("Listo") && <button type="button" onClick={() => bridge?.open("codigo")}>Abrir</button>}</p>}
      {mal && <p className="pz-error" role="alert">{mal}</p>}
      <div className="ws-root pc-mandos">
        {dos && <Segments label="Qué voz" options={["Tu voz", "Su voz"]} value={PISTAS[quien]} onChange={(v) => setQuien(v === "Tu voz" ? "tu" : "ella")} />}
        <Slider label="Volumen" value={a.volumen[quien]} max={200} unit="%" onChange={(v) => pon("volumen", v)} />
        <Slider label="Sonido de estudio" value={a.estudio[quien]} unit="%" onChange={(v) => pon("estudio", v)} />
        <MandosVoz key={quien} fx={a.fx[quien]} onFx={(fx) => pon("fx", fx)} voces={[]} mias={mias} onMias={(m) => { setMias(m); escribe(RECETAS, m); }} sonido={sonido} habla={() => Promise.resolve(null)} frase="" toma={() => trozo(false)} />
      </div>
      <div className="pc-fila">
        <button type="button" className="pz-second" onClick={() => setSeguro(true)}><Trash2 size={18} />Borrar</button>
      </div>
      {baja && <Hoja title="Descargar" onClose={() => setBaja(false)}>
        <div className="pc-fila"><button type="button" className="pz-main" onClick={() => bajaSonido(true)}>Sonido en MP3</button>{(["tu", "ella"] as const).filter((q) => t.video[q]).map((q) => <button key={q} type="button" className="pz-second" onClick={() => bajaVideo(q, true)}>{q === "tu" ? "Mi vídeo, ligero" : "Su vídeo, ligero"}</button>)}</div>
        <p className="pz-quiet">El vídeo ligero lleva la voz sin efectos. Para el episodio montado, llévalo al editor.</p>
        <h3 className="pc-titulo">En calidad original</h3>
        <div className="pc-fila"><button type="button" className="pz-second" onClick={() => bajaSonido(false)}>Sonido en WAV</button>{(["tu", "ella"] as const).filter((q) => t.video[q]).map((q) => <button key={q} type="button" className="pz-second" onClick={() => bajaVideo(q, false)}>{q === "tu" ? "Mi vídeo" : "Su vídeo"}</button>)}</div>
      </Hoja>}
      {lleva && <Hoja title="¿Cómo lo quieres?" onClose={() => setLleva(false)}><div className="pc-fila"><button type="button" className="pz-second" onClick={() => edita("horizontal")}>Horizontal</button><button type="button" className="pz-second" onClick={() => edita("vertical")}>Vertical</button></div><p className="pz-quiet">Sale quien habla, a pantalla entera, con las voces como las has dejado. Allí le pones subtítulos, música y cortos.</p></Hoja>}
      {seguro && <Hoja title="¿Borrar esta toma?" onClose={() => setSeguro(false)}><p>Se borra de este aparato y no se puede recuperar. Lo que ya llevaste al editor sigue allí.</p><div className="pc-fila"><button type="button" className="pz-second" onClick={() => setSeguro(false)}>No</button><button type="button" className="pz-main" onClick={() => void borra(t.id).then(onBorrada, (e: unknown) => { setSeguro(false); setMal(porque(e, "No se ha podido borrar.")); })}>Sí, borrar</button></div></Hoja>}
    </div>
  );
}
