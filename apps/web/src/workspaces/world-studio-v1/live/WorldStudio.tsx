// MUNDO_3D_V1 - une el estudio con el mundo de verdad: catálogo, motor, acciones de los botones y guardado.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BIG_SEED, isBigDoc, toBigDoc, type BigDoc, type WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import { startCall } from "../../../lib/call";
import { SETTINGS } from "../defaults";
import type { ActionResult, PersistenceState, World, WorldAction, WorldEntity, WorldRenderer } from "../contracts";
import WorldStudioWorkspace from "../WorldStudioWorkspace";
import personThumb from "../assets/personaje.webp";
import { loadCatalog, partOf, starterParts } from "./catalog";
import { group, type Part } from "./names";
import { DAD, freeSpot, GROUND, newId, PERSON, person, SON, starterWorld, WORLD_SIZE, WorldStore } from "./doc";
import type { Engine } from "./engine";
import { LiveContext, type Live } from "./live-context";
import { familyOf, worldsFor } from "./worlds";

const Loaded = lazy(() => import("./LiveRenderer").then((m) => ({ default: m.LiveRenderer })));
const GranMundo = lazy(() => import("./GranMundo"));
/** Hay un solo mundo: el gran mundo por trozos. Cada partida guardada usa la misma semilla y reconstruye todo salvo lo que cambia. */
const makeBig = (name = "El gran mundo del lago"): BigDoc => ({ v: 2, name, seed: BIG_SEED, settings: { ...SETTINGS }, built: [], cut: [] });
const Renderer: WorldRenderer = (props) => <Suspense fallback={<div className="ws-state" role="status">Preparando el mundo…</div>}><Loaded {...props} /></Suspense>;
/** Lo primero que se ve en el carrusel: con esto ya se hace un pueblo. */
const FIRST = ["Casa", "Árbol", "Coche", "Vecino", "Cabaña", "Castillo", "Bosque", "Farola", "Banco", "Calle", "Molino", "Mercado", "Edificio", "Montaña", "Roca", "Valla"];
const LAST = "agntia.mundo.ultimo", done = (message?: string, select?: string | null): ActionResult => ({ status: "hecha", ...(message ? { message } : {}), ...(select === undefined ? {} : { select }) });

export default function WorldStudio() {
  const [family] = useState(familyOf), [store] = useState(() => new WorldStore(starterWorld(family))), doc = useSyncExternalStore(store.subscribe, store.snapshot);
  const [api] = useState(worldsFor), engine = useRef<Engine | null>(null);
  const [remote, setRemote] = useState<Part[]>([]), [list, setList] = useState<WorldSummary[]>([]), [open, setOpen] = useState<WorldSummary | null>(null);
  const [saving, setSaving] = useState<PersistenceState>("guardado"), [state, setState] = useState<"cargando" | "listo" | "preview">("cargando"), [notice, setNotice] = useState<{ text: string; n: number } | null>(null), [driving, setDriving] = useState(false);
  /** El mundo abierto (versión 2): cuando hay uno abierto, la pantalla entera es el gran mundo. */
  const [big, setBig] = useState<{ summary: WorldSummary; doc: BigDoc } | null>(null);
  /** Hasta saber qué mundo toca no se enciende ningún motor: dos a la vez son demasiado para un móvil. */
  const [finding, setFinding] = useState(true);
  const explorer = useMemo(() => person({ id: "yo", name: family.me, ...(family.dad ? DAD : SON) }), [family]);
  const tellUser = useCallback((text: string) => setNotice((v) => ({ text, n: (v?.n ?? 0) + 1 })), []);
  const catalog = useMemo(() => group([...starterParts(), ...remote]), [remote]);
  const carousel = useMemo(() => FIRST.flatMap((name) => catalog.assets.find((a) => a.name === name) ?? []), [catalog]);

  useEffect(() => { const stop = new AbortController(); loadCatalog(stop.signal).then((parts) => { setRemote(parts); engine.current?.retry(); }).catch(() => undefined); return () => stop.abort(); }, []);

  // ───────── Guardar solo ─────────
  const current = useRef<WorldSummary | null>(null), saved = useRef(store.doc), busy = useRef<Promise<void> | null>(null), timer = useRef(0), conflict = useRef(false);
  const save = useCallback(async (): Promise<void> => {
    window.clearTimeout(timer.current); if (busy.current) await busy.current; if (store.doc === saved.current || conflict.current) return;
    const now = store.doc; setSaving("guardando");
    const work = (async () => {
      const next = current.current ? await api.save(current.current.id, current.current.version, now) : await api.create(now);
      current.current = next; saved.current = now; setOpen(next); setList((l) => [next, ...l.filter((w) => w.id !== next.id)]); try { localStorage.setItem(LAST, next.id); } catch { /* sin almacenamiento se abre el más reciente */ }
      setSaving(store.doc === now ? "guardado" : "pendiente");
    })();
    busy.current = work.catch(() => undefined).finally(() => { busy.current = null; }) as Promise<void>;
    try { await work; } catch (e) { setSaving("error"); if ((e as { status?: number }).status === 409) conflict.current = true; throw e; }
    if (store.doc !== now) timer.current = window.setTimeout(() => void save().catch(() => undefined), 1500);
  }, [api, store]);
  useEffect(() => store.subscribe(() => { if (store.doc === saved.current) return; setSaving("pendiente"); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => void save().catch((e: Error) => tellUser(e.message)), 1500); }), [store, save, tellUser]);
  useEffect(() => { const hide = () => { if (document.visibilityState === "hidden") void save().catch(() => undefined); }; document.addEventListener("visibilitychange", hide); return () => { document.removeEventListener("visibilitychange", hide); void save().catch(() => undefined); }; }, [save]);
  const show = useCallback((world: WorldSummary | null, next: typeof store.doc) => { current.current = world; conflict.current = false; saved.current = next; store.load(next); setOpen(world); setSaving("guardado"); if (world) try { localStorage.setItem(LAST, world.id); } catch { /* da igual */ } }, [store]);
  useEffect(() => {
    let alive = true;
    void (async () => {
      const all = await api.list(); if (!alive) return; setList(all); let last: string | null = null; try { last = localStorage.getItem(LAST); } catch { /* el más reciente */ }
      // Se abre siempre el gran mundo: el último que jugaste o el más reciente.
      const ordered = [...all].sort((a, b) => Number(b.id === last) - Number(a.id === last) || b.updatedAt.localeCompare(a.updatedAt));
      for (const w of ordered) {
        const { doc: found, ...rest } = await api.open(w.id); if (!alive) return;
        if (isBigDoc(found)) { if (store.doc === saved.current) setBig({ summary: rest, doc: found }); return; }
      }
      // Si solo hay mundos antiguos (v1), se trae el más reciente al gran mundo: así construir y jugar es el mismo mundo.
      for (const w of ordered) {
        const { doc: found } = await api.open(w.id); if (!alive) return;
        if (isBigDoc(found)) continue;
        const next = toBigDoc(found);
        try {
          const saved = await api.save(w.id, w.version, next); if (!alive) return;
          setList((l) => [saved, ...l.filter((x) => x.id !== saved.id)]); setBig({ summary: saved, doc: next }); return;
        } catch { /* si no se puede guardar, se crea un gran mundo nuevo */ }
      }
      // Todavía no hay gran mundo (primera vez): se crea uno y se abre.
      if (store.doc !== saved.current) return;
      const next = makeBig(), made = await api.create(next); if (!alive) return;
      setList((l) => [made, ...l.filter((w) => w.id !== made.id)]); setBig({ summary: made, doc: next });
    })().catch(() => { if (alive) tellUser("No he podido traer tus mundos. Puedes construir igual."); }).finally(() => { if (alive) setFinding(false); });
    return () => { alive = false; };
  }, [api, show, store, tellUser, family]);

  // ───────── Lo que ve el estudio ─────────
  const worlds: World[] = useMemo(() => { const here = { id: open?.id ?? "nuevo", name: doc.name, sceneId: "principal" }; return [here, ...list.filter((w) => w.id !== open?.id).map((w) => ({ id: w.id, name: w.mine ? w.name : `${w.name} · compartido`, sceneId: "principal" }))]; }, [list, open, doc.name]);
  const entities = useMemo((): WorldEntity[] => {
    const spot = (x: number, z: number) => ({ x: x / WORLD_SIZE + 0.5, y: z / WORLD_SIZE + 0.5, w: 0, h: 0 });
    return [{ id: GROUND, name: "Suelo", kind: "terreno", box: spot(0, 0), role: "Donde se apoya todo", ...(doc.ground.look ? { look: doc.ground.look } : {}) }, ...doc.pieces.map((p): WorldEntity => { const thumb = p.asset === PERSON ? personThumb : partOf(p.asset)?.thumb; return { id: p.id, name: p.who?.name || p.name, kind: p.kind, box: spot(p.x, p.z), ...(thumb ? { thumb } : {}), ...(p.look ? { look: p.look } : {}), ...(p.who ? { who: p.who, role: p.who.role } : {}) }; })];
  }, [doc.pieces, doc.ground.look, remote]); // eslint-disable-line react-hooks/exhaustive-deps

  const place = (assetId: string, variant?: string): ActionResult => {
    const part = catalog.pick(assetId, variant); if (!part) return { status: "error", message: "Esa pieza no está" };
    const here = engine.current?.center ?? { x: 0, z: 0 }, room = part.kind === "edificio" ? 9 : part.kind === "vehiculo" ? 4.5 : part.category === "Terrenos" ? 6 : 2.2, id = newId();
    const names = ["Mia", "Hugo", "Lola", "Teo", "Nora", "Dani", "Ada", "Izan"], hairs = ["Largo", "Flequillo", "Moño", "Rapado", "Despeinado"], tones = ["#2fa8a0", "#e5484d", "#f2c14b", "#3d8bea", "#c65bd1", "#5f9e3f"], n = store.doc.pieces.length;
    const who = part.id === PERSON ? person({ id, name: names[n % names.length]!, role: "Vecino", hair: hairs[n % 5]!, topColor: tones[n % 6]!, bottomColor: tones[(n + 2) % 6]!, brain: { ...person().brain, kind: "script" } }) : undefined;
    const made = store.add({ id, asset: part.id, name: who?.name ?? part.name, kind: part.kind, ...freeSpot(store, here.x, here.z, room), ry: 0, s: 1, ...(who ? { who } : {}) });
    return done(`${made.name}: arrástralo a su sitio`, made.id);
  };
  const openWorld = async (id: string) => {
    await save().catch(() => undefined);
    const { doc: found, ...rest } = await api.open(id);
    if (isBigDoc(found)) { setBig({ summary: rest, doc: found }); return; }
    // Un mundo v1 se trae al gran mundo y se guarda ya como v2: sus piezas se siguen construyendo donde juegas.
    const next = toBigDoc(found);
    try { const saved = await api.save(id, rest.version, next); setList((l) => l.map((x) => (x.id === id ? saved : x))); setBig({ summary: saved, doc: next }); }
    catch { show(rest, found); }
  };
  const removeBig = async (id: string) => {
    await api.remove(id); const rest = list.filter((w) => w.id !== id); setList(rest);
    if (rest[0]) await openWorld(rest[0].id); else await createBigWorld();
  };
  const createBigWorld = async () => {
    await save().catch(() => undefined);
    const next = makeBig(list.length ? `El gran mundo ${list.length + 1}` : undefined), made = await api.create(next);
    setList((l) => [made, ...l.filter((w) => w.id !== made.id)]); setBig({ summary: made, doc: next });
  };
  const act = async (a: WorldAction): Promise<ActionResult | void> => {
    switch (a.type) {
      case "entity.select": if (a.entityId !== GROUND) store.brush = null; return;
      case "entity.transform": store.brush = null; return done({ mover: "Arrastra la pieza para moverla", rotar: "Arrastra a los lados para girarla", escalar: "Arrastra arriba o abajo para cambiar su tamaño" }[a.tool]);
      case "entity.duplicate": { const p = store.piece(a.entityId); if (!p) return { status: "cancelada", message: "El suelo no se duplica" }; const id = newId(), made = store.add({ ...p, id, ...freeSpot(store, p.x + 2, p.z + 2, p.kind === "edificio" ? 9 : 2.5), ...(p.who ? { who: { ...p.who, id, brain: { ...p.who.brain, kind: p.who.brain.kind === "jugador" ? "script" as const : p.who.brain.kind } } } : {}) }); return done(`Otra copia de ${p.name}`, made.id); }
      case "entity.delete": { const p = store.piece(a.entityId); if (!p) return { status: "cancelada", message: "El suelo no se borra" }; if (p.who && store.doc.pieces.filter((x) => x.who).length === 1) return { status: "cancelada", message: "Deja al menos un personaje para poder jugar" }; store.remove(p.id); return done(`${p.name} eliminado. Puedes deshacerlo`, null); }
      case "entity.look": { const ids = new Set(a.entityIds); store.edit((d) => ({ ...d, ...(ids.has(GROUND) ? { ground: { ...d.ground, look: a.look } } : {}), pieces: d.pieces.map((p) => (!ids.has(p.id) ? p : p.who ? { ...p, who: { ...p.who, ...(a.look.color ? { topColor: a.look.color } : {}) } } : { ...p, look: a.look })) })); return done("Pintado"); }
      case "asset.place": return place(a.assetId, a.variant);
      case "terrain.edit": {
        if (a.tool === "fisica") { return { status: "cancelada", message: "Toca un coche y vuelve a pulsar" }; }
        const tool = ({ terreno: "terreno", relieve: "terreno", agua: "agua", "agua-suelo": "agua", caminos: "caminos", "caminos-suelo": "caminos" } as const)[a.tool as "agua"]; if (!tool) return;
        const again = store.brush?.tool === tool; store.brush = { tool, erase: again ? !store.brush!.erase : false };
        return done({ terreno: store.brush.erase ? "Arrastra para bajar el suelo" : "Arrastra para subir el suelo. Pulsa otra vez para bajarlo", agua: store.brush.erase ? "Arrastra para quitar agua" : "Arrastra para poner agua. Pulsa otra vez para quitarla", caminos: store.brush.erase ? "Arrastra para borrar el camino" : "Dibuja el camino con el dedo. Pulsa otra vez para borrar" }[tool]);
      }
      case "vehicle.speed": { const p = store.piece(a.entityId); if (p?.kind !== "vehiculo") return; const speed = ((p.speed ?? 1) + 1) % 3; store.update(p.id, { speed }); return done(["Va despacio", "Va normal", "¡Va muy rápido!"][speed]); }
      case "character.save": { const old = store.piece(a.character.id), who = person({ ...a.character, name: a.character.name.trim() || "Sin nombre" }), solo = (d: typeof store.doc) => (who.brain.kind !== "jugador" ? d : { ...d, pieces: d.pieces.map((p) => (p.who && p.id !== who.id && p.who.brain.kind === "jugador" ? { ...p, who: { ...p.who, brain: { ...p.who.brain, kind: "script" as const } } } : p)) });
        if (old) { store.edit((d) => solo({ ...d, pieces: d.pieces.map((p) => (p.id === old.id ? { ...p, name: who.name, who } : p)) })); return done(`${who.name} ya está cambiado`, old.id); }
        const here = engine.current?.center ?? { x: 0, z: 0 }, made = store.add({ id: who.id, asset: PERSON, name: who.name, kind: "personaje", ...freeSpot(store, here.x, here.z, 2.2), ry: 0, s: 1, who }); store.edit(solo, "x"); return done(`${who.name} ya está en el mundo`, made.id); }
      case "scene.settings": store.edit((d) => ({ ...d, settings: a.settings }), "ajustes"); return;
      case "world.open": if (a.worldId !== (open?.id ?? "nuevo")) { await openWorld(a.worldId); return done(`Estás en ${store.doc.name}`, null); } return;
      case "world.createOpen":
      case "world.create": { await save().catch(() => undefined); const next = makeBig(list.length ? `El gran mundo ${list.length + 1}` : undefined), made = await api.create(next); setList((l) => [made, ...l.filter((w) => w.id !== made.id)]); setBig({ summary: made, doc: next }); return done("Tu mundo está listo", null); }
      case "world.rename": store.edit((d) => (a.name.trim() ? { ...d, name: a.name.trim().slice(0, 40) } : d), "nombre"); return;
      case "world.delete": {
        if (!open) return;
        await api.remove(open.id); const rest = list.filter((w) => w.id !== open.id); setList(rest);
        for (const w of rest) { const { doc: found, ...r } = await api.open(w.id); if (isBigDoc(found)) { setBig({ summary: r, doc: found }); return done("Mundo borrado", null); } }
        const next = makeBig(), made = await api.create(next); setList((l) => [made, ...l.filter((x) => x.id !== made.id)]); setBig({ summary: made, doc: next }); return done("Mundo borrado", null);
      }
      case "world.save": conflict.current = false; await save(); return done("Guardado");
      case "world.share": { await save(); const w = current.current; if (!w) return { status: "cancelada", message: "Cambia algo antes de compartirlo" }; const next = await api.share(w.id, w.version, !w.shared); current.current = next; setOpen(next); setList((l) => l.map((x) => (x.id === next.id ? next : x))); return done(next.shared ? "Compartido: tu equipo lo ve en «Tus mundos»" : "Ya no se comparte"); }
      case "edit.undo": return store.undo() ? done("Deshecho") : { status: "cancelada", message: "No hay nada que deshacer" };
      case "player.move": store.push.x = a.x; store.push.y = a.y; return;
      case "player.interact": store.use += 1; return;
    }
  };
  const live = useMemo((): Live => ({ store, onReady: (e) => { engine.current = e; if (e) setState("listo"); }, onProblem: tellUser, onFail: () => setState("preview"), onDrive: setDriving }), [store, tellUser]);
  if (big) return <Suspense fallback={<div className="ws-state" role="status">Preparando el gran mundo…</div>}><GranMundo key={big.summary.id} summary={big.summary} doc={big.doc} who={explorer} worlds={list} catalog={catalog} onOpen={openWorld} onCreate={createBigWorld} onDelete={removeBig} /></Suspense>;
  if (finding) return <div className="ws-root"><div className="ws-state" role="status">Preparando el mundo…</div></div>;
  // Sin 3D en este aparato se queda la vista previa de siempre.
  if (state === "preview") return <WorldStudioWorkspace />;
  return <LiveContext.Provider value={live}><WorldStudioWorkspace live worlds={worlds} scene={{ id: "principal", entities }} assets={catalog.assets} carousel={carousel} settings={doc.settings} renderer={Renderer} rendererState="listo" persistence={saving} shared={open?.shared === true} canUndo={store.canUndo} notice={notice} driving={driving} onAction={act} onVoice={() => startCall("voice")} /></LiveContext.Provider>;
}
