// Entrada del juego: busca tu mundo, lo abre en el gran mundo y se encarga de crear, cambiar y borrar mundos.
//
// UN_SOLO_JUEGO_V1 - aquí ya no vive el estudio antiguo (la plaza pequeña de 100 × 100 m). O se abre el gran mundo, o se
// dice que no se ha podido y se ofrece reintentar. Construir y jugar pasan los dos en `GranMundo`.
import { txt } from "../../../i18n";
import { useAppBridge } from "../../../lib/app-bridge";
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { BIG_SEED, isBigDoc, toBigDoc, type BigDoc, type WorldSummary } from "../../../../../../packages/domain/src/world-doc";
import { SETTINGS } from "../defaults";
import "../world-studio.css";
import { loadCatalog, starterParts } from "./catalog";
import { group, type Part } from "./names";
import { DAD, person, SON } from "./doc";
import { soltarGiro } from "./girar";
import { apuntaUltimo, entraEnMundo, ultimoMundo } from "./entrada";
import Tumba from "./Tumba";
import { familyOf, worldsFor } from "./worlds";

const GranMundo = lazy(() => import("./GranMundo"));
/** Hay un solo mundo: el gran mundo por trozos. Cada partida guardada usa la misma semilla y reconstruye todo salvo lo que cambia. */
const makeBig = (name = txt("El gran mundo del lago")): BigDoc => ({ v: 2, name, seed: BIG_SEED, settings: { ...SETTINGS }, built: [], cut: [] });

export default function WorldStudio() {
  const bridge = useAppBridge();
  const [family] = useState(familyOf), [api] = useState(worldsFor);
  const [remote, setRemote] = useState<Part[]>([]), [list, setList] = useState<WorldSummary[]>([]);
  /** El mundo abierto: la pantalla entera es el gran mundo. */
  const [big, setBig] = useState<{ summary: WorldSummary; doc: BigDoc } | null>(null);
  const explorer = useMemo(() => person({ id: "yo", name: family.me, ...(family.dad ? DAD : SON) }), [family]);
  const catalog = useMemo(() => group([...starterParts(), ...remote]), [remote]);
  useEffect(() => { const stop = new AbortController(); loadCatalog(stop.signal).then(setRemote).catch(() => undefined); return () => stop.abort(); }, []);

  /** Todo mundo que se abre queda apuntado: la próxima vez se entra en ese. */
  const abre = useCallback((summary: WorldSummary, doc: BigDoc) => { apuntaUltimo(summary.id); setBig({ summary, doc }); }, []);
  // ENTRADA_V1 - si no se puede abrir el mundo se dice y se ofrece reintentar.
  const [fallo, setFallo] = useState<string | null>(null), [intento, setIntento] = useState(0);
  useEffect(() => {
    let alive = true; setFallo(null);
    entraEnMundo(api, ultimoMundo(), () => makeBig()).then((e) => { if (alive) { setList(e.list); abre(e.summary, e.doc); } }, (e: Error) => { if (alive) setFallo(e.message || txt("sin conexión")); });
    return () => { alive = false; };
  }, [api, abre, intento]);

  const openWorld = async (id: string) => {
    const { doc: found, ...rest } = await api.open(id);
    if (isBigDoc(found)) { abre(rest, found); return; }
    // Un mundo v1 se trae al gran mundo y se guarda ya como v2. Si no se puede guardar, se dice y se sigue donde se estaba.
    const next = toBigDoc(found), saved = await api.save(id, rest.version, next);
    setList((l) => l.map((x) => (x.id === id ? saved : x))); abre(saved, next);
  };
  const createBigWorld = async () => {
    const next = makeBig(list.length ? txt("El gran mundo {valor}", { valor: list.length + 1 }) : undefined), made = await api.create(next);
    setList((l) => [made, ...l.filter((w) => w.id !== made.id)]); abre(made, next);
  };
  const removeBig = async (id: string) => {
    await api.remove(id); const rest = list.filter((w) => w.id !== id); setList(rest);
    if (rest[0]) await openWorld(rest[0].id); else await createBigWorld();
  };

  // SOLO_TUMBADO_V1 - jugar y construir, en el móvil, solo tumbado.
  const salir = useCallback(() => { soltarGiro(); bridge?.go("apps"); }, [bridge]);

  if (big) return <><Suspense fallback={<div className="ws-state" role="status">{txt("Preparando el gran mundo…")}</div>}><GranMundo key={big.summary.id} summary={big.summary} doc={big.doc} who={explorer} worlds={list} catalog={catalog} onOpen={openWorld} onCreate={createBigWorld} onDelete={removeBig} /></Suspense><Tumba salir={salir} /></>;
  if (fallo !== null) return <div className="ws-root"><div className="ws-state ws-state--fallo" role="alert"><p>{txt("No he podido abrir tu mundo.")}<br />{txt("No se ha borrado nada.")}<small>{fallo}</small></p><button type="button" className="ws-main-btn" onClick={() => setIntento((n) => n + 1)}>{txt("Reintentar")}</button>{bridge && <button type="button" className="ws-exit" style={{ position: "static" }} onClick={() => bridge.go("apps")}>{txt("Volver")}</button>}</div></div>;
  return <div className="ws-root"><div className="ws-state" role="status">{txt("Preparando el mundo…")}</div></div>;
}
