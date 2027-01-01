// Los mandos de una voz: recetas de partida, sliders por grupos y cómo oírlo mientras se mueven. VOZ_FX_V1
import { txt } from "../i18n";
import { useEffect, useRef, useState } from "react";
import { Headphones, Mic, Play, RotateCcw, Square } from "lucide-react";
import { completa, ESCALAS, limpia, resume, VOCES_HECHAS, type Escala, type Mando, type VozFxGuardado } from "../../../../packages/domain/src/voz-fx";
import { Chips, Segments, Slider, Toggle } from "../workspaces/world-studio-v1/parts";
import { entero, Escucha, type Fuente } from "./escucha";

const GRUPOS = ["Voz", "Afinar", "Color", "Espacio"] as const;
type Grupo = (typeof GRUPOS)[number];
const NOTAS = [txt("Do", undefined, "nota"), txt("Do#", undefined, "nota"), txt("Re", undefined, "nota"), txt("Re#", undefined, "nota"), txt("Mi", undefined, "nota"), txt("Fa", undefined, "nota"), txt("Fa#", undefined, "nota"), txt("Sol", undefined, "nota"), txt("Sol#", undefined, "nota"), txt("La", undefined, "nota"), txt("La#", undefined, "nota"), txt("Si", undefined, "nota")] as const;
const ESCALA: Record<Escala, string> = { mayor: txt("Alegre"), menor: txt("Triste"), todas: txt("Cualquier nota") };
const SLIDERS: Record<Grupo, [Mando, string, string][]> = {
  Voz: [["tono", txt("Tono: grave o agudo"), ""], ["cuerpo", txt("Tamaño: gigante o diminuto"), ""], ["grave", txt("Graves"), ""], ["brillo", txt("Brillo"), ""]],
  Afinar: [["afinar", txt("Autotune"), "%"], ["robot", txt("Voz de una sola nota"), "%"]],
  Color: [["rasgado", txt("Rasgado"), "%"], ["metal", txt("Metálico"), "%"], ["radio", txt("Radio vieja"), "%"], ["temblor", txt("Temblor"), "%"]],
  Espacio: [["coro", txt("Coro"), "%"], ["eco", txt("Eco"), "%"], ["cueva", txt("Cueva"), "%"]],
};
const TOPE: Partial<Record<Mando, [number, number]>> = { tono: [-12, 12], cuerpo: [-100, 100], grave: [-100, 100], brillo: [-100, 100] };
export interface Receta { nombre: string; voz?: string | undefined; fx: VozFxGuardado }
interface Props {
  fx: VozFxGuardado; onFx(fx: VozFxGuardado): void; /** Sin voz base es tu propia voz. */ voz?: string | undefined; onVoz?(id: string): void; voces: readonly { id: string; nombre: string }[];
  mias: readonly Receta[]; onMias(m: Receta[]): void; sonido(): Promise<{ ctx: AudioContext; sale: AudioNode } | null>; habla(voz: string, texto: string, s: AbortSignal): Promise<ReadableStream<Uint8Array> | null>; frase: string;
}

export function MandosVoz({ fx, onFx, voz, onVoz, voces, mias, onMias, sonido, habla, frase }: Props) {
  const [grupo, setGrupo] = useState<Grupo>("Voz"), [texto, setTexto] = useState(frase), [bucle, setBucle] = useState(true), [suena, setSuena] = useState<Fuente | "grabando" | null>(null), [carga, setCarga] = useState(false), [aviso, setAviso] = useState(""), [nombre, setNombre] = useState(""), [cascos, setCascos] = useState(false);
  const oye = useRef<Escucha | null>(null), hechas = useRef(new Map<string, AudioBuffer>()), corte = useRef<AbortController | null>(null), onda = useRef<HTMLCanvasElement>(null), vivo = useRef(true), fxRef = useRef(fx); fxRef.current = fx;
  const todo = completa(fx), pon = (cambio: Partial<typeof todo>) => { const n = resume({ ...todo, ...cambio }); onFx(n); };
  useEffect(() => { oye.current?.pon(fx); }, [fx]);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; corte.current?.abort(); oye.current?.cierra(); oye.current = null; }; }, []);
  const abre = async (): Promise<Escucha> => {
    if (oye.current) return oye.current; const s = await sonido(); if (!s) throw new Error(txt("Este navegador no deja usar el sonido."));
    if (!vivo.current) throw new Error("cerrado");
    return oye.current ??= new Escucha(s.ctx, s.sale, fxRef.current, (x) => { if (vivo.current) setSuena(x); });
  };
  const hace = (que: () => Promise<void>) => { setAviso(""); void que().catch((e) => { if (!vivo.current) return; setCarga(false); setSuena(null); setAviso(e instanceof Error ? e.message : txt("No ha podido sonar.")); }); };
  const dice = (cual = voz) => hace(async () => {
    const t = texto.trim(); if (!t || !cual) return; const e = await abre(), clave = `${cual}|${t}`; let b = hechas.current.get(clave);
    if (!b) {
      corte.current?.abort(); const c = corte.current = new AbortController(); setCarga(true);
      const s = await habla(cual, t, c.signal), nuevo = s && await entero(e.mide.context, s).catch(() => null); if (c.signal.aborted || !vivo.current) return; setCarga(false);
      if (!nuevo) throw new Error(txt("Las voces del servidor no responden ahora. Puedes probar los efectos con tu voz."));
      b = nuevo; if (hechas.current.size > 11) hechas.current.clear(); hechas.current.set(clave, b);
    }
    await e.suena(b, bucle);
  });
  // La onda de lo que suena, ya con los efectos.
  useEffect(() => {
    if (!suena || suena === "grabando") return; let raf = 0; const datos = new Uint8Array(1024);
    const pinta = () => { const c = onda.current, m = oye.current?.mide, g = c?.getContext("2d"); if (c && m && g) { const w = c.width = c.clientWidth * 2, h = c.height = c.clientHeight * 2; m.getByteTimeDomainData(datos); g.clearRect(0, 0, w, h); g.lineCap = "round"; g.lineWidth = 5; g.strokeStyle = getComputedStyle(c).color; g.beginPath(); const n = 56; for (let i = 0; i < n; i += 1) { let p = 0; for (let k = 0; k < 18; k += 1) p = Math.max(p, Math.abs(datos[i * 18 + k]! - 128) / 128); const x = (i + 0.5) * w / n, y = Math.max(2, p * h * 0.48); g.moveTo(x, h / 2 - y); g.lineTo(x, h / 2 + y); } g.stroke(); } raf = requestAnimationFrame(pinta); };
    pinta(); return () => cancelAnimationFrame(raf);
  }, [suena]);
  const receta = (r: { voz?: string | undefined; fx: VozFxGuardado }) => { onFx(r.fx); if (r.voz && onVoz && r.voz !== voz && voces.some((v) => v.id === r.voz)) { onVoz(r.voz); if (suena === "frase") dice(r.voz); } };
  const igual = (r: { fx: VozFxGuardado }) => JSON.stringify(completa(r.fx)) === JSON.stringify(todo), elegida = VOCES_HECHAS.find((r) => igual(r) && (!voz || r.voz === voz || limpia(todo)))?.nombre ?? null;
  const unMando = ([k, label, unit]: [Mando, string, string]) => <Slider key={k} label={label} value={todo[k]} min={TOPE[k]?.[0] ?? 0} max={TOPE[k]?.[1] ?? 100} unit={unit} onChange={(v) => pon({ [k]: v })} />;
  return (
    <div className="fp-voz">
      <div className="fp-oir">
        <div className="fp-onda" data-on={suena !== null || undefined}><canvas ref={onda} aria-hidden="true" /><span role="status">{carga ? txt("Preparando la voz…") : suena === "grabando" ? txt("Grabando… habla ahora") : suena === "directo" ? txt("Te oyes en directo") : suena ? txt("Mueve los mandos: lo oyes cambiar") : voz ? txt("Dale a escuchar y mueve los mandos") : txt("Grábate y mueve los mandos")}</span></div>
        {voz && <label className="ws-field"><span>{txt("Qué dice")}</span><textarea rows={2} maxLength={240} value={texto} onChange={(ev) => setTexto(ev.target.value)} /></label>}
        <div className="fp-botones">
          {voz && <button type="button" className="ws-soft-btn" disabled={carga} onClick={() => (suena === "frase" ? oye.current?.para() : dice())}>{suena === "frase" ? <Square size={18} /> : <Play size={18} />}{suena === "frase" ? txt("Parar") : txt("Escuchar")}</button>}
          <button type="button" className="ws-soft-btn" onClick={() => { if (suena === "directo") oye.current?.para(); else if (!cascos) setCascos(true); else hace(async () => (await abre()).directo()); }}>{suena === "directo" ? <Square size={18} /> : <Headphones size={18} />}{suena === "directo" ? txt("Parar") : txt("Tu voz en directo")}</button>
          <button type="button" className="ws-soft-btn" onClick={() => { if (suena === "grabando") oye.current?.finGraba(); else if (suena === "grabado") oye.current?.para(); else hace(async () => (await abre()).graba()); }}>{suena === "grabando" || suena === "grabado" ? <Square size={18} /> : <Mic size={18} />}{suena === "grabando" ? txt("Ya está") : suena === "grabado" ? txt("Parar") : txt("Grábate")}</button>
        </div>
        {cascos && suena !== "directo" && <div className="fp-aviso" role="alert"><span>{txt("Ponte cascos: con el altavoz, el micro se oye a sí mismo y pita.")}</span><button type="button" onClick={() => { setCascos(true); hace(async () => (await abre()).directo()); }}>{txt("Los llevo puestos")}</button></div>}
        {aviso && <p className="fp-aviso" role="alert">{aviso}</p>}
        <Toggle label={txt("Repetir sin parar")} value={bucle} onChange={(v) => { setBucle(v); oye.current?.bucle(v); }} />
      </div>
      <div className="fp-mandos">
        <div className="ws-field"><span>{txt("Empieza por una hecha")}</span><Chips label={txt("Voces hechas")} options={VOCES_HECHAS.map((r) => r.nombre)} value={elegida} onChange={(n) => receta(VOCES_HECHAS.find((r) => r.nombre === n)!)} /></div>
        {mias.length > 0 && <div className="ws-field"><span>{txt("Las tuyas")}</span><Chips label={txt("Mis voces")} options={mias.map((r) => r.nombre)} value={mias.find(igual)?.nombre ?? null} onChange={(n) => receta(mias.find((r) => r.nombre === n)!)} /></div>}
        {voz && onVoz && <div className="ws-field"><span>{txt("Voz de partida")}</span><Chips label={txt("Voz de partida")} options={voces.map((v) => v.nombre)} value={voces.find((v) => v.id === voz)?.nombre ?? null} onChange={(n) => { const v = voces.find((x) => x.nombre === n); if (v) { onVoz(v.id); if (suena === "frase") dice(v.id); } }} /></div>}
        <Segments label={txt("Grupo de mandos")} options={GRUPOS} value={grupo} onChange={setGrupo} />
        {SLIDERS[grupo].map(unMando)}
        {grupo === "Afinar" && (todo.afinar > 0 || todo.robot > 0) && <><div className="ws-field"><span>{todo.robot > 0 ? txt("Qué nota") : txt("Nota de la canción")}</span><Chips label={txt("Nota")} options={NOTAS} value={NOTAS[todo.nota]!} onChange={(n) => pon({ nota: NOTAS.indexOf(n) })} /></div>
          {todo.robot === 0 && <div className="ws-field"><span>{txt("Cómo suena")}</span><Chips label={txt("Escala")} options={ESCALAS.map((e) => ESCALA[e])} value={ESCALA[todo.escala]} onChange={(n) => pon({ escala: ESCALAS.find((e) => ESCALA[e] === n)! })} /></div>}</>}
        <button type="button" className="ws-soft-btn" disabled={limpia(todo)} onClick={() => onFx({})}><RotateCcw size={18} />{txt("Quitar todos los efectos")}</button>
        <form className="fp-mia" onSubmit={(ev) => { ev.preventDefault(); const n = nombre.trim().slice(0, 30); if (!n) return; onMias([...mias.filter((m) => m.nombre !== n), { nombre: n, ...(voz ? { voz } : {}), fx }].slice(-40)); setNombre(""); }}>
          <label className="ws-field"><span>{txt("Guárdala para otros")}</span><input value={nombre} maxLength={30} placeholder={txt("Ponle nombre")} onChange={(ev) => setNombre(ev.target.value)} /></label><button type="submit" className="ws-soft-btn" disabled={!nombre.trim()}>{txt("Guardar en las tuyas")}</button>
        </form>
      </div>
    </div>
  );
}
