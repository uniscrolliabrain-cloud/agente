// ELIA_V1 - la charla con Elia, que vive en Agntia World. Lo que recuerda de ti se ve y se borra aquí.
import { useEffect, useRef, useState } from "react";
import { BookHeart, Trash2 } from "lucide-react";
import { clearElia, forgetEliaMemory, readElia, readEliaMemories, tellElia, wakeElia, type Linea, type Recuerdo } from "../../api/elia";
import { useAppBridge } from "../../lib/app-bridge";
import { dayOf } from "../drive-v1/modelo";
import { Cabecera, Foto, Hoja, Pantalla } from "../piel-v1/Piel";
import { Pedir, said, useAsk } from "../piel-v1/Pedir";
import "../piel-v1/espacio.css";
import "./elia.css";

const IDEAS = ["¿Quién eres?", "Cuéntame una historia", "¿Qué es la vida para ti?", "¿Cómo comparto un archivo?"];

export default function Elia() {
  const bridge = useAppBridge(), { busy, run, stop } = useAsk(), end = useRef<HTMLDivElement>(null);
  const [lineas, setLineas] = useState<Linea[] | null>(null), [awake, setAwake] = useState(true), [mine, setMine] = useState(""), [bad, setBad] = useState(""), [open, setOpen] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    readElia(c.signal).then((r) => { setLineas(r.lineas); setAwake(r.despierta); if (r.despierta) void wakeElia().catch(() => undefined); }, (e) => { if (!c.signal.aborted) { setLineas([]); setBad(said(e)); } });
    return () => c.abort();
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lineas, mine, bad]);
  const tell = (text: string) => { setMine(text); setBad(""); void run(async (signal) => { const r = await tellElia(text, signal); setLineas((all) => [...(all ?? []), ...r.lineas]); setAwake(true); setMine(""); }, (m) => { setMine(""); setBad(m); }); };
  return (
    <Pantalla className="es-root el-root">
      <Cabecera title="Elia" eyebrow={awake ? "Vive en Agntia World" : "Ahora está dormida"} onBack={() => bridge?.go("apps")} action={<button type="button" className="pz-round" aria-label="Recuerdos" title="Recuerdos" onClick={() => setOpen(true)}><BookHeart size={20} /></button>} />
      <div className="es-body el-talk" role="log" aria-label="Charla con Elia" aria-busy={busy}>
        {lineas && !lineas.length && !mine && <div className="el-first"><Foto name="Elia" size={76} /><p>Un día despertó en una isla con una pregunta flotando en el aire. Tiene quince años, conoce el programa y colecciona preguntas.</p><small>Es un personaje hecho con inteligencia artificial.</small></div>}
        {lineas?.map((l) => <p key={l.id} className="el-line" data-de={l.de}><span className="el-who">{l.de === "elia" ? "Elia" : "Tú"}: </span>{l.texto}</p>)}
        {mine && <p className="el-line" data-de="persona"><span className="el-who">Tú: </span>{mine}</p>}
        {busy && <p className="el-line el-wait" data-de="elia" role="status">Elia está pensando…</p>}
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        <div ref={end} className="el-end" />
      </div>
      <Pedir hint="Habla con Elia" busy={busy} onAsk={tell} onStop={() => { stop(); setMine(""); }} chips={lineas && !lineas.length ? IDEAS : []} />
      {open && <Recuerdos onClose={() => setOpen(false)} empty={!lineas?.length} onClear={() => { setLineas([]); setOpen(false); }} />}
    </Pantalla>
  );
}
function Recuerdos({ onClose, onClear, empty }: { onClose: () => void; onClear: () => void; empty: boolean }) {
  const [all, setAll] = useState<Recuerdo[] | null>(null), [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const run = async (job: () => Promise<void>) => { setBusy(true); setBad(""); try { await job(); } catch (e) { setBad(said(e)); } finally { setBusy(false); } };
  useEffect(() => { readEliaMemories().then((r) => setAll(r.recuerdos), (e) => setBad(said(e))); }, []);
  return (
    <Hoja title="Lo que Elia recuerda" onClose={onClose}>
      <p className="pz-quiet">Guarda lo que le cuentas de ti, con tus palabras. No se lo dice a nadie. Lo que borres, lo olvida.</p>
      {bad && <p className="pz-error" role="alert">{bad}</p>}
      {all && !all.length && <p>Todavía nada.</p>}
      <div>{all?.map((r) => <div key={r.id} className="el-memory"><p>{r.texto}<small>{dayOf(r.at)}</small></p><button type="button" className="es-more" disabled={busy} aria-label={`Olvidar: ${r.texto}`} onClick={() => void run(async () => { await forgetEliaMemory(r.id); setAll((x) => x?.filter((y) => y.id !== r.id) ?? null); })}><Trash2 size={19} /></button></div>)}</div>
      {!empty && (sure ? <><p>Se borra toda la charla. Sus recuerdos de arriba se quedan hasta que los borres.</p><div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void run(async () => { await clearElia(); onClear(); })}>Sí, borrar la charla</button><button type="button" className="pz-second" onClick={() => setSure(false)}>No</button></div></>
        : <div className="pz-wrap"><button type="button" className="pz-second" onClick={() => setSure(true)}>Borrar la charla</button></div>)}
    </Hoja>
  );
}
