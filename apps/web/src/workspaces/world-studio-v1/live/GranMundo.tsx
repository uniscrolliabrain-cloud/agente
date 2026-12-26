// GRAN_MUNDO_V2 - la pantalla para jugar y construir el gran mundo: prado, muelle, lago e isla.
// Un solo mundo: aquí se juega, se construye, se habla con los personajes IA y se juegan misiones.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as Ptr } from "react";
import type { BigDoc, BigPiece, WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import type { CharacterDraft } from "../contracts";
import { PlayControls } from "../PlayMode";
import { useCovered } from "../useCovered";
import { buildItem, BUILD_CATALOG, editBuilt, nearestBuilt, pieceFor } from "./build-catalog";
import { contextForPlayer, Mastermind, MCP_CAPABILITIES, mergeCharacters, profileOf, type WorldCharacter } from "./characters";
import { CoopRoom, normalizeRoomCode, type RoomStatus } from "./coop";
import { newId } from "./doc";
import { BigEngine, type BigStats } from "./open-engine";
import { advance, allQuests, currentStep, customQuest, emptyProgress, startQuest, stopQuest, type QuestEvent, type QuestProgress } from "./quests";
import { GameAudio, TrackLibrary, type SoundSettings, type TrackInfo } from "./sound";
import { ambientFor, AMBIENT_THEMES, libraryByCategory, type AmbientId } from "./sound-rules";
import { characterModel, ConversationEar, FALLBACK_VOICES, GameVoice, listVoices, type GameVoiceInfo } from "./voices";
import { worldsFor } from "./worlds";
import type { StageHandle } from "./RodajePanel";
import type { Quality } from "./worldgen";

const RodajePanel = lazy(() => import("./RodajePanel"));
const ORDER: ("auto" | Quality)[] = ["auto", "alta", "media", "baja"];
const NAMES: Record<string, string> = { auto: "Calidad: sola", alta: "Calidad: alta", media: "Calidad: media", baja: "Calidad: baja" };
interface Props {
  summary: WorldSummary; doc: BigDoc; who: CharacterDraft; worlds?: WorldSummary[];
  onOpen?: (id: string) => void | Promise<void>; onCreate?: () => void | Promise<void>;
}
interface EditorState { id: string; name: string; role: string; personality: string; knowledge: string; capabilities: string[]; voice: string; brain: "ia" | "script" }
const DEFAULT_SOUND: SoundSettings & { ambient: "auto" | AmbientId; intelligence: boolean } = { master: 0.8, ambiente: 0.5, efectos: 0.85, voz: 0.9, ambient: "auto", intelligence: true };

export default function GranMundo({ summary, doc, who, worlds = [], onOpen, onCreate }: Props) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), engineRef = useRef<BigEngine | null>(null);
  const [stats, setStats] = useState<BigStats | null>(null), [prompt, setPrompt] = useState("Saltar"), [quality, setQuality] = useState<"auto" | Quality>("auto");
  const [saving, setSaving] = useState<"guardado" | "guardando" | "error">("guardado"), [problem, setProblem] = useState<string | null>(null);
  const [mode, setMode] = useState<"jugar" | "construir" | "rodaje">("jugar");
  const [panel, setPanel] = useState<"construir" | "misiones" | "sonido" | "sala" | "personaje" | "mundos" | null>(null);
  const [dialogue, setDialogue] = useState<{ name: string; text: string; n: number } | null>(null), [notice, setNotice] = useState<{ text: string; n: number } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null), [editor, setEditor] = useState<EditorState | null>(null);
  const [progress, setProgress] = useState<QuestProgress>(() => emptyProgress(doc.done ?? [])), [answer, setAnswer] = useState("");
  const [near, setNear] = useState<{ id: string; name: string; distance: number } | null>(null), [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false), [heard, setHeard] = useState("");
  const [soundUi, setSoundUi] = useState({ ...DEFAULT_SOUND }), [tracks, setTracks] = useState<TrackInfo[]>([]), [playingTrack, setPlayingTrack] = useState<string | null>(null);
  const [voices, setVoices] = useState<GameVoiceInfo[]>([...FALLBACK_VOICES]);
  const [roomUi, setRoomUi] = useState<{ code: string; status: RoomStatus; text: string; joined: boolean; muted: boolean }>({ code: "FAMILIA", status: "off", text: "Fuera de la sala.", joined: false, muted: false });
  const [peerHere, setPeerHere] = useState(false);
  const [worldName, setWorldName] = useState(doc.name), [dataN, setDataN] = useState(0);
  const [questTitle, setQuestTitle] = useState(""), [questKind, setQuestKind] = useState<"tesoro" | "escape" | "mision">("tesoro"), [questCode, setQuestCode] = useState("");
  const stageRef = useRef<StageHandle | null>(null);
  useCovered(root, true);

  // ───────── Datos que se guardan: solo lo que cambia (construido, quitado, misiones hechas y puestas) ─────────
  const api = useRef(worldsFor()), version = useRef(summary.version), alive = useRef(true), timer = useRef(0), chain = useRef<Promise<void>>(Promise.resolve());
  const dataRef = useRef({ built: doc.built.slice(), cut: doc.cut.slice(), done: doc.done?.slice() ?? [], custom: doc.quests?.slice() ?? [], name: doc.name });
  const refresh = useCallback(() => setDataN((v) => v + 1), []);
  const save = useCallback(async () => {
    window.clearTimeout(timer.current);
    const run = async () => {
      try {
        setSaving("guardando");
        const d = dataRef.current;
        const next: BigDoc = { ...doc, name: d.name, built: d.built.slice(), cut: d.cut.slice(), done: d.done.slice(), quests: d.custom.slice() };
        const res = await api.current.save(summary.id, version.current, next); version.current = res.version;
        if (alive.current) { setSaving("guardado"); setProblem(null); }
      } catch (e) { if (alive.current) { setSaving("error"); setProblem(e instanceof Error && e.message ? e.message : "No se ha podido guardar"); } }
    };
    chain.current = chain.current.then(run, run); return chain.current;
  }, [doc, summary.id]);
  const soon = useCallback(() => { window.clearTimeout(timer.current); setSaving("guardando"); timer.current = window.setTimeout(() => void save(), 1200); }, [save]);
  const soonRef = useRef(soon), saveRef = useRef(save); soonRef.current = soon; saveRef.current = save;

  // ───────── Audio, voces, personajes IA, micrófono y sala ─────────
  const audioRef = useRef<GameAudio | null>(null), voiceRef = useRef<GameVoice | null>(null), mastermindRef = useRef<Mastermind | null>(null);
  const earRef = useRef<ConversationEar | null>(null), coopRef = useRef<CoopRoom | null>(null), tracksRef = useRef<TrackLibrary | null>(null);
  const headingRef = useRef("Prado"), lastStatsRef = useRef<BigStats | null>(null), charactersRef = useRef<WorldCharacter[]>([]);
  const soundChoiceRef = useRef<"auto" | AmbientId>(DEFAULT_SOUND.ambient), progressRef = useRef(progress), questsRef = useRef<ReturnType<typeof allQuests>>([]);
  const historyRef = useRef<BigPiece[][]>([]);
  const characters = useMemo(() => mergeCharacters(doc.seed, dataRef.current.built), [doc.seed, dataN]); // eslint-disable-line react-hooks/exhaustive-deps
  const quests = useMemo(() => allQuests(doc.seed, dataRef.current.custom), [doc.seed, dataN]); // eslint-disable-line react-hooks/exhaustive-deps
  charactersRef.current = characters; questsRef.current = quests; progressRef.current = progress; headingRef.current = stats?.heading ?? headingRef.current; lastStatsRef.current = stats;

  const showNotice = useCallback((text: string) => setNotice({ text, n: Date.now() }), []);
  const applyAmbient = useCallback((choice: "auto" | AmbientId, heading: string) => {
    const audio = audioRef.current; if (!audio || audio.playingMusic) return;
    audio.startAmbient(choice === "auto" ? ambientFor(heading, doc.settings.hour) : choice);
  }, [doc.settings.hour]);
  const ensureAudio = useCallback(() => {
    if (!audioRef.current) { audioRef.current = new GameAudio(); voiceRef.current = new GameVoice(audioRef.current); }
    const audio = audioRef.current;
    void audio.unlock().then(() => { if (!audio.ambient && !audio.playingMusic) audio.startAmbient(soundChoiceRef.current === "auto" ? ambientFor(headingRef.current, doc.settings.hour) : soundChoiceRef.current); });
  }, [doc.settings.hour]);

  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(null), 4600); return () => clearTimeout(t); }, [notice]);
  useEffect(() => { if (!dialogue) return; const t = setTimeout(() => setDialogue(null), 6500 + dialogue.text.length * 45); return () => clearTimeout(t); }, [dialogue]);
  useEffect(() => { if (!stats) return; applyAmbient(soundUi.ambient, stats.heading); }, [stats, soundUi.ambient, applyAmbient]);

  // ───────── Guardar solo lo que cambia ─────────
  const eventsRef = useRef<(event: QuestEvent) => void>(() => {});
  const onLineRef = useRef<(char: WorldCharacter, text: string) => void>(() => {});
  const onActionRef = useRef<(char: WorldCharacter, cap: string) => void>(() => {});
  const sendTextRef = useRef<(text: string) => Promise<void>>(async () => {});

  useEffect(() => {
    const el = canvas.current, parent = root.current; if (!el || !parent) return;
    alive.current = true;
    let made: BigEngine | null = null;
    try {
      made = new BigEngine(el, {
        seed: doc.seed, who, cut: dataRef.current.cut, built: dataRef.current.built, quality: "auto",
        hooks: {
          onStats: (s) => setStats(s), onPrompt: (t) => setPrompt(t),
          onCut: (id, kind) => { dataRef.current.cut.push(id); soonRef.current(); eventsRef.current({ type: "pick", kind }); },
          onBounce: () => eventsRef.current({ type: "bounce" }),
          onSound: (event) => audioRef.current?.playEvent(event),
        },
      });
    } catch (e) { console.error("El gran mundo no ha arrancado", e); setProblem("El mundo no ha podido arrancar. Sal de Gaming y vuelve a entrar."); return; }
    engineRef.current = made;
    made.syncCharacters(charactersRef.current);
    const lost = (ev: Event) => { ev.preventDefault(); setProblem("El móvil ha cerrado el 3D. Sal de Gaming y vuelve a entrar."); };
    el.addEventListener("webglcontextlost", lost);
    const down = (ev: KeyboardEvent) => { if (ev.repeat) return; made?.key(ev.code, true); if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(ev.code)) ev.preventDefault(); };
    const up = (ev: KeyboardEvent) => made?.key(ev.code, false);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    const hide = () => { if (document.visibilityState === "hidden") void saveRef.current(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      alive.current = false; el.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); document.removeEventListener("visibilitychange", hide);
      engineRef.current = null; made?.destroy(); void saveRef.current();
    };
  }, [doc.seed, who]);

  useEffect(() => {
    mastermindRef.current = new Mastermind({
      playerName: who.name, model: characterModel,
      onLine: (char, text) => onLineRef.current(char, text),
      onAction: (char, cap) => onActionRef.current(char, cap),
    });
    mastermindRef.current.setCharacters(charactersRef.current);
    void listVoices().then((list) => { if (alive.current && list.length) setVoices(list); });
    void (async () => { const lib = tracksRef.current = new TrackLibrary(); setTracks(await lib.list()); })();
    return () => {
      mastermindRef.current = null; earRef.current?.stop(); earRef.current = null; coopRef.current?.leave(); coopRef.current = null;
      audioRef.current?.close(); audioRef.current = null; voiceRef.current = null;
    };
  }, [who.name]);

  useEffect(() => { engineRef.current?.syncCharacters(characters); mastermindRef.current?.setCharacters(characters); }, [characters]);

  // Cada pocos instantes: eventos de misión por dónde estás, saludo de los que se acercan y a quién tienes cerca.
  useEffect(() => {
    const tick = window.setInterval(() => {
      const eng = engineRef.current, p = eng?.playerAt(); if (!eng || !p) return;
      eventsRef.current({ type: "move", x: p.x, z: p.z });
      const mm = mastermindRef.current; if (!mm) return;
      for (const c of mm.approach(p)) {
        const line = mm.greeting(c);
        setDialogue({ name: c.name, text: line, n: Date.now() });
        void voiceRef.current?.speak(line, profileOf(c).voice);
      }
      const list = mm.near(p);
      setNear(list[0] ? { id: list[0].char.id, name: list[0].char.name, distance: Math.round(list[0].distance) } : null);
    }, 320);
    return () => window.clearInterval(tick);
  }, []);

  // La sala: se manda dónde estás para que el otro jugador te vea moverse.
  useEffect(() => {
    const tick = window.setInterval(() => {
      const coop = coopRef.current, eng = engineRef.current; if (!coop?.joined || !eng) return;
      const p = eng.playerAt();
      coop.state({ x: p.x, y: p.y, z: p.z, ry: p.ry, walking: p.walking, aboard: p.aboard, name: who.name, who });
    }, 260);
    return () => window.clearInterval(tick);
  }, [who]);

  // ───────── Misiones: avanzar con lo que pasa en el mundo ─────────
  const applyQuestEvent = (event: QuestEvent) => {
    const res = advance(progressRef.current, questsRef.current, event);
    if (!res.changed) return;
    progressRef.current = res.progress; setProgress(res.progress);
    if (res.completed) {
      dataRef.current.done = [...new Set([...dataRef.current.done, res.completed.id])]; soonRef.current();
      showNotice(res.message ?? `¡${res.completed.title} completada!`); audioRef.current?.play("logro");
      void voiceRef.current?.speak(res.message ?? "¡Misión completada! Buen trabajo.", "lola");
    } else if (res.message) { showNotice(res.message); audioRef.current?.play("cofre", 0.55); }
  };
  eventsRef.current = applyQuestEvent;

  // ───────── Capacidades de los personajes MCP ─────────
  const runCapability = (char: WorldCharacter, cap: string) => {
    const audio = audioRef.current;
    if (cap === "pista") {
      const cur = currentStep(progressRef.current, questsRef.current);
      showNotice(cur ? `Pista de ${char.name}: ${cur.step.prompt ?? cur.step.text}` : `${char.name}: abre «Misiones», empieza una y te daré pistas.`);
      audio?.play("brillo", 0.6);
    } else if (cap === "musica") {
      const order: AmbientId[] = ["prado", "lago", "bosque", "isla", "noche", "montana"], now = audio?.ambient ?? "prado", next = order[(order.indexOf(now) + 1) % order.length]!;
      audio?.stopTrack(); setPlayingTrack(null); audio?.startAmbient(next); soundChoiceRef.current = next;
      setSoundUi((s) => ({ ...s, ambient: next }));
      showNotice(`Música de ambiente: ${AMBIENT_THEMES.find((t) => t.id === next)?.nombre ?? next}`);
    } else if (cap === "baile") {
      engineRef.current?.characterGesture(char.id, "Bailar", 6); audio?.play("logro", 0.5); showNotice(`${char.name} se ha puesto a bailar`);
    } else if (cap === "faro") {
      const st = lastStatsRef.current;
      showNotice(st ? `Estás en ${st.heading} (${st.at}).` : "El muelle está al este del prado y la isla en medio del lago.");
    } else if (cap === "brillar") {
      audio?.play("brillo"); engineRef.current?.characterGesture(char.id, "Saludar", 3); showNotice(`✨ ${char.name} hace brillar el aire`);
    }
  };
  const capabilityRef = useRef(runCapability); capabilityRef.current = runCapability;
  onActionRef.current = (char, cap) => capabilityRef.current(char, cap);
  onLineRef.current = (char, text) => {
    setDialogue({ name: char.name, text, n: Date.now() });
    const voice = voiceRef.current; if (voice) void voice.speak(text, profileOf(char).voice);
  };

  // ───────── Hablar con los personajes: escrito o por micrófono ─────────
  const nearestChar = (): WorldCharacter | null => {
    const eng = engineRef.current, mm = mastermindRef.current; if (!eng || !mm) return null;
    const p = eng.playerAt(); return mm.nearest(p, 20);
  };
  const sendText = async (text: string) => {
    ensureAudio();
    const clean = text.trim(); if (!clean) return;
    if (stageRef.current?.say(clean)) return;
    const char = nearestChar();
    if (!char) { showNotice("Acércate a alguien para hablar. Luna está junto al punto de partida."); return; }
    const mm = mastermindRef.current; if (!mm) return;
    const st = lastStatsRef.current, cur = currentStep(progressRef.current, questsRef.current);
    const ctx = contextForPlayer({ heading: st?.heading ?? "Prado", at: st?.at ?? "", playerName: who.name, quest: cur ? `${cur.quest.title}: ${cur.step.text}` : null, near: char.name });
    setThinking(true);
    try {
      const reply = await mm.say(char.id, clean, ctx);
      if (reply) coopRef.current?.sendIa({ charId: char.id, name: char.name, decir: reply.decir, accion: reply.accion });
      eventsRef.current({ type: "talk", target: char.name.toLowerCase() });
    } finally { setThinking(false); }
  };
  sendTextRef.current = sendText;
  const toggleMic = async () => {
    ensureAudio();
    if (listening) { earRef.current?.stop(); earRef.current = null; setListening(false); showNotice("Micrófono cerrado"); return; }
    const ear = new ConversationEar({
      talking: () => voiceRef.current?.isSpeaking ?? false,
      onText: (text) => { setHeard(text); void sendTextRef.current(text); },
      onError: (msg) => showNotice(msg),
    });
    try { await ear.start(); earRef.current = ear; setListening(true); showNotice("Te escucho. Habla cuando quieras."); }
    catch (e) { showNotice(e instanceof Error ? e.message : "No se pudo abrir el micrófono."); }
  };

  // ───────── Construir en el mismo mundo donde juegas ─────────
  const commitBuilt = () => { engineRef.current?.setBuilt(dataRef.current.built); refresh(); soonRef.current(); };
  const rememberBuilt = () => { historyRef.current = [...historyRef.current.slice(-19), dataRef.current.built.map((p) => ({ ...p }))]; };
  const place = (assetId: string) => {
    ensureAudio();
    if (dataRef.current.built.length >= 2000) { showNotice("Este mundo ya está lleno"); return; }
    const item = buildItem(assetId); if (!item) return;
    const spot = engineRef.current?.frontSpot() ?? { x: 0, z: 0, ry: 0 };
    const piece = pieceFor(assetId, spot, dataRef.current.built.filter((p) => p.kind === "personaje").length);
    if (!piece) return;
    rememberBuilt(); dataRef.current.built = [...dataRef.current.built, piece]; commitBuilt();
    setSelectedId(piece.id); showNotice(`${piece.name}: puesto delante de ti`); audioRef.current?.play("cofre", 0.5);
  };
  const selected = dataRef.current.built.find((p) => p.id === selectedId) ?? null;
  const editSelected = (change: Partial<Pick<BigPiece, "x" | "z" | "ry" | "s">>) => {
    if (!selectedId) return;
    rememberBuilt(); dataRef.current.built = editBuilt(dataRef.current.built, selectedId, change); commitBuilt();
  };
  const moveSelectedHere = () => { if (!selectedId) return; const spot = engineRef.current?.frontSpot(); if (spot) { editSelected({ x: spot.x, z: spot.z, ry: spot.ry }); showNotice("Traído delante de ti"); } };
  const removeSelected = () => { if (!selectedId) return; rememberBuilt(); dataRef.current.built = dataRef.current.built.filter((p) => p.id !== selectedId); setSelectedId(null); commitBuilt(); showNotice("Pieza quitada"); };
  const undoBuilt = () => { const last = historyRef.current.pop(); if (!last) { showNotice("No hay nada que deshacer"); return; } dataRef.current.built = last; commitBuilt(); showNotice("Deshecho"); };
  const selectNearest = () => {
    const p = engineRef.current?.playerAt(); if (!p) return;
    const hit = nearestBuilt(dataRef.current.built, p.x, p.z, 14);
    setSelectedId(hit?.piece.id ?? null); showNotice(hit ? `Elegido: ${hit.piece.name}` : "No hay nada construido a menos de 14 m");
  };
  const openEditor = (piece: BigPiece) => {
    if (!piece.who) return;
    const mcp = piece.who.mcp;
    setEditor({ id: piece.id, name: piece.who.name, role: piece.who.role, personality: piece.who.brain.personality, knowledge: piece.who.brain.knowledge, capabilities: [...(mcp?.capabilities ?? [])], voice: mcp?.voice ?? profileOf({ id: piece.id, name: piece.who.name, role: piece.who.role, who: piece.who, brain: piece.who.mcp ? "ia" : "script", mcp }).voice, brain: piece.who.brain.kind === "script" ? "script" : "ia" });
    setPanel("personaje");
  };
  const saveEditor = () => {
    if (!editor) return;
    const piece = dataRef.current.built.find((p) => p.id === editor.id); if (!piece?.who) { setPanel("construir"); return; }
    const name = editor.name.trim().slice(0, 60) || piece.who.name, role = editor.role.trim().slice(0, 60) || "Vecino";
    const who2: CharacterDraft = {
      ...piece.who, name, role,
      brain: { ...piece.who.brain, kind: editor.brain, personality: editor.personality.slice(0, 600), knowledge: editor.knowledge.slice(0, 2000), routine: "Saluda a quien se acerca" },
      mcp: { server: piece.who.mcp?.server ?? "gran-mundo", capabilities: editor.capabilities.filter((c) => MCP_CAPABILITIES.some((x) => x.id === c)), voice: editor.voice || piece.who.mcp?.voice || "vera" },
    };
    rememberBuilt(); dataRef.current.built = editBuilt(dataRef.current.built, editor.id, { who: who2, name }); commitBuilt();
    setPanel("construir"); setEditor(null); showNotice(`${name} guardado`);
  };
  const addQuest = () => {
    const eng = engineRef.current; if (!eng) return;
    const p = eng.playerAt(), spot = eng.frontSpot();
    const quest = customQuest({ id: `familia-${newId().slice(0, 8)}`, title: questTitle.trim() || "Mi búsqueda del tesoro", kind: questKind, at: spot, back: { x: p.x, z: p.z }, ...(questCode.trim() ? { answer: questCode } : {}) });
    dataRef.current.custom = [...dataRef.current.custom, quest]; refresh(); soonRef.current();
    setQuestTitle(""); setQuestCode(""); showNotice(`Misión puesta: ${quest.title}`);
  };

  // ───────── Sonido: volumen, ambiente, música subida y librería ─────────
  const changeSound = (kind: keyof SoundSettings, value: number) => { setSoundUi((s) => ({ ...s, [kind]: value })); audioRef.current?.setVolume(kind, value); };
  const chooseAmbient = (choice: "auto" | AmbientId) => {
    ensureAudio(); soundChoiceRef.current = choice; setSoundUi((s) => ({ ...s, ambient: choice }));
    const audio = audioRef.current; if (!audio) return;
    if (audio.playingMusic) { audio.stopTrack(); setPlayingTrack(null); }
    audio.startAmbient(choice === "auto" ? ambientFor(headingRef.current, doc.settings.hour) : choice);
  };
  const toggleIntelligence = (on: boolean) => { setSoundUi((s) => ({ ...s, intelligence: on })); if (audioRef.current) audioRef.current.soundIntelligence = on; };
  const uploadTracks = async (files: FileList | null) => {
    if (!files?.length) return; ensureAudio();
    const lib = tracksRef.current ?? (tracksRef.current = new TrackLibrary());
    for (const file of [...files]) { try { await lib.add(file); } catch (e) { showNotice(e instanceof Error ? e.message : "No se pudo subir la música"); } }
    setTracks(await lib.list());
  };
  const playTrack = async (track: TrackInfo) => {
    ensureAudio();
    const blob = await tracksRef.current?.blob(track.id); if (!blob) { showNotice("No se encuentra esa música"); return; }
    audioRef.current?.playTrack(blob); setPlayingTrack(track.id); showNotice(`Suena: ${track.nombre}`);
  };
  const stopTrack = () => { audioRef.current?.stopTrack(); setPlayingTrack(null); applyAmbient(soundUi.ambient, headingRef.current); showNotice("Música quitada"); };
  const removeTrack = async (track: TrackInfo) => {
    await tracksRef.current?.remove(track.id);
    if (playingTrack === track.id) stopTrack();
    setTracks((await tracksRef.current?.list()) ?? []);
  };

  // ───────── Sala de dos jugadores ─────────
  const joinRoom = async () => {
    ensureAudio();
    const code = normalizeRoomCode(roomUi.code); setRoomUi((r) => ({ ...r, code }));
    if (!coopRef.current) {
      coopRef.current = new CoopRoom({
        onPeer: (id, state) => {
          engineRef.current?.setPeer(id, state);
          setPeerHere(Boolean(state));
        },
        onIa: (msg) => {
          const char = charactersRef.current.find((c) => c.id === msg.charId);
          setDialogue({ name: msg.name, text: msg.decir, n: Date.now() });
          mastermindRef.current?.remember(msg.charId, { dice: "personaje", texto: msg.decir });
          if (msg.accion === "brillar") audioRef.current?.play("brillo");
          void voiceRef.current?.speak(msg.decir, char ? profileOf(char).voice : "lola");
        },
        onStage: (id, data) => stageRef.current?.remote(id, data),
        onStatus: (text, status) => setRoomUi((r) => ({ ...r, text, status })),
      });
    }
    try { await coopRef.current.join(code); setRoomUi((r) => ({ ...r, joined: true })); }
    catch (e) { setRoomUi((r) => ({ ...r, status: "error", text: e instanceof Error ? e.message : "No se pudo entrar en la sala." })); }
  };
  const leaveRoom = () => { coopRef.current?.leave(); setRoomUi((r) => ({ ...r, joined: false, status: "off", muted: false })); setPeerHere(false); };
  const toggleMute = () => { const next = !roomUi.muted; coopRef.current?.setMuted(next); setRoomUi((r) => ({ ...r, muted: next })); };

  const cycle = () => { const next = ORDER[(ORDER.indexOf(quality) + 1) % ORDER.length]!; setQuality(next); engineRef.current?.setQuality(next); };
  const onDown = (ev: Ptr<HTMLDivElement>) => { ensureAudio(); if ((ev.target as Element).closest("button, section, input")) return; if (ev.pointerType === "mouse" && ev.button !== 0) return; ev.currentTarget.setPointerCapture?.(ev.pointerId); pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()]; pinch.current = Math.hypot(a!.x - b!.x, a!.y - b!.y); } };
  const pointers = useRef(new Map<number, { x: number; y: number }>()), pinch = useRef(0);
  const onMove = (ev: Ptr<HTMLDivElement>) => {
    const p = pointers.current.get(ev.pointerId); if (!p) return; const before = { x: p.x, y: p.y }; pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()], gap = Math.hypot(a!.x - b!.x, a!.y - b!.y); if (pinch.current > 10 && gap > 10 && !stageRef.current?.zoom(pinch.current / gap)) engineRef.current?.zoom(pinch.current / gap); pinch.current = gap; }
    else if (!stageRef.current?.drag(ev.clientX - before.x, ev.clientY - before.y)) engineRef.current?.rotate(ev.clientX - before.x, ev.clientY - before.y);
  };
  const onUp = (ev: Ptr<HTMLDivElement>) => { pointers.current.delete(ev.pointerId); pinch.current = 0; };

  const enterBuild = () => { setMode("construir"); setPanel("construir"); setDialogue(null); if (listening) { earRef.current?.stop(); earRef.current = null; setListening(false); } };
  const leaveBuild = () => { setMode("jugar"); setPanel(null); };
  const activeQuest = currentStep(progress, quests);
  const worldsList = worlds.length ? worlds : [summary];

  return (
    <div ref={root} className="ws-root gm-root" data-film={mode === "rodaje" || undefined} onPointerDownCapture={() => ensureAudio()}>
      <div className="ws-photo ws-live gm-play" role="application" aria-label={`${doc.name} en 3D`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(ev) => ev.preventDefault()}>
        <canvas ref={canvas} />
        <div className="gm-hud" role="status">
          <button type="button" onClick={cycle} aria-label="Cambiar la calidad de imagen">{NAMES[quality]}</button>
          {stats && <span>{stats.fps} fps</span>}
        </div>
        <div className="gm-menu" role="toolbar" aria-label="Juego">
          <button type="button" aria-pressed={panel === "misiones"} onClick={() => setPanel(panel === "misiones" ? null : "misiones")}>Misiones</button>
          <button type="button" aria-pressed={panel === "sonido"} onClick={() => { ensureAudio(); setPanel(panel === "sonido" ? null : "sonido"); }}>Sonido</button>
          <button type="button" aria-pressed={panel === "sala"} onClick={() => setPanel(panel === "sala" ? null : "sala")}>Sala</button>
          <button type="button" aria-pressed={panel === "mundos"} onClick={() => setPanel(panel === "mundos" ? null : "mundos")}>Mundos</button>
          <button type="button" onClick={() => { setPanel(null); setDialogue(null); setMode("rodaje"); }}>Rodaje</button>
        </div>
        {stats && <div className="gm-where" aria-live="polite"><b>{stats.heading}</b><span>{stats.at}</span></div>}
        {saving !== "guardado" && <div className="gm-save" data-state={saving} role="status">{saving === "guardando" ? "Guardando…" : "No se ha podido guardar"}</div>}
        {problem && <div className="ws-state" role="status">{problem}</div>}
        {dialogue && <div className="gm-dialogue" role="status" key={dialogue.n}><b>{dialogue.name}</b><span>{dialogue.text}</span></div>}
        {notice && <div className="gm-notice" role="status" key={notice.n}>{notice.text}</div>}
        {near && mode === "jugar" && !dialogue && !notice && <div className="gm-near">Cerca: <b>{near.name}</b> · {thinking ? "pensando…" : listening ? "te escucho…" : "micro o texto para hablar"}{heard ? ` · «${heard}»` : ""}</div>}
        <span className="gm-prompt" aria-hidden="true">{prompt}</span>

        {panel === "misiones" && (
          <section className="gm-panel" aria-label="Misiones">
            <header><h2>Misiones, escapes y tesoros</h2><button type="button" onClick={() => setPanel(null)} aria-label="Cerrar">✕</button></header>
            {activeQuest ? (
              <div className="gm-quest-active">
                <b>{activeQuest.quest.title}</b>
                <p>Paso {activeQuest.index + 1} de {activeQuest.quest.steps.length}: {activeQuest.step.text}</p>
                {activeQuest.step.prompt && <p className="gm-riddle">{activeQuest.step.prompt}</p>}
                {(activeQuest.step.kind === "codigo" || activeQuest.step.kind === "pregunta") && (
                  <form onSubmit={(ev) => { ev.preventDefault(); const t = answer.trim(); if (!t) return; setAnswer(""); applyQuestEvent({ type: "answer", text: t }); }}>
                    <input value={answer} maxLength={60} aria-label="Respuesta" placeholder={activeQuest.step.kind === "codigo" ? "Escribe la clave" : "Escribe tu respuesta"} onChange={(ev) => setAnswer(ev.target.value)} />
                    <button type="submit">Probar</button>
                  </form>
                )}
                <button type="button" className="gm-soft" onClick={() => { setProgress(stopQuest(progress)); showNotice("Misión abandonada"); }}>Abandonar</button>
              </div>
            ) : <p className="gm-hint">Elige una misión. Las que termines se guardan en tu mundo.</p>}
            <ul className="gm-quests">
              {quests.map((q) => {
                const done = progress.done.includes(q.id);
                return (
                  <li key={q.id} data-done={done}>
                    <div><b>{q.title}</b><small>{q.kind === "tesoro" ? "Búsqueda del tesoro" : q.kind === "escape" ? "Escape" : "Misión"} · {q.steps.length} pasos{done ? " · hecha" : ""}</small><p>{q.intro}</p></div>
                    {!done && progress.active !== q.id && <button type="button" onClick={() => { setProgress(startQuest(progress, quests, q.id)); setAnswer(""); showNotice(`Misión empezada: ${q.title}`); }}>Empezar</button>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {panel === "sonido" && (
          <section className="gm-panel" aria-label="Sonido">
            <header><h2>Sonido y música</h2><button type="button" onClick={() => setPanel(null)} aria-label="Cerrar">✕</button></header>
            <div className="gm-volumes">
              {([["master", "Volumen general"], ["ambiente", "Ambiente y música"], ["efectos", "Efectos"], ["voz", "Voces de personajes"]] as const).map(([kind, label]) => (
                <label key={kind}><span>{label}</span><input type="range" min={0} max={1} step={0.05} value={soundUi[kind]} aria-label={label} onChange={(ev) => changeSound(kind, Number(ev.target.value))} /></label>
              ))}
            </div>
            <label className="gm-check"><input type="checkbox" checked={soundUi.intelligence} onChange={(ev) => toggleIntelligence(ev.target.checked)} /><span>Inteligencia sonora: cada objeto y cada bicho suena con lo que pasa</span></label>
            <label className="gm-field"><span>Música de ambiente</span>
              <select value={soundUi.ambient} aria-label="Música de ambiente" onChange={(ev) => chooseAmbient(ev.target.value as "auto" | AmbientId)}>
                <option value="auto">Según el sitio (prado, lago, bosque…)</option>
                {AMBIENT_THEMES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </select>
            </label>
            <div className="gm-upload">
              <label className="gm-soft">Subir música<input type="file" accept="audio/*" multiple hidden onChange={(ev) => void uploadTracks(ev.target.files)} /></label>
              {playingTrack && <button type="button" className="gm-soft" onClick={stopTrack}>Quitar la música</button>}
            </div>
            {tracks.length > 0 && <ul className="gm-tracks">{tracks.map((t) => (
              <li key={t.id}><span>{t.nombre}</span>
                <button type="button" aria-pressed={playingTrack === t.id} onClick={() => void playTrack(t)}>{playingTrack === t.id ? "Sonando" : "Poner"}</button>
                <button type="button" onClick={() => void removeTrack(t)} aria-label={`Borrar ${t.nombre}`}>Borrar</button>
              </li>
            ))}</ul>}
            <h3>Librería de efectos</h3>
            {libraryByCategory().map(({ categoria, sonidos }) => (
              <div key={categoria} className="gm-lib"><small>{categoria}</small><div>{sonidos.map((s) => <button key={s.id} type="button" title={s.descripcion} onClick={() => { ensureAudio(); audioRef.current?.play(s.id); showNotice(`${s.nombre}: ${s.descripcion}`); }}>{s.nombre}</button>)}</div></div>
            ))}
          </section>
        )}

        {panel === "sala" && (
          <section className="gm-panel" aria-label="Sala de dos jugadores">
            <header><h2>Jugar con tu compañero</h2><button type="button" onClick={() => setPanel(null)} aria-label="Cerrar">✕</button></header>
            <p className="gm-hint">Pon el mismo código en los dos aparatos. Veréis al otro moverse y os oiréis por los cascos. Los personajes con IA oyen al que habla con ellos y su respuesta la oís los dos.</p>
            <label className="gm-field"><span>Código de sala</span>
              <input value={roomUi.code} maxLength={8} aria-label="Código de sala" onChange={(ev) => setRoomUi((r) => ({ ...r, code: normalizeRoomCode(ev.target.value) }))} />
            </label>
            <div className="gm-row">
              {!roomUi.joined ? <button type="button" className="gm-main" onClick={() => void joinRoom()}>Entrar en la sala</button>
                : <button type="button" className="gm-soft" onClick={leaveRoom}>Salir de la sala</button>}
              {roomUi.joined && <button type="button" className="gm-soft" onClick={toggleMute}>{roomUi.muted ? "Micrófono apagado · activar" : "Silenciar mi micro"}</button>}
            </div>
            <p className="gm-status" data-state={roomUi.status}>{roomUi.text}{roomUi.joined ? peerHere ? " · Tu compañero está en la sala." : " · Esperando a tu compañero…" : ""}</p>
            <p className="gm-hint">Para hablar con un personaje, pulsa el micrófono rojo del juego y acércate a Luna, Nico o Vera.</p>
          </section>
        )}

        {panel === "mundos" && (
          <section className="gm-panel" aria-label="Tus mundos">
            <header><h2>Tus mundos</h2><button type="button" onClick={() => setPanel(null)} aria-label="Cerrar">✕</button></header>
            <label className="gm-field"><span>Nombre de este mundo</span>
              <input value={worldName} maxLength={40} aria-label="Nombre de este mundo" onChange={(ev) => { const v = ev.target.value; setWorldName(v); if (v.trim()) { dataRef.current.name = v.trim(); soonRef.current(); } }} />
            </label>
            <ul className="gm-worlds">{worldsList.map((w) => (
              <li key={w.id}><button type="button" aria-pressed={w.id === summary.id} disabled={w.id === summary.id} onClick={() => { void saveRef.current().then(() => onOpen?.(w.id)).catch(() => undefined); }}><b>{w.name}</b><small>{w.id === summary.id ? "Estás aquí" : w.mine ? "Tu mundo" : "Compartido"}</small></button></li>
            ))}</ul>
            <button type="button" className="gm-soft" onClick={() => { void saveRef.current().then(() => onCreate?.()).catch(() => undefined); }}>Crear otro mundo</button>
            <p className="gm-hint">Todos los mundos son el mismo gran mundo con la misma semilla: lo construido y las misiones se guardan en cada uno.</p>
          </section>
        )}

        {panel === "construir" && mode === "construir" && (
          <section className="gm-panel" aria-label="Construir">
            <header><h2>Construir aquí mismo</h2><button type="button" onClick={() => setPanel(null)} aria-label="Cerrar">✕</button></header>
            <p className="gm-hint">Lo que pones se queda delante de ti, en el mismo mundo donde juegas. Mueve al muñeco o gira la cámara para elegir el sitio.</p>
            <h3>Piezas</h3>
            <div className="gm-catalog">{BUILD_CATALOG.map((item) => <button key={item.id} type="button" title={item.descripcion} onClick={() => place(item.id)}>{item.name}</button>)}</div>
            <div className="gm-row">
              <button type="button" className="gm-soft" onClick={selectNearest}>Elegir lo más cercano</button>
              <button type="button" className="gm-soft" onClick={undoBuilt} disabled={!historyRef.current.length}>Deshacer</button>
            </div>
            {selected && <div className="gm-selected">
              <b>{selected.name}</b>
              <div className="gm-row">
                <button type="button" onClick={moveSelectedHere}>Traer aquí</button>
                <button type="button" onClick={() => editSelected({ ry: (selected.ry + 45) % 360 })}>Girar</button>
                <button type="button" onClick={() => editSelected({ s: selected.s >= 2 ? 0.75 : Math.min(2, selected.s + 0.25) })}>Tamaño ({selected.s}×)</button>
                <button type="button" onClick={removeSelected}>Quitar</button>
                {selected.kind === "personaje" && <button type="button" onClick={() => openEditor(selected)}>Personalizar</button>}
              </div>
            </div>}
            {dataRef.current.built.length > 0 && <details className="gm-built-list"><summary>Lo construido ({dataRef.current.built.length})</summary>
              <ul>{dataRef.current.built.slice(-30).reverse().map((p) => <li key={p.id}><button type="button" aria-pressed={p.id === selectedId} onClick={() => setSelectedId(p.id)}>{p.name}</button></li>)}</ul>
            </details>}
            <h3>Poner una misión en este sitio</h3>
            <div className="gm-quest-form">
              <input value={questTitle} maxLength={60} aria-label="Título de la misión" placeholder="Título (p. ej. El tesoro de papá)" onChange={(ev) => setQuestTitle(ev.target.value)} />
              <select value={questKind} aria-label="Tipo de misión" onChange={(ev) => setQuestKind(ev.target.value as "tesoro" | "escape" | "mision")}>
                <option value="tesoro">Búsqueda del tesoro</option><option value="escape">Escape</option><option value="mision">Misión</option>
              </select>
              <input value={questCode} maxLength={30} aria-label="Clave del cofre" placeholder="Clave para el cofre (opcional)" onChange={(ev) => setQuestCode(ev.target.value)} />
              <button type="button" className="gm-main" onClick={addQuest}>Poner misión aquí delante</button>
            </div>
          </section>
        )}

        {panel === "personaje" && editor && (
          <section className="gm-panel" aria-label="Personaje con IA">
            <header><h2>Personaje: {editor.name || "sin nombre"}</h2><button type="button" onClick={() => { setEditor(null); setPanel("construir"); }} aria-label="Cerrar">✕</button></header>
            <label className="gm-field"><span>Nombre</span><input value={editor.name} maxLength={40} onChange={(ev) => setEditor({ ...editor, name: ev.target.value })} /></label>
            <label className="gm-field"><span>Papel en el mundo</span><input value={editor.role} maxLength={40} onChange={(ev) => setEditor({ ...editor, role: ev.target.value })} /></label>
            <label className="gm-field"><span>Cómo es (personalidad)</span><textarea value={editor.personality} maxLength={400} rows={2} onChange={(ev) => setEditor({ ...editor, personality: ev.target.value })} /></label>
            <label className="gm-field"><span>Lo que sabe (su RAG)</span><textarea value={editor.knowledge} maxLength={1200} rows={3} onChange={(ev) => setEditor({ ...editor, knowledge: ev.target.value })} /></label>
            <fieldset className="gm-caps"><legend>Capacidades MCP</legend>
              {MCP_CAPABILITIES.map((c) => <label key={c.id} className="gm-check"><input type="checkbox" checked={editor.capabilities.includes(c.id)} onChange={(ev) => setEditor({ ...editor, capabilities: ev.target.checked ? [...new Set([...editor.capabilities, c.id])] : editor.capabilities.filter((x) => x !== c.id) })} /><span>{c.name}</span></label>)}
            </fieldset>
            <label className="gm-field"><span>Su voz</span>
              <select value={editor.voice} onChange={(ev) => setEditor({ ...editor, voice: ev.target.value })}>
                {voices.map((v) => <option key={v.id} value={v.id}>{v.nombre} ({v.tipo})</option>)}
                {!voices.some((v) => v.id === editor.voice) && <option value={editor.voice}>{editor.voice}</option>}
              </select>
            </label>
            <label className="gm-field"><span>Cerebro</span>
              <select value={editor.brain} onChange={(ev) => setEditor({ ...editor, brain: ev.target.value as "ia" | "script" })}>
                <option value="ia">IA: habla con el mastermind y su RAG</option>
                <option value="script">Sencillo: solo saludos y respuestas fijas</option>
              </select>
            </label>
            <div className="gm-row"><button type="button" className="gm-main" onClick={saveEditor}>Guardar personaje</button><button type="button" className="gm-soft" onClick={() => { setEditor(null); setPanel("construir"); }}>Cancelar</button></div>
          </section>
        )}
      </div>
      {!problem && mode === "rodaje" && engineRef.current && <Suspense fallback={null}><RodajePanel engine={engineRef.current} audio={audioRef} coop={coopRef} handle={stageRef} place={`${stats?.heading ?? "Prado"}, mundo de fantasía con lago, montañas y bosque`} listening={listening} onMic={() => void toggleMic()} onNotice={showNotice} onExit={() => setMode("jugar")} /></Suspense>}
      {!problem && mode !== "rodaje" && (mode === "jugar"
        ? <PlayControls talk exitLabel="Construir" onMove={(x, y) => engineRef.current?.move(x, y)} onExit={enterBuild} onUse={() => engineRef.current?.use()} onSay={(text) => void sendText(text)} onVoice={() => void toggleMic()} />
        : <PlayControls talk={false} exitLabel="Jugar" onMove={(x, y) => engineRef.current?.move(x, y)} onExit={leaveBuild} onUse={() => engineRef.current?.use()} onSay={() => undefined} onVoice={() => undefined} />)}
    </div>
  );
}
