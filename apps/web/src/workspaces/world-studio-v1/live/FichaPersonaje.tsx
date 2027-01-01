// La ficha de un personaje a pantalla completa: su voz con mandos, su historia, sus pistas, sus etapas y probarlo antes de jugar.
// GUION_V1 y VOZ_FX_V1 - trabaja sobre una copia; solo «Guardar» la lleva al juego.
import { txt } from "../../../i18n";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { MAX_ETAPAS, MAX_PISTAS, pistaQueToca, toca, type Cuando, type Etapa, type Hace, type Pista, type Suceso } from "../../../../../../packages/domain/src/guion";
import { ordenCuerpo } from "../../../../../../packages/domain/src/planes";
import { MandosVoz, type Receta } from "../../../voz-fx/MandosVoz";
import type { CharacterDraft } from "../contracts";
import { Chips, Segments } from "../parts";
import { capability, Mastermind, profileOf, type WorldCharacter } from "./characters";
import type { GameVoice, GameVoiceInfo } from "./voices";
import { characterModel, requestSpeech } from "./voices";

const PAGINAS = ["Voz", "Historia", "Pistas", "Etapas", "Probar"] as const;
export type Pagina = (typeof PAGINAS)[number];
const CUANDO: Record<Cuando, string> = { cerca: txt("Cuando estás a su lado"), hablar: txt("Cuando le hablas"), clave: txt("Cuando dices una palabra"), llegar: txt("Cuando llegáis al sitio"), recoger: txt("Cuando le traes algo") };
const HACE: Record<Hace, string> = { nada: txt("Solo habla"), sigue: txt("Te sigue"), espera: txt("Te espera"), lleva: txt("Te lleva a un sitio"), vuelve: txt("Vuelve a su sitio"), baila: txt("Baila"), saluda: txt("Saluda"), brilla: txt("Hace magia") };
/** Lo que se puede coger en el mundo. */
const COSAS = { flor: txt("Una flor"), concha: txt("Una concha"), seta: txt("Una seta"), junco: txt("Un junco") } as const;
export interface Persona { id: string; nombre: string; who: CharacterDraft; /** Solo se le cambia la voz: tú y Elia. */ soloVoz?: boolean; /** Con quién sale en la lista. */ grupo?: string; /** Es un agente de verdad: su forma de trabajar está en su ficha de la app. */ trabaja?: boolean }
type Campo = "personality" | "story" | "conflict" | "goals" | "knowledge" | "prompt";
interface Props {
  /** Abre la ficha de trabajo de un agente. */ onTrabajo?(id: string): void;
  gente: readonly Persona[]; elegido: string; pagina?: Pagina; voces: readonly GameVoiceInfo[]; mias: readonly Receta[]; onMias(m: Receta[]): void; sitios: readonly string[]; avance: Readonly<Record<string, number>>;
  sonido(): Promise<{ ctx: AudioContext; sale: AudioNode } | null>; hablador(): GameVoice | null; onGuarda(id: string, who: CharacterDraft): string; onEmpieza(id: string): void; onCierra(): void;
}
const nombreDe = (mapa: Record<string, string>, valor: string) => Object.keys(mapa).find((k) => mapa[k] === valor)!;

export default function FichaPersonaje({ gente, elegido, pagina: primera = "Voz", voces, mias, onMias, sitios, avance, sonido, hablador, onGuarda, onEmpieza, onCierra, onTrabajo }: Props) {
  const [id, setId] = useState(elegido), [pagina, setPagina] = useState<Pagina>(primera), [copias, setCopias] = useState<Record<string, CharacterDraft>>({}), [aviso, setAviso] = useState(""), [salir, setSalir] = useState(false);
  const p = gente.find((g) => g.id === id) ?? gente[0]!, who = copias[p.id] ?? p.who, sucias = Object.keys(copias), caja = useRef<HTMLDivElement>(null);
  /** Sobre lo último: una receta cambia la voz y los efectos en el mismo toque. */
  const cambia = (n: Partial<CharacterDraft>) => { setCopias((c) => ({ ...c, [p.id]: { ...(c[p.id] ?? p.who), ...n } })); setAviso(""); };
  const mente = (k: Campo, v: string) => cambia({ brain: { ...who.brain, [k]: v } });
  const paginas: readonly Pagina[] = p.soloVoz ? ["Voz"] : p.trabaja ? ["Voz", "Historia"] : PAGINAS, ahora: Pagina = paginas.includes(pagina) ? pagina : "Voz";
  const grupos = [...new Set(gente.map((g) => g.grupo).filter((g): g is string => Boolean(g)))], suyos = grupos.length > 1 ? gente.filter((g) => g.grupo === p.grupo) : gente;
  const cierra = () => { if (sucias.length && !salir) setSalir(true); else onCierra(); };
  const cierraRef = useRef(cierra); cierraRef.current = cierra;
  useEffect(() => { caja.current?.focus(); const t = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); cierraRef.current(); } }; const el = caja.current; el?.addEventListener("keydown", t); return () => el?.removeEventListener("keydown", t); }, []);
  const guarda = () => { let dicho = ""; for (const k of sucias) dicho = onGuarda(k, copias[k]!); setCopias({}); setSalir(false); setAviso(sucias.length > 1 ? txt("Guardado. Ya están así en el juego.") : dicho); };
  const etapas = who.etapas ?? [], pistas = who.pistas ?? [], ponE = (l: Etapa[]) => cambia({ etapas: l }), ponP = (l: Pista[]) => cambia({ pistas: l });
  const etapa = (i: number, c: Partial<Etapa>) => ponE(etapas.map((e, k) => (k === i ? { ...e, ...c } : e)));
  const mueve = (i: number, d: -1 | 1) => { const l = etapas.slice(), [e] = l.splice(i, 1); l.splice(i + d, 0, e!); ponE(l); };
  const area = (k: Campo, label: string, max: number, filas: number, hueco: string) => <label className="ws-field"><span>{label}</span><textarea rows={filas} maxLength={max} value={who.brain[k] ?? ""} placeholder={hueco} onChange={(ev) => mente(k, ev.target.value)} /></label>;
  return (
    <div ref={caja} className="fp" role="dialog" aria-modal="true" aria-label={txt("Diseñar personajes")} tabIndex={-1} onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} onKeyUp={(e) => e.stopPropagation()}>
      <header className="fp-cabeza"><div><h2>{p.id === "yo" ? txt("Tu voz") : who.name || p.nombre}</h2><p>{p.id === "yo" ? txt("Así te oye tu compañero en la sala") : p.soloVoz ? txt("Su voz en el juego") : who.role}</p></div><button type="button" className="ws-round" aria-label={txt("Cerrar")} onClick={cierra}><X size={22} /></button></header>
      <div className="fp-gente">{grupos.length > 1 && <select className="fp-grupo" aria-label={txt("De qué grupo")} value={p.grupo} onChange={(ev) => { const g = gente.find((x) => x.grupo === ev.target.value); if (g) { setId(g.id); setSalir(false); } }}>{grupos.map((g) => <option key={g}>{g}</option>)}</select>}<Chips label={txt("A quién diseñas")} options={suyos.map((g) => g.nombre)} value={p.nombre} onChange={(n) => { const g = gente.find((x) => x.nombre === n); if (g) { setId(g.id); setSalir(false); } }} /></div>
      {paginas.length > 1 && <div className="fp-paginas"><Segments label={txt("Qué diseñas")} options={paginas} value={ahora} onChange={setPagina} /></div>}
      <div className="fp-cuerpo" key={`${p.id}/${ahora}`}>
        {ahora === "Voz" && <MandosVoz fx={who.voz ?? {}} onFx={(voz) => cambia({ voz })} voces={voces} mias={mias} onMias={onMias} sonido={sonido} habla={requestSpeech}
          {...(p.id === "yo" ? {} : { voz: who.mcp?.voice ?? profileOf({ id: p.id, name: who.name, role: who.role, who, brain: "ia" }).voice, onVoz: (voice: string) => cambia({ mcp: { ...(who.mcp ?? { server: "gran-mundo", capabilities: [] }), voice } }) })}
          frase={p.id === "yo" ? "" : txt("Hola, soy {nombre}. ¿Te vienes conmigo a dar una vuelta por el lago?", { nombre: who.name })} />}
        {ahora === "Historia" && p.trabaja && <div className="fp-lista"><p className="fp-nota">{txt("Es tu")}{" "}{who.name}{" "}{txt("de siempre: en el juego contesta y trabaja con el mismo chat que en la app, y todo queda en su historial. Quién es y cómo se comporta se escribe en su ficha.")}</p><button type="button" className="ws-main-btn" onClick={() => onTrabajo?.(p.id)}>{txt("Abrir la ficha de")}{" "}{who.name}</button></div>}
        {ahora === "Historia" && !p.trabaja && <div className="fp-dos">
          <label className="ws-field"><span>{txt("Nombre")}</span><input value={who.name} maxLength={40} onChange={(ev) => cambia({ name: ev.target.value })} /></label>
          <label className="ws-field"><span>{txt("Papel en el juego")}</span><input value={who.role} maxLength={40} placeholder={txt("Camarero, vecina, guardián…")} onChange={(ev) => cambia({ role: ev.target.value })} /></label>
          {area("story", txt("Su historia"), 2000, 6, txt("De dónde viene, a quién conoce y qué le ha pasado"))}{area("conflict", txt("Su conflicto"), 600, 4, txt("Lo que le pesa, le da miedo o no se atreve a contar"))}{area("goals", txt("Qué quiere y por qué"), 600, 4, txt("Que encuentres el tesoro antes de la noche"))}{area("personality", txt("Cómo es"), 600, 3, txt("Curioso, despistado, muy amable…"))}{area("knowledge", txt("Qué sabe"), 2000, 5, txt("Los sitios, la gente y los secretos que conoce"))}{area("prompt", txt("Su prompt: cómo habla y cómo se comporta"), 2000, 5, txt("Frases cortas, con refranes, siempre de usted…"))}</div>}
        {ahora === "Pistas" && <div className="fp-lista">
          <p className="fp-nota">{txt("Las cuenta de una en una cuando le pides ayuda. Las que pongas para más adelante se las guarda hasta entonces.")}</p>
          {pistas.map((x, i) => <div key={i} className="fp-ficha"><div className="fp-num"><b>{txt("Pista")}{" "}{i + 1}</b><button type="button" className="ws-round" aria-label={txt("Borrar la pista {valor}", { valor: i + 1 })} onClick={() => ponP(pistas.filter((_, k) => k !== i))}><Trash2 size={18} /></button></div>
            <label className="ws-field"><span className="ws-sr">{txt("Pista")}{" "}{i + 1}</span><textarea rows={2} maxLength={240} value={x.texto} placeholder={txt("Mira debajo del muelle…")} onChange={(ev) => ponP(pistas.map((y, k) => (k === i ? { ...y, texto: ev.target.value } : y)))} /></label>
            {etapas.length > 0 && <div className="ws-field"><span>{txt("Desde cuándo")}</span><Chips label={txt("Desde cuándo cuenta la pista {valor}", { valor: i + 1 })} options={["Siempre", ...etapas.map((_, k) => txt("Tras la etapa {valor}", { valor: k + 1 }))]} value={x.desde ? txt("Tras la etapa {valor}", { valor: x.desde }) : "Siempre"} onChange={(n) => ponP(pistas.map((y, k) => (k === i ? { ...y, desde: n === "Siempre" ? 0 : Number(n.split(" ").at(-1)) } : y)))} /></div>}</div>)}
          <button type="button" className="ws-soft-btn" disabled={pistas.length >= MAX_PISTAS} onClick={() => ponP([...pistas, { texto: "", desde: 0 }])}><Plus size={18} />{txt("Añadir una pista")}</button></div>}
        {ahora === "Etapas" && <div className="fp-lista">
          <p className="fp-nota">{txt("Lo que pasa con él, paso a paso. Cada etapa espera a que ocurra algo; entonces habla, hace lo suyo y se prepara para la siguiente.")}</p>
          {etapas.map((e, i) => <div key={i} className="fp-ficha" data-va={avance[p.id] === i || (i === 0 && !avance[p.id]) || undefined}><div className="fp-num"><b>{txt("Etapa")}{" "}{i + 1}</b>
            <button type="button" className="ws-round" aria-label={txt("Subir la etapa {valor}", { valor: i + 1 })} disabled={i === 0} onClick={() => mueve(i, -1)}><ArrowUp size={18} /></button><button type="button" className="ws-round" aria-label={txt("Bajar la etapa {valor}", { valor: i + 1 })} disabled={i === etapas.length - 1} onClick={() => mueve(i, 1)}><ArrowDown size={18} /></button><button type="button" className="ws-round" aria-label={txt("Borrar la etapa {valor}", { valor: i + 1 })} onClick={() => ponE(etapas.filter((_, k) => k !== i))}><Trash2 size={18} /></button></div>
            <div className="ws-field"><span>{txt("Empieza")}</span><Chips label={txt("Cuándo empieza la etapa {valor}", { valor: i + 1 })} options={Object.values(CUANDO)} value={CUANDO[e.cuando]} onChange={(n) => { const cuando = nombreDe(CUANDO, n) as Cuando, { clave: _, ...resto } = e; ponE(etapas.map((y, k) => (k === i ? { ...resto, cuando, ...(cuando === "recoger" ? { clave: "flor" } : cuando === "clave" ? { clave: "" } : {}) } : y))); }} /></div>
            {e.cuando === "clave" && <label className="ws-field"><span>{txt("Qué palabra")}</span><input value={e.clave ?? ""} maxLength={60} placeholder={txt("luciérnaga")} onChange={(ev) => etapa(i, { clave: ev.target.value })} /></label>}
            {e.cuando === "recoger" && <div className="ws-field"><span>{txt("Qué le traes")}</span><Chips label={txt("Qué le traes")} options={Object.values(COSAS)} value={COSAS[e.clave as keyof typeof COSAS] ?? null} onChange={(n) => etapa(i, { clave: nombreDe(COSAS, n) })} /></div>}
            <label className="ws-field"><span>{txt("Qué dice")}</span><textarea rows={2} maxLength={300} value={e.dice} placeholder={txt("Si lo dejas vacío, lo dice a su manera")} onChange={(ev) => etapa(i, { dice: ev.target.value })} /></label>
            <div className="ws-field"><span>{txt("Qué hace")}</span><Chips label={txt("Qué hace en la etapa {valor}", { valor: i + 1 })} options={Object.values(HACE)} value={HACE[e.hace]} onChange={(n) => { const hace = nombreDe(HACE, n) as Hace, { sitio, ...resto } = e; ponE(etapas.map((y, k) => (k === i ? { ...resto, hace, ...(hace === "lleva" ? { sitio: sitio ?? sitios[0]! } : {}) } : y))); }} /></div>
            {e.hace === "lleva" && <div className="ws-field"><span>{txt("A dónde")}</span><Chips label={txt("A dónde te lleva")} options={sitios} value={e.sitio ?? null} onChange={(sitio) => etapa(i, { sitio })} /></div>}</div>)}
          <button type="button" className="ws-soft-btn" disabled={etapas.length >= MAX_ETAPAS} onClick={() => ponE([...etapas, { cuando: etapas.at(-1)?.hace === "lleva" ? "llegar" : etapas.length ? "hablar" : "cerca", dice: "", hace: "nada" }])}><Plus size={18} />{txt("Añadir una etapa")}</button>
          {(avance[p.id] ?? 0) > 0 && <button type="button" className="ws-soft-btn" onClick={() => { onEmpieza(p.id); setAviso(txt("En el juego empieza otra vez por la primera etapa.")); }}>{txt("Empezar otra vez en el juego")}</button>}</div>}
        {ahora === "Probar" && <Prueba who={who} id={p.id} hablador={hablador} />}
      </div>
      <footer className="fp-pie">{salir ? <><button type="button" className="ws-soft-btn" onClick={onCierra}>{txt("Salir sin guardar")}</button><button type="button" className="ws-main-btn" onClick={() => { guarda(); onCierra(); }}>{txt("Guardar y salir")}</button></>
        : <><span role="status">{aviso || (sucias.length ? txt("Hay cambios sin guardar") : "")}</span><button type="button" className="ws-main-btn" disabled={!sucias.length} onClick={guarda}>{txt("Guardar")}</button></>}</footer>
    </div>
  );
}

/** Hablar con él aquí mismo: contesta con su cerebro, su voz y su guion, sin tocar la partida. */
function Prueba({ who, id, hablador }: { who: CharacterDraft; id: string; hablador(): GameVoice | null }) {
  const [lineas, setLineas] = useState<{ quien: "tu" | "el" | "hace"; texto: string }[]>([]), [texto, setTexto] = useState(""), [piensa, setPiensa] = useState(false), [va, setVa] = useState(0), dadas = useRef(0), fin = useRef<HTMLDivElement>(null), vivo = useRef(true);
  const char = useMemo((): WorldCharacter => ({ id, name: who.name, role: who.role, x: 0, z: 0, who, brain: who.brain.kind === "script" && !who.mcp ? "script" : "ia", ...(who.mcp ? { mcp: who.mcp } : {}) }), [who, id]);
  const mm = useRef<Mastermind | null>(null), anota = (quien: "tu" | "el" | "hace", t: string) => { if (vivo.current) setLineas((l) => [...l.slice(-39), { quien, texto: t }]); };
  mm.current ??= new Mastermind({ playerName: txt("Jugador"), model: characterModel, onLine() {}, onAction() {} }); mm.current.setCharacters([char]);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; hablador()?.stop(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { fin.current?.scrollIntoView({ block: "nearest" }); }, [lineas]);
  const dice = (t: string) => { anota("el", t); void hablador()?.speak(t, profileOf(char).voice, {}, who.voz).catch(() => undefined); };
  const pasa = (s: Suceso): "nada" | "dicho" | "mudo" => { const e = who.etapas?.[va]; if (!toca(e, s) || !e) return "nada"; setVa(va + 1); anota("hace", txt("Etapa {valor} · {hace}{sitio}", { valor: va + 1, hace: HACE[e.hace], sitio: e.sitio && e.hace === "lleva" ? `: ${e.sitio}` : "" })); if (e.dice.trim()) { dice(e.dice.trim()); mm.current!.remember(id, { dice: "personaje", texto: e.dice.trim() }); return "dicho"; } return "mudo"; };
  const manda = async () => {
    const t = texto.trim(); if (!t || piensa) return; setTexto(""); anota("tu", t); if (pasa({ tipo: "hablar", texto: t }) === "dicho") return; setPiensa(true);
    try {
      const orden = ordenCuerpo(t), r = await mm.current!.say(id, t, txt("El jugador está a tu lado, de pruebas."), va); if (!r || !vivo.current) return; dice(r.decir);
      const cuerpo = orden ? { sigue: "seguir", quieta: "esperar", lleva: "llevar", vuelve: "volver" }[orden] : r.accion;
      if (r.accion === "pista") anota("hace", txt("Pista: {lleves}", { lleves: pistaQueToca(who.pistas, va, dadas.current++) ?? txt("la de la misión que lleves") }));
      else if (cuerpo) anota("hace", { seguir: txt("Se pone a seguirte"), esperar: txt("Se queda esperándote"), llevar: txt("Te lleva"), volver: txt("Se vuelve a su sitio") }[cuerpo] ?? capability(cuerpo)?.name ?? cuerpo);
    } finally { if (vivo.current) setPiensa(false); }
  };
  const e = who.etapas?.[va];
  return <div className="fp-prueba">
    <div className="fp-dichos" aria-live="polite">{lineas.length === 0 && <p className="fp-nota">{txt("Háblale como en el juego. Prueba «sígueme» o «dame una pista».")}</p>}{lineas.map((l, i) => <p key={i} data-quien={l.quien}>{l.texto}</p>)}{piensa && <p data-quien="hace">{txt("Pensando…")}</p>}<div ref={fin} /></div>
    {!!who.etapas?.length && <div className="fp-sucesos"><span>{e ? txt("Etapa {valor} de {length}. Empieza: {tolowercase}", { valor: va + 1, length: who.etapas.length, tolowercase: CUANDO[e.cuando].toLowerCase() }) : txt("Guion terminado")}</span>
      {e && e.cuando !== "hablar" && e.cuando !== "clave" && <button type="button" className="ws-soft-btn" onClick={() => pasa(e.cuando === "recoger" ? { tipo: "recoger", cosas: new Set([e.clave ?? ""]) } : { tipo: e.cuando as "cerca" | "llegar" })}>{txt("Ya ha pasado")}</button>}{va > 0 && <button type="button" className="ws-soft-btn" onClick={() => { setVa(0); setLineas([]); }}>{txt("Desde el principio")}</button>}</div>}
    <form className="fp-manda" onSubmit={(ev) => { ev.preventDefault(); void manda(); }}><label className="ws-field"><span className="ws-sr">{txt("Dile algo")}</span><input value={texto} maxLength={300} placeholder={txt("Dile algo a {name}", { name: who.name })} onChange={(ev) => setTexto(ev.target.value)} /></label><button type="submit" className="ws-soft-btn" disabled={!texto.trim() || piensa}>{txt("Decir")}</button></form>
  </div>;
}
