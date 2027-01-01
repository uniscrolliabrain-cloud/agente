// La casa del espacio de juegos: su portada, su barra lateral y su barra de abajo. Diseño del responsable, siempre en oscuro.
//
// JUEGO_CASA_V1 - sustituye a la portada y al menú de Agntia solo en este espacio. El juego, Drive, las hojas, el perfil
// y Agntia Code son las pantallas de siempre.
import { txt } from "../i18n";
import { Fragment, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { Bell, BookOpen, ChevronRight, CodeXml, Crown, Disc3, Eye, FileText, FileType2, Gamepad2, GraduationCap, HardDrive, Hammer, HeartPulse, Images, Infinity as Siempre, LogOut, MapPin, Phone, SmilePlus, Video, Menu, MessageCircleMore, Mountain, NotebookPen, ScanFace, PawPrint, PenTool, Play, Plus, Send, Settings2, Sheet, Ship, Sparkles, Star, Trees, UserRound, UsersRound, X, type LucideIcon } from "lucide-react";
import type { ChatAgent } from "../../../../packages/domain/src/agent-timeline";
import { leeAcademia, leeCasa, leeCursos, nombres, rotulo, type Academia as Camino, type Casa as Datos, type Cursos as Lista, type Mensaje, type Quien } from "../api/juego";
import type { AppView } from "../components/SidebarV2";
import { BrandMark } from "../components/BrandMark";
import type { CallMode } from "../lib/call";
import { AppBridgeContext, type AppBridge } from "../lib/app-bridge";
import { ComoSon, CrearJuego, Familia, Hablar, SinCode, Vigilar, type Charla } from "./Pantallas";
import { JuegosDelMundo } from "./Jugar";
import Musica from "./Musica";
import { musica } from "./musica-fondo";
import type { SesionDJ } from "../dj/sesion";
import { girar, soltarGiro, tumbado } from "../workspaces/world-studio-v1/live/girar";
import pinchar from "../dj/img/portada.webp";
import { dictating } from "../ux/speech-recognition";
import { piezasDelMuro } from "../../../../packages/domain/src/muro/index";
import { dicho, puesto, useTextos } from "./textos";
import { CARRUSELES } from "./consejos-datos";
import { Cara, CARAS, Globo } from "./Piezas";
import lago from "./img/lago.webp";
import manga from "./img/manga/portada.webp";
import nacar from "./img/nacar.webp";
import espejos from "./img/conocete/portada.webp";
import tejado from "./img/conocete/diario.webp";
import "./juego.css";

const Llamada = lazy(() => import("./Llamada")), Retratos = lazy(() => import("./Retratos"));
const MesaDJ = lazy(() => import("../dj/MesaDJ"));
const Ajedrez = lazy(() => import("./Ajedrez")), TarjetaAjedrez = lazy(async () => ({ default: (await import("./Ajedrez")).TarjetaAjedrez }));
const Cursos = lazy(() => import("./Cursos")), TiraCurso = lazy(async () => ({ default: (await import("./Cursos")).TiraCurso })), TarjetaCurso = lazy(async () => ({ default: (await import("./Cursos")).TarjetaCurso }));
const Academia = lazy(() => import("./Academia")), TarjetaMundo = lazy(async () => ({ default: (await import("./Academia")).TarjetaMundo })), Consejos = lazy(() => import("./Consejos")), PiezaMuro = lazy(() => import("./Muro"));
const PIEZAS = piezasDelMuro();
const Galeria = lazy(() => import("./Galeria"));
const Conocete = lazy(() => import("./Conocete")), Diario = lazy(() => import("./Diario"));

type Sitio = "mundo" | "familia" | Quien | "codigo" | "crear" | "cursos" | "academia" | "gaming" | "drive" | "docs" | "hojas" | "pdf" | "perfil" | "vigilar" | "agentes" | "caras";
interface Entrada { id: Sitio; label: string; icon: LucideIcon }
const CHAT_DE: Record<Quien, ChatAgent> = { maya: "laia", gonzo: "lucas" };
const JUGAR: Entrada[] = [{ id: "mundo", label: txt("Mundo", undefined, "juego"), icon: Star }, { id: "gaming", label: txt("Jugar", undefined, "juego"), icon: Gamepad2 }, { id: "cursos", label: txt("Cursos", undefined, "juego"), icon: GraduationCap }, { id: "academia", label: txt("Academia", undefined, "juego"), icon: BookOpen }, { id: "crear", label: txt("Crear juego", undefined, "juego"), icon: Hammer }, { id: "codigo", label: "Agntia Code", icon: CodeXml }];
const HABLAR: Entrada[] = [{ id: "familia", label: txt("Chat", undefined, "juego"), icon: MessageCircleMore }, { id: "maya", label: "Maya", icon: Sparkles }, { id: "gonzo", label: "Gonzo", icon: Gamepad2 }];
const ESPACIO: Entrada[] = [{ id: "drive", label: "Drive", icon: HardDrive }, { id: "docs", label: txt("Documentos", undefined, "juego"), icon: FileText }, { id: "hojas", label: txt("Hojas de cálculo", undefined, "juego"), icon: Sheet }, { id: "pdf", label: "PDF", icon: FileType2 }, { id: "perfil", label: txt("Mi perfil", undefined, "juego"), icon: UserRound }, { id: "caras", label: txt("Mi cara", undefined, "juego"), icon: SmilePlus }];
const DIRIGE: Entrada[] = [{ id: "vigilar", label: txt("Los chats de todos", undefined, "juego"), icon: Eye }, { id: "agentes", label: txt("Cómo son Maya y Gonzo", undefined, "juego"), icon: Settings2 }];
const PANTALLAS: readonly Sitio[] = ["gaming", "drive", "docs", "hojas", "pdf", "perfil"];
const LEIDO = "agntia.juego.leido";

export default function Casa({ nombre, charla, hilo, abrirChat, chatDe, llamar, pantalla, code, ajustes, salir }: {
  nombre: string; charla: Charla; /** El chat abierto, para buscar sus dibujos. */ hilo: string | null; abrirChat: (quien: ChatAgent, nuevo?: boolean) => Promise<unknown>; chatDe: ChatAgent | null; llamar: (quien: Quien, modo: CallMode) => void;
  pantalla: (vista: AppView) => ReactNode; code: (cerrar: () => void) => ReactNode; ajustes: () => void; salir: () => void;
}) {
  const [sitio, setSitio] = useState<Sitio>("mundo"), [menu, setMenu] = useState(false), [casa, setCasa] = useState<Datos | null>(null), [fallo, setFallo] = useState(""), [idea, setIdea] = useState("");
  /** LLAMADA_GRUPO_V1 - la llamada de la familia: sigue abierta aunque se cambie de pantalla. */
  const [enGrupo, setEnGrupo] = useState(false);
  const [target, setTarget] = useState<AppBridge["target"]>(null), [leido, setLeido] = useState(() => { try { return localStorage.getItem(LEIDO) ?? ""; } catch { return ""; } });

  // Este espacio es siempre oscuro; al salir vuelve el tema que hubiera.
  useLayoutEffect(() => {
    const raiz = document.documentElement, antes = raiz.dataset.theme;
    raiz.dataset.theme = "dark"; raiz.dataset.juego = "true";
    return () => { if (antes) raiz.dataset.theme = antes; delete raiz.dataset.juego; };
  }, []);

  const refresca = useCallback(() => leeCasa(enGrupo).then((d) => { setCasa(d); setFallo(""); }, (e: Error) => setFallo(e.message)), [enGrupo]);
  const enChat = sitio === "familia" || sitio === "mundo" || enGrupo;
  useEffect(() => {
    void refresca();
    const t = setInterval(() => { if (document.visibilityState === "visible") void refresca(); }, enChat ? 4000 : 20000);
    return () => clearInterval(t);
  }, [refresca, enChat]);

  const ultimo = casa?.mensajes.at(-1), nuevo = Boolean(ultimo && ultimo.de !== casa?.yo && ultimo.at > leido);
  useEffect(() => { if (sitio !== "familia" || !ultimo) return; setLeido(ultimo.at); try { localStorage.setItem(LEIDO, ultimo.at); } catch { /* sin almacenamiento solo se olvida lo leído */ } }, [sitio, ultimo]);


  // PORTADA_MURO_V1 - al volver, la portada sigue por donde se dejó; los cursos se piden otra vez por si se ha avanzado.
  const [cursos, setCursos] = useState<Lista | null>(null), [camino, setCamino] = useState<Camino | null>(null), [abre, setAbre] = useState<number | string | null>(null), bajado = useRef(0);
  useEffect(() => { if (sitio !== "mundo") return; leeCursos().then(setCursos, () => undefined); leeAcademia().then(setCamino, () => undefined); }, [sitio]);

  const ir = useCallback((a: Sitio, n: number | string | null = null) => { setMenu(false); setTarget(null); setAbre(n); setSitio(a); }, []);
  // APRENDER_DJ_V1 - la mesa de siempre, abierta con el curso desde el menú, el chat o la portada. El juego tiene la suya: se sale de él para que no suenen dos.
  const [mesa, setMesa] = useState<SesionDJ | null>(null), [abriendo, setAbriendo] = useState(false), [malDj, setMalDj] = useState("");
  const aprendeDj = async () => { setMenu(false); if (abriendo || mesa) return; if (sitio === "gaming") ir("mundo"); setAbriendo(true); setMalDj(""); if (matchMedia("(pointer: coarse)").matches && !tumbado()) void girar("landscape"); try { setMesa(await musica.abreMesa()); } catch { soltarGiro(); setMalDj(txt("No se ha podido abrir la mesa. Prueba otra vez.", undefined, "juego")); } finally { setAbriendo(false); } };
  const cierraDj = () => { setMesa(null); musica.cierraMesa(); soltarGiro(); };
  useEffect(() => () => musica.cierraMesa(), []);
  useEffect(() => { if (!malDj) return; const t = window.setTimeout(() => setMalDj(""), 5000); return () => window.clearTimeout(t); }, [malDj]);
  // CONOCETE_V1 y DIARIO_JUEGO_V1 - ventanitas: se abren encima de lo que haya, sin cambiar de sitio.
  const [ventana, setVentana] = useState<"conocete" | "diario" | null>(null), abreVentana = (v: "conocete" | "diario") => { setMenu(false); setVentana(v); };
  // AJEDREZ_V1 - una ventanita encima de lo que haya, desde el menú, la portada o el chat con Maya y Gonzo.
  const [ajedrez, setAjedrez] = useState(false), juegaAjedrez = () => { setMenu(false); setAjedrez(true); };
  const hablar = (quien: Quien, texto = "") => { setIdea(texto); ir(quien); };
  // GALERIA_JUEGO_V1 - otra ventanita. Lo elegido espera en el chat, o en la página de manga, hasta que se use.
  const [galeria, setGaleria] = useState(false), [puesta, setPuesta] = useState<{ quien: Quien; foto: Blob } | null>(null), [vineta, setVineta] = useState<Blob | null>(null), abreGaleria = () => { setMenu(false); setGaleria(true); };
  // Entrar en Maya o en Gonzo abre su chat.
  useEffect(() => { if (sitio === "maya" || sitio === "gonzo") void abrirChat(CHAT_DE[sitio]); }, [sitio]); // eslint-disable-line react-hooks/exhaustive-deps
  const anotar = useCallback((m: Mensaje) => setCasa((c) => c && !c.mensajes.some((x) => x.id === m.id) ? { ...c, mensajes: [...c.mensajes, m] } : c), []);

  // Las pantallas de siempre navegan por aquí: lo que no existe en este espacio vuelve a la portada.
  const bridge = useMemo<AppBridge>(() => ({
    openTask: () => undefined, openCompany: () => undefined, tasksRevision: 0, target,
    talk: () => ir("gonzo"), open: (capa) => { if (capa === "ajustes") ajustes(); else if (capa === "codigo") ir("codigo"); },
    go: (vista, id) => { const va = vista === "elia" ? "maya" : PANTALLAS.find((p) => p === vista) ?? "mundo"; ir(va); if (id) setTarget({ view: vista, id }); },
  }), [target, ir, ajustes]);

  const yo = casa?.personas.find((p) => p.id === casa.yo), dirige = yo?.dirige ?? false, dirigen = casa?.personas.filter((p) => p.dirige).length ?? 0;
  const fila = ({ id, label, icon: Icon }: Entrada) => <button key={id} type="button" aria-current={sitio === id ? "page" : undefined} onClick={() => ir(id)}>{id === "maya" || id === "gonzo" ? <img src={CARAS[id]} alt="" /> : <Icon size={20} aria-hidden="true" />}<span>{label}</span>{id === "familia" && nuevo && <i role="img" aria-label={txt("Mensajes nuevos", undefined, "juego")} />}</button>;
  const abajo: Entrada[] = [JUGAR[0]!, ...HABLAR, { id: "codigo", label: txt("Código", undefined, "juego"), icon: CodeXml }];

  return (
    <AppBridgeContext.Provider value={bridge}>
      <div className="jg" data-sitio={sitio}>
        {menu && <button type="button" className="jg-velo" aria-label={txt("Cerrar menú", undefined, "juego")} onClick={() => setMenu(false)} />}
        <nav className="jg-lado" data-abierto={menu || undefined} aria-label={txt("Menú", undefined, "juego")}>
          <header><BrandMark size={34} /><strong>{nombre}</strong><button type="button" className="jg-icono jg-movil" aria-label={txt("Cerrar menú", undefined, "juego")} onClick={() => setMenu(false)}><X size={20} /></button></header>
          <div className="jg-lista">
            {JUGAR.map(fila)}
            <button type="button" disabled={abriendo} onClick={() => void aprendeDj()}><Disc3 size={20} aria-hidden="true" /><span>{txt("Aprender DJ", undefined, "juego")}</span></button>
            <button type="button" onClick={() => ir("cursos", "manga")}><PenTool size={20} aria-hidden="true" /><span>{txt("Crear manga", undefined, "juego")}</span></button>
            <button type="button" onClick={abreGaleria}><Images size={20} aria-hidden="true" /><span>{txt("Galería", undefined, "juego")}</span></button>
            <button type="button" onClick={() => abreVentana("conocete")}><ScanFace size={20} aria-hidden="true" /><span>{txt("Conócete", undefined, "juego")}</span></button>
            <button type="button" onClick={juegaAjedrez}><Crown size={20} aria-hidden="true" /><span>{txt("Ajedrez", undefined, "juego")}</span></button>
            <h2>{txt("Hablar", undefined, "juego")}</h2>{HABLAR.map(fila)}
            <button type="button" disabled={!casa} onClick={() => abreVentana("diario")}><NotebookPen size={20} aria-hidden="true" /><span>{txt("Mi diario", undefined, "juego")}</span></button>
            <h2>{txt("Mi espacio", undefined, "juego")}</h2>{ESPACIO.map(fila)}
            {dirige && <><h2>{dirigen > 1 ? txt("Solo quien dirige", undefined, "juego") : txt("Solo tú", undefined, "juego")}</h2>{DIRIGE.map(fila)}</>}
          </div>
          <footer><Cara persona={yo} size={38} /><span><b>{yo?.nombre ?? ""}</b><small>{dirige ? txt("Dirige el espacio", undefined, "juego") : txt("En línea", undefined, "juego")}</small></span><button type="button" className="jg-icono" aria-label={txt("Ajustes", undefined, "juego")} onClick={ajustes}><Settings2 size={19} /></button><button type="button" className="jg-icono" aria-label={txt("Cerrar sesión", undefined, "juego")} onClick={salir}><LogOut size={19} /></button></footer>
        </nav>
        <main className="jg-centro">
          {sitio === "mundo" ? <Mundo nombre={nombre} casa={casa} fallo={fallo} nuevo={nuevo} enGrupo={enGrupo} llama={() => setEnGrupo(true)} ir={ir} hablar={hablar} menu={() => setMenu(true)} cursos={cursos} camino={camino} bajado={bajado} aprendeDj={() => void aprendeDj()} juegaAjedrez={juegaAjedrez} abreVentana={abreVentana} abreGaleria={abreGaleria} />
            : PANTALLAS.includes(sitio) ? <div className="jg-pantalla">{pantalla(sitio as AppView)}</div>
            : <div className="jg-vista">
              <header className="jg-cabeza"><button type="button" className="jg-icono jg-movil" aria-label={txt("Abrir menú", undefined, "juego")} onClick={() => setMenu(true)}><Menu size={21} /></button>
                {(sitio === "maya" || sitio === "gonzo") && <img src={CARAS[sitio]} alt="" />}<h1>{sitio === "familia" ? "Chat" : sitio === "codigo" ? "Agntia Code" : sitio === "crear" ? txt("Crear juego", undefined, "juego") : sitio === "cursos" ? txt("Cursos", undefined, "juego") : sitio === "academia" ? txt("Academia", undefined, "juego") : sitio === "caras" ? txt("Mi cara", undefined, "juego") : sitio === "vigilar" ? txt("Los chats de todos", undefined, "juego") : sitio === "agentes" ? txt("Cómo son Maya y Gonzo", undefined, "juego") : sitio === "maya" ? "Maya" : "Gonzo"}</h1>
                {sitio === "familia" && <button type="button" className="jg-icono" aria-label={txt("Llamada de la familia", undefined, "juego")} disabled={!casa || enGrupo} onClick={() => setEnGrupo(true)}><Video size={20} /></button>}
                {(sitio === "maya" || sitio === "gonzo") && <Musica donde="chat" aprende={() => void aprendeDj()} habla={() => dictating() || Boolean(window.speechSynthesis?.speaking)} />}
                {(sitio === "maya" || sitio === "gonzo") && ([["voice", Phone], ["video", Video]] as const).map(([modo, Icon]) => <button key={modo} type="button" className="jg-icono" aria-label={modo === "voice" ? txt("Llamar a {nombre}", { nombre: sitio === "maya" ? "Maya" : "Gonzo" }, "juego") : txt("Videollamada con {nombre}", { nombre: sitio === "maya" ? "Maya" : "Gonzo" }, "juego")} disabled={enGrupo || !hilo || chatDe !== CHAT_DE[sitio] || charla.streaming} onClick={() => llamar(sitio, modo)}><Icon size={20} /></button>)}
                {(sitio === "maya" || sitio === "gonzo") && <button type="button" className="jg-icono" aria-label={txt("Chat nuevo", undefined, "juego")} title={txt("Chat nuevo", undefined, "juego")} disabled={charla.streaming} onClick={() => void abrirChat(CHAT_DE[sitio], true)}><Plus size={21} /></button>}</header>
              {sitio === "familia" && <Familia casa={casa} fallo={fallo} anotar={anotar} />}
              {sitio === "gonzo" && <Suspense fallback={null}><TiraCurso /></Suspense>}
              {(sitio === "maya" || sitio === "gonzo") && <Hablar key={sitio} quien={sitio} charla={charla} hilo={hilo} listo={chatDe === CHAT_DE[sitio]} idea={idea} gastada={() => setIdea("")} ajedrez={juegaAjedrez} galeria={abreGaleria} puesta={puesta?.quien === sitio ? puesta.foto : null} pon={(foto) => setPuesta({ quien: sitio, foto })} quita={() => setPuesta(null)} {...(casa ? { frase: casa.agentes[sitio] } : {})} />}
              {sitio === "cursos" && <Suspense fallback={<p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}><Cursos key={abre === "manga" ? "manga" : "cursos"} vineta={vineta} usada={() => setVineta(null)} abre={typeof abre === "number" || abre === "manga" ? abre : null} yo={casa?.yo ?? ""} maya={(texto) => hablar("maya", texto)} hablar={(texto) => hablar("gonzo", texto)} dj={() => void aprendeDj()} /></Suspense>}
              {sitio === "academia" && <Suspense fallback={<p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}><Academia key={String(abre)} abre={typeof abre === "string" ? abre : null} hablar={(texto, quien) => hablar(quien, texto)} /></Suspense>}
              {sitio === "crear" && <CrearJuego hablar={hablar} />}
              {sitio === "codigo" && <SinCode code={code} cerrar={() => ir("mundo")} hablar={() => hablar("gonzo")} />}
              {sitio === "vigilar" && <Vigilar />}
              {sitio === "agentes" && <ComoSon />}
              {sitio === "caras" && <Suspense fallback={<p className="jg-suave" role="status">{txt("Un momento…", undefined, "juego")}</p>}><Retratos casa={casa} refresca={() => void refresca()} /></Suspense>}
            </div>}
        </main>
        {enGrupo && casa && <Suspense fallback={null}><Llamada casa={casa} jugando={sitio === "gaming"} cierra={() => setEnGrupo(false)} /></Suspense>}
        {ajedrez && <Suspense fallback={null}><Ajedrez cierra={() => setAjedrez(false)} /></Suspense>}
        {galeria && <Suspense fallback={null}><Galeria cierra={() => setGaleria(false)} dirige={dirige} llevar={(quien, foto, texto) => { setGaleria(false); setPuesta({ quien, foto }); hablar(quien, texto); }} manga={(foto) => { setGaleria(false); setVineta(foto); ir("cursos", "manga"); }} /></Suspense>}
        {mesa && <Suspense fallback={null}><MesaDJ sesion={mesa} aprende onCierra={cierraDj} onAviso={() => undefined} /></Suspense>}
        {ventana === "conocete" && <Suspense fallback={null}><Conocete cierra={() => setVentana(null)} hablar={(quien, texto) => { setVentana(null); hablar(quien, texto); }} /></Suspense>}
        {ventana === "diario" && casa && <Suspense fallback={null}><Diario yo={casa.yo} cierra={() => setVentana(null)} /></Suspense>}
        {(abriendo || malDj) && <p className="jg-abriendo" role="status">{malDj || txt("Encendiendo la mesa…", undefined, "juego")}</p>}
        <nav className="jg-abajo" aria-label={txt("Principal", undefined, "juego")}>{abajo.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={sitio === id ? "page" : undefined} onClick={() => ir(id)}>{id === "mundo" ? <BrandMark size={26} /> : <Icon size={24} aria-hidden="true" />}<span>{label}</span>{id === "familia" && nuevo && <i role="img" aria-label={txt("Mensajes nuevos", undefined, "juego")} />}</button>)}</nav>
      </div>
    </AppBridgeContext.Provider>
  );
}

/** Lo que hay dentro de «Jugar», con el nombre que lleva allí: Jugar › el botón dorado › Aplicaciones. */
const DENTRO: { nombre: string; que: string; icon: LucideIcon }[] = [
  { nombre: "Mi vida", que: txt("Trabajos, dinero de juego, sueños y una ciudad", undefined, "juego"), icon: HeartPulse }, { nombre: "Bosque", que: txt("Baja por la grieta: cartas, estaciones y un archivo secreto", undefined, "juego"), icon: Trees },
  { nombre: "Criaturas", que: txt("Las que puedes montar", undefined, "juego"), icon: PawPrint }, { nombre: "Mesa DJ", que: txt("Dos platos para pinchar tu música", undefined, "juego"), icon: Disc3 }, { nombre: "Biblioteca", que: txt("Libros y películas", undefined, "juego"), icon: BookOpen },
];

function Mundo({ nombre, casa, fallo, nuevo, enGrupo, llama, ir, hablar, menu, cursos, camino, bajado, aprendeDj, juegaAjedrez, abreVentana, abreGaleria }: { abreGaleria: () => void; aprendeDj: () => void; juegaAjedrez: () => void; abreVentana: (v: "conocete" | "diario") => void; nombre: string; casa: Datos | null; fallo: string; nuevo: boolean; enGrupo: boolean; llama: () => void; ir: (a: Sitio, abre?: number | string) => void; hablar: (q: Quien, texto?: string) => void; menu: () => void; cursos: Lista | null; camino: Camino | null; bajado: MutableRefObject<number> }) {
  const gente = casa?.personas ?? [], yo = gente.find((p) => p.id === casa?.yo), otros = gente.filter((p) => p.id !== casa?.yo), dentro = otros.filter((p) => casa?.enLlamada.includes(p.id)), [primera, ...resto] = nombre.split(" ");
  const conTextos = useTextos("casa");
  const agente = (quien: Quien, etiqueta: string, Icon: LucideIcon, accion: string, hacer: () => void, AccionIcon: LucideIcon) => (
    <article className="jg-agente" data-quien={quien}>
      <button type="button" className="jg-retrato" aria-label={txt("Hablar con {nombre}", { nombre: quien === "maya" ? "Maya" : "Gonzo" }, "juego")} onClick={() => hablar(quien)}><img src={CARAS[quien]} alt="" /><i /></button>
      <div><h3>{quien === "maya" ? "Maya" : "Gonzo"} <em><Icon size={13} aria-hidden="true" />{etiqueta}</em></h3><p>{conTextos && dicho(casa?.agentes[quien] ?? "")}</p></div>
      <button type="button" className="jg-accion" onClick={hacer}><AccionIcon size={17} aria-hidden="true" />{accion}</button>
    </article>);
  // El curso abierto va primero; los acabados, al final.
  const muro = (cursos?.cursos ?? []).map((c) => ({ c, abierto: cursos?.activo?.n === c.n })).sort((a, b) => Number(b.abierto) - Number(a.abierto) || Number(a.c.hechos === a.c.total) - Number(b.c.hechos === b.c.total) || a.c.n - b.c.n);
  const tarjetas = (desde: number, hasta?: number) => <Suspense fallback={null}>{muro.slice(desde, hasta).map(({ c, abierto }) => <TarjetaCurso key={c.n} c={c} abierto={abierto} abrir={() => ir("cursos", c.n)} />)}</Suspense>;
  // Los mundos de la Academia: primero el que toca ahora, luego los que se pueden jugar y al final los que vendrán.
  const ahora = camino?.mundos.find((m) => m.nodos.some((n) => n.estado === "ahora"))?.id, orden = (m: { id: string; pronto: boolean; hechos: number; total: number }) => m.id === ahora ? 0 : m.pronto ? 2 : m.hechos === m.total ? 3 : 1;
  const mundos = [...(camino?.mundos ?? [])].sort((a, b) => orden(a) - orden(b) || a.n - b.n);
  const mundo = (i: number) => { const m = mundos[i]; return m && <Suspense fallback={null}><TarjetaMundo m={m} sigue={m.id === ahora && m.hechos > 0} abrir={() => ir("academia", m.id)} /></Suspense>; };
  const consejos = (i: number) => { const c = CARRUSELES[i]; return c && <Suspense fallback={null}><Consejos c={c} abrir={() => c.va === "gonzo" ? hablar("gonzo", c.pregunta) : ir(c.va)} /></Suspense>; };
  // MURO_TEMAS_V1 - las piezas de cada materia: las primeras arriba, repartidas; las demás, de una en una por el muro.
  const pieza = (i: number) => { const p = conTextos ? PIEZAS[i] && puesto(PIEZAS[i]!) : undefined; return p && <Suspense key={p.id} fallback={null}><PiezaMuro p={p} abrir={() => p.va === "maya" || p.va === "gonzo" ? hablar(p.va, p.pregunta) : p.va === "ajedrez" ? juegaAjedrez() : ir(p.va)} /></Suspense>; };
  // Al final del muro: cada dos cursos sale un mundo, y cada seis, unos consejos.
  const RESTO = 3, ARRIBA = 6, TROZOS = Math.max(Math.ceil(Math.max(0, muro.length - RESTO) / 2), mundos.length - 2, PIEZAS.length - ARRIBA);
  const mezcla = Array.from({ length: Math.max(0, TROZOS) }, (_, i) => <Fragment key={i}>{tarjetas(RESTO + i * 2, RESTO + i * 2 + 2)}{pieza(ARRIBA + i)}{mundo(i + 2)}{i % 3 === 1 && consejos(3 + (i - 1) / 3)}</Fragment>);
  const caja = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (caja.current) caja.current.scrollTop = bajado.current; }, [bajado]);
  return (
    <div className="jg-mundo" ref={caja} onScroll={(e) => { bajado.current = e.currentTarget.scrollTop; }}>
      <header className="jg-marca">
        <button type="button" className="jg-icono jg-movil" aria-label={txt("Abrir el menú lateral", undefined, "juego")} onClick={menu}><Menu size={21} /></button>
        <button type="button" className="jg-logo" aria-label={txt("Abrir menú", undefined, "juego")} onClick={menu}><BrandMark size={44} /></button>
        <div><h1>{primera}{resto.length > 0 && <> <span>{resto.join(" ")}</span></>}</h1><p>{gente.length > 2 ? txt("Nuestro mundo, todos juntos", undefined, "juego") : txt("Nuestro mundo, tú y yo", undefined, "juego")}</p></div>
        <button type="button" className="jg-icono" aria-label={nuevo ? txt("Mensajes nuevos", undefined, "juego") : txt("Mensajes", undefined, "juego")} onClick={() => ir("familia")}><Bell size={21} />{nuevo && <i />}</button>
        <button type="button" className="jg-yo" aria-label={txt("Mi perfil", undefined, "juego")} onClick={() => ir("perfil")}><Cara persona={yo} size={44} /></button>
      </header>
      {fallo && <p className="jg-fallo" role="alert">{fallo}</p>}
      <section className="jg-gente" data-varios={gente.length > 2 || undefined} aria-label={txt("Quién está", undefined, "juego")}>
        <UsersRound size={24} aria-hidden="true" /><div><b>{txt("Solo vosotros {n}", { n: gente.length || "" }, "juego")}</b><small><i />{txt("{n} en línea ahora", { n: gente.filter((p) => p.enLinea).length }, "juego")}</small></div>
        <ul>{gente.map((p, i) => <li key={p.id}>{i > 0 && gente.length < 4 && <Siempre className="jg-lazo" size={26} aria-hidden="true" />}<Cara persona={p} size={58} /><b>{p.nombre.split(" ")[0]}</b><small>{rotulo(p)}</small></li>)}</ul>
      </section>
      {casa?.regalo && <button type="button" className="jg-aviso-llamada" onClick={() => ir("caras")}><SmilePlus size={22} aria-hidden="true" /><span><b>{txt("Tienes un regalo", undefined, "juego")}</b><small>{txt("Ábrelo y pulsa «Conectar»", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>}
      {casa && !enGrupo && <button type="button" className="jg-aviso-llamada" data-viva={dentro.length > 0 || undefined} onClick={llama}><Video size={22} aria-hidden="true" /><span><b>{dentro.length ? (dentro.length > 1 ? txt("{nombres} están en la llamada", { nombres: nombres(dentro) }, "juego") : txt("{nombres} está en la llamada", { nombres: nombres(dentro) }, "juego")) : txt("Llamada de la familia", undefined, "juego")}</b><small>{dentro.length ? txt("Toca para entrar", undefined, "juego") : txt("Todos juntos, y Maya y Gonzo si queréis", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>}
      <section className="jg-lago" style={{ backgroundImage: `url(${lago})` }}>
        <em><Star size={13} fill="currentColor" aria-hidden="true" />{txt("NUESTRO MUNDO", undefined, "juego")}</em><h2>{txt("Lago del Bosque", undefined, "juego")}</h2><p>{nombres(gente)}{gente.length > 0 && ` • ${txt("{n} jugadores", { n: gente.length }, "juego")}`}</p>
        <footer><div><span><MapPin size={14} aria-hidden="true" />{txt("Bosque • Lago • Atardecer", undefined, "juego")}</span><span aria-hidden="true"><Trees size={18} /><Mountain size={18} /><Ship size={18} /></span></div><button type="button" onClick={() => ir("gaming")}><Play size={22} fill="currentColor" aria-hidden="true" />{txt("Jugar", undefined, "juego")}</button></footer>
      </section>
      {pieza(0)}
      <button type="button" className="jg-aviso-llamada" onClick={abreGaleria}><Images size={22} aria-hidden="true" /><span><b>{txt("Galería", undefined, "juego")}</b><small>{txt("Elige una imagen y crea algo con ella", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>
      <button type="button" className="jg-aviso-llamada" onClick={() => ir("cursos")}><GraduationCap size={22} aria-hidden="true" /><span><b>{txt("Cursos de Gonzo", undefined, "juego")}</b><small>{txt("27 juegos para construir pasito a pasito", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>
      {tarjetas(0, 1)}
      {pieza(1)}
      <button type="button" className="jg-aviso-llamada" onClick={() => ir("academia")}><BookOpen size={22} aria-hidden="true" /><span><b>Luau Academy</b><small>{txt("Programa en Luau desde cero con Gonzo, como un juego", undefined, "juego")}</small></span><ChevronRight size={18} aria-hidden="true" /></button>
      {mundo(0)}
      <button type="button" className="jg-tarjeta" onClick={aprendeDj}><img src={pinchar} alt="" loading="lazy" width={840} height={560} /><span><em>{txt("CURSO DE DJ", undefined, "juego")}</em><b>{txt("Aprende a pinchar", undefined, "juego")}</b><small>{txt("Desde cero, en una mesa de verdad, con Gonzo o Maya al lado", undefined, "juego")}</small></span></button>
      <button type="button" className="jg-tarjeta" onClick={() => ir("cursos", "manga")}><img src={manga} alt="" loading="lazy" width={840} height={560} /><span><em>{txt("TALLER DE MANGA", undefined, "juego")}</em><b>{txt("Crea tu manga con Maya", undefined, "juego")}</b><small>{txt("Eliges, dibujas y montas tu página. El pato con corbata es opcional", undefined, "juego")}</small></span></button>
      <button type="button" className="jg-tarjeta" disabled={!casa} onClick={() => abreVentana("diario")}><img src={tejado} alt="" loading="lazy" width={840} height={560} /><span><em>{txt("MI DIARIO", undefined, "juego")}</em><b>{txt("¿Qué tal el día?", undefined, "juego")}</b><small>{txt("Cuéntaselo a Maya o a Gonzo, hablando o escribiendo", undefined, "juego")}</small></span></button>
      {pieza(2)}
      <Suspense fallback={null}><TarjetaAjedrez abrir={juegaAjedrez} /></Suspense>
      {consejos(0)}
      <div className="jg-dos">
        <button type="button" onClick={() => ir("crear")}><span><Hammer size={22} aria-hidden="true" /></span><div><b>{txt("Crear juego", undefined, "juego")}</b><small>{txt("Para Roblox, con código", undefined, "juego")}</small></div><ChevronRight size={18} aria-hidden="true" /></button>
        <button type="button" data-verde onClick={() => ir("codigo")}><span><CodeXml size={22} aria-hidden="true" /></span><div><b>{txt("Agente coding", undefined, "juego")}</b><small>Agntia Code</small></div><ChevronRight size={18} aria-hidden="true" /></button>
      </div>
      <JuegosDelMundo />
      {pieza(3)}
      {tarjetas(1, 2)}
      {consejos(1)}
      <h2 className="jg-titulo">{txt("Tus agentes", undefined, "juego")}</h2>
      <div className="jg-dos">{agente("maya", txt("COLE", undefined, "juego"), Sparkles, txt("Hablar", undefined, "juego"), () => hablar("maya"), Send)}{agente("gonzo", txt("CÓDIGO", undefined, "juego"), CodeXml, txt("Hablar", undefined, "juego"), () => hablar("gonzo"), Send)}</div>
      <button type="button" className="jg-tarjeta" onClick={() => window.location.assign("/nacar/")}><img src={nacar} alt="" loading="lazy" width={840} height={560} /><span><em>{txt("OTRO MUNDO", undefined, "juego")}</em><b>Nácar y Aérea</b><small>{txt("Una ciudad bajo el mar e islas en el cielo", undefined, "juego")}</small></span></button>
      {pieza(4)}
      {tarjetas(2, 3)}
      <button type="button" className="jg-tarjeta" onClick={() => abreVentana("conocete")}><img src={espejos} alt="" loading="lazy" width={840} height={560} /><span><em>{txt("CONÓCETE", undefined, "juego")}</em><b>{txt("¿Y tú de qué vas?", undefined, "juego")}</b><small>{txt("Seis cuestionarios para reírte y descubrir algo, sin nota", undefined, "juego")}</small></span></button>
      {mundo(1)}
      {consejos(2)}
      {pieza(5)}
      <section className="jg-hoy">
        <header><h2>Chat</h2>{otros.length > 0 && <span>{txt("Solo {nombres}", { nombres: nombres([{ nombre: txt("tú", undefined, "juego") }, ...otros]) }, "juego")}</span>}</header>
        {casa && !casa.mensajes.length && <p className="jg-suave">{txt("Todavía no hay mensajes.", undefined, "juego")}</p>}
        {casa?.mensajes.slice(-2).map((m) => <Globo key={m.id} m={m} casa={casa} />)}
        <button type="button" className="jg-accion" onClick={() => ir("familia")}><MessageCircleMore size={17} aria-hidden="true" />{txt("Escribir", undefined, "juego")}</button>
      </section>
      <section className="jg-hoy jg-dentro">
        <header><h2>{txt("Dentro del juego", undefined, "juego")}</h2></header>
        <p className="jg-suave">{txt("En Jugar, pulsa el botón dorado y abre Aplicaciones.", undefined, "juego")}</p>
        <ul>{DENTRO.map(({ nombre: n, que, icon: Icon }) => <li key={n}><Icon size={22} aria-hidden="true" /><span><b>{n}</b><small>{que}</small></span></li>)}</ul>
        <button type="button" className="jg-accion" onClick={() => ir("gaming")}><Play size={17} aria-hidden="true" />{txt("Jugar", undefined, "juego")}</button>
      </section>
      {mezcla}
    </div>
  );
}
