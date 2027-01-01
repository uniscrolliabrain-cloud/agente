// GRAN_MUNDO_V2 - la pantalla para jugar y construir el gran mundo: prado, muelle, lago e isla.
// Un solo mundo: aquí se juega, se construye, se habla con los personajes IA y se juegan misiones.
import { nombrePieza } from "./nombre-pieza";
import { txt, txtDato, txtForma } from "../../../i18n";
import { tellElia, wakeElia } from "../../../api/elia"; // ORILLA_V1
import { MapaCampus } from "./campus/MapaCampus"; // CAMPUS_V1
import { type AccionVida, acompanados, brio, type Vida } from "../../../../../../packages/domain/src/vida";
import { ACTIVIDADES, consejos, NOMBRE_NECESIDAD, PARADAS, SITIOS_VIDA, SUENOS, VECINOS_CIUDAD } from "./vida-textos"; // VIDA_V1
import { CIUDAD, EN_PARQUE, paradaCerca, paradas, sitioVida, yaBien } from "./campus/ciudad-datos";
import { useVida } from "./useVida";
import type { Respuesta } from "./vida-api";
import VidaPanel, { cifra, Haciendo, type PestanaVida } from "./VidaPanel";
import { despejado, destinoDicho, destinos, tierraFirme, type Destino } from "./viaje";
import type { Pagina, Persona } from "./FichaPersonaje";
import { pistaQueToca, toca, type Hace, type Suceso } from "../../../../../../packages/domain/src/guion";
import { prepara } from "../../../voz-fx/cadena";
import { ZONAS, zonaCerca } from "./campus/plano";
import { MandosCriatura, PanelCriaturas } from "./campus/MandosCriatura";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as Ptr } from "react";
import { BookOpen, BrainCircuit, Clapperboard, Coins, Disc3, Eye, EyeOff, Feather, Gauge, Gamepad2, Globe, Hammer, Heart, LayoutGrid, Map as MapIcon, MessageCircle, Music, PartyPopper, PawPrint, PersonStanding, Smartphone, Trophy, Users, Waves, X, type LucideIcon, SlidersHorizontal } from "lucide-react";
import type { BigDoc, BigPiece, WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import personThumb from "../assets/personaje.webp";
import iArbol from "../assets/juego/arbol.webp";
import iBosque from "../assets/juego/bosque.webp";
import iCasa from "../assets/juego/casa.webp";
import iCoche from "../assets/juego/coche.webp";
import iCriaturas from "../assets/juego/criaturas.webp";
import iElia from "../assets/juego/elia.webp";
import iJuntos from "../assets/juego/juntos.webp";
import iMapa from "../assets/juego/mapa.webp";
import iMastermind from "../assets/juego/mastermind.webp";
import iMisiones from "../assets/juego/misiones.webp";
import iSonido from "../assets/juego/sonido.webp";
import iVecino from "../assets/juego/vecino.webp";
import type { ActionResult, CharacterDraft, SceneSettings, World, WorldAction, WorldEntity } from "../contracts";
import { MorphingToolButton } from "../MorphingToolButton";
import { Chips } from "../parts";
import { ordenCuerpo, ordenDe, planDe, type Plan } from "../../../../../../packages/domain/src/planes";
import { PlayControls } from "../PlayMode";
import { Pistas } from "./Pistas";
import { Charla, Globos, LETRA_MS, type Conversa, type Dicho } from "./Cajon";
import { Cortinas, type MandoCortinas } from "./Cortinas"; // CORTINAS_V1
import type { Lado } from "./cortinas";
import { Barra, Lanzador, type App, type SitioBarra } from "./Lanzador";
import WorldStudioWorkspace from "../WorldStudioWorkspace";
import { useCovered } from "../useCovered";
import { bringTown, buildItem, clearSpot, editBuilt, pieceFor } from "./build-catalog";
import { partOf } from "./catalog";
import { BOCA, CLAROS_BOSQUE, LLEGADA_BOSQUE, PRIMERA_ORILLA, RAICES, RECUERDOS_BOSQUE, claroCercano, orillaAnterior, orillaDe, ramalRaices, type VecinoBosque } from "./bosque";
import { marcaCercana, trazarRamal, type LaberintoRamal, type MarcaRamal } from "./bosque-laberinto";
import { heightAt, pesoRaices, type Quality } from "./worldgen";
import { EXCURSIONES_BOSQUE, dentroExcursion, paradaCercana, type ExcursionBosque } from "./bosque-excursiones";
import { CARTA_DEL_ALAMO, COLORES_CARTA, PISTAS_CARTA } from "./bosque-cartas";
import { EXCURSION_ARCHIVO, GLIFOS_ARCHIVO, MISION_ARCHIVO, TALLAS_ARCHIVO, type GlifoArchivo } from "./bosque-archivo";
import { ESTACION_CARTA, ESTACIONES_BOSQUE, siguienteEstacion, type EstacionBosque } from "./bosque-estaciones";
import { capability, contextForPlayer, esDelCuerpo, MASTERMIND_TRAINING, Mastermind, MCP_CAPABILITIES, profileOf, type WorldCharacter } from "./characters";
import { CoopRoom, normalizeRoomCode, type RoomStatus } from "./coop";
import { newId, PERSON, person } from "./doc";
import { girar, soltarGiro, tumbado } from "./girar";
import { cameraAt, GranVista, ObraContext, spotOf, type Obra } from "./GranVista";
import type { group } from "./names";
import { BigEngine, type BigStats } from "./open-engine";
import { advance, allQuests, currentStep, customQuest, emptyProgress, startQuest, stopQuest, type QuestEvent, type QuestProgress } from "./quests";
import { GameAudio, TrackLibrary, type SoundSettings, type TrackInfo } from "./sound";
import { ambientFor, AMBIENT_THEMES, libraryByCategory, type AmbientId } from "./sound-rules";
import { ELIA, GRUPOS, habitanteRamal, LEJOS, nombreBosque, quienContesta, reparto, seresDelCampus, sinMarcas, soloOrden, vaEnMentes, vecinosCiudad } from "./seres";
import { useAppBridge } from "../../../lib/app-bridge";
import { personOf } from "../../agenda-v1/model";
import { characterModel, ConversationEar, FALLBACK_VOICES, GameVoice, listVoices, type GameVoiceInfo } from "./voices";
import { worldsFor } from "./worlds";
import type { StageHandle } from "./RodajePanel";
import type { Banda, Momento } from "../../../dj/banda";
import { Mandos } from "../../../juego/Musica";
import { guardaGustos, leeGustos } from "../../../juego/musica-fondo";
import { estilosQueHay } from "../../../dj/estilos";
import type { SesionDJ } from "../../../dj/sesion";
import { PISTA } from "./campus/fiesta";
import { ORIGEN } from "./campus/plano";

const ProfessionalSheet = lazy(() => import("../../agenda-v1/ProfessionalSheet").then((m) => ({ default: m.ProfessionalSheet })));
/** Si el jugador quiere banda sonora, en este aparato. */
const BANDA = "agntia.juego.banda";
const Cultura = lazy(() => import("../../../cultura/Cultura"));
const RodajePanel = lazy(() => import("./RodajePanel"));
const MesaDJ = lazy(() => import("../../../dj/MesaDJ"));
const FichaPersonaje = lazy(() => import("./FichaPersonaje"));
const ORDER: ("auto" | Quality)[] = ["auto", "alta", "media", "baja"];
const NAMES: Record<string, string> = { auto: txt("Calidad: sola"), alta: txt("Calidad: alta"), media: txt("Calidad: media"), baja: txt("Calidad: baja") };
interface Props {
  summary: WorldSummary; doc: BigDoc; who: CharacterDraft; worlds?: WorldSummary[];
  onOpen?: (id: string) => void | Promise<void>; onCreate?: () => void | Promise<void>; onDelete?: (id: string) => void | Promise<void>;
  /** El catálogo de piezas con su miniatura: el mismo de siempre. */
  catalog: ReturnType<typeof group>;
}
type Panel = "menu" | "bosque" | "mapa" | "criaturas" | "misiones" | "sonido" | "sala" | "mastermind" | "vida";
/** Este mundo tiene su propio terreno: el suelo no se esculpe ni se pinta. */
const WITHOUT = ["terreno", "agua", "caminos", "relieve", "agua-suelo", "caminos-suelo", "material-suelo"] as const;
/** Lo primero que se ve en el carrusel: con esto ya se hace un pueblo. */
const FIRST = ["Casa", "Árbol", "Coche", "Vecino", "Cabaña", "Castillo", "Bosque", "Farola", "Banco", "Calle", "Molino", "Mercado", "Edificio", "Montaña", "Roca", "Valla"];
/** Dos piezas propias del gran mundo, además del catálogo. */
const OWN_ASSETS = [{ id: "gran-mundo/mcp", name: "Personaje con poderes", category: "Personajes" as const, thumb: personThumb, variants: [], status: "disponible" as const }, { id: "gran-mundo/cofre", name: "Cofre", category: "Objetos" as const, variants: [], status: "disponible" as const }];
const done = (message?: string, select?: string | null): ActionResult => ({ status: "hecha", ...(message ? { message } : {}), ...(select === undefined ? {} : { select }) });
/** Lo que dice alguien en el mundo: el jugador, un personaje o el otro jugador. Sale en un globo a la izquierda. */
interface Bubble { key: string; kind: "player" | "char" | "peer" | "vecino" | "criatura" | "animal"; id: string; name: string; text: string; live?: boolean; spoken?: boolean }
/** La voz de Elia mientras no se elija otra de oído. */
const VOZ_ELIA = "alba";
/** Con quien hablas si no tienes a nadie cerca. */
const GONZO = "campus-lucas";
/** Un globo aguanta esto; lo más largo se lee entero en la charla. */
const LARGO = 420;
/** El cuerpo de cada uno: los del campus no llevan muñeco del mundo. */
const hueco = (c: WorldCharacter): { kind: "char" | "vecino" | "criatura" | "animal"; id: string } => (c.cuerpo ? { kind: c.cuerpo.tipo, id: c.cuerpo.id } : { kind: "char", id: c.id });
const DEFAULT_SOUND: SoundSettings & { ambient: "auto" | AmbientId; intelligence: boolean } = { master: 0.8, ambiente: 0.5, efectos: 0.85, voz: 0.9, ambient: "auto", intelligence: true };

export default function GranMundo({ summary, doc, who, worlds = [], catalog, onOpen, onCreate, onDelete }: Props) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engineRef = useRef<BigEngine | null>(null), [engine, setEngine] = useState<BigEngine | null>(null);
  const [stats, setStats] = useState<BigStats | null>(null), [prompt, setPrompt] = useState("Saltar"), [quality, setQuality] = useState<"auto" | Quality>("auto");
  const [saving, setSaving] = useState<"guardado" | "guardando" | "error">("guardado"), [problem, setProblem] = useState<string | null>(null);
  const [mode, setMode] = useState<"jugar" | "construir" | "rodaje">("construir"), modeRef = useRef(mode); modeRef.current = mode;
  /** CORTINAS_V1 - lo que hay dentro de cada cortina y si se ve. Cuánto se abren lo decide la persona. */
  const cortinas = useRef<MandoCortinas>(null), vaho = useRef<HTMLCanvasElement>(null), [dentro, setDentro] = useState<Record<Lado, Panel | "charla">>({ iz: "charla", de: "menu" }), [ve, setVe] = useState<Record<Lado, boolean>>({ iz: false, de: false });
  const [con, setCon] = useState<string | null>(null), conRef = useRef(con); conRef.current = con;
  const [pensador, setPensador] = useState(""), [sinLeer, setSinLeer] = useState(0);
  const [inside, setInside] = useState(false), [turned, setTurned] = useState<Record<string, number>>({});
  const [bubbles, setBubbles] = useState<Bubble[]>([]), [notice, setNotice] = useState<{ text: string; n: number } | null>(null);
  const [mmMode, setMmMode] = useState<"autonomo" | "humano">(doc.settings.mastermind ?? "humano"), [mmTarget, setMmTarget] = useState<string | null>(null), [mmOrder, setMmOrder] = useState("");
  const [progress, setProgress] = useState<QuestProgress>(() => emptyProgress(doc.done ?? [])), [answer, setAnswer] = useState("");
  const [estacionBosque, setEstacionBosque] = useState<EstacionBosque>(() => doc.done?.includes(CARTA_DEL_ALAMO.id) ? ESTACION_CARTA : 0);
  const [near, setNear] = useState<{ id: string; name: string; distance: number; hace: string | null } | null>(null), [nearList, setNearList] = useState<{ id: string; name: string; distance: number; caps: string[] }[]>([]), [thinking, setThinking] = useState(false);
  /** DOS_MICROS_V1 - a quién escucha el micro: a la gente del juego o a tus agentes de la empresa. Nunca a los dos. */
  const [micro, setMicro] = useState<"juego" | "empresa">("juego"), microRef = useRef(micro); microRef.current = micro;
  const [listening, setListening] = useState(false), [heard, setHeard] = useState("");
  const [limpio, setLimpio] = useState(false), [dichos, setDichos] = useState<Dicho[]>([]), [viva, setViva] = useState(""), dichoN = useRef(0);
  const [soundUi, setSoundUi] = useState({ ...DEFAULT_SOUND }), [tracks, setTracks] = useState<TrackInfo[]>([]), [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [voices, setVoices] = useState<GameVoiceInfo[]>([...FALLBACK_VOICES]);
  const [roomUi, setRoomUi] = useState<{ code: string; status: RoomStatus; text: string; joined: boolean; muted: boolean }>({ code: "FAMILIA", status: "off", text: txt("Fuera de la sala."), joined: false, muted: false });
  const [peersHere, setPeersHere] = useState(0);
  const [shared, setShared] = useState(summary.shared), [dataN, setDataN] = useState(0);
  const [questTitle, setQuestTitle] = useState(""), [questKind, setQuestKind] = useState<"tesoro" | "escape" | "mision">("tesoro"), [questCode, setQuestCode] = useState("");
  const stageRef = useRef<StageHandle | null>(null);
  useCovered(root, mode === "construir");

  // ───────── Datos que se guardan: solo lo que cambia (construido, quitado, misiones hechas y puestas) ─────────
  const api = useRef(worldsFor()), version = useRef(summary.version), alive = useRef(true), timer = useRef(0), chain = useRef<Promise<void>>(Promise.resolve()), gone = useRef(false);
  const dataRef = useRef({ built: bringTown(doc.built), cut: doc.cut.slice(), done: doc.done?.slice() ?? [], custom: doc.quests?.slice() ?? [], name: doc.name, mm: doc.settings.mastermind ?? "humano", campus: doc.settings.campus, settings: doc.settings as SceneSettings });
  /** El protagonista: el que se guardó en este mundo o, si no, el de partida. */
  const [me, setMe] = useState<CharacterDraft>(() => doc.built.find((p) => p.who?.brain.kind === "jugador")?.who ?? who), meRef = useRef(me); meRef.current = me;
  /** Cambiar las zonas del campus vuelve a levantar el mundo; se sigue donde se estaba. */
  const [campusN, setCampusN] = useState(0), backTo = useRef<{ x: number; z: number; ry: number } | null>(null);
  const refresh = useCallback(() => setDataN((v) => v + 1), []);
  const save = useCallback(async () => {
    window.clearTimeout(timer.current);
    const run = async () => {
      if (gone.current) return;
      try {
        setSaving("guardando");
        const d = dataRef.current;
        const next: BigDoc = { ...doc, name: d.name, settings: { ...doc.settings, ...d.settings, mastermind: d.mm, ...(d.campus ? { campus: d.campus } : {}) }, built: d.built.slice(), cut: d.cut.slice(), done: d.done.slice(), quests: d.custom.slice() };
        const res = await api.current.save(summary.id, version.current, next); version.current = res.version;
        if (alive.current) { setSaving("guardado"); setProblem(null); }
      } catch (e) { if (alive.current) { setSaving("error"); setProblem(e instanceof Error && e.message ? e.message : txt("No se ha podido guardar")); } }
    };
    chain.current = chain.current.then(run, run); return chain.current;
  }, [doc, summary.id]);
  const soon = useCallback(() => { window.clearTimeout(timer.current); setSaving("guardando"); timer.current = window.setTimeout(() => void save(), 1200); }, [save]);
  const soonRef = useRef(soon), saveRef = useRef(save); soonRef.current = soon; saveRef.current = save;

  // ───────── Audio, voces, personajes IA, micrófono y sala ─────────
  const audioRef = useRef<GameAudio | null>(null), voiceRef = useRef<GameVoice | null>(null), mastermindRef = useRef<Mastermind | null>(null);
  const earRef = useRef<ConversationEar | null>(null), coopRef = useRef<CoopRoom | null>(null), tracksRef = useRef<TrackLibrary | null>(null);
  const headingRef = useRef("Prado"), lastStatsRef = useRef<BigStats | null>(null), charactersRef = useRef<WorldCharacter[]>([]), todosRef = useRef<WorldCharacter[]>([]);
  const soundChoiceRef = useRef<"auto" | AmbientId>(DEFAULT_SOUND.ambient), progressRef = useRef(progress), questsRef = useRef<ReturnType<typeof allQuests>>([]);
  const mmModeRef = useRef<"autonomo" | "humano">(mmMode); mmModeRef.current = mmMode;
  /** VOZ_FX_V1 - los efectos con los que habla cada uno. */
  const fxDe = (id: string) => (id === "elia" ? dataRef.current.settings.voces?.de.elia?.fx : todosRef.current.find((c) => c.id === id)?.who.voz);
  const capabilityRef = useRef<(char: WorldCharacter, cap: string) => void>(() => {});
  const historyRef = useRef<BigPiece[][]>([]), cobraRef = useRef<(mision: string) => void>(() => {});
  const [sectorBosque, setSectorBosque] = useState(PRIMERA_ORILLA), ramalActivo = useRef<LaberintoRamal | null>(null);
  // VIDA_V1 y CIUDAD_V1 - la vida del jugador, y los vecinos de la ciudad según a quién haya ayudado.
  const showNotice = useCallback((text: string) => setNotice({ text, n: Date.now() }), []);
  const juego = useVida(mode === "jugar", showNotice), vida = juego.vida, vaAyuda = JSON.stringify(Object.entries(vida?.ayuda ?? {}).map(([id, q]) => [id, q.paso])), conCiudad = Boolean(engine?.conCiudad);
  const vecinos = useMemo(() => (conCiudad ? vecinosCiudad(vida, dataRef.current.settings.mentes) : []), [conCiudad, vaAyuda, dataN]); // eslint-disable-line react-hooks/exhaustive-deps
  const characters = useMemo(() => { const l = reparto(doc.seed, dataRef.current.built, habitanteRamal(doc.seed, sectorBosque, ramalActivo.current, dataRef.current.settings.mentes)); return [...l, ...vecinos.filter((c) => !l.some((q) => q.id === c.id))]; }, [doc.seed, dataN, sectorBosque, vecinos]); // eslint-disable-line react-hooks/exhaustive-deps
  // MENTES_V1 - la gente del campus, las criaturas y los animales: el motor los mueve y aquí tienen su mente.
  // GONZO_EN_CASA_V1 - Gonzo está siempre, aunque en este mundo no haya campus: se le habla desde la charla, esté donde esté.
  const conCampus = Boolean(engine?.campus), seres = useMemo(() => { const l = seresDelCampus(dataRef.current.settings.mentes); return conCampus ? l : l.filter((c) => c.id === GONZO); }, [conCampus, dataN]); // eslint-disable-line react-hooks/exhaustive-deps
  const todos = useMemo(() => [...characters, ...seres], [characters, seres]); todosRef.current = todos;
  const cartaEntregada = progress.done.includes(CARTA_DEL_ALAMO.id);
  const quests = useMemo(() => allQuests(doc.seed, [
    ...dataRef.current.custom, CARTA_DEL_ALAMO, ...(cartaEntregada ? [MISION_ARCHIVO] : []),
  ]), [doc.seed, dataN, cartaEntregada]); // eslint-disable-line react-hooks/exhaustive-deps
  charactersRef.current = characters; questsRef.current = quests; progressRef.current = progress; headingRef.current = stats?.heading ?? headingRef.current; lastStatsRef.current = stats;

  /** La mesa y la banda sonora se montan con el primer toque. `mesaAbierta`, porque lo miran funciones que no se rehacen. */
  const djRef = useRef<{ s: SesionDJ; b: Banda } | null>(null), mesaAbierta = useRef(false), bandaRef = useRef<{ arranca: () => void }>({ arranca: () => undefined }), dichoRef = useRef({ texto: "", hasta: 0 });
  const applyAmbient = useCallback((choice: "auto" | AmbientId, heading: string) => {
    const audio = audioRef.current; if (!audio || audio.playingMusic || mesaAbierta.current) return;
    audio.startAmbient(choice === "auto" ? ambientFor(heading, doc.settings.hour) : choice);
  }, [doc.settings.hour]);
  const ensureAudio = useCallback(() => {
    if (!audioRef.current) { audioRef.current = new GameAudio(); voiceRef.current = new GameVoice(audioRef.current); }
    const audio = audioRef.current;
    void audio.unlock().then(() => { if (audio.ctx) void prepara(audio.ctx); if (!audio.ambient && !audio.playingMusic && !mesaAbierta.current) audio.startAmbient(soundChoiceRef.current === "auto" ? ambientFor(headingRef.current, doc.settings.hour) : soundChoiceRef.current); bandaRef.current.arranca(); });
  }, [doc.settings.hour]);

  // Lo que dicen humanos y personajes sale en globos a la izquierda y queda en la charla.
  const bubbleN = useRef(0), bubbleTimers = useRef(new Map<string, number>());
  const charla = mode === "jugar" && ((ve.iz && dentro.iz === "charla") || (ve.de && dentro.de === "charla")), charlaRef = useRef(charla); charlaRef.current = charla;
  useEffect(() => { if (charla) setSinLeer(0); }, [charla]);
  const liveKey = useRef(""), waitRef = useRef(new Map<string, number>());
  const say = useCallback((kind: Bubble["kind"], id: string, name: string, text: string, how: { spoken?: boolean; log?: boolean; /** Lo dicho entero, para la charla, si el globo lleva solo el principio. */ entero?: string } = {}) => {
    const slot = `${kind}:${id}`, body = text.trim(); if (!body) return;
    // Lo que ibas diciendo se queda en su globo: no se borra para escribirlo otra vez.
    const mine = kind === "player" && liveKey.current ? liveKey.current : "", key = mine || `${slot}:${++bubbleN.current}`; if (kind === "player") { liveKey.current = ""; setViva(""); dichoRef.current = { texto: body, hasta: Date.now() + 45_000 }; }
    window.clearTimeout(waitRef.current.get(slot)); waitRef.current.delete(slot);
    setBubbles((list) => [...list.filter((b) => `${b.kind}:${b.id}` !== slot), { key, kind, id, name, text: body, ...(how.spoken ? { spoken: true } : {}) }]);
    if (how.log !== false) { setDichos((l) => [...l.slice(-59), { n: ++dichoN.current, quien: kind === "player" ? txt("Tú") : name, texto: how.entero ?? body, mio: kind === "player", ...(kind === "vecino" ? { agente: id } : {}) }]); if (kind !== "player" && !charlaRef.current) setSinLeer((n) => n + 1); }
    const old = bubbleTimers.current.get(slot); if (old) window.clearTimeout(old);
    const timer = window.setTimeout(() => { bubbleTimers.current.delete(slot); setBubbles((list) => list.filter((b) => b.key !== key)); }, how.spoken ? 3600 + body.length * LETRA_MS : 4200 + body.length * 45);
    bubbleTimers.current.set(slot, timer);
  }, []);
  /** Mientras hablas: el globo crece con tus palabras. Vacío lo quita. */
  const sayLive = useCallback((name: string, text: string) => {
    setViva(text);
    if (!text) { const gone = liveKey.current; liveKey.current = ""; if (gone) setBubbles((list) => list.filter((b) => b.key !== gone)); return; }
    const old = bubbleTimers.current.get("player:me"); if (old) { window.clearTimeout(old); bubbleTimers.current.delete("player:me"); }
    const key = liveKey.current ||= `player:me:${++bubbleN.current}`;
    setBubbles((list) => [...list.filter((b) => b.kind !== "player"), { key, kind: "player", id: "me", name, text, live: true }]);
  }, []);
  /** Lo dice en voz alta y se escribe a la vez. Si la voz tarda o no sale, se escribe igual. */
  const sayAloud = useCallback((kind: Bubble["kind"], id: string, name: string, text: string, voice: string, how: { entero?: string; fx?: CharacterDraft["voz"] } = {}) => {
    const slot = `${kind}:${id}`, v = voiceRef.current; let shown = false;
    const show = (spoken: boolean) => { if (shown || !alive.current) return; shown = true; say(kind, id, name, text, { spoken, ...(how.entero ? { entero: how.entero } : {}) }); };
    window.clearTimeout(waitRef.current.get(slot)); if (!v || !v.audible) { show(false); return; }
    waitRef.current.set(slot, window.setTimeout(() => show(false), 2500));
    // Mientras habla, la música baja. Se suelta una sola vez, acabe bien, mal o a medias.
    let baja = false; const calla = () => { if (baja) { baja = false; audioRef.current?.speaking(false); } };
    void v.speak(text, voice, { onSound: () => { show(true); if (!baja) { baja = true; audioRef.current?.speaking(true); window.setTimeout(calla, 4000 + text.length * 130); } }, onEnd: () => { show(false); calla(); } }, how.fx ?? fxDe(id)).catch(() => show(false)).finally(calla);
  }, [say]);
  const clearBubbles = () => { for (const t of bubbleTimers.current.values()) window.clearTimeout(t); bubbleTimers.current.clear(); setBubbles([]); };
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 4600); return () => clearTimeout(t); }, [notice]);
  useEffect(() => { if (!stats) return; applyAmbient(soundUi.ambient, stats.heading); }, [stats, soundUi.ambient, applyAmbient]);

  // ───────── Guardar solo lo que cambia ─────────
  const insideRef = useRef(inside); insideRef.current = inside;
  const eventsRef = useRef<(event: QuestEvent) => void>(() => {});
  const onLineRef = useRef<(char: WorldCharacter, text: string) => void>(() => {});
  const onActionRef = useRef<(char: WorldCharacter, cap: string) => void>(() => {});
  const sendTextRef = useRef<(text: string) => Promise<void>>(async () => {});
  const llegaRef = useRef<(id: string) => void>(() => {}), sucesoRef = useRef<(char: WorldCharacter, s: Suceso) => "nada" | "dicho" | "mudo">(() => "nada");
  /** GUION_V1 - lo que llevas cogido, hasta cuándo calla cada uno tras hablar, y las pistas que ya ha dado. */
  const fichaRef = useRef(false), cogidas = useRef(new Set<string>()), pausa = useRef(new Map<string, number>()), pistasDadas = useRef(new Map<string, number>());
  const excursionActiva = useRef<ExcursionBosque | null>(null);
  const alturaExcursion = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = canvas.current, parent = root.current; if (!el || !parent) return;
    alive.current = true;
    let made: BigEngine | null = null;
    try {
      made = new BigEngine(el, {
        seed: doc.seed, who: meRef.current, settings: dataRef.current.settings, cut: dataRef.current.cut, built: dataRef.current.built, quality, ...(dataRef.current.campus ? { campus: dataRef.current.campus } : {}), ...(dataRef.current.settings.ciudad === undefined ? {} : { ciudad: dataRef.current.settings.ciudad }),
        hooks: {
          onStats: (s) => {
            const p = made?.playerAt(), excursion = excursionActiva.current;
            if (p && excursion && !dentroExcursion(excursion, p.x, p.z)) {
              made?.ponerExcursion(null);
              excursionActiva.current = null;
              alturaExcursion.current = undefined;
            }
            if (p && ramalActivo.current && pesoRaices(p.x, p.z) <= 0.18) {
              made?.ponerRamal(null);
              ramalActivo.current = null;
              setSectorBosque(PRIMERA_ORILLA);
            }
            setStats(s);
          }, onPrompt: (t) => setPrompt(t),
          onLlega: (id) => llegaRef.current(id),
          onCut: (id, kind) => { cogidas.current.add(kind); dataRef.current.cut.push(id); soonRef.current(); eventsRef.current({ type: "pick", kind }); },
          onParked: (id, at) => { dataRef.current.built = editBuilt(dataRef.current.built, id, { ...at, y: undefined }); refresh(); soonRef.current(); },
          onBounce: () => eventsRef.current({ type: "bounce" }),
          onSound: (event) => audioRef.current?.playEvent(event),
        },
      });
      made.ponerRamal(ramalActivo.current);
      alturaExcursion.current = made.ponerExcursion(excursionActiva.current, progressRef.current.done.includes(MISION_ARCHIVO.id));
    } catch (e) { made?.destroy(); console.error("El gran mundo no ha arrancado", e); setProblem(txt("El mundo no ha podido arrancar. Sal de Gaming y vuelve a entrar.")); return; }
    engineRef.current = made; made.setInside(insideRef.current); if (modeRef.current === "construir") made.setBuilding(true); setEngine(made);
    // Desde ahora el mundo recuerda que tiene campus: construir dentro ya no lo quita.
    if (made.campus && !dataRef.current.campus) dataRef.current.campus = { on: true, sin: [] };
    if (made.conCiudad && dataRef.current.settings.ciudad === undefined) dataRef.current.settings = { ...dataRef.current.settings, ciudad: true };
    if (backTo.current) { made.goTo(backTo.current.x, backTo.current.z, backTo.current.ry, alturaExcursion.current); backTo.current = null; }
    made.syncCharacters(charactersRef.current);
    const lost = (ev: Event) => { ev.preventDefault(); setProblem(txt("El móvil ha cerrado el 3D. Sal de Gaming y vuelve a entrar.")); };
    el.addEventListener("webglcontextlost", lost);
    // Escribiendo en un cuadro, las letras son letras: no mueven a nadie.
    const escribe = (ev: KeyboardEvent) => ev.target instanceof Element && ev.target.closest("input, textarea, select") !== null;
    const down = (ev: KeyboardEvent) => { if (ev.repeat || escribe(ev)) return; made?.key(ev.code, true); if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(ev.code)) ev.preventDefault(); };
    const up = (ev: KeyboardEvent) => made?.key(ev.code, false);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    const hide = () => { if (document.visibilityState === "hidden") void saveRef.current(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      alive.current = false; el.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); document.removeEventListener("visibilitychange", hide);
      engineRef.current = null; setEngine(null); made?.destroy(); void saveRef.current();
    };
  }, [doc.seed, campusN]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    mastermindRef.current = new Mastermind({
      playerName: meRef.current.name, model: characterModel,
      onLine: (char, text) => onLineRef.current(char, text),
      onAction: (char, cap) => onActionRef.current(char, cap),
    });
    mastermindRef.current.setCharacters(todosRef.current);
    void listVoices().then((list) => { if (alive.current && list.length) setVoices(list); });
    void (async () => { const lib = tracksRef.current = new TrackLibrary(); setTracks(await lib.list()); })();
    return () => {
      mastermindRef.current = null; earRef.current?.stop(); earRef.current = null; coopRef.current?.leave(); coopRef.current = null;
      for (const t of bubbleTimers.current.values()) window.clearTimeout(t); bubbleTimers.current.clear();
      audioRef.current?.close(); audioRef.current = null; voiceRef.current = null;
    };
  }, []);

  useEffect(() => { engineRef.current?.retryModels(); }, [catalog]);
  useEffect(() => { engineRef.current?.setWho(me); }, [me]);
  useEffect(() => { engineRef.current?.syncCharacters(characters); }, [characters]);
  useEffect(() => { mastermindRef.current?.setCharacters(todos); }, [todos]);

  // MENTES_V1 - con quién vienes hablando (dura un rato), cuándo puede saludar el siguiente y dónde anda cada uno.
  const eliaEspera = useRef<AbortController | null>(null), eliaLista = useRef(false), saludoAt = useRef(0), charlando = useRef<{ id: string; hasta: number } | null>(null);
  const conQuienRef = useRef(() => (charlando.current && charlando.current.hasta > Date.now() ? charlando.current.id : null)), haciendoRef = useRef<(c: WorldCharacter) => string | null>(() => null);
  const conversa = (id: string) => { charlando.current = { id, hasta: Date.now() + 40_000 }; };
  const colocaRef = useRef(() => {
    const sitio = new Map((engineRef.current?.habitantes() ?? []).map((q) => [`${q.tipo}:${q.id}`, q]));
    for (const c of todosRef.current) if (c.cuerpo) { const q = sitio.get(`${c.cuerpo.tipo}:${c.cuerpo.id}`); c.x = q?.x ?? LEJOS; c.z = q?.z ?? LEJOS; }
  });

  // Cada pocos instantes: eventos de misión por dónde estás, saludo de los que se acercan y a quién tienes cerca.
  useEffect(() => {
    const tick = window.setInterval(() => {
      const eng = engineRef.current, p = eng?.playerAt(); if (!eng || !p) return;
      if (modeRef.current === "construir" || fichaRef.current) return;
      eventsRef.current({ type: "move", x: p.x, z: p.z });
      const mm = mastermindRef.current; if (!mm) return; colocaRef.current();
      for (const c of mm.approach(p)) {
        // Entre mucha gente no saludan todos a la vez.
        if (c.cuerpo && Date.now() < saludoAt.current) continue;
        // Quien ya va contigo, o tiene algo que decirte de su guion, no te saluda como si nada.
        if (haciendoRef.current(c) || toca(c.who.etapas?.[vaPor(c.id)], { tipo: "cerca" })) continue;
        const line = mm.greeting(c), h = hueco(c); if (!line) continue; saludoAt.current = Date.now() + 6000;
        sayAloud(h.kind, h.id, c.name, line, profileOf(c).voice, { fx: c.who.voz });
      }
      const list = mm.near(p);
      for (const { char, distance } of list) if (distance < 9 && Date.now() > (pausa.current.get(char.id) ?? 0) && (sucesoRef.current(char, { tipo: "cerca" }) !== "nada" || sucesoRef.current(char, { tipo: "recoger", cosas: cogidas.current }) !== "nada")) break;
      const quien = quienContesta("", list, conQuienRef.current()), va = list.find((x) => x.char === quien);
      setNear((old) => (va ? { id: va.char.id, name: va.char.name, distance: Math.round(va.distance), hace: va.char.cuerpo?.tipo === "vecino" ? eng.campus?.hace(va.char.cuerpo.id) ?? null : null } : old && null));
      if (va?.char.id === ELIA && !eliaLista.current) { eliaLista.current = true; void wakeElia().catch(() => { eliaLista.current = false; }); }
      const campus = eng.campus; if (campus && !campus.alHablar) campus.alHablar = (q) => hablarRef.current(q);
      setNearList(list.filter((x) => x.char.id !== ELIA).map((x) => ({ id: x.char.id, name: x.char.name, distance: Math.round(x.distance), caps: profileOf(x.char).capabilities })));
      if (mmModeRef.current === "autonomo") {
        const cur = currentStep(progressRef.current, questsRef.current);
        const act = mm.autonomous(p, Date.now(), cur ? cur.quest.title : null);
        if (act) { onLineRef.current(act.char, act.line); capabilityRef.current(act.char, act.cap); }
      }
    }, 320);
    return () => window.clearInterval(tick);
  }, [say, sayAloud]);

  // ORILLA_V1: Elia contesta con su propio chat.
  const [ayuda, setAyuda] = useState<{ quien: string; texto: string } | null>(null);
  useEffect(() => () => { eliaEspera.current?.abort(); }, []);
  // CICERONE_V1: Elia propone un plan de verdad y, si se quiere, lleva hasta él.
  const [plan, setPlan] = useState<Plan | null>(null);
  const vamos = (p: Plan) => {
    setPlan(null); const { va } = p;
    if ("mision" in va) { const q = quests.find((x) => x.id === va.mision); if (!q) return; setProgress(startQuest(progress, quests, q.id)); setAnswer(""); showNotice(txt("Misión empezada: {title}. {text}", { title: q.title, text: q.steps[0]?.text ?? "" })); return; }
    const eng = engineRef.current, l = eng?.campus?.llegar(va.zona); if (!eng || !l) return; eng.goTo(l.x, l.z, l.ry); showNotice(`${p.nombre}. ${p.que}`);
  };
  const conElia = () => { const eng = engineRef.current, l = eng?.campus?.juntoA("elia") ?? eng?.campus?.llegar("elia"); if (!eng || !l) return; despeja(); clearBubbles(); setCon(null); eng.goTo(l.x, l.z, l.ry); showNotice(txt("Elia te enseña la isla. Pregúntale: ¿qué hacemos?")); };
  const eliaLuego = useRef("");
  const sayElia = async (text: string, luego = false): Promise<void> => {
    // Si aún piensa, lo nuevo no se pierde: se lo dices en cuanto acabe.
    if (eliaEspera.current) { eliaLuego.current = eliaLuego.current ? `${eliaLuego.current} ${text}` : text; say("player", "me", me.name, text); return; }
    // Con el cuerpo hace caso al momento; las palabras llegan después.
    const orden = ordenDe(text), gente = engineRef.current?.campus?.gente; if (orden === "sigue" || orden === "quieta") gente?.acompana("elia", orden);
    const turno = eliaEspera.current = new AbortController(), corta = window.setTimeout(() => turno.abort(), 60_000); setThinking(true); setPlan(null); if (!luego) say("player", "me", me.name, text); say("vecino", "elia", "Elia", "…", { log: false });
    try {
      const { lineas } = await tellElia(text, "gaming", turno.signal); if (!alive.current) return;
      const suyas = lineas.filter((l) => l.de === "elia"), dice = suyas.map((l) => l.texto).join("\n\n"), serio = suyas.some((l) => l.aviso === "peligro");
      const propone = serio ? null : planDe(suyas.at(-1)?.plan ?? "") ?? null; setPlan(orden === "lleva" ? null : propone);
      // Le has pedido ir: vais los dos, sin tocar nada más.
      if (orden === "lleva" && propone) window.setTimeout(() => { if (!alive.current || modeRef.current !== "jugar") return; engineRef.current?.campus?.gente.acompana("elia", "sigue"); vamos(propone); }, 1600);
      // Lo importante no se va solo de la pantalla: se queda hasta que la persona lo cierra.
      if (serio) setAyuda({ quien: "Elia", texto: dice }); sayAloud("vecino", "elia", "Elia", serio ? txt("Estoy aquí. Lee esto, por favor.") : dice.length > LARGO ? `${dice.slice(0, 160).trimEnd()}…` : dice || txt("No me ha salido la respuesta."), dataRef.current.settings.voces?.de.elia?.voz ?? VOZ_ELIA, dice ? { entero: dice } : {});
      engineRef.current?.campus?.gente.gesto("elia", "Hablar", Math.min(9, 2 + dice.length * 0.03), engineRef.current.clock);
    } catch (e) { if (!alive.current) return; setBubbles((l) => l.filter((b) => !(b.kind === "vecino" && b.id === "elia"))); showNotice(turno.signal.aborted ? txt("Elia ha tardado demasiado. Prueba otra vez.") : e instanceof Error && /sesi[oó]n/i.test(e.message) ? txt("Para hablar con Elia hay que entrar con tu cuenta.") : txt("Elia no ha podido contestar ahora. Prueba otra vez.")); }
    finally { window.clearTimeout(corta); eliaEspera.current = null; if (alive.current) { setThinking(false); const queda = eliaLuego.current; eliaLuego.current = ""; if (queda) void sayElia(queda, true); } }
  };
  const hablarRef = useRef<(q: { id: string; nombre: string }) => boolean>(() => false);
  hablarRef.current = (q) => { conversa(`campus-${q.id}`); showNotice(txt("{nombre} te escucha. Escríbele o usa el micro.", { nombre: q.nombre })); return true; };

  // La sala: se manda dónde estás para que el otro jugador te vea moverse.
  useEffect(() => {
    const tick = window.setInterval(() => {
      const coop = coopRef.current, eng = engineRef.current; if (!coop?.joined || !eng) return;
      const p = eng.playerAt();
      const cria = eng.mounted(), acomp = eng.campus?.gente.acompanantes(); coop.state({ x: p.x, y: p.y, z: p.z, ry: p.ry, walking: p.walking, aboard: p.aboard, name: meRef.current.name, who: meRef.current, ...(cria ? { cria } : {}), ...(acomp?.length ? { acomp } : {}) });
    }, 260);
    return () => window.clearInterval(tick);
  }, []);

  // ───────── Misiones: avanzar con lo que pasa en el mundo ─────────
  const applyQuestEvent = (event: QuestEvent) => {
    const res = advance(progressRef.current, questsRef.current, event);
    if (!res.changed) return false;
    progressRef.current = res.progress; setProgress(res.progress);
    if (res.completed) {
      dataRef.current.done = [...new Set([...dataRef.current.done, res.completed.id])]; soonRef.current(); cobraRef.current(res.completed.id);
      showNotice(res.message ?? txt("¡{title} completada!", { title: res.completed.title })); audioRef.current?.play("logro");
      if (res.completed.id === CARTA_DEL_ALAMO.id) setEstacionBosque(ESTACION_CARTA);
      else if (res.completed.id === MISION_ARCHIVO.id) {
        if (excursionActiva.current?.id === "archivo") engineRef.current?.ponerExcursion(EXCURSION_ARCHIVO, true);
      } else void voiceRef.current?.speak(res.message ?? txt("¡Misión completada! Buen trabajo."), "lola");
    } else if (res.message) { showNotice(res.message); audioRef.current?.play("cofre", 0.55); }
    return true;
  };
  eventsRef.current = applyQuestEvent;

  // ───────── ACOMPAÑAR_V1 y GUION_V1: el cuerpo hace caso, y cada uno sigue su guion ─────────
  const sitios = () => destinos(doc.seed, Boolean(engineRef.current?.campus), dataRef.current.built, Boolean(engineRef.current?.conCiudad));
  /** Mover el cuerpo de quien sea: el de un muñeco lo lleva el motor; el de la gente del campus y las criaturas, el campus. Dice si puede. */
  const mueve = (char: WorldCharacter, modo: "sigue" | "espera" | "vuelve"): boolean => {
    const eng = engineRef.current, c = char.cuerpo, campus = eng?.campus; if (!eng) return false; if (!c) return eng.encarga(char.id, modo); if (!campus) return false;
    if (c.tipo === "vecino") return campus.gente.acompana(c.id, modo === "espera" ? "quieta" : modo);
    if (c.tipo === "criatura") return modo === "sigue" ? campus.criaturas.llamar(c.id).ok : modo === "espera" ? campus.criaturas.espera(c.id) !== null : campus.criaturas.aSuSitio(c.id);
    return false;
  };
  const gesto = (char: WorldCharacter, g: string, s: number) => { const eng = engineRef.current, c = char.cuerpo; if (!eng) return; if (!c) eng.characterGesture(char.id, g, s); else if (c.tipo === "vecino") eng.campus?.gente.gesto(c.id, g, s, eng.clock); else if (c.tipo === "criatura") eng.campus?.criaturas.gestoDe(c.id); else eng.campus?.animales.acaricia(c.id); };
  haciendoRef.current = (c) => (c.cuerpo ? c.cuerpo.tipo === "vecino" ? engineRef.current?.campus?.gente.viene(c.cuerpo.id) ?? null : null : engineRef.current?.encargoDe(c.id) ?? null);
  /** Te lleva: andando si está a mano; si no, saltáis los dos. */
  const lleva = (char: WorldCharacter, d: Destino) => {
    const eng = engineRef.current; if (!eng) return;
    if (eng.sePuedeAndar(char.id, d)) { eng.encarga(char.id, "lleva", d); return; }
    mueve(char, "sigue");
    window.setTimeout(() => {
      if (!alive.current || modeRef.current === "construir" || engineRef.current !== eng) return; showNotice(txt("{nombre} está lejos: {name} y tú vais de un salto", { nombre: d.nombre, name: char.name }));
      // A un edificio se llega por fuera, mirándolo.
      const b = dataRef.current.built.find((p) => p.kind === "edificio" && p.x === d.x && p.z === d.z), t = b && tierraFirme((x, z) => heightAt(doc.seed, x, z), d.x, d.z, despejado(doc.seed, dataRef.current.built));
      viajarMapa(t ? { nombre: d.nombre, ...t, ry: (Math.atan2(d.x - t.x, d.z - t.z) * 180) / Math.PI } : d);
      window.setTimeout(() => { if (alive.current && engineRef.current === eng && haciendoRef.current(char) === "sigue") llegaRef.current(char.id); }, 5200);
    }, 1800);
  };
  const vaPor = (id: string) => dataRef.current.settings.avance?.[id] ?? 0;
  const ponAvance = (id: string, n: number) => { const s = dataRef.current.settings; dataRef.current.settings = { ...s, avance: { ...s.avance, [id]: n } }; refresh(); soonRef.current(); };
  const hazlo = (char: WorldCharacter, hace: Hace, sitio?: string) => {
    const eng = engineRef.current; if (!eng) return;
    if (hace === "lleva") { const d = sitios().find((x) => x.nombre === sitio); if (d) lleva(char, d); else showNotice(txt("{name} no encuentra «{sitio}»", { name: char.name, sitio: sitio ?? txt("ese sitio") })); }
    else if (hace === "sigue" || hace === "espera" || hace === "vuelve") mueve(char, hace);
    else if (hace === "baila") gesto(char, "Bailar", 7); else if (hace === "saluda") gesto(char, "Saludar", 4);
    else if (hace === "brilla") { audioRef.current?.play("brillo"); gesto(char, "Saludar", 3); }
  };
  sucesoRef.current = (char, s) => {
    const n = vaPor(char.id), e = char.who.etapas?.[n]; if (!e || !toca(e, s)) return "nada"; const dice = e.dice.trim();
    ponAvance(char.id, n + 1); pausa.current.set(char.id, Date.now() + 3500 + dice.length * 70); if (e.cuando === "recoger" && e.clave) cogidas.current.delete(e.clave);
    if (dice) { mastermindRef.current?.remember(char.id, { dice: "personaje", texto: dice }); onLineRef.current(char, dice); } hazlo(char, e.hace, e.sitio); return dice ? "dicho" : "mudo";
  };
  llegaRef.current = (id) => {
    const char = todosRef.current.find((c) => c.id === id); if (!char) return; mueve(char, "espera");
    if (sucesoRef.current(char, { tipo: "llegar" }) === "nada") onLineRef.current(char, txt("Ya hemos llegado."));
  };
  /** Cumple lo que le pides y devuelve lo que tiene que saber al contestar, para que no diga una cosa y haga otra. */
  const obedece = (char: WorldCharacter, text: string): string => {
    const eng = engineRef.current, orden = ordenCuerpo(text); if (!eng || !orden) return "";
    if (orden === "lleva" && char.cuerpo && char.cuerpo.tipo !== "vecino") return char.cuerpo.tipo === "criatura" ? "Te pide que le lleves. Dile que se suba a tu lomo y te lleve él a ti con los mandos." : "Te pide que le lleves y tú no puedes salir de tu sitio. Dilo con gracia.";
    if (orden === "lleva") {
      const lista = sitios(), d = destinoDicho(text, lista); if (!d) return `Te pide ir a un sitio que no conoces, y no os movéis. Dilo y ofrece uno de estos: ${lista.slice(0, 5).map((x) => x.nombre).join(", ")}.`;
      lleva(char, d); return `Te pide ir a ${d.nombre} y ya le estás llevando. Dilo en una frase corta.`;
    }
    if (!mueve(char, orden === "quieta" ? "espera" : orden)) return "Ahora mismo no puedes moverte. Dilo.";
    return orden === "sigue" ? "Te pide que vayas con él y ya vas andando a su lado. Dilo en una frase corta." : orden === "quieta" ? "Te pide que te quedes aquí y te has quedado esperándole. Dilo en una frase corta." : char.cuerpo?.tipo === "vecino" ? "Te pide que te vuelvas a tu sitio y lo harás en cuanto se aleje un poco. Despídete en una frase corta." : "Te pide que te vuelvas a tu sitio y ya vas de camino. Despídete en una frase corta.";
  };
  const mandado = useRef(""), pedido = useRef("");
  // ───────── Capacidades de los personajes MCP ─────────
  const runCapability = (char: WorldCharacter, cap: string) => {
    const audio = audioRef.current;
    if (esDelCuerpo(cap)) {
      // La orden clara ya se cumplió al oírla: la respuesta no la cambia.
      if (mandado.current === char.id) return; 
      if (cap === "llevar") { const d = destinoDicho(pedido.current, sitios()); if (d) lleva(char, d); else showNotice(txt("Dile a {name} a qué sitio quieres ir", { name: char.name })); }
      else mueve(char, ({ seguir: "sigue", esperar: "espera", volver: "vuelve" } as const)[cap]);
      return;
    }
    const suya = cap === "pista" ? pistaQueToca(char.who.pistas, vaPor(char.id), pistasDadas.current.get(char.id) ?? 0) : null;
    if (suya) { pistasDadas.current.set(char.id, (pistasDadas.current.get(char.id) ?? 0) + 1); showNotice(txt("Pista de {name}: {suya}", { name: char.name, suya })); audio?.play("brillo", 0.6); }
    else if (cap === "pista") {
      const cur = currentStep(progressRef.current, questsRef.current);
      showNotice(cur ? txt("Pista de {name}: {text}", { name: char.name, text: cur.step.prompt ?? cur.step.text }) : txt("{name}: abre «Misiones», empieza una y te daré pistas.", { name: char.name }));
      audio?.play("brillo", 0.6);
    } else if (cap === "musica") {
      const order: AmbientId[] = ["prado", "lago", "bosque", "isla", "noche", "montana"], now = audio?.ambient ?? "prado", next = order[(order.indexOf(now) + 1) % order.length]!;
      audio?.stopTrack(); setPlayingTrack(null); audio?.startAmbient(next); soundChoiceRef.current = next;
      setSoundUi((s) => ({ ...s, ambient: next }));
      showNotice(txt("Música de ambiente: {next}", { next: AMBIENT_THEMES.find((t) => t.id === next)?.nombre ?? next }));
    } else if (cap === "baile") {
      gesto(char, "Bailar", 6); audio?.play("logro", 0.5); showNotice(txt("{name} se ha puesto a bailar", { name: char.name }));
    } else if (cap === "faro") {
      const st = lastStatsRef.current;
      showNotice(st ? txt("Estás en {heading} ({at}).", { heading: st.heading, at: st.at }) : txt("El muelle está al este del prado y la isla en medio del lago."));
    } else if (cap === "brillar") {
      audio?.play("brillo"); gesto(char, "Saludar", 3); showNotice(txt("✨ {name} hace brillar el aire", { name: char.name }));
    }
  };
  capabilityRef.current = runCapability;
  onActionRef.current = (char, cap) => capabilityRef.current(char, cap);
  onLineRef.current = (char, text) => {
    const h = hueco(char); sayAloud(h.kind, h.id, char.name, text, profileOf(char).voice, { fx: char.who.voz }); if (char.cuerpo) gesto(char, "Hablar", Math.min(9, 2 + text.length * 0.03));
  };

  // ───────── Hablar con los personajes: escrito o por micrófono ─────────
  /** Quien te contesta: a quien nombras, con quien venías hablando o quien tengas más cerca. */
  const quienOye = (text: string): WorldCharacter | null => {
    const eng = engineRef.current, mm = mastermindRef.current; if (!eng || !mm) return null; colocaRef.current();
    const p = eng.playerAt(), cerca = mm.near(p); return quienContesta(text, cerca, conQuienRef.current()) ?? mm.nearest(p, 20);
  };
  // ───────── EQUIPO_EN_JUEGO_V1: tus agentes de verdad, con su chat de siempre ─────────
  const equipo = useAppBridge()?.equipo ?? null, agenteEspera = useRef<string | null>(null), agenteLuego = useRef("");
  const deVerdad = (c: WorldCharacter) => (c.agente && equipo?.puede(c.agente) ? c.agente : null);
  const sayAgente = async (char: WorldCharacter, agente: NonNullable<WorldCharacter["agente"]>, text: string, luego = false): Promise<void> => {
    const h = hueco(char), voz = profileOf(char).voice, fx = char.who.voz; if (!luego) say("player", "me", me.name, text);
    const hecho = obedece(char, text), orden = ordenCuerpo(text);
    if (hecho && soloOrden(text)) { sayAloud(h.kind, h.id, char.name, orden === "sigue" ? txt("Voy contigo.") : orden === "quieta" ? txt("Aquí te espero.") : orden === "vuelve" ? txt("Me vuelvo a lo mío. Llámame cuando quieras.") : destinoDicho(text, sitios()) ? txt("Vamos allá.") : txt("Ese sitio no lo conozco."), voz, { fx }); return; }
    if (agenteEspera.current) { if (agenteEspera.current === char.id) { agenteLuego.current = agenteLuego.current ? `${agenteLuego.current} ${text}` : text; showNotice(txt("{name} te contesta en cuanto acabe con lo anterior", { name: char.name })); } else showNotice(txt("Espera a que acabe el otro agente y díselo otra vez")); return; }
    agenteEspera.current = char.id; setThinking(true); say(h.kind, h.id, char.name, "…", { log: false }); gesto(char, "Hablar", 3);
    // Un trabajo puede tardar: se dice que sigue en ello en vez de dejar el globo vacío.
    const sigue = window.setInterval(() => { if (alive.current) say(h.kind, h.id, char.name, txt("Estoy con ello…"), { log: false }); }, 9000);
    try {
      const { texto, pasaA } = await equipo!.manda(agente, text); if (!alive.current) return; const dice = sinMarcas(texto);
      sayAloud(h.kind, h.id, char.name, dice.length > LARGO ? `${dice.slice(0, 160).trimEnd()}…` : dice, voz, { fx, entero: dice }); gesto(char, "Hablar", Math.min(9, 2 + dice.length * 0.03));
      const otro = pasaA && todosRef.current.find((c) => c.agente === pasaA.agente);
      if (otro && otro !== char) { mueve(otro, "sigue"); conversa(otro.id); showNotice(txt("{name} te pasa con {nameb}, que viene hacia ti.{slice}", { name: char.name, nameb: otro.name, slice: pasaA.pide ? ` Dile: «${pasaA.pide.slice(0, 120)}»` : "" })); }
    } catch (e) { if (!alive.current) return; setBubbles((l) => l.filter((b) => !(b.kind === h.kind && b.id === h.id))); showNotice(`${char.name}: ${e instanceof Error ? e.message : txt("no ha podido contestar")}`); }
    finally { window.clearInterval(sigue); agenteEspera.current = null; if (alive.current) { setThinking(false); const queda = agenteLuego.current; agenteLuego.current = ""; if (queda) void sayAgente(char, agente, queda, true); } }
  };
  /** Con qué agente se habla por el micro de la empresa: el elegido en la charla, el último o Gonzo. */
  const agenteCon = useRef(GONZO), deEmpresa = () => { const l = todosRef.current.filter((c) => deVerdad(c)); return l.find((c) => c.id === conRef.current) ?? l.find((c) => c.id === agenteCon.current) ?? l.find((c) => c.id === GONZO) ?? l[0] ?? null; };
  /** Lo que llega por voz: cada micro va a lo suyo. Lo del juego no acaba en un agente por no haber nadie cerca. */
  const oido = async (text: string): Promise<void> => {
    if (microRef.current === "empresa") { const a = deEmpresa(); if (a) return sendText(text, a); showNotice(txt("Ahora no hay ningún agente de tu empresa disponible")); return; }
    const elegido = todosRef.current.find((c) => c.id === conRef.current), gonzo = todosRef.current.find((c) => c.id === GONZO), a = (elegido && !deVerdad(elegido) ? elegido : null) ?? quienOye(text) ?? (gonzo && !deVerdad(gonzo) ? gonzo : null);
    if (!a && !stageRef.current) { showNotice(txt("No hay nadie cerca. Para hablar con tus agentes usa el micro morado.")); return; }
    return sendText(text, a);
  };
  const sendText = async (text: string, target?: WorldCharacter | null) => {
    ensureAudio();
    const clean = text.trim(); if (!clean) return;
    if (!target && stageRef.current?.say(clean)) return;
    const char = target ?? todosRef.current.find((c) => c.id === conRef.current) ?? quienOye(clean) ?? todosRef.current.find((c) => c.id === GONZO);
    if (!char) { showNotice(txt("Acércate a alguien para hablar: la gente, las criaturas y los animales te contestan.")); return; }
    conversa(char.id); setPensador(char.name);
    // Lo que se habla con Elia y con tus agentes es privado: no se manda a la sala.
    if (char.id === ELIA) { await sayElia(clean); return; }
    const agente = deVerdad(char); if (agente) { agenteCon.current = char.id; await sayAgente(char, agente, clean); return; }
    const mm = mastermindRef.current; if (!mm) return;
    say("player", "me", me.name, clean);
    coopRef.current?.sendHabla({ name: me.name, text: clean });
    const st = lastStatsRef.current, cur = currentStep(progressRef.current, questsRef.current);
    const ctx = contextForPlayer({ heading: st?.heading ?? "Prado", at: st?.at ?? "", playerName: me.name, quest: cur ? `${cur.quest.title}: ${cur.step.text}` : null, near: char.name });
    // Si una misión del bosque espera a este vecino, dice lo suyo tal cual: ahí va la pista.
    const deBosque = nombreBosque(char.id), carta = pasoCarta ? PISTAS_CARTA[pasoCarta.id] : undefined;
    if (deBosque && carta?.vecino === deBosque) { onLineRef.current(char, carta.frase); eventsRef.current({ type: "talk", target: deBosque }); return; }
    const paso = sucesoRef.current(char, { tipo: "hablar", texto: clean });
    if (paso === "dicho") { eventsRef.current({ type: "talk", target: deBosque ?? char.name.toLowerCase() }); return; }
    const hecho = paso === "nada" ? obedece(char, clean) : ""; mandado.current = hecho || paso === "mudo" ? char.id : ""; pedido.current = clean;
    const p = engineRef.current?.playerAt(), hace = char.cuerpo?.tipo === "vecino" ? engineRef.current?.campus?.hace(char.cuerpo.id) : null, otros = p ? mm.near(p).filter((x) => x.char !== char).slice(0, 4).map((x) => x.char.name) : [];
    const bolsillo = char.cuerpo?.tipo === "vecino" ? juego.habitantes.find((h) => h.quien === char.cuerpo!.id)?.dicho ?? "" : "", suSueno = vida?.sueno ? `El jugador sueña con ${SUENOS[vida.sueno.id]?.nombre.toLowerCase()}${vida.sueno.meta ? `: «${vida.sueno.meta}»` : ""}.` : "";
    const ahora = [bolsillo, suSueno, hace ? `Ahora mismo estás: ${hace}.` : "", otros.length ? `Cerca también andan ${otros.join(", ")}.` : "", char.agente ? "Aquí solo puedes charlar: no tienes acceso al trabajo ni a los datos de la empresa. Si te piden trabajo, dilo con claridad." : ""].filter(Boolean).join(" ");
    setThinking(true);
    try {
      const reply = await mm.say(char.id, clean, [ctx, ahora, hecho].filter(Boolean).join(" "), vaPor(char.id));
      if (reply) coopRef.current?.sendIa({ charId: char.id, name: char.name, decir: reply.decir, accion: reply.accion });
      eventsRef.current({ type: "talk", target: deBosque ?? char.name.toLowerCase() });
    } finally { setThinking(false); mandado.current = ""; }
  };
  sendTextRef.current = oido;
  const toggleMic = async (cual: "juego" | "empresa" = "juego") => {
    ensureAudio();
    if (listening && micro === cual) { closeEar(); showNotice(txt("Micrófono cerrado")); return; }
    await openEar(cual);
  };
  const closeEar = () => { earRef.current?.stop(); earRef.current = null; audioRef.current?.listening(false); setListening(false); sayLive("", ""); };
  const openEar = async (cual: "juego" | "empresa") => {
    closeEar(); microRef.current = cual; setMicro(cual);
    const ear = new ConversationEar({
      talking: () => voiceRef.current?.isSpeaking ?? false,
      said: () => voiceRef.current?.last ?? "", onWords: (text) => sayLive(meRef.current.name, text),
      onText: (text) => { setHeard(text); void sendTextRef.current(text).finally(() => { if (liveKey.current) sayLive("", ""); }); },
      onError: (msg) => showNotice(msg),
    });
    try {
      await ear.start(); if (!alive.current) { ear.stop(); return; } earRef.current = ear; audioRef.current?.listening(true); void audioRef.current?.unlock(); setListening(true); showNotice(cual === "empresa" ? txt("{agente} te escucha. Puedes seguir jugando.", { agente: deEmpresa()?.name ?? txt("Tu agente") }) : txt("Te escucho. Habla cuando quieras."));
    }
    catch (e) { showNotice(e instanceof Error ? e.message : txt("No se pudo abrir el micrófono.")); }
  };

  // ───────── Construir en el mismo mundo donde juegas ─────────
  const commitBuilt = () => { engineRef.current?.setBuilt(dataRef.current.built); refresh(); soonRef.current(); };
  const rememberBuilt = () => { groupRef.current = ""; historyRef.current = [...historyRef.current.slice(-39), dataRef.current.built]; };
  const groupRef = useRef(""), charById = (id: string) => charactersRef.current.find((c) => c.id === id);
  const pieceById = (id: string) => dataRef.current.built.find((p) => p.id === id && p.who?.brain.kind !== "jugador") ?? null;
  /** Luna, Nico y Vera vienen con el mundo: al cambiarlos pasan a ser piezas tuyas. */
  const ownPiece = (id: string): BigPiece | null => {
    const have = pieceById(id); if (have) return have; const c = charById(id); if (!c || vaEnMentes(id)) return null;
    const made: BigPiece = { id: c.id, asset: PERSON, name: c.name, kind: "personaje", x: c.x, z: c.z, ry: 180, s: 1, who: c.who }; dataRef.current.built = [...dataRef.current.built, made]; return made;
  };
  const change = (id: string, next: Parameters<typeof editBuilt>[2]) => { rememberBuilt(); ownPiece(id); dataRef.current.built = editBuilt(dataRef.current.built, id, next); commitBuilt(); };
  const add = (piece: BigPiece) => { rememberBuilt(); dataRef.current.built = [...dataRef.current.built, piece]; commitBuilt(); };
  /** Lo que ya ocupa sitio, tú incluido: una casa nueva no te cae encima. */
  const taken = (): Pick<BigPiece, "x" | "z" | "kind">[] => { const p = engineRef.current?.playerAt(); return p ? [...dataRef.current.built, { x: p.x, z: p.z, kind: "personaje" }] : dataRef.current.built; };
  const full = (): ActionResult | null => (dataRef.current.built.length >= 2000 ? { status: "cancelada", message: txt("Este mundo ya está lleno") } : null);
  const place = (assetId: string, variant?: string): ActionResult => {
    const stop = full(), eng = engineRef.current; if (stop) return stop; if (!eng) return { status: "error", message: txt("El mundo aún se está cargando") }; ensureAudio();
    const part = assetId.startsWith("gran-mundo/") ? undefined : catalog.pick(assetId, variant), own = part ? (part.id === PERSON ? "vecino" : null) : assetId.replace("gran-mundo/", ""), item = own ? buildItem(own) : undefined;
    if (!part && !item) return { status: "error", message: txt("Esa pieza no está") };
    const kind = item?.kind ?? part!.kind, room = kind === "edificio" ? 10 : kind === "vehiculo" ? 5 : part?.category === "Terrenos" ? 6 : 2.4, at = clearSpot(taken(), eng.center.x, eng.center.z, room);
    const piece = item ? pieceFor(item.id, { ...at, ry: 0 }, dataRef.current.built.filter((p) => p.kind === "personaje").length)
      : { id: newId(), asset: part!.id, name: part!.name.slice(0, 60), kind, x: Math.round(at.x * 2) / 2, z: Math.round(at.z * 2) / 2, ry: 0, s: 1 };
    if (!piece) return { status: "error", message: txt("Esa pieza no está") };
    add(piece); audioRef.current?.play("cofre", 0.5); return done(txt("{name}: arrástralo a su sitio", { name: piece.name }), piece.id);
  };
  const removePiece = (id: string): ActionResult => {
    if (id === "yo") return { status: "cancelada", message: txt("Sin ti no se puede jugar") }; const p = pieceById(id); if (!p) return { status: "cancelada", message: txt("{eso} viene con el mundo y se queda", { eso: charById(id)?.name ?? txt("Eso") }) };
    rememberBuilt(); dataRef.current.built = dataRef.current.built.filter((x) => x.id !== id); commitBuilt(); return done(txt("{name} eliminado. Puedes deshacerlo", { name: nombrePieza(p.name) }), null);
  };
  const dentroDeMedida = (draft: CharacterDraft): CharacterDraft => {
    const b = draft.brain, name = draft.name.trim().slice(0, 40) || txt("Sin nombre");
    return person({ ...draft, name, role: draft.role.slice(0, 60), brain: { ...b, personality: b.personality.slice(0, 600), goals: b.goals.slice(0, 600), story: b.story.slice(0, 2000), prompt: b.prompt.slice(0, 2000), knowledge: b.knowledge.slice(0, 2000), model: b.model.slice(0, 60), ...(b.conflict === undefined ? {} : { conflict: b.conflict.slice(0, 600) }) } });
  };
  const saveWho = (draft: CharacterDraft): ActionResult => {
    const next = dentroDeMedida(draft), name = next.name;
    if (vaEnMentes(draft.id)) { const s = dataRef.current.settings; dataRef.current.settings = { ...s, mentes: { ...s.mentes, [draft.id]: next } }; refresh(); soonRef.current(); return done(txt("{name} ya está cambiado", { name }), draft.id); }
    if (draft.id === "yo" || next.brain.kind === "jugador") {
      const mine: CharacterDraft = { ...next, id: "yo", brain: { ...next.brain, kind: "jugador" } }, p = engineRef.current?.playerAt() ?? { x: 0, y: 0, z: 0 }; rememberBuilt();
      dataRef.current.built = [...dataRef.current.built.filter((x) => x.who?.brain.kind !== "jugador" && x.id !== "yo"), { id: "yo", asset: PERSON, name, kind: "personaje", x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100, z: Math.round(p.z * 100) / 100, ry: 180, s: 1, who: mine }];
      setMe(mine); commitBuilt(); return done(txt("{name} ya está cambiado", { name }), "yo");
    }
    if (next.brain.kind === "ia" && !next.mcp) next.mcp = { server: "gran-mundo", capabilities: ["pista"] };
    if (pieceById(draft.id) || charById(draft.id)) { change(draft.id, { who: next, name }); return done(txt("{name} ya está cambiado", { name }), draft.id); }
    const stop = full(), at = engineRef.current?.center ?? { x: 0, z: 0 }; if (stop) return stop;
    add({ id: draft.id, asset: PERSON, name, kind: "personaje", ...clearSpot(taken(), at.x, at.z, 2.4), ry: 0, s: 1, who: next }); return done(txt("{name} ya está en el mundo", { name }), draft.id);
  };
  const setSettings = (scene: SceneSettings) => { const { voces, avance, mentes, ciudad } = dataRef.current.settings, next: SceneSettings = { ...scene, ...(ciudad === undefined ? {} : { ciudad }), ...(mentes ? { mentes } : {}), ...(voces ? { voces } : {}), ...(avance ? { avance } : {}) }; dataRef.current.settings = next; engineRef.current?.adjust(next); refresh(); soonRef.current(); };
  const act = async (a: WorldAction): Promise<ActionResult | void> => {
    switch (a.type) {
      case "entity.transform": return done({ mover: txt("Arrastra la pieza para moverla"), rotar: txt("Arrastra a los lados para girarla"), escalar: txt("Arrastra arriba o abajo para cambiar su tamaño") }[a.tool]);
      case "entity.duplicate": {
        const p = a.entityId === "yo" ? null : pieceById(a.entityId), c = p ? null : charById(a.entityId), from = p ?? (c ? { asset: PERSON, name: c.name, kind: "personaje" as const, x: c.x, z: c.z, ry: 180, s: 1, who: c.who } : null);
        if (!from) return { status: "cancelada", message: txt("De ti solo hay uno") }; const stop = full(); if (stop) return stop;
        const id = newId(); add({ ...from, id, y: undefined, ...clearSpot(taken(), from.x + 3, from.z + 3, from.kind === "edificio" ? 10 : 2.6), ...(from.who ? { who: { ...from.who, id } } : {}) }); return done(txt("Otra copia de {name}", { name: from.name }), id);
      }
      case "entity.delete": return removePiece(a.entityId);
      case "entity.look": {
        rememberBuilt(); const ids = new Set(a.entityIds), color = a.look.color;
        for (const id of ids) { if (id === "yo") { if (color) { saveWho({ ...meRef.current, topColor: color }); } continue; } const p = ownPiece(id); if (p) dataRef.current.built = editBuilt(dataRef.current.built, id, p.who ? (color ? { who: { ...p.who, topColor: color } } : {}) : { look: a.look }); }
        commitBuilt(); return done(txt("Pintado"));
      }
      case "asset.place": return place(a.assetId, a.variant);
      case "terrain.edit": return a.tool === "fisica" ? { status: "cancelada", message: txt("Toca un coche y vuelve a pulsar") } : undefined;
      case "vehicle.speed": { const p = pieceById(a.entityId); if (p?.kind !== "vehiculo") return; const speed = ((p.speed ?? 1) + 1) % 3; change(p.id, { speed }); return done([txt("Va despacio"), txt("Va normal"), txt("¡Va muy rápido!")][speed]); }
      case "character.save": return saveWho(a.character);
      case "scene.settings": setSettings(a.settings); return;
      case "world.open": if (a.worldId !== summary.id) { await save(); await onOpen?.(a.worldId); } return;
      case "world.create": case "world.createOpen": await save(); await onCreate?.(); return;
      case "world.rename": if (a.name.trim()) { dataRef.current.name = a.name.trim().slice(0, 40); refresh(); soonRef.current(); } return;
      case "world.delete": window.clearTimeout(timer.current); await chain.current; gone.current = true; try { await onDelete?.(summary.id); } catch (e) { gone.current = false; throw e; } return;
      case "world.save": await save(); return done(txt("Guardado"));
      case "world.share": { await save(); const next = await api.current.share(summary.id, version.current, !shared); version.current = next.version; setShared(next.shared); return done(next.shared ? txt("Compartido: tu equipo lo ve en «Tus mundos»") : txt("Ya no se comparte")); }
      case "edit.undo": {
        const last = historyRef.current.pop(); if (!last) return { status: "cancelada", message: txt("No hay nada que deshacer") }; groupRef.current = "";
        dataRef.current.built = last; setMe(last.find((p) => p.who?.brain.kind === "jugador")?.who ?? who); commitBuilt(); return done(txt("Deshecho"));
      }
      case "mode.set": if (a.mode === "jugador") leaveBuild(); return;
    }
  };
  const obra = useMemo((): Obra | null => (engine ? {
    engine,
    find: (id) => { if (id === "yo") { const p = engine.playerAt(); return { x: p.x, z: p.z, ry: p.ry, s: 1 }; } const c = charById(id); return pieceById(id) ?? (c ? { x: c.x, z: c.z, ry: 180, s: 1 } : null); },
    update: (id, next, name) => {
      if (id === "yo") { const p = engine.playerAt(); if (next.x !== undefined && next.z !== undefined) engine.carry(next.x, next.z, next.y); else if (next.ry !== undefined) engine.turnTo(next.ry); void p; return; }
      if (groupRef.current !== name) { rememberBuilt(); groupRef.current = name; } ownPiece(id); dataRef.current.built = editBuilt(dataRef.current.built, id, next); commitBuilt();
    },
    settle: () => { groupRef.current = ""; }, remove: (id) => { const r = removePiece(id); if (r.message) showNotice(r.message); },
  } : null), [engine]); // eslint-disable-line react-hooks/exhaustive-deps
  const studioWorlds: World[] = [{ id: summary.id, name: dataRef.current.name, sceneId: "principal" }, ...worlds.filter((w) => w.id !== summary.id).map((w) => ({ id: w.id, name: w.mine ? w.name : `${w.name} · compartido`, sceneId: "principal" }))];
  const entities = useMemo((): WorldEntity[] => {
    const p = engine?.playerAt() ?? { x: 0, z: 0 }, built = dataRef.current.built.filter((x) => x.who?.brain.kind !== "jugador"), ids = new Set(built.map((x) => x.id));
    return [{ id: "yo", name: me.name, kind: "personaje", box: spotOf(p.x, p.z), thumb: personThumb, role: "Eres tú", who: { ...me, id: "yo" } },
      ...built.map((x): WorldEntity => { const thumb = x.kind === "personaje" ? personThumb : partOf(x.asset)?.thumb; return { id: x.id, name: x.who?.name || x.name, kind: x.kind, box: spotOf(x.x, x.z), ...(thumb ? { thumb } : {}), ...(x.look ? { look: x.look } : {}), ...(x.who ? { who: { ...x.who, id: x.id }, role: x.who.role } : {}) }; }),
      ...characters.filter((c) => !ids.has(c.id) && !vaEnMentes(c.id)).map((c): WorldEntity => ({ id: c.id, name: c.name, kind: "personaje", box: spotOf(c.x, c.z), thumb: personThumb, role: c.role, who: { ...c.who, id: c.id } }))];
  }, [engine, me, characters, dataN, catalog, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const assets = useMemo(() => [...catalog.assets, ...OWN_ASSETS], [catalog]), carousel = useMemo(() => FIRST.flatMap((name) => catalog.assets.find((a) => a.name === name) ?? []), [catalog]);
  const start = useMemo(() => { const p = engine?.playerAt() ?? { x: 0, z: 0 }; return cameraAt(p.x, p.z); }, [engine, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const setCampus = (campus: { on: boolean; sin: string[] }, text: string) => {
    const p = engineRef.current?.playerAt(); backTo.current = p ? { x: p.x, z: p.z, ry: 0 } : null;
    dataRef.current.campus = campus; setCampusN((n) => n + 1); soonRef.current(); showNotice(text);
  };
  const addQuest = () => {
    const eng = engineRef.current; if (!eng) return;
    const spot = { ...eng.center };
    const quest = customQuest({ id: `familia-${newId().slice(0, 8)}`, title: questTitle.trim() || txt("Mi búsqueda del tesoro"), kind: questKind, at: spot, back: { x: spot.x - 6, z: spot.z }, ...(questCode.trim() ? { answer: questCode } : {}) });
    dataRef.current.custom = [...dataRef.current.custom, quest]; refresh(); soonRef.current();
    setQuestTitle(""); setQuestCode(""); showNotice(txt("Misión puesta: {title}", { title: quest.title }));
  };

  // ───────── Sonido: volumen, ambiente, música subida y librería ─────────
  const changeSound = (kind: keyof SoundSettings, value: number) => { setSoundUi((s) => ({ ...s, [kind]: value })); audioRef.current?.setVolume(kind, value); };
  const chooseAmbient = (choice: "auto" | AmbientId) => {
    ensureAudio(); soundChoiceRef.current = choice; setSoundUi((s) => ({ ...s, ambient: choice }));
    const audio = audioRef.current; if (!audio) return;
    if (audio.playingMusic) { audio.stopTrack(); setPlayingTrack(null); bandaRef.current.arranca(); }
    audio.startAmbient(choice === "auto" ? ambientFor(headingRef.current, doc.settings.hour) : choice);
  };
  const toggleIntelligence = (on: boolean) => { setSoundUi((s) => ({ ...s, intelligence: on })); if (audioRef.current) audioRef.current.soundIntelligence = on; };
  const uploadTracks = async (files: FileList | null) => {
    if (!files?.length) return; ensureAudio();
    const lib = tracksRef.current ?? (tracksRef.current = new TrackLibrary());
    for (const file of [...files]) { try { await lib.add(file); } catch (e) { showNotice(e instanceof Error ? e.message : txt("No se pudo subir la música")); } }
    setTracks(await lib.list());
  };
  const playTrack = async (track: TrackInfo) => {
    ensureAudio();
    const blob = await tracksRef.current?.blob(track.id); if (!blob) { showNotice(txt("No se encuentra esa música")); return; }
    djRef.current?.b.para(); audioRef.current?.playTrack(blob); setPlayingTrack(track.id); showNotice(txt("Suena: {nombre}", { nombre: track.nombre }));
  };
  const stopTrack = () => { audioRef.current?.stopTrack(); setPlayingTrack(null); bandaRef.current.arranca(); applyAmbient(soundUi.ambient, headingRef.current); showNotice(txt("Música quitada")); };
  const removeTrack = async (track: TrackInfo) => {
    await tracksRef.current?.remove(track.id);
    if (playingTrack === track.id) stopTrack();
    setTracks((await tracksRef.current?.list()) ?? []);
  };

  // ───────── Sala para jugar juntos ─────────
  const joinRoom = async () => {
    ensureAudio();
    const code = normalizeRoomCode(roomUi.code); setRoomUi((r) => ({ ...r, code }));
    if (!coopRef.current) {
      coopRef.current = new CoopRoom({
        onPeer: (id, state) => {
          engineRef.current?.setPeer(id, state);
          setPeersHere(coopRef.current?.others ?? 0);
        },
        onIa: (msg) => {
          const char = todosRef.current.find((c) => c.id === msg.charId), h = char ? hueco(char) : { kind: "char" as const, id: msg.charId };
          say(h.kind, h.id, msg.name, msg.decir);
          mastermindRef.current?.remember(msg.charId, { dice: "personaje", texto: msg.decir });
          if (msg.accion === "brillar") audioRef.current?.play("brillo");
          void voiceRef.current?.speak(msg.decir, char ? profileOf(char).voice : "lola", {}, char?.who.voz);
        },
        onHabla: (msg, from) => say("peer", from, msg.name, msg.text),
        onStage: (id, data) => stageRef.current?.remote(id, data),
        onStatus: (text, status) => setRoomUi((r) => ({ ...r, text, status })),
      });
    }
    void coopRef.current.setVoz(meRef.current.voz);
    try { await coopRef.current.join(code); setRoomUi((r) => ({ ...r, joined: true })); }
    catch (e) { setRoomUi((r) => ({ ...r, status: "error", text: e instanceof Error ? e.message : txt("No se pudo entrar en la sala.") })); }
  };
  const leaveRoom = () => { coopRef.current?.leave(); setRoomUi((r) => ({ ...r, joined: false, status: "off", muted: false })); setPeersHere(0); };
  /** Lo que hablas con la empresa no lo oye tu compañero de sala. */
  useEffect(() => { coopRef.current?.setMuted(roomUi.muted || (listening && micro === "empresa")); }, [roomUi.muted, roomUi.joined, listening, micro]);
  const toggleMute = () => { const next = !roomUi.muted; setRoomUi((r) => ({ ...r, muted: next })); };

  const chooseMode = (mode: "autonomo" | "humano") => {
    setMmMode(mode); dataRef.current.mm = mode; soonRef.current();
    showNotice(mode === "autonomo" ? txt("Mastermind autónomo: los personajes actúan solos") : txt("Mastermind en tus manos: elige personaje y orden"));
  };
  const cycle = () => { const next = ORDER[(ORDER.indexOf(quality) + 1) % ORDER.length]!; setQuality(next); engineRef.current?.setQuality(next); };
  const onDown = (ev: Ptr<HTMLDivElement>) => { ensureAudio(); if ((ev.target as Element).closest("button, section, input")) return; if (ev.pointerType === "mouse" && ev.button !== 0) return; ev.currentTarget.setPointerCapture?.(ev.pointerId); pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()]; pinch.current = Math.hypot(a!.x - b!.x, a!.y - b!.y); } };
  const pointers = useRef(new Map<number, { x: number; y: number }>()), pinch = useRef(0);
  const onMove = (ev: Ptr<HTMLDivElement>) => {
    const p = pointers.current.get(ev.pointerId); if (!p) return; const before = { x: p.x, y: p.y }; pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()], gap = Math.hypot(a!.x - b!.x, a!.y - b!.y); if (pinch.current > 10 && gap > 10 && !stageRef.current?.zoom(pinch.current / gap)) engineRef.current?.zoom(pinch.current / gap); pinch.current = gap; }
    else if (!stageRef.current?.drag(ev.clientX - before.x, ev.clientY - before.y)) engineRef.current?.rotate(ev.clientX - before.x, ev.clientY - before.y);
  };
  const onUp = (ev: Ptr<HTMLDivElement>) => { pointers.current.delete(ev.pointerId); pinch.current = 0; };

  const enterBuild = () => { engineRef.current?.setBuilding(true); setMode("construir"); clearBubbles(); if (listening) closeEar(); };
  const leaveBuild = () => { engineRef.current?.setBuilding(false); engineRef.current?.sleep(false); setMode("jugar"); };
  const look = (on: boolean) => { setInside(on); engineRef.current?.setInside(on); };
  const turnPhone = async () => { giroRef.current = "hecho"; const to = tumbado() && !matchMedia("(pointer: coarse)").matches ? "portrait" : "landscape"; if (!(await girar(to))) showNotice(txt("Quita el bloqueo de giro del móvil y túmbalo")); };
  useEffect(() => soltarGiro, []);
  // TUMBADO_V1 - el juego se abre tumbado. El móvil solo deja girar tras un toque: vale el de abrir Gaming y, si ya se ha pasado, el primero de dentro.
  const giroRef = useRef<"falta" | "va" | "hecho">("falta");
  const tumba = async () => { if (giroRef.current !== "falta" || !matchMedia("(pointer: coarse)").matches) return; if (tumbado()) { giroRef.current = "hecho"; return; } giroRef.current = "va"; const touched = navigator.userActivation?.isActive ?? true; giroRef.current = await girar("landscape") || touched ? "hecho" : "falta"; };
  useEffect(() => { void tumba(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Abre algo en una cortina. Si ya se estaba viendo ahí, la cierra. Lo abierta que está no se toca. */
  const abre = (que: Panel | "charla", l: Lado = que === "charla" ? "iz" : "de") => {
    ensureAudio(); setPlan(null); if (dentro[l] === que && ve[l]) { cortinas.current?.pon(l, 0); return; }
    const o: Lado = l === "iz" ? "de" : "iz"; setDentro((d) => ({ ...d, [l]: que, ...(d[o] === que ? { [o]: que === "charla" ? "menu" : o === "iz" ? "charla" : que === "menu" ? "mapa" : "menu" } : {}) }));
    cortinas.current?.asoma(l);
  };
  /** Mantener un micro: sale la charla con quien toca y, al levantar el dedo, el teclado. */
  const teclado = (cual: "juego" | "empresa", enfoca: boolean) => {
    if (!enfoca) { if (listening) closeEar(); const a = cual === "empresa" ? deEmpresa() : null, el = todosRef.current.find((c) => c.id === conRef.current); if (a) setCon(a.id); else if (cual === "juego" && el && deVerdad(el)) setCon(null); if (!charla) abre("charla"); return; }
    if (!charlaRef.current) { teclado(cual, false); window.setTimeout(() => teclado(cual, true), 60); return; }
    document.querySelector<HTMLInputElement>(".gm-charla input")?.focus({ preventScroll: true });
  };
  /** Vas a otro sitio: si las cortinas casi no dejan ver el mundo, se apartan. */
  const despeja = () => { const c = cortinas.current; if (!c || c.marco() > 170) return; for (const l of ["iz", "de"] as const) if (c.cuanto(l) > 34) c.pon(l, 34); };
  // ───────── MESA_DJ_V1 y BANDA_SONORA_V1: la mesa abierta sale entera; cerrada, el DJ de la casa sigue con ella como música del juego ─────────
  const montaDj = async (): Promise<{ s: SesionDJ; b: Banda } | null> => {
    const a = audioRef.current; if (!a?.ctx || !a.musicOut) return null;
    if (!djRef.current) { const [{ SesionDJ: S }, { Banda: B }] = await Promise.all([import("../../../dj/sesion"), import("../../../dj/banda")]); if (!alive.current) return null; if (!djRef.current) { const s = new S(a.ctx, tracksRef.current ?? (tracksRef.current = new TrackLibrary())); const b = new B(s); b.marcha(movidaRef.current); b.estilo(leeGustos().estilo); djRef.current = { s, b }; } }
    return djRef.current;
  };
  const sonarBanda = async () => {
    const a = audioRef.current, d = await montaDj(); if (!a?.musicOut || !d || mesaAbierta.current || a.playingMusic) return; await d.b.enchufa(a.musicOut); if (mesaAbierta.current) return; await d.s.refresca();
    d.b.siente(momentoRef.current()); d.b.empieza(); a.soloNatural = true;
  };
  const momentoRef = useRef<() => Momento>(() => ({ sitio: "Prado", detalle: "", hora: 12, mision: null, vuela: false, fiesta: Infinity, charla: "" }));
  momentoRef.current = () => { const eng = engineRef.current, p = eng?.playerAt(), q = currentStep(progressRef.current, questsRef.current); return { sitio: lastStatsRef.current?.heading ?? "Prado", detalle: lastStatsRef.current?.at ?? "", hora: eng?.hora ?? doc.settings.hour, mision: q?.quest.title ?? null, vuela: eng?.mounted()?.vuela ?? false, fiesta: p ? eng?.campus?.aLaFiesta(p.x, p.z) ?? Infinity : Infinity, charla: dichoRef.current.hasta > Date.now() ? dichoRef.current.texto : "" }; };
  const [bandaOn, setBandaOn] = useState(() => { try { return localStorage.getItem(BANDA) !== "0"; } catch { return true; } }), bandaOnRef = useRef(bandaOn), arrancando = useRef(false), [sonando, setSonando] = useState("");
  bandaRef.current.arranca = () => { if (!bandaOnRef.current || arrancando.current || djRef.current?.b.encendida) return; arrancando.current = true; void sonarBanda().catch(() => undefined).finally(() => { arrancando.current = false; }); };
  /** MUSICA_MOVIDA_V1 - movida o tranquila: se comparte con el reproductor de las llamadas y del chat. */
  const [movida, setMovida] = useState(() => leeGustos().movida), movidaRef = useRef(movida);
  const cambiaMovida = (x: boolean) => { ensureAudio(); movidaRef.current = x; setMovida(x); setEstilo(""); guardaGustos({ ...leeGustos(), movida: x, estilo: "" }); djRef.current?.b.estilo(""); djRef.current?.b.marcha(x); };
  /** ESTILOS_DJ_V1 - el estilo elegido, también compartido. */
  const [estilo, setEstilo] = useState(() => leeGustos().estilo);
  const cambiaEstilo = (x: string) => { ensureAudio(); setEstilo(x); guardaGustos({ ...leeGustos(), estilo: x }); djRef.current?.b.estilo(x); if (!bandaOnRef.current || playingTrack) cambiaBanda(true); };
  const cambiaBanda = (on: boolean) => { ensureAudio(); bandaOnRef.current = on; setBandaOn(on); try { localStorage.setItem(BANDA, on ? "1" : "0"); } catch { /* solo se olvida al salir */ } if (on) { audioRef.current?.stopTrack(); setPlayingTrack(null); bandaRef.current.arranca(); } else { djRef.current?.b.para(); if (audioRef.current) audioRef.current.soloNatural = false; setSonando(""); } };
  useEffect(() => { const t = window.setInterval(() => {
    const d = djRef.current, f = engineRef.current?.campus; if (f?.fiesta && d && !f.fiesta.golpe) { f.gente.golpe = f.fiesta.golpe = () => djRef.current?.s.golpe() ?? null; f.fiesta.titulo = () => djRef.current?.s.sonando?.nombre ?? ""; } if (f && !f.alPinchar) { f.alPinchar = () => void abreDjRef.current(); f.alCulturizarse = (q) => setSala(q); }
    if (!d) return; d.b.siente(momentoRef.current()); const n = d.s.sonando; setSonando(d.b.encendida && n ? `${n.nombre}, porque ${d.b.gusto?.porque ?? "pega"}` : "");
  }, 500); return () => window.clearInterval(t); }, []);
  const [mesaDj, setMesaDj] = useState<false | "mesa" | "curso">(false), abreDjRef = useRef<() => Promise<void>>(async () => {});
  const abreDj = async (aprende = false) => {
    ensureAudio(); clearBubbles(); if (listening) closeEar(); engineRef.current?.move(0, 0); const a = audioRef.current; if (!a) return; await a.unlock(); if (!a.ctx || !a.mainOut) { showNotice(txt("Este móvil no deja abrir la mesa")); return; }
    try { const d = await montaDj(); if (!d) return; await d.s.mesa.enchufa(a.mainOut); } catch { djRef.current = null; showNotice(txt("No se ha podido abrir la mesa. Prueba otra vez")); return; }
    if (!alive.current) return; mesaAbierta.current = true; a.stopTrack(); setPlayingTrack(null); a.stopAmbient(); setMesaDj(aprende ? "curso" : "mesa"); if (!tumbado()) void girar("landscape");
  };
  abreDjRef.current = abreDj;
  const cierraDj = () => {
    setMesaDj(false); mesaAbierta.current = false; const a = audioRef.current, d = djRef.current; if (!a || !d) return; const { s, b } = d; if (s.mesa.estado.cascos) s.mesa.cascos(false);
    if (bandaOnRef.current || s.suena) { a.soloNatural = true; void b.enchufa(a.musicOut!).then(() => { if (mesaAbierta.current) return; b.siente(momentoRef.current()); if (bandaOnRef.current) b.empieza(); }); }
    a.startAmbient(soundChoiceRef.current === "auto" ? ambientFor(headingRef.current, doc.settings.hour) : soundChoiceRef.current); void tracksRef.current?.list().then((t) => { if (alive.current) setTracks(t); });
  };
  useEffect(() => () => { djRef.current?.s.cierra(); djRef.current = null; }, []);
  /** FIESTA_V1 - te lleva a la pista del anfiteatro, delante de la cabina. */
  const irALaFiesta = () => { const eng = engineRef.current; despeja(); if (!eng?.campus?.fiesta) { showNotice(txt("Aquí no hay anfiteatro: en este mundo se ha quitado o no cabe el campus")); return; } ensureAudio(); eng.teletransporta(ORIGEN.x + PISTA.x - 6.5, ORIGEN.z + PISTA.z, 90); showNotice(txt("Fiesta en el anfiteatro. Sube al escenario y Marea te deja la mesa")); };
  /** CULTURA_V1 - la Biblioteca y la Filmoteca. Con una película la música se calla; leyendo, sigue bajita. */
  const soundUiRef = useRef(0.5); soundUiRef.current = soundUi.ambiente;
  const [sala, setSala] = useState<"libros" | "cine" | null>(null), irASala = (q: "libros" | "cine") => { const eng = engineRef.current, l = eng?.campus?.llegar(q === "libros" ? "biblioteca" : "auditorio"); if (!eng || !l) return; setSala(null); despeja(); eng.teletransporta(l.x, l.z, l.ry); };
  useEffect(() => { if (!sala) return; const e = engineRef.current, a = audioRef.current; e?.move(0, 0); e?.sleep(true); a?.setVolume("ambiente", sala === "cine" ? 0 : soundUiRef.current * 0.5); return () => { e?.sleep(false); a?.setVolume("ambiente", soundUiRef.current); }; }, [sala]);
  // La mesa tapa el mundo entero: mientras está abierta no se dibuja, y el móvil se dedica al sonido.
  useEffect(() => { if (!mesaDj) return; const e = engineRef.current; e?.sleep(true); return () => e?.sleep(false); }, [mesaDj]);
  const film = () => { if (listening && micro === "empresa") closeEar(); /* lo de la empresa no entra en una grabación */ clearBubbles(); setMode("rodaje"); };
  const onPage = useCallback((world: boolean) => engineRef.current?.sleep(!world), []);
  /** Lo que solo tiene este mundo: las zonas del campus y las misiones que pones tú. */
  const studioExtra = () => {
    const c = dataRef.current.campus, eng = engineRef.current, at = eng?.center, here = c?.on && at ? zonaCerca(at.x, at.z) : null;
    return <>
      <div className="ws-field"><span>{txt("El campus")}</span>
        {!c?.on ? <button type="button" className="ws-soft-btn" onClick={() => setCampus({ on: true, sin: c?.sin ?? [] }, txt("Campus puesto en este mundo"))}>{txt("Poner el campus aquí")}</button> : <>
          {here && !c.sin.includes(here.id) && <button type="button" className="ws-soft-btn" onClick={() => setCampus({ on: true, sin: [...c.sin, here.id] }, `${here.nombre}: zona despejada`)}>{txt("Despejar")}{" "}{here.nombre}</button>}
          {c.sin.map((id) => <button key={id} type="button" className="ws-soft-btn" onClick={() => setCampus({ on: true, sin: c.sin.filter((x) => x !== id) }, txt("Zona devuelta"))}>{txt("Devolver")}{" "}{ZONAS.find((z) => z.id === id)?.corto ?? id}</button>)}
          {!(here && !c.sin.includes(here.id)) && !c.sin.length && <p className="ws-hint">{txt("Acerca la cámara a una zona del campus para despejarla y construir la tuya.")}</p>}</>}
      </div>
      <div className="ws-field"><span>{txt("Poner una misión aquí")}</span>
        <input value={questTitle} maxLength={60} aria-label={txt("Título de la misión")} placeholder={txt("El tesoro de papá")} onChange={(ev) => setQuestTitle(ev.target.value)} />
        <Chips label={txt("Tipo de misión")} options={["Tesoro", "Escape", "Misión"] as const} value={questKind === "tesoro" ? "Tesoro" : questKind === "escape" ? "Escape" : "Misión"} onChange={(v) => setQuestKind(v === "Tesoro" ? "tesoro" : v === "Escape" ? "escape" : "mision")} />
        <input value={questCode} maxLength={30} aria-label={txt("Clave del cofre")} placeholder={txt("Clave del cofre (opcional)")} onChange={(ev) => setQuestCode(ev.target.value)} />
        <button type="button" className="ws-main-btn" onClick={addQuest}>{txt("Poner misión")}</button>
      </div></>;
  };
  // ───────── FICHA_V1: diseñar la voz, la historia y el guion a pantalla completa ─────────
  const [ficha, setFicha] = useState<{ id: string; pagina?: Pagina; borrador?: { who: CharacterDraft; pon: (w: CharacterDraft) => void } } | null>(null);
  /** La ficha de verdad de un agente, la misma del resto de la app. */
  const [fichaTrabajo, setFichaTrabajo] = useState<NonNullable<WorldCharacter["agente"]> | null>(null);
  fichaRef.current = ficha !== null;
  const abreFicha = (f: NonNullable<typeof ficha>) => { ensureAudio(); if (listening) closeEar(); voiceRef.current?.stop(); clearBubbles(); engineRef.current?.move(0, 0); setFicha(f); };
  const vozElia = dataRef.current.settings.voces?.de.elia;
  const gente = (): Persona[] => {
    const b = ficha?.borrador, cast = todosRef.current.filter((c) => c.id !== ELIA).map((c): Persona => ({ id: c.id, nombre: c.name, grupo: c.grupo ?? GRUPOS[0], ...(deVerdad(c) ? { trabaja: true } : {}), who: b && c.id === b.who.id ? b.who : { ...c.who, id: c.id } }));
    if (b && !cast.some((c) => c.id === b.who.id)) cast.unshift({ id: b.who.id, nombre: b.who.name || txt("Sin nombre"), grupo: GRUPOS[0], who: b.who });
    const todos: Persona[] = [{ id: "yo", nombre: txt("Tú"), grupo: GRUPOS[0], who: { ...me, id: "yo" }, soloVoz: true }, ...cast, ...(engine?.campus ? [{ id: "elia", nombre: "Elia", grupo: "Orilla", soloVoz: true, who: person({ id: "elia", name: "Elia", mcp: { server: "gran-mundo", capabilities: [], voice: vozElia?.voz ?? VOZ_ELIA }, voz: vozElia?.fx ?? {} }) }] : [])];
    // Dos con el mismo nombre se distinguen por su número.
    return todos.map((g, i) => { const n = todos.slice(0, i).filter((x) => x.nombre === g.nombre).length; return n ? { ...g, nombre: `${g.nombre} ${n + 1}` } : g; });
  };
  const guardaFicha = (id: string, w: CharacterDraft): string => {
    if (id === "elia") { const s = dataRef.current.settings, v = s.voces ?? { de: {}, mias: [] }; dataRef.current.settings = { ...s, voces: { ...v, de: { ...v.de, elia: { ...(w.mcp?.voice ? { voz: w.mcp.voice } : {}), fx: w.voz ?? {} } } } }; refresh(); soonRef.current(); return txt("Elia ya habla así"); }
    const { voz, pistas, etapas, ...resto } = w, p = pistas?.filter((x) => x.texto.trim()).map((x) => ({ ...x, desde: Math.min(x.desde, etapas?.length ?? 0) }));
    const next: CharacterDraft = { ...resto, ...(voz && Object.keys(voz).length ? { voz } : {}), ...(p?.length ? { pistas: p } : {}), ...(etapas?.length ? { etapas } : {}) };
    if (id === "yo") void coopRef.current?.setVoz(next.voz); if (vaPor(id) > (etapas?.length ?? 0)) ponAvance(id, etapas?.length ?? 0);
    ficha?.borrador?.pon(next); const r = saveWho(next); return id === "yo" ? txt("Tu voz ya está cambiada") : r.message ?? txt("Guardado");
  };
  const brainExtra = (c: CharacterDraft, set: (next: CharacterDraft) => void) => {
    const mcp = c.mcp ?? { server: "gran-mundo", capabilities: [] }, voice = voices.find((v) => v.id === mcp.voice);
    return <>
      <div className="ws-field"><span>{txt("Poderes")}</span><div className="ws-toolgrid">{MCP_CAPABILITIES.map((x) => { const on = mcp.capabilities.includes(x.id); return <button key={x.id} type="button" aria-pressed={on} onClick={() => set({ ...c, mcp: { ...mcp, capabilities: on ? mcp.capabilities.filter((y) => y !== x.id) : [...mcp.capabilities, x.id] } })}><span>{x.name}</span></button>; })}</div></div>
      <div className="ws-field"><span>{txt("Su voz")}</span><Chips label={txt("Su voz")} options={voices.map((v) => v.nombre)} value={voice?.nombre ?? null} onChange={(n) => { const v = voices.find((x) => x.nombre === n); if (v) set({ ...c, mcp: { ...mcp, voice: v.id } }); }} /></div>
      <button type="button" className="ws-soft-btn" onClick={() => abreFicha({ id: c.id, borrador: { who: c, pon: set } })}><SlidersHorizontal size={18} />{txt("Diseñar su voz y su guion")}</button></>;
  };
  const [recuerdosBosque, setRecuerdosBosque] = useState<ReadonlySet<string>>(() => new Set());
  const [dialogoBosque, setDialogoBosque] = useState<{ nombre: string; frase: string } | null>(null);
  const [glifosPuestos, setGlifosPuestos] = useState<GlifoArchivo[]>([]);
  const position = engine?.playerAt();
  const excursion = excursionActiva.current;
  const parada = position && excursion && (alturaExcursion.current === undefined || position.y > alturaExcursion.current - 0.6)
    ? paradaCercana(excursion, position.x, position.z) : undefined;
  const claroBosque = position && !position.aboard && !ramalActivo.current && !excursion ? claroCercano(position.x, position.z, 15) : undefined;
  const marcaRamal = position && ramalActivo.current ? marcaCercana(ramalActivo.current.marcas, position.x, position.z) : undefined;
  const nombreEncuentro = parada?.nombre ?? marcaRamal?.nombre ?? claroBosque?.nombre;
  const puertaExcursion = EXCURSIONES_BOSQUE.find(e => e.desde === claroBosque?.id);
  const enArchivo = excursion?.id === "archivo";
  const talla = enArchivo && parada ? TALLAS_ARCHIVO[excursion.paradas.indexOf(parada)] : undefined;
  const puedeAbrirArchivo = cartaEntregada && excursion?.id === "tronco" && parada === excursion.paradas[2];
  const ambienteRamal = ramalActivo.current?.ambiente;
  const bajoTierra = position ? pesoRaices(position.x, position.z) > 0.18 : false;
  const recuerdo = claroBosque ? RECUERDOS_BOSQUE[claroBosque.id] : undefined;
  const idRecuerdo = claroBosque ? `${claroBosque.capa === "raices" ? sectorBosque : "isla"}/${claroBosque.id}` : "";
  const recordado = recuerdosBosque.has(idRecuerdo);
  const anotarRecuerdo = () => {
    if (!recuerdo || !idRecuerdo) return;
    setRecuerdosBosque(anteriores => new Set([...anteriores, idRecuerdo]));
    setDialogoBosque({ nombre: claroBosque?.nombre ?? txt("Bosque"), frase: recuerdo.sucede });
  };
  const orilla = bajoTierra && sectorBosque > PRIMERA_ORILLA ? orillaDe(sectorBosque, doc.seed) : null;
  const mirarBosque = () => {
    setDialogoBosque(null);
    if (!(ve.de && dentro.de === "bosque") && !(ve.iz && dentro.iz === "bosque")) abre("bosque");
  };
  const viajarBosque = (destino: typeof BOCA, mensaje: string, sector = PRIMERA_ORILLA, llegada: MarcaRamal["id"] = "vuelta") => {
    const motor = engineRef.current;
    if (!motor || motor.playerAt().aboard) { showNotice(txt("Baja de la barca antes de internarte en el bosque.")); return; }
    clearBubbles();
    setDialogoBosque(null);
    despeja();
    const ramal = sector > PRIMERA_ORILLA ? trazarRamal(doc.seed, sector) : null;
    const punto = ramal?.marcas.find(m => m.id === llegada) ?? destino;
    if (excursionActiva.current) {
      motor.ponerExcursion(null);
      excursionActiva.current = null;
      alturaExcursion.current = undefined;
    }
    motor.ponerRamal(ramal);
    ramalActivo.current = ramal;
    setSectorBosque(sector);
    motor.goTo(punto.x, punto.z, 90);
    showNotice(mensaje);
  };
  // TELETRANSPORTE_V1: un toque en el mapa. Se deja atrás la excursión o el ramal en el que se estuviera.
  const viajarMapa = (d: Destino) => {
    const motor = engineRef.current; if (!motor) return;
    clearBubbles(); setDialogoBosque(null); despeja();
    motor.teletransporta(d.x, d.z, d.ry, undefined, () => {
      if (excursionActiva.current) { motor.ponerExcursion(null); excursionActiva.current = null; alturaExcursion.current = undefined; }
      motor.ponerRamal(null); ramalActivo.current = null; setSectorBosque(PRIMERA_ORILLA);
    });
  };
  const entrarExcursion = (e: ExcursionBosque, punto = e.paradas[0]) => {
    const motor = engineRef.current;
    if (!motor || motor.playerAt().aboard) return;
    clearBubbles();
    setDialogoBosque(null);
    const altura = motor.ponerExcursion(e, progressRef.current.done.includes(MISION_ARCHIVO.id));
    excursionActiva.current = e;
    alturaExcursion.current = altura;
    const { x, z } = punto;
    motor.goTo(x, z, 90, altura);
    despeja();
    showNotice(e.llegas);
  };
  const volverExcursion = (e: ExcursionBosque) => {
    setGlifosPuestos([]);
    if (e.id === "archivo") {
      const tronco = EXCURSIONES_BOSQUE.find(v => v.id === "tronco");
      if (tronco) entrarExcursion(tronco, tronco.paradas[2]);
      return;
    }
    const destino = CLAROS_BOSQUE.find(c => c.id === e.desde);
    if (destino) viajarBosque(destino, txt("Vuelves a {nombre}.", { nombre: destino.nombre }));
  };
  const volverRamal = () => {
    const padre = orillaAnterior(sectorBosque);
    if (!padre) return;
    const memoria = sectorBosque % 2n === 0n;
    const destino = CLAROS_BOSQUE.find(c => c.id === (memoria ? "memoria" : "hogar")) ?? RAICES;
    viajarBosque(destino, txt("Vuelves al cruce de la orilla anterior."), padre, memoria ? "memoria" : "lamparas");
  };
  useEffect(() => { engine?.ponerEstacion(estacionBosque); }, [engine, estacionBosque]);
  const activeQuest = currentStep(progress, quests);
  const pasoCarta = activeQuest?.quest.id === CARTA_DEL_ALAMO.id ? activeQuest.step : undefined;
  const pasoArchivo = activeQuest?.quest.id === MISION_ARCHIVO.id ? activeQuest : undefined;
  const archivoAbierto = progress.done.includes(MISION_ARCHIVO.id);
  const abrirMisionBosque = (id: string) => {
    if (progressRef.current.active) return false;
    const siguiente = startQuest(progressRef.current, quests, id);
    if (!siguiente.active) return false;
    progressRef.current = siguiente;
    setProgress(siguiente);
    return true;
  };
  const abrirCarta = () => {
    if (!abrirMisionBosque(CARTA_DEL_ALAMO.id)) return;
    setDialogoBosque({ nombre: txt("El buzón del álamo"), frase: txt("El papel tiene un hilo que cambia de brillo. Lena ha dejado el buzón abierto para ti.") });
  };
  const hablarBosque = (vecino: VecinoBosque) => {
    const pista = pasoCarta ? PISTAS_CARTA[pasoCarta.id] : undefined;
    const frase = pista?.vecino === vecino.nombre ? pista.frase :
      cartaEntregada && vecino.nombre === "Albo" ? txt("Guardé la carta en mi primer anillo. Cuando pases por el estanque, recuerda que el otoño también es una forma de volver.") :
      recordado && recuerdo?.quien === vecino.nombre ? recuerdo.despues : vecino.frase;
    setDialogoBosque({ nombre: vecino.nombre, frase });
    applyQuestEvent({ type: "talk", target: vecino.nombre });
  };
  const leerTalla = (grabado: NonNullable<typeof talla>) => {
    setDialogoBosque({ nombre: grabado.nombre, frase: grabado.grabado });
    applyQuestEvent({ type: "pick", kind: `archivo-${grabado.id}` });
  };
  const comprobarGlifos = () => {
    if (glifosPuestos.length !== GLIFOS_ARCHIVO.length) return;
    if (applyQuestEvent({ type: "answer", text: glifosPuestos.join(" ") })) {
      setDialogoBosque({ nombre: txt("Dentro del archivo"), frase: txt("La primera memoria está escrita en la madera: antes de tener nombre, el bosque ya ofrecía sombra junto al lago.") });
    } else {
      setDialogoBosque({ nombre: txt("El cierre no cede"), frase: txt("Sigue el surco de izquierda a derecha. Las tallas forman un camino continuo.") });
    }
    setGlifosPuestos([]);
  };
  const mirarMigracion = () => {
    engineRef.current?.esperaBandada();
    despeja();
    showNotice(txt("Mira el cielo sobre el mirador. La bandada está a punto de cruzar."));
  };
  // ───────── VIDA_V1: dónde estás, qué haces, el autobús y el asistente de salud ─────────
  const [pestana, setPestana] = useState<PestanaVida>("yo"), [sitioAqui, setSitioAqui] = useState<{ sitio: string | null; parada: string | null }>({ sitio: null, parada: null }), [haciendo, setHaciendo] = useState<{ que: string; x: number; z: number } | null>(null), [bus, setBus] = useState<string | null>(null), avisados = useRef(new Map<string, number>());
  useEffect(() => {
    const t = window.setInterval(() => { const eng = engineRef.current, p = eng?.playerAt(); if (!eng || !p) return; const sitio = eng.campus ? sitioVida(doc.seed, p.x, p.z, eng.conCiudad) : null, parada = eng.conCiudad ? paradaCerca(doc.seed, p.x, p.z) : null; setSitioAqui((a) => (a.sitio === sitio && a.parada === parada ? a : { sitio, parada })); }, 400);
    return () => window.clearInterval(t);
  }, [doc.seed]);
  const cuenta = (r: Respuesta | null) => { if (!r || !alive.current) return; const t = [r.logro, r.mensaje, r.aprende].filter(Boolean).map((y) => txtForma(y!)).join(". ").replace(/([!?])\./g, "$1"); if (t) showNotice(t); if (r.logro) audioRef.current?.play("logro"); else if (r.mensaje) audioRef.current?.play("cofre", 0.4); };
  const haz = (a: AccionVida) => void juego.hace(a).then(cuenta);
  cobraRef.current = (id) => { void juego.hace({ tipo: "mision", que: id.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 60) }); };
  const empieza = async (que: string, sitio: string) => {
    const r = await juego.hace({ tipo: "empezar", que, sitio }), eng = engineRef.current; if (!r || !eng) return; despeja(); const p = eng.playerAt(), c = ACTIVIDADES[que]!.clase;
    eng.gestoMio = c === "deporte" ? "Bailar" : ["siesta", "estudiar", "estrellas", "respirar"].includes(que) ? "Sentarse" : "Hablar"; setHaciendo({ que, x: p.x, z: p.z });
  };
  const suelta = () => { if (engineRef.current) engineRef.current.gestoMio = "Quieto"; setHaciendo(null); };
  useEffect(() => { // Si te vas, lo dejas a medias.
    if (!haciendo) return; const t = window.setInterval(() => { const p = engineRef.current?.playerAt(); if (p && Math.hypot(p.x - haciendo.x, p.z - haciendo.z) > 6) { suelta(); haz({ tipo: "dejar" }); } }, 500); return () => window.clearInterval(t);
  }, [haciendo]); // eslint-disable-line react-hooks/exhaustive-deps
  const viaja = async (a: string) => {
    const r = await juego.hace({ tipo: "autobus", a }), p = paradas(doc.seed)[a as keyof ReturnType<typeof paradas>]; if (!r || !p) return; despeja(); setBus(a);
    window.setTimeout(() => { if (!alive.current) return; const eng = engineRef.current, g = (p.ry * Math.PI) / 180; eng?.goTo(p.x + Math.sin(g) * 1.8, p.z + Math.cos(g) * 1.8, p.ry); setBus(null); cuenta(r); }, 2800);
  };
  const alSitio = (id: string) => { const q = EN_PARQUE[id as keyof typeof EN_PARQUE]; if (q) viajarMapa({ nombre: SITIOS_VIDA[id]!, x: CIUDAD.x + q.x, z: CIUDAD.z + q.z + 3, ry: 180 }); };
  useEffect(() => { if (engine && vida) engine.brio = brio(vida as Vida); }, [engine, vida]);
  useEffect(() => { engine?.campus?.ciudad?.pon({ limpieza: juego.limpieza, bien: vida ? acompanados(vida) : [] }); }, [engine, juego.limpieza, vaAyuda]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // El asistente avisa una vez de cada cosa, sin repetirse a cada paso.
    if (!vida || mode !== "jugar" || haciendo) return; const c = consejos(vida).find((q) => vida.necesidades[q.de] < 25 && Date.now() - (avisados.current.get(q.de) ?? 0) > 240_000); if (c) { avisados.current.set(c.de, Date.now()); showNotice(`${c.aviso}. ${c.haz}`); }
  }, [vida, mode, haciendo, showNotice]);
  const abreVida = (p: PestanaVida) => { ensureAudio(); setPestana(p); if (!(dentro.de === "vida" && ve.de)) abre("vida", "de"); };
  const peorNecesidad = vida ? consejos(vida)[0]?.de : undefined, cercaId = near?.id.startsWith("ciudad-") ? near.id.slice(7) : "", pasoCerca = cercaId && vida && !yaBien(vida, cercaId) ? VECINOS_CIUDAD[cercaId]?.pasos[vida.ayuda[cercaId]?.paso ?? 0] : undefined;
  const campusHere = Boolean(engine?.campus);
  const DOORS: { id: Panel | "elia"; label: string; hint: string; icon: LucideIcon }[] = [
    ...(campusHere ? [{ id: "elia" as const, label: "Elia", hint: txt("Te enseña la isla"), icon: Feather }, { id: "mapa" as const, label: txt("Mapa"), hint: txt("Dónde está todo"), icon: MapIcon }, { id: "criaturas" as const, label: txt("Criaturas"), hint: txt("Montar y llamar"), icon: PawPrint }] : []),
    { id: "vida", label: txt("Mi vida"), hint: txt("Salud, dinero y sueños"), icon: Heart },
    { id: "bosque", label: txt("Bosque"), hint: txt("La isla y lo que crece debajo"), icon: Feather },
    { id: "misiones", label: txt("Misiones"), hint: txt("Tesoros y escapes"), icon: Trophy }, { id: "sala", label: txt("Jugar juntos"), hint: txt("Varios móviles"), icon: Users }, { id: "mastermind", label: "Mastermind", hint: txt("La IA del mundo"), icon: BrainCircuit }, { id: "sonido", label: txt("Sonido"), hint: txt("Música y voces"), icon: Music },
  ];
  const open = (id: string, l: Lado = "de") => {
    if (id === "elia") { conElia(); return; }
    if (id === "bosque") setDialogoBosque(null);
    abre(id as Panel, l);
  };
  const FAMILIES = [{ id: "explorar", name: txt("Explorar"), items: DOORS.filter((d) => ["mapa", "criaturas", "misiones", "bosque"].includes(d.id)) }, { id: "juntos", name: txt("Compañía"), items: DOORS.filter((d) => ["elia", "sala", "mastermind", "sonido"].includes(d.id)) }];
  const VIEWS = [{ id: "fuera", label: txt("Desde fuera"), icon: PersonStanding }, { id: "dentro", label: txt("Desde dentro"), icon: Eye }];

  const look2 = () => look(!inside), pieza = (nombre: string, dice: string) => async () => { const a = carousel.find((x) => x.name === nombre); if (!a) { showNotice(txt("Esa pieza aún se está cargando")); return; } const r = await act({ type: "asset.place", assetId: a.id }); showNotice(r?.status === "hecha" ? txt("{dice} a tu lado. En Construir lo mueves.", { dice }) : r?.message ?? txt("No se ha podido poner")); };
  const irNacar = () => window.location.assign("/nacar/"), abreLibros = () => setSala("libros"), suFicha = () => abreFicha({ id: near ? near.id === ELIA ? "elia" : near.id : charactersRef.current[0]?.id ?? "yo", pagina: "Historia" });
  /** Lo que se hace al momento, sin abrir ninguna ventana. */
  const HACE: Record<string, () => void> = { construir: enterBuild, rodaje: film, dj: () => void abreDj(), personajes: suFicha, biblioteca: abreLibros, fiesta: irALaFiesta, limpio: () => setLimpio(true), girar: () => void turnPhone(), calidad: () => { cycle(); showNotice(NAMES[ORDER[(ORDER.indexOf(quality) + 1) % ORDER.length]!]!); }, nacar: irNacar, gonzo: () => { setCon(GONZO); if (!charla) abre("charla"); } };
  // ───────── CORTINAS_V1: la rueda de cada cortina. Cada botón es el de siempre: tocar usa, mantener o deslizar cambia. ─────────
  const RUEDAS: Record<Lado, { id: string; name: string; items: { id: string; label: string; icon: LucideIcon }[] }[]> = {
    iz: [{ id: "hablar", name: txt("Hablar"), items: [{ id: "charla", label: txt("Charla"), icon: MessageCircle }, { id: "gonzo", label: txt("Hablar con Gonzo"), icon: Gamepad2 }] }, ...FAMILIES],
    de: [
      { id: "inicio", name: txt("Inicio"), items: [{ id: "menu", label: txt("Aplicaciones"), icon: LayoutGrid }] },
      { id: "crear", name: txt("Crear"), items: [{ id: "construir", label: txt("Construir"), icon: Hammer }, { id: "rodaje", label: txt("Rodaje de cine"), icon: Clapperboard }, { id: "dj", label: txt("Mesa de DJ"), icon: Disc3 }] },
      { id: "ocio", name: txt("Pasarlo bien"), items: [{ id: "biblioteca", label: txt("Biblioteca"), icon: BookOpen }, { id: "fiesta", label: txt("Fiesta"), icon: PartyPopper }, { id: "personajes", label: txt("Personajes"), icon: SlidersHorizontal }, { id: "nacar", label: txt("Nácar y Aérea"), icon: Waves }] },
      { id: "pantalla", name: txt("Pantalla"), items: [{ id: "limpio", label: txt("Solo el juego"), icon: EyeOff }, { id: "girar", label: txt("Girar el móvil"), icon: Smartphone }, { id: "calidad", label: txt("Calidad del dibujo"), icon: Gauge }] },
    ],
  };
  const rueda = (l: Lado) => [
    ...RUEDAS[l].map((f) => <span key={f.id} className="gm-aviso-n" data-n={f.id === "hablar" && sinLeer ? Math.min(9, sinLeer) : undefined}><MorphingToolButton name={f.name} side={l === "iz" ? "left" : "right"} items={f.items} index={turned[f.id] ?? 0} active={f.items.some((x) => x.id === dentro[l]) && ve[l]} onIndex={(i) => setTurned((v) => ({ ...v, [f.id]: i }))} onUse={(x) => { ensureAudio(); if (HACE[x.id]) HACE[x.id]!(); else open(x.id, l); }} /></span>),
    ...(l === "iz" ? [<MorphingToolButton key="vista" name={txt("Vista")} cycle items={VIEWS} index={inside ? 1 : 0} active={inside} onIndex={(i) => look(i === 1)} onUse={() => undefined} />] : []),
  ];
  const puertas: Record<string, string> = { mapa: iMapa, elia: iElia, criaturas: iCriaturas, bosque: iBosque, misiones: iMisiones, sala: iJuntos, mastermind: iMastermind, sonido: iSonido };
  const apps = (l: Lado): App[] => [
    { id: "p-casa", nombre: txt("Casa"), pista: txt("Poner una casa a tu lado"), img: iCasa, usa: () => void pieza("Casa", txt("Casa puesta"))() }, { id: "p-arbol", nombre: txt("Árbol"), pista: txt("Plantar un árbol a tu lado"), img: iArbol, usa: () => void pieza("Árbol", txt("Árbol plantado"))() }, { id: "p-coche", nombre: txt("Coche"), pista: txt("Poner un coche a tu lado"), img: iCoche, usa: () => void pieza("Coche", txt("Coche puesto"))() }, { id: "p-vecino", nombre: txt("Vecino"), pista: txt("Un vecino nuevo a tu lado"), img: iVecino, usa: () => void pieza("Vecino", txt("Vecino puesto"))() },
    ...["mapa", "elia", "criaturas", "misiones", "bosque", "sala", "mastermind", "sonido"].flatMap((id) => { const d = DOORS.find((x) => x.id === id); return d ? [{ id, nombre: id === "sala" ? txt("Juntos") : d.label, pista: d.hint, img: puertas[id]!, usa: () => open(id, l) }] : []; }),
    { id: "vida", nombre: txt("Mi vida"), pista: txt("Salud, dinero y sueños"), icono: Heart, usa: () => open("vida", l) }, { id: "gonzo", nombre: "Gonzo", pista: txt("Pregúntale lo que quieras"), icono: Gamepad2, usa: HACE.gonzo! }, { id: "personajes", nombre: txt("Personajes"), pista: txt("Su historia, su voz y su prompt"), icono: SlidersHorizontal, usa: suFicha }, { id: "rodaje", nombre: txt("Rodaje"), pista: txt("Haz tu película"), icono: Clapperboard, usa: film }, { id: "dj", nombre: txt("Mesa DJ"), pista: txt("Mezcla tu música"), icono: Disc3, usa: HACE.dj! },
    { id: "fiesta", nombre: txt("Fiesta"), pista: txt("Baila con Marea"), icono: PartyPopper, usa: irALaFiesta }, { id: "biblioteca", nombre: txt("Biblioteca"), pista: txt("Libros y películas"), icono: BookOpen, usa: abreLibros }, { id: "mundos", nombre: txt("Mundos"), pista: txt("Cambiar de mundo, en Construir"), icono: Globe, usa: enterBuild }, { id: "nacar", nombre: "Nácar", pista: txt("Aérea, el mar y las islas del cielo"), icono: Waves, usa: irNacar },
    { id: "vista", nombre: inside ? txt("Por fuera") : txt("Por dentro"), pista: txt("Cambia la cámara: ver desde dentro o desde fuera"), icono: Eye, usa: look2 }, { id: "girar", nombre: txt("Girar"), pista: txt("El móvil tumbado, a pantalla completa"), icono: Smartphone, usa: () => void turnPhone() }, { id: "calidad", nombre: NAMES[quality]!.replace("Calidad: ", "Dibujo: "), pista: stats ? txt("Calidad. {fps} imágenes por segundo", { fps: stats.fps }) : txt("Calidad del dibujo"), icono: Gauge, usa: cycle }, { id: "limpio", nombre: txt("Solo juego"), pista: txt("Esconder los botones"), icono: EyeOff, usa: HACE.limpio! },
  ];
  /** Con quién se puede hablar desde la charla: quien tienes cerca, Gonzo, Elia y los agentes de tu equipo. */
  const gonzoSer = todos.find((c) => c.id === GONZO), cercaSer = near ? todos.find((c) => c.id === near.id) : undefined;
  const hablables: Conversa[] = [...(cercaSer && cercaSer.id !== GONZO ? [{ id: cercaSer.id, nombre: cercaSer.name, ...(cercaSer.agente ? { agente: cercaSer.agente } : {}) }] : []), ...(gonzoSer ? [{ id: GONZO, nombre: gonzoSer.name, agente: "lucas", lejos: true }] : []),
    ...(campusHere && cercaSer?.id !== ELIA ? [{ id: ELIA, nombre: "Elia", lejos: true }] : []), ...todos.filter((c) => c.id !== GONZO && c !== cercaSer && deVerdad(c)).map((c) => ({ id: c.id, nombre: c.name, ...(c.agente ? { agente: c.agente } : {}), lejos: true }))];
  const globos = bubbles.map((b) => ({ key: b.key, name: b.name, text: b.text, ...(b.kind === "player" ? { mio: true } : {}), ...(b.kind === "vecino" ? { agente: b.id } : {}), ...(b.live ? { live: true } : {}), ...(b.spoken ? { spoken: true } : {}) }));
  /** Una aplicación, dentro de la cortina que toque. */
  const ventana = (panel: Panel | "charla", l: Lado) => {
    const cierra = () => cortinas.current?.pon(l, 0), aspa = <button type="button" onClick={cierra} aria-label={txt("Cerrar la cortina")}><X size={20} /></button>;
    return <>
        {panel === "charla" && <><div className="gm-charla-cabeza"><h2>{txt("Charla")}</h2>{aspa}</div><Charla gente={hablables} con={con} onCon={setCon} dichos={dichos} viva={viva} piensa={thinking ? pensador : null} listening={listening} onVoice={() => { const c = todos.find((x) => x.id === (hablables.find((g) => g.id === con) ?? hablables[0])?.id); const suyo = Boolean(c && deVerdad(c)); if (c && suyo) agenteCon.current = c.id; void toggleMic(suyo ? "empresa" : "juego"); }} onSay={(t) => void sendText(t)} /></>}
        {panel === "menu" && <Lanzador titulo={dataRef.current.name} apps={apps(l)} cerrar={aspa} cartel={activeQuest ? { texto: activeQuest.quest.title, boton: txt("Seguir"), usa: () => abre("misiones", l) } : { texto: dataRef.current.name, boton: txt("Explorar"), usa: () => abre("mapa", l) }} />}
        {panel === "bosque" && (
          <section className="gm-panel gm-bosque" aria-label={txt("Bosque de las Dos Orillas")}>
            <header><h2>{nombreEncuentro ?? excursion?.nombre ?? orilla?.nombre ?? txt("Bosque de las Dos Orillas")}</h2><button type="button" onClick={() => { setDialogoBosque(null); cierra(); }} aria-label={txt("Cerrar")}><X size={20} /></button></header>
            <p className="gm-hint">{(cartaEntregada ? parada?.despuesDeCarta : undefined) ?? parada?.hallazgo ?? (excursion ? txt("Sigue las balizas hasta el siguiente lugar.") : undefined) ?? claroBosque?.escena ?? (bajoTierra ? (orilla ? txt("Busca los dos cruces entre los muros de raíces. La luz verde marca la vuelta.") : txt("Sigue las losas verdes. Los caminos de esta orilla vuelven a una luz baja.")) : txt("Las losas ámbar unen los claros de la isla. El camino del norte acaba donde empiezan las raíces."))}</p>
            {orilla && <div>
              <p className="gm-hint"><b>{ambienteRamal?.nombre ?? orilla.nombre}</b>{" "}{txt("· Profundidad")}{" "}{orilla.nivel}</p>
              <p className="gm-hint">{marcaRamal?.id === "respiro" ? ambienteRamal?.pausa : orilla.escena}</p>
            </div>}
            {claroBosque?.vecinos.length ? <div className="gm-doors">
              {claroBosque.vecinos.map(v => <button key={v.nombre} type="button" onClick={() => hablarBosque(v)}><Feather size={20} /><b>{v.nombre}</b><small>{v.oficio}</small></button>)}
            </div> : null}
            {orilla && marcaRamal && <div className="gm-doors"><button type="button" onClick={() => setDialogoBosque({ nombre: orilla.habitante, frase: orilla.frase })}><Feather size={20} /><b>{orilla.habitante}</b><small>{txt("Habitante de este ramal")}</small></button></div>}
            {pasoCarta && <p className="gm-hint"><b>{CARTA_DEL_ALAMO.title}</b> · {pasoCarta.text}</p>}
            {claroBosque?.id === "estanque" && <div className="gm-doors">
              <button type="button" onClick={() => setEstacionBosque(siguienteEstacion)}>{txt("Girar la piedra de estación")}<small>{ESTACIONES_BOSQUE[estacionBosque].nombre}</small></button>
            </div>}
            {claroBosque?.id === "alamo" && !progress.active && !cartaEntregada && <div className="gm-doors"><button type="button" onClick={abrirCarta}>{txt("Abrir la carta sin dirección")}</button></div>}
            {claroBosque?.id === "mirador" && <div className="gm-doors">
              <button type="button" onClick={mirarMigracion}>{txt("Esperar a la bandada")}</button>
              {pasoCarta?.id === "hebra" && COLORES_CARTA.map(color => <button key={color} type="button" onClick={() => {
                if (!applyQuestEvent({ type: "answer", text: color })) setDialogoBosque({ nombre: "Oriel", frase: txt("Ese color no coincide. Podemos esperar a que pasen otra vez.") });
                else setDialogoBosque({ nombre: "Oriel", frase: txt("La hebra venía del otoño. Devuelve la carta a Albo, antes de que el agua dé la vuelta.") });
              }}>{color}</button>)}
            </div>}
            {enArchivo && <>
              {archivoAbierto && <p className="gm-hint">{txt("El archivo está abierto. Entre sus páginas queda la memoria de la primera sombra junto al lago.")}</p>}
              {pasoArchivo && <div className="gm-hint">
                <p>{pasoArchivo.step.text}</p>
                {pasoArchivo.index > 0 && <details><summary>{txt("Volver a leer las tallas")}</summary><ul>
                  {TALLAS_ARCHIVO.slice(0, pasoArchivo.index).map(t => <li key={t.id}>{t.grabado}</li>)}
                </ul></details>}
              </div>}
              <div className="gm-doors">
                {!progress.active && !archivoAbierto && <button type="button" onClick={() => abrirMisionBosque(MISION_ARCHIVO.id)}>{txt("Abrir el cuaderno")}</button>}
                {talla && <button type="button" onClick={() => leerTalla(talla)}>{txt("Leer el grabado")}</button>}
              </div>
              {talla?.id === "anillo" && pasoArchivo?.step.id === "orden" && <div>
                <p className="gm-hint" aria-live="polite">
                  {glifosPuestos.length ? glifosPuestos.map(id => GLIFOS_ARCHIVO.find(g => g.id === id)?.nombre).join(" · ") : txt("Coloca los glifos de izquierda a derecha.")}
                </p>
                <div className="gm-doors">
                  {GLIFOS_ARCHIVO.map(g => <button key={g.id} type="button" disabled={glifosPuestos.includes(g.id)} onClick={() => setGlifosPuestos(anteriores => [...anteriores, g.id])}><b>{g.muestra}</b><small>{g.nombre}</small></button>)}
                  {glifosPuestos.length > 0 && <button type="button" onClick={() => setGlifosPuestos([])}>{txt("Borrar el orden")}</button>}
                  {glifosPuestos.length === GLIFOS_ARCHIVO.length && <button type="button" onClick={comprobarGlifos}>{txt("Probar el orden")}</button>}
                </div>
              </div>}
            </>}
            {recuerdo && !recordado && <div className="gm-doors"><button type="button" onClick={anotarRecuerdo}><b>{recuerdo.accion}</b></button></div>}
            {dialogoBosque && <blockquote aria-live="polite"><b>{dialogoBosque.nombre}</b><p>{dialogoBosque.frase}</p></blockquote>}
            <div className="gm-doors">
              {puertaExcursion && <button type="button" onClick={() => entrarExcursion(puertaExcursion)}><b>{puertaExcursion.entrada}</b></button>}
              {puedeAbrirArchivo && <button type="button" onClick={() => entrarExcursion(EXCURSION_ARCHIVO)}><b>{EXCURSION_ARCHIVO.entrada}</b></button>}
              {excursion && <button type="button" onClick={() => volverExcursion(excursion)}><b>{enArchivo ? txt("Volver al anillo") : txt("Volver al claro")}</b></button>}
              {claroBosque?.id === "boca" && <button type="button" onClick={() => viajarBosque(RAICES, txt("Bajas entre las raíces. Al fondo crece otro bosque."))}><b>{txt("Bajar por la grieta")}</b></button>}
              {bajoTierra && (claroBosque?.id === "memoria" || marcaRamal?.id === "memoria") && <button type="button" onClick={() => viajarBosque(RAICES, txt("Sigues la raíz marcada hacia otro claro."), ramalRaices(sectorBosque, 0))}><b>{txt("Ramal de la memoria")}</b></button>}
              {bajoTierra && (claroBosque?.id === "hogar" || marcaRamal?.id === "lamparas") && <button type="button" onClick={() => viajarBosque(RAICES, txt("La senda de las lámparas se hunde un poco más."), ramalRaices(sectorBosque, 1))}><b>{txt("Ramal de las lámparas")}</b></button>}
              {bajoTierra && marcaRamal?.id === "vuelta" && <button type="button" onClick={volverRamal}><b>{txt("Desandar un ramal")}</b></button>}
              {bajoTierra
                ? <button type="button" onClick={() => viajarBosque(BOCA, txt("Vuelve la luz de la isla."))}><b>{txt("Volver a la superficie")}</b></button>
                : !claroBosque && !excursion && <button type="button" onClick={() => viajarBosque(LLEGADA_BOSQUE, txt("El patio de los pasos. Sigue las losas ámbar."))}><b>{txt("Ir al patio de la isla")}</b></button>}
            </div>
          </section>
        )}
        {panel === "mapa" && engineRef.current && <MapaCampus motor={engineRef.current} seed={doc.seed} piezas={dataRef.current.built} viajar={viajarMapa} cerrar={() => cierra()} />}
        {panel === "criaturas" && engineRef.current && <PanelCriaturas motor={engineRef.current} cerrar={() => cierra()} />}
        {panel === "vida" && <VidaPanel juego={juego} pestana={pestana} onPestana={setPestana} sitio={sitioAqui.sitio} parada={sitioAqui.parada} hace={haz} empieza={(q, si) => void empieza(q, si)} viaja={(a) => void viaja(a)} onVe={conCiudad ? alSitio : undefined} cerrar={cierra} />}
        {panel === "misiones" && (
          <section className="gm-panel" aria-label={txt("Misiones")}>
            <header><h2>{txt("Misiones, escapes y tesoros")}</h2><button type="button" onClick={() => cierra()} aria-label={txt("Cerrar")}><X size={20} /></button></header>
            {activeQuest ? (
              <div className="gm-quest-active">
                <b>{activeQuest.quest.title}</b>
                <p>{txt("Paso")}{" "}{activeQuest.index + 1}{" "}{txt("de")}{" "}{activeQuest.quest.steps.length}: {activeQuest.step.text}</p>
                {activeQuest.step.prompt && <p className="gm-riddle">{activeQuest.step.prompt}</p>}
                {(activeQuest.step.kind === "codigo" || activeQuest.step.kind === "pregunta") && (
                  <form onSubmit={(ev) => { ev.preventDefault(); const t = answer.trim(); if (!t) return; setAnswer(""); applyQuestEvent({ type: "answer", text: t }); }}>
                    <input value={answer} maxLength={60} aria-label={txt("Respuesta")} placeholder={activeQuest.step.kind === "codigo" ? txt("Escribe la clave") : txt("Escribe tu respuesta")} onChange={(ev) => setAnswer(ev.target.value)} />
                    <button type="submit">{txt("Probar")}</button>
                  </form>
                )}
                <button type="button" className="gm-soft" onClick={() => { setProgress(stopQuest(progress)); showNotice(txt("Misión abandonada")); }}>{txt("Abandonar")}</button>
              </div>
            ) : <p className="gm-hint">{txt("Elige una misión. Las que termines se guardan en tu mundo.")}</p>}
            <ul className="gm-quests">
              {quests.map((q) => {
                const done = progress.done.includes(q.id);
                return (
                  <li key={q.id} data-done={done}>
                    <div><b>{q.title}</b><small>{q.kind === "tesoro" ? txt("Búsqueda del tesoro") : q.kind === "escape" ? "Escape" : "Misión"} · {q.steps.length}{" "}{txt("pasos")}{done ? " · hecha" : ""}</small><p>{q.intro}</p></div>
                    {!done && progress.active !== q.id && <button type="button" onClick={() => { setProgress(startQuest(progress, quests, q.id)); setAnswer(""); showNotice(txt("Misión empezada: {title}", { title: q.title })); }}>{txt("Empezar")}</button>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {panel === "sonido" && (
          <section className="gm-panel" aria-label={txt("Sonido")}>
            <header><h2>{txt("Sonido y música")}</h2><button type="button" onClick={() => cierra()} aria-label={txt("Cerrar")}><X size={20} /></button></header>
            <div className="gm-volumes">
              {([["master", txt("Volumen general")], ["ambiente", txt("Ambiente y música")], ["efectos", txt("Efectos")], ["voz", txt("Voces de personajes")]] as const).map(([kind, label]) => (
                <label key={kind}><span>{label}</span><input type="range" min={0} max={1} step={0.05} value={soundUi[kind]} aria-label={label} onChange={(ev) => changeSound(kind, Number(ev.target.value))} /></label>
              ))}
            </div>
            <label className="gm-check"><input type="checkbox" checked={soundUi.intelligence} onChange={(ev) => toggleIntelligence(ev.target.checked)} /><span>{txt("Inteligencia sonora: cada objeto y cada bicho suena con lo que pasa")}</span></label>
            <label className="gm-check"><input type="checkbox" checked={bandaOn} onChange={(ev) => cambiaBanda(ev.target.checked)} /><span>{txt("Banda sonora: el DJ pone música según dónde estás y lo que pasa")}</span></label>
            {sonando && <p className="gm-hint" role="status">{txt("Suena «")}{sonando.split(", porque ")[0]}{txt("», porque")}{" "}{sonando.split(", porque ")[1]}.</p>}
            <label className="gm-field"><span>{txt("Música de ambiente")}</span>
              <select value={soundUi.ambient} aria-label={txt("Música de ambiente")} onChange={(ev) => chooseAmbient(ev.target.value as "auto" | AmbientId)}>
                <option value="auto">{txt("Según el sitio (prado, lago, bosque…)")}</option>
                {AMBIENT_THEMES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </label>
            <div className="gm-upload">
              <label className="gm-soft">{txt("Subir música")}<input type="file" accept="audio/*" multiple hidden onChange={(ev) => void uploadTracks(ev.target.files)} /></label>
              {playingTrack && <button type="button" className="gm-soft" onClick={stopTrack}>{txt("Quitar la música")}</button>}
            </div>
            {tracks.length > 0 && <ul className="gm-tracks">{tracks.map((t) => (
              <li key={t.id}><span>{t.nombre}</span>
                <button type="button" aria-pressed={playingTrack === t.id} onClick={() => void playTrack(t)}>{playingTrack === t.id ? txt("Sonando") : txt("Poner")}</button>
                <button type="button" onClick={() => void removeTrack(t)} aria-label={txt("Borrar {nombre}", { nombre: t.nombre })}>{txt("Borrar")}</button>
              </li>
            ))}</ul>}
            <h3>{txt("Librería de efectos")}</h3>
            {libraryByCategory().map(({ categoria, sonidos }) => (
              <div key={categoria} className="gm-lib"><small>{categoria}</small><div>{sonidos.map((s) => <button key={s.id} type="button" title={s.descripcion} onClick={() => { ensureAudio(); audioRef.current?.play(s.id); showNotice(`${s.nombre}: ${s.descripcion}`); }}>{s.nombre}</button>)}</div></div>
            ))}
          </section>
        )}

        {panel === "sala" && (
          <section className="gm-panel" aria-label={txt("Sala para jugar juntos")}>
            <header><h2>{txt("Jugar juntos")}</h2><button type="button" onClick={() => cierra()} aria-label={txt("Cerrar")}><X size={20} /></button></header>
            <p className="gm-hint">{txt("Poned el mismo código en todos los aparatos. Os veréis moveros y os oiréis por los cascos. Los personajes con IA oyen a quien habla con ellos y su respuesta la oís todos.")}</p>
            <label className="gm-field"><span>{txt("Código de sala")}</span>
              <input value={roomUi.code} maxLength={8} aria-label={txt("Código de sala")} onChange={(ev) => setRoomUi((r) => ({ ...r, code: normalizeRoomCode(ev.target.value) }))} />
            </label>
            <div className="gm-row">
              {!roomUi.joined ? <button type="button" className="gm-main" onClick={() => void joinRoom()}>{txt("Entrar en la sala")}</button>
                : <button type="button" className="gm-soft" onClick={leaveRoom}>{txt("Salir de la sala")}</button>}
              {roomUi.joined && <button type="button" className="gm-soft" onClick={toggleMute}>{roomUi.muted ? txt("Micrófono apagado · activar") : txt("Silenciar mi micro")}</button>}
            </div>
            <p className="gm-status" data-state={roomUi.status}>{roomUi.text}{roomUi.joined ? peersHere > 1 ? (" " + txt("· Sois {valor} en la sala.", { valor: peersHere + 1 })) : peersHere ? (" " + txt("· Tu compañero está en la sala.")) : (" " + txt("· Esperando a tu compañero…")) : ""}</p>
            <p className="gm-hint">{txt("Para hablar con un personaje, pulsa el micrófono del juego y acércate a quien quieras.")}</p>
          </section>
        )}

        {panel === "mastermind" && (
          <section className="gm-panel" aria-label="Mastermind">
            <header><h2>{txt("Mastermind: la IA del mundo")}</h2><button type="button" onClick={() => cierra()} aria-label={txt("Cerrar")}><X size={20} /></button></header>
            <p className="gm-hint">{txt("El entrenamiento es de Gonzo. Los personajes con IA usan su memoria, su conocimiento y sus capacidades MCP cuando te acercas.")}</p>
            <ul className="gm-training">{MASTERMIND_TRAINING.map((line) => <li key={line}>{line}</li>)}</ul>
            <h3>{txt("Cómo lo maneja")}</h3>
            <div className="gm-row" role="group" aria-label={txt("Modo del mastermind")}>
              <button type="button" className={mmMode === "autonomo" ? "gm-main" : "gm-soft"} aria-pressed={mmMode === "autonomo"} onClick={() => chooseMode("autonomo")}>{txt("Autónomo")}</button>
              <button type="button" className={mmMode === "humano" ? "gm-main" : "gm-soft"} aria-pressed={mmMode === "humano"} onClick={() => chooseMode("humano")}>{txt("Lo manejo yo")}</button>
            </div>
            <p className="gm-hint">{mmMode === "autonomo" ? txt("Los personajes que tienes cerca deciden y usan una de sus capacidades cada poco tiempo.") : txt("Elige un personaje cercano y dale una orden escrita o pulsa una de sus capacidades.")}</p>
            {nearList.length === 0 ? <p className="gm-hint">{txt("Acércate a alguien: Luna está en el prado, Nico en el muelle y Vera en la isla.")}</p> : (
              <ul className="gm-quests gm-mm-list">
                {nearList.map((x) => (
                  <li key={x.id}>
                    <div><b>{x.name}</b><small>{x.distance} m · {x.caps.length ? x.caps.map((c) => capability(c)?.name ?? c).join(", ") : txt("sin capacidades")}</small></div>
                    {mmMode === "humano" && <button type="button" aria-pressed={mmTarget === x.id} onClick={() => setMmTarget(x.id)}>{mmTarget === x.id ? txt("Elegido") : txt("Elegir")}</button>}
                  </li>
                ))}
              </ul>
            )}
            {mmMode === "humano" && (() => {
              const chosen = nearList.some((n) => n.id === mmTarget) ? mmTarget : nearList[0]?.id;
              const target = todosRef.current.find((c) => c.id === chosen) ?? null;
              if (!target) return null;
              const caps = profileOf(target).capabilities;
              return (
                <div className="gm-mm-controls">
                  <h3>{txt("Dirige a")}{" "}{target.name}</h3>
                  {caps.length > 0 && <div className="gm-row">{caps.map((c) => <button key={c} type="button" onClick={() => { capabilityRef.current(target, c); }}>{capability(c)?.name ?? c}</button>)}</div>}
                  <form className="gm-quest-active" onSubmit={(ev) => { ev.preventDefault(); const order = mmOrder.trim(); if (!order) return; setMmOrder(""); void sendText(order, target); }}>
                    <input value={mmOrder} maxLength={200} aria-label={txt("Orden para {name}", { name: target.name })} placeholder={txt("Dile a {name} qué hacer (p. ej. «baila»)", { name: target.name })} onChange={(ev) => setMmOrder(ev.target.value)} />
                    <button type="submit">{txt("Dar la orden")}</button>
                  </form>
                </div>
              );
            })()}
          </section>
        )}
        {panel !== "charla" && <Barra aqui={panel} onIr={(a: SitioBarra) => (a === "charla" ? HACE.gonzo!() : a !== panel && abre(a, l))} />}
    </>;
  };
  const jugando = mode === "jugar" && !problem;

  return (
    <div ref={root} className="ws-root gm-root" data-mode={mode === "construir" ? undefined : "jugador"} data-film={mode === "rodaje" || undefined} data-limpio={(mode === "jugar" && limpio) || undefined} onClickCapture={() => void tumba()} onPointerDownCapture={() => ensureAudio()}>
      <Pistas raiz={root} />
      <div className="ws-photo ws-live gm-play" role="application" aria-label={txt("{name} en 3D", { name: doc.name })} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(ev) => ev.preventDefault()}>
        <canvas ref={vaho} className="cz-vaho" aria-hidden="true" hidden={mode === "rodaje"} />
        <canvas ref={canvas} />
        {problem && <div className="ws-state" role="status">{problem}</div>}
        {mode === "rodaje" && <Globos globos={globos} onAbre={() => undefined} />}
        {mode === "rodaje" && engineRef.current?.campus && <MandosCriatura motor={engineRef.current} />}
      </div>
      {mode !== "rodaje" && !problem && <Cortinas ref={cortinas} mundo={summary.id} motor={engine} lienzo={canvas} vaho={vaho} fija={mode === "construir"} fuera={mode === "jugar" && limpio} onVe={(l, si) => setVe((v) => (v[l] === si ? v : { ...v, [l]: si }))}
        {...(jugando ? { iz: { nombre: txt("La charla"), botones: rueda("iz"), ventana: ventana(dentro.iz, "iz") }, de: { nombre: txt("Las aplicaciones"), botones: rueda("de"), ventana: ventana(dentro.de, "de") } } : {})}>
        {jugando && <>
          {stats && <div className="gm-where" key={stats.heading} aria-live="polite"><b>{excursion?.nombre ?? orilla?.nombre ?? stats.heading}</b><span>{excursion ? parada?.nombre : stats.at}</span></div>}
          <PlayControls micros={{ abierto: listening ? micro : null, empresa: todos.some((c) => deVerdad(c)), onVoz: (cual) => void toggleMic(cual), onTeclado: teclado }} exitLabel="Construir" onMove={(x, y) => engineRef.current?.move(x, y)} onExit={enterBuild} onUse={() => engineRef.current?.use()} onSay={(text) => void sendText(text)} onVoice={() => void toggleMic()} />
          {!limpio && <Mandos donde="juego" nombre={playingTrack ? tracks.find((t) => t.id === playingTrack)?.nombre ?? txt("Tu música") : sonando.split(", porque ")[0] || txt("Música")} nota={playingTrack ? txt("Tu canción, en bucle") : !bandaOn ? txt("En pausa") : sonando ? txt("Baja sola cuando habláis") : txt("Preparando la música…")} on={bandaOn || playingTrack !== null} movida={movida} vol={Math.round(soundUi.ambiente * 100)} estilos={estilosQueHay(djRef.current?.s.temas ?? [])} estilo={estilo} onEstilo={cambiaEstilo} onAprende={() => void abreDj(true)}
            onOn={(on) => { if (!on && playingTrack) { audioRef.current?.stopTrack(); setPlayingTrack(null); } cambiaBanda(on); }} onMovida={cambiaMovida} onVol={(v) => changeSound("ambiente", v / 100)} onOtra={() => { if (!bandaOn || playingTrack) cambiaBanda(true); else { djRef.current?.b.otra(); showNotice(txt("Ahora entra otra canción")); } }} />}
          {limpio && <button type="button" className="ws-tool gm-vuelve" aria-label={txt("Mostrar los botones")} onClick={() => setLimpio(false)}><Eye size={22} /></button>}
          {!charla && <Globos globos={globos} onAbre={() => { setLimpio(false); if (!charla) abre("charla"); }} />}
          {vida && !haciendo && <button type="button" className="gv-marcador" data-aviso={peorNecesidad || undefined} aria-label={txt("Mi vida: {cifra} créditos, {corazon} de corazón{peornecesidad}", { cifra: cifra(vida.dinero), corazon: vida.corazon, peornecesidad: peorNecesidad ? `. Cuida: ${NOMBRE_NECESIDAD[peorNecesidad]}` : "" })} onClick={() => { if (dentro.de === "vida" && ve.de) abre("vida"); else abreVida("yo"); }}><span><Coins size={17} />{cifra(vida.dinero)}</span><span><Heart size={16} />{vida.corazon}</span>{peorNecesidad && <span className="gv-que">{NOMBRE_NECESIDAD[peorNecesidad]}</span>}</button>}
          {haciendo && <Haciendo key={haciendo.que} que={haciendo.que} segundos={ACTIVIDADES[haciendo.que]!.segundos} onAcaba={(pulso) => { suelta(); haz({ tipo: "acabar", pulso }); }} onDeja={() => { suelta(); haz({ tipo: "dejar" }); }} />}
          <div className="gm-junto">
            {nombreEncuentro && !notice && <button type="button" className="gm-junto-bosque" onClick={mirarBosque}><Feather size={17} />{nombreEncuentro}</button>}
            {(near || thinking || listening) && <button type="button" className="gm-junto-habla" aria-live="polite" title={near?.hace ?? undefined} onClick={() => { if (near) { setCon(null); conversa(near.id); } if (!charla) abre("charla"); }}><MessageCircle size={17} /><span>{thinking ? txt("{pensador} está pensando…", { pensador }) : listening ? heard ? `«${heard}»` : txt("Te escucho…") : txt("Hablar con {name}", { name: near!.name })}</span></button>}
            {!haciendo && !bus && pasoCerca && <button type="button" className="gm-junto-vida" onClick={() => haz({ tipo: "ayudar", a: cercaId })}><Heart size={17} />{pasoCerca.boton}</button>}
            {!haciendo && !bus && (sitioAqui.sitio || sitioAqui.parada) && <button type="button" className="gm-junto-vida" onClick={() => abreVida("aqui")}>{sitioAqui.sitio ? SITIOS_VIDA[sitioAqui.sitio] : txt("Parada: {parada}", { parada: PARADAS[sitioAqui.parada!] })}</button>}
            {prompt !== "Saltar" && <span className="gm-prompt" aria-hidden="true">{txtDato(prompt)}</span>}
          </div>
          {plan && !ayuda && <div className="gm-plan" role="group" aria-label={txt("Plan de Elia")}><button type="button" onClick={() => vamos(plan)}>{txt("Vamos:")}{" "}{plan.nombre}</button><button type="button" onClick={() => setPlan(null)} aria-label={txt("Ahora no")}><X size={18} /></button></div>}
          {engineRef.current?.campus && <MandosCriatura motor={engineRef.current} />}
          {notice && <div className="gm-notice" role="status" key={notice.n}>{notice.text}</div>}
        </>}
      </Cortinas>}
      {mode !== "construir" && saving === "error" && <div className="gm-save" data-state="error" role="status">{txt("No se ha podido guardar")}</div>}
      {notice && mode !== "jugar" && <div className="gm-notice" role="status" key={notice.n}>{notice.text}</div>}
      {bus && <div className="gv-bus" role="status"><i aria-hidden="true" />{txt("Próxima parada:")}{" "}{PARADAS[bus]}</div>}
      {ayuda && <div className="gm-velo"><section className="gm-panel gm-hoja" role="alertdialog" aria-label={txt("Lo que dice {quien}", { quien: ayuda.quien })}><header><h2>{ayuda.quien}</h2><button type="button" onClick={() => setAyuda(null)} aria-label={txt("Cerrar")}><X size={20} /></button></header><p className="gm-largo">{ayuda.texto}</p></section></div>}
      {sala && <Suspense fallback={null}><Cultura sala={sala} onSala={setSala} onCierra={() => setSala(null)} onIr={engineRef.current?.campus ? irASala : null} /></Suspense>}
      {mesaDj && djRef.current && <Suspense fallback={null}><MesaDJ sesion={djRef.current.s} aprende={mesaDj === "curso"} onCierra={cierraDj} onAviso={() => undefined} /></Suspense>}
      {!problem && mode === "rodaje" && engine && <Suspense fallback={null}><RodajePanel engine={engine} audio={audioRef} coop={coopRef} handle={stageRef} place={txt("{sitio}, mundo de fantasía con lago, montañas y bosque", { sitio: stats?.heading ?? txt("Prado") })} listening={listening} onMic={() => void toggleMic()} onNotice={showNotice} onExit={() => setMode("jugar")} /></Suspense>}
      {!problem && mode === "construir" && obra && <div className="gm-studio"><ObraContext.Provider value={obra}>
        <WorldStudioWorkspace key={`${summary.id}-${campusN}`} live worlds={studioWorlds} scene={{ id: "principal", entities }} assets={assets} carousel={carousel} settings={dataRef.current.settings} renderer={GranVista} rendererState="listo"
          persistence={saving} shared={shared} canUndo={historyRef.current.length > 0} notice={notice} without={WITHOUT} start={start} onPage={onPage} onAction={act} extra={studioExtra()} brainExtra={brainExtra} />
      </ObraContext.Provider></div>}
      {ficha && <Suspense fallback={null}><FichaPersonaje gente={gente()} elegido={ficha.id} {...(ficha.pagina ? { pagina: ficha.pagina } : {})} voces={voices} mias={dataRef.current.settings.voces?.mias ?? []} sitios={sitios().map((d) => d.nombre)} avance={dataRef.current.settings.avance ?? {}}
        onMias={(mias) => { const s = dataRef.current.settings; dataRef.current.settings = { ...s, voces: { de: s.voces?.de ?? {}, mias: mias.map((m) => ({ nombre: m.nombre, fx: m.fx, ...(m.voz ? { voz: m.voz } : {}) })) } }; refresh(); soonRef.current(); }}
        sonido={async () => { ensureAudio(); const a = audioRef.current; if (!a) return null; await a.unlock(); a.listening(true); return a.ctx ? { ctx: a.ctx, sale: a.voiceOut ?? a.ctx.destination } : null; }}
        onTrabajo={(id) => { const a = todosRef.current.find((c) => c.id === id)?.agente; if (a) setFichaTrabajo(a); }} hablador={() => voiceRef.current} onGuarda={guardaFicha} onEmpieza={(id) => ponAvance(id, 0)} onCierra={() => { audioRef.current?.listening(false); setFicha(null); }} /></Suspense>}
      {fichaTrabajo && <Suspense fallback={null}><ProfessionalSheet person={personOf(fichaTrabajo)} onClose={() => setFichaTrabajo(null)} /></Suspense>}
    </div>
  );
}
