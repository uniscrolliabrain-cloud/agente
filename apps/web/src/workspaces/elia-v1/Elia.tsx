// ELIA_V1 - la charla con Elia, que vive en Agntia World. Lo que recuerda de ti se ve y se borra aquí.
import { Fragment, useEffect, useRef, useState } from "react";
import { txt, txtN } from "../../i18n";
import { BookHeart, Trash2 } from "lucide-react";
import { clearElia, dropElia, forgetEliaMemory, readElia, readEliaLessons, readEliaMemories, readEliaMotor, setEliaMotor, teachElia, tellElia, wakeElia, type Duda, type Leccion, type Linea, type Motores, type PorDentro, type Recuerdo } from "../../api/elia";
import type { AppView } from "../../components/SidebarV2";
import { lastScreen, useAppBridge } from "../../lib/app-bridge";
import { isSpaceConnected, SPACE_LABELS } from "../../lib/connected-spaces";
import { dayOf } from "../drive-v1/modelo";
import { Cabecera, Foto, Hoja, Pantalla } from "../piel-v1/Piel";
import { Pedir, said, useAsk } from "../piel-v1/Pedir";
import "../piel-v1/espacio.css";
import "./elia.css";

const IDEAS = [txt("¿Quién eres?"), txt("Cuéntame una historia"), txt("¿Qué es la vida para ti?"), txt("¿Cómo comparto un archivo?")];

/** Pantallas de paso: no hay nada que explicar en ellas. */
const DE_PASO: readonly AppView[] = ["today", "apps", "chat", "elia"];

export default function Elia() {
  const [from] = useState(lastScreen), aqui = DE_PASO.includes(from) ? undefined : SPACE_LABELS[from], [boss, setBoss] = useState(false), [outside, setOutside] = useState(false), [sheet, setSheet] = useState<"aprender" | "motor" | null>(null);
  const bridge = useAppBridge(), { busy, run, stop } = useAsk(), end = useRef<HTMLDivElement>(null);
  const [lineas, setLineas] = useState<Linea[] | null>(null), [awake, setAwake] = useState(true), [mine, setMine] = useState(""), [bad, setBad] = useState(""), [open, setOpen] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    readElia(c.signal).then((r) => { setLineas(r.lineas); setAwake(r.despierta); setBoss(r.dirige); setOutside(r.fuera); if (r.despierta) void wakeElia().catch(() => undefined); }, (e) => { if (!c.signal.aborted) { setLineas([]); setBad(said(e)); } });
    return () => c.abort();
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lineas, mine, bad]);
  const tell = (text: string) => { setMine(text); setBad(""); void run(async (signal) => { const r = await tellElia(text, aqui ? from : undefined, signal); setLineas((all) => [...(all ?? []), ...r.lineas]); setAwake(true); setMine(""); }, (m) => { setMine(""); setBad(m); }); };
  return (
    <Pantalla className="es-root el-root">
      <Cabecera title={txt("Elia")} eyebrow={awake ? outside ? txt("Piensa con un motor de fuera") : txt("Vive en Agntia World") : txt("Ahora está dormida")} onBack={() => bridge?.go(from === "chat" ? "apps" : from)} action={<button type="button" className="pz-round" aria-label={txt("Recuerdos")} title={txt("Recuerdos")} onClick={() => setOpen(true)}><BookHeart size={20} /></button>} />
      <div className="es-body el-talk" role="log" aria-label={txt("Charla con Elia")} aria-busy={busy}>
        {lineas && !lineas.length && !mine && <div className="el-first"><Foto name="Elia" size={76} /><p>{txt("Un día despertó en una isla con una pregunta flotando en el aire. Tiene quince años, conoce el programa y colecciona preguntas.")}</p><small>{txt("Es un personaje hecho con inteligencia artificial.")}</small></div>}
        {lineas?.map((l) => <Fragment key={l.id}><p className="el-line" data-de={l.de}><span className="el-who">{l.de === "elia" ? txt("Elia") : txt("Tú")}: </span>{l.texto}{l.va && SPACE_LABELS[l.va as AppView] && isSpaceConnected(l.va as AppView) && <button type="button" className="pz-second el-go" onClick={() => bridge?.go(l.va as AppView)}>{txt("Llévame a")}{" "}{SPACE_LABELS[l.va as AppView]}</button>}{boss && l.motor && <small className="el-motor">{l.motor.split("/")[1]}</small>}</p>{boss && l.mente && <Dentro m={l.mente} />}</Fragment>)}
        {mine && <p className="el-line" data-de="persona"><span className="el-who">{txt("Tú:")}{" "}</span>{mine}</p>}
        {busy && <p className="el-line el-wait" data-de="elia" role="status">{txt("Elia está pensando…")}</p>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        <div ref={end} className="el-end" />
      </div>
      <Pedir propia hint={txt("Habla con Elia")} busy={busy} onAsk={tell} onStop={() => { stop(); setMine(""); }} chips={aqui ? [txt("¿Qué hago en {sitio}?", { sitio: aqui }), ...(lineas?.length ? [] : IDEAS)] : lineas && !lineas.length ? IDEAS : []} />
      {sheet === "aprender" && <Aprender onClose={() => setSheet(null)} />}
      {sheet === "motor" && <Motor onClose={() => setSheet(null)} onChange={(m) => { setOutside(!m.startsWith("casa/")); setAwake(true); if (m.startsWith("casa/")) void wakeElia().catch(() => undefined); }} />}
      {open && <Recuerdos {...(boss ? { onBoss: (what: "aprender" | "motor") => { setOpen(false); setSheet(what); } } : {})} onClose={() => setOpen(false)} empty={!lineas?.length} onClear={() => { setLineas([]); setOpen(false); }} />}
    </Pantalla>
  );
}
const ACTO: Readonly<Record<string, string>> = { saludo: txt("que la saludan"), despedida: txt("una despedida"), silencio: txt("que no quieren hablar"), pena: txt("una pena"), alegria: txt("una alegría"), idea: txt("una idea"), duda: txt("una duda"), reto: txt("un reto"), correccion: txt("una corrección"), rendirse: txt("ganas de rendirse"), aburrido: txt("aburrimiento"), memoria: txt("que le piden un recuerdo"), mundo: txt("algo del mundo de fuera"), encargo: txt("un encargo"), ella: txt("que preguntan por ella"), gracias: txt("un gracias"), cuenta: txt("que le cuentan algo"), pregunta: txt("una pregunta") };
const MARCO: Readonly<Record<string, string>> = { first_principles: txt("qué se da por hecho"), perspectives: txt("cómo lo vería otro"), abstraction: txt("a qué se parece"), concretization: txt("un trocito que se pueda tocar"), contradiction: txt("lo que no casa"), drift: txt("adónde iba esto"), causal: txt("si una cosa trae la otra"), counterfactual: txt("qué pasa si cambio una cosa"), synthesis: txt("juntarlo todo"), strategy: txt("elegir un camino"), meta_review: txt("si lo sabe o se lo imagina"), feedback: txt("aceptar que la corrigen"), six_frame: txt("mirarlo por seis lados") };
const LADO: Readonly<Record<string, string>> = { explora: txt("explorar"), aplica: txt("hacer"), genera: txt("inventar"), comprueba: txt("comprobar"), expande: txt("agrandar"), protege: txt("cuidar") };
/** Lo que pasó por su cabeza antes de hablar. Solo lo ve quien dirige. */
function Dentro({ m }: { m: PorDentro }) {
  return (
    <details className="el-in"><summary>{txt("Por dentro")}</summary>
      <p>{txt("Ha notado")}{" "}{ACTO[m.acto] ?? m.acto}.{m.marco ? txt(" Lo ha mirado así: {marco}.", { marco: MARCO[m.marco] ?? m.marco }) : ""}{m.lado ? " " + txt("Tira hacia {lado}.", { lado: LADO[m.lado] ?? m.lado }) : ""}</p>
      {m.viene && <p>{txt("Le ha venido a la cabeza: «")}{m.viene}»</p>}
      {m.callo.length > 0 && <><p>{txt("Se ha callado:")}</p><ul>{m.callo.map((c, i) => <li key={i}>«{c.texto}»{c.pegas.length ? ` (${c.pegas.join(", ")})` : ""}</li>)}</ul></>}
    </details>
  );
}

function Recuerdos({ onClose, onClear, onBoss, empty }: { onBoss?: (what: "aprender" | "motor") => void; onClose: () => void; onClear: () => void; empty: boolean }) {
  const [all, setAll] = useState<Recuerdo[] | null>(null), [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  useEffect(() => { readEliaMemories().then((r) => setAll(r.recuerdos), (e) => setBad(said(e))); }, []);
  return (
    <Hoja title={txt("Lo que Elia recuerda")} onClose={onClose}>
      <p className="pz-quiet">{txt("Guarda lo que le cuentas de ti, con tus palabras. No se lo dice a nadie. Lo que borres, lo olvida. Si no sabe algo del programa, apunta la pregunta sin tu nombre.")}</p>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {all && !all.length && <p>{txt("Todavía nada.")}</p>}
      <div>{all?.map((r) => <div key={r.id} className="el-memory"><p>{r.texto}<small>{dayOf(r.at)}</small></p><button type="button" className="es-more" disabled={busy} aria-label={txt("Olvidar: {texto}", { texto: r.texto })} onClick={() => void run(async () => { await forgetEliaMemory(r.id); setAll((x) => x?.filter((y) => y.id !== r.id) ?? null); })}><Trash2 size={19} /></button></div>)}</div>
      {onBoss && <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => onBoss("aprender")}>{txt("Enseñar a Elia")}</button><button type="button" className="pz-second" onClick={() => onBoss("motor")}>{txt("Cambiar de motor")}</button></div>}
      {!empty && (sure ? <><p>{txt("Se borra toda la charla. Sus recuerdos de arriba se quedan hasta que los borres.")}</p><div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void run(async () => { await clearElia(); onClear(); })}>{txt("Sí, borrar la charla")}</button><button type="button" className="pz-second" onClick={() => setSure(false)}>{txt("No")}</button></div></>
        : <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => setSure(true)}>{txt("Borrar la charla")}</button></div>)}
    </Hoja>
  );
}
/** Quien dirige contesta lo que Elia no supo; desde entonces lo sabe para todos. */
function Aprender({ onClose }: { onClose: () => void }) {
  const [data, setData] = useState<{ dudas: Duda[]; lecciones: Leccion[] } | null>(null), [now, setNow] = useState<{ pregunta: string; respuesta: string; duda?: string } | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const run = async (job: () => Promise<unknown>) => { setBusy(true); setBad(""); try { await job(); setData(await readEliaLessons()); setNow(null); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  useEffect(() => { readEliaLessons().then(setData, (e) => setBad(said(e))); }, []);
  if (now) return (
    <Hoja title={txt("Enseñar a Elia")} onClose={() => setNow(null)}>
      <label className="pz-field"><span>{txt("Si le preguntan")}</span><input value={now.pregunta} maxLength={200} onChange={(e) => setNow({ ...now, pregunta: e.target.value })} /></label>
      <label className="pz-field"><span>{txt("Contesta")}</span><textarea rows={4} maxLength={600} value={now.respuesta} onChange={(e) => setNow({ ...now, respuesta: e.target.value })} /></label>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      <button type="button" className="pz-main" disabled={busy || now.pregunta.trim().length < 3 || now.respuesta.trim().length < 2} onClick={() => void run(() => teachElia(now.pregunta, now.respuesta, now.duda))}>{txt("Guardar")}</button>
    </Hoja>
  );
  const row = (que: "dudas" | "lecciones", x: Duda | Leccion, small: string, open: () => void) => <div key={x.id} className="el-memory"><button type="button" className="el-open" onClick={open}>{x.pregunta}<small>{small}</small></button><button type="button" className="es-more" disabled={busy} aria-label={txt("Quitar: {pregunta}", { pregunta: x.pregunta })} onClick={() => void run(() => dropElia(que, x.id))}><Trash2 size={19} /></button></div>;
  return (
    <Hoja title={txt("Enseñar a Elia")} onClose={onClose}>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {data && <><h3 className="el-part">{txt("No supo contestar")}</h3>{data.dudas.length ? <div>{data.dudas.map((d) => row("dudas", d, d.veces === 1 ? "1 vez" : txtN(d.veces, "{n} vez", "{n} veces"), () => setNow({ pregunta: d.pregunta, respuesta: "", duda: d.id })))}</div> : <p className="pz-quiet">{txt("Nada pendiente.")}</p>}
        {data.lecciones.length > 0 && <><h3 className="el-part">{txt("Ya se lo has enseñado")}</h3><div>{data.lecciones.map((l) => row("lecciones", l, l.respuesta, () => setNow({ pregunta: l.pregunta, respuesta: l.respuesta })))}</div></>}
        <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => setNow({ pregunta: "", respuesta: "" })}>{txt("Enseñarle otra cosa")}</button></div></>}
    </Hoja>
  );
}
/** Con qué piensa. Cambia para toda la empresa; ella, sus fichas y sus recuerdos son los mismos. */
function Motor({ onClose, onChange }: { onClose: () => void; onChange: (motor: string) => void }) {
  const [data, setData] = useState<Motores | null>(null), [other, setOther] = useState(""), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  useEffect(() => { readEliaMotor().then(setData, (e) => setBad(said(e))); }, []);
  const pick = async (id: string) => { setBusy(true); setBad(""); try { const next = await setEliaMotor(id); setData(next); setOther(""); onChange(next.motor); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  const one = (id: string, name: string) => <button key={id} type="button" className="pz-second" disabled={busy} aria-pressed={data?.motor === id} onClick={() => void pick(id)}>{name}</button>;
  const known = data && [...data.casa, ...data.fuera.map((m) => m.id)].includes(data.motor);
  return (
    <Hoja title={txt("El motor de Elia")} onClose={onClose}>
      <p className="pz-quiet">{txt("Elia es la misma con cualquiera: su forma de ser y sus recuerdos no cambian. Vale para toda la empresa.")}</p>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {data && <><h3 className="el-part">{txt("En tu servidor, gratis")}</h3><div className="pz-wrap">{data.casa.map((id) => one(id, id.split("/")[1]!.replace(/^./, (x) => x.toUpperCase())))}{!data.casa.length && <p className="pz-quiet">{txt("No contesta ahora mismo.")}</p>}</div>
        <h3 className="el-part">{txt("De fuera, gasta un poco en cada respuesta")}</h3>
        {data.fuera.length ? <><p className="pz-quiet">{txt("Lo que se le cuente sale de tu servidor hacia ese proveedor.")}</p><div className="pz-wrap">{data.fuera.map((m) => one(m.id, m.nombre))}{!known && one(data.motor, data.motor)}</div>
          <label className="pz-field"><span>{txt("Otro de OpenRouter")}</span><input value={other} maxLength={120} placeholder={txt("autor/modelo")} autoCapitalize="none" autoCorrect="off" onChange={(e) => setOther(e.target.value.trim())} /></label>
          {other && <button type="button" className="pz-main" disabled={busy || !/^[^/\s]+\/[^/\s]+$/.test(other)} onClick={() => void pick(other)}>{txt("Usar este")}</button>}</> : <p className="pz-quiet">{txt("Falta la llave de OpenRouter.")}</p>}</>}
    </Hoja>
  );
}
