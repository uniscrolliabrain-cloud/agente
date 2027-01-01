// La ventana de la papelera de archivos: recuperar uno o borrarlo para siempre.
import { useEffect, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { borraArchivo, listaPapelera, recuperaArchivo, vaciarPapelera, type Tirado } from "../../api/papelera";
import { Hoja } from "./Piel";
import { said } from "./Pedir";
import "./espacio.css";
import "./acciones.css";

export default function Papelera({ onClose, onCambio }: { onClose: () => void; onCambio: () => void }) {
  const [items, setItems] = useState<Tirado[] | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState(false), [segura, setSegura] = useState<Tirado | null>(null), [vaciar, setVaciar] = useState(false), [otra, setOtra] = useState(0);
  useEffect(() => {
    const stop = new AbortController(); setBad("");
    listaPapelera(stop.signal).then((r) => setItems(r.items), (e: unknown) => { if (!stop.signal.aborted) setBad(said(e) || "No he podido abrir la papelera."); });
    return () => stop.abort();
  }, [otra]);
  const haz = async (t: Tirado, job: (id: string) => Promise<unknown>) => {
    if (busy) return; setBusy(true); setBad("");
    try { await job(t.id); setItems((l) => l?.filter((x) => x.id !== t.id) ?? null); setSegura(null); onCambio(); } catch (e) { setBad(said(e) || "No se ha podido hacer."); } finally { setBusy(false); }
  };
  const vacia = async () => {
    if (busy) return; setBusy(true); setBad("");
    try { await vaciarPapelera(); setItems([]); setVaciar(false); onCambio(); } catch (e) { setBad(said(e) || "No se ha podido vaciar la papelera."); } finally { setBusy(false); }
  };
  if (vaciar) return <Hoja title="¿Vaciar la papelera?" onClose={() => setVaciar(false)}>
    <p className="pz-quiet">Se borrará para siempre {items?.length === 1 ? "el archivo que hay" : `los ${items?.length ?? 0} archivos que hay`} en ella. No se podrá recuperar.</p>{bad && <p className="pz-error" role="alert">{bad}</p>}
    <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void vacia()}>{busy ? "Un momento…" : "Vaciar la papelera"}</button><button type="button" className="pz-second" onClick={() => setVaciar(false)}>No, dejarlo</button></div>
  </Hoja>;
  if (segura) return <Hoja title={`¿Borrar «${segura.nombre}» para siempre?`} onClose={() => setSegura(null)}>
    <p className="pz-quiet">No se podrá recuperar.</p>{bad && <p className="pz-error" role="alert">{bad}</p>}
    <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void haz(segura, borraArchivo)}>{busy ? "Un momento…" : "Borrar para siempre"}</button><button type="button" className="pz-second" onClick={() => setSegura(null)}>No, dejarlo</button></div>
  </Hoja>;
  return <Hoja title="Papelera" onClose={onClose}>
    {bad && <div><p className="pz-error" role="alert">{bad}</p>{!items && <button type="button" className="pz-second" onClick={() => setOtra(otra + 1)}>Probar otra vez</button>}</div>}
    {!items && !bad && <p className="pz-quiet" role="status">Abriendo…</p>}
    {items && !items.length && <p className="pz-quiet">La papelera está vacía.</p>}
    <div className="pa-lista">{items?.map((t) => <div key={t.id}><span><b>{t.nombre}</b><small>Borrado el {new Date(t.at).toLocaleDateString("es-ES", { day: "numeric", month: "long" })}</small></span>
      <button type="button" className="pz-round" disabled={busy} aria-label={`Recuperar ${t.nombre}`} onClick={() => void haz(t, recuperaArchivo)}><RotateCcw size={20} /></button>
      <button type="button" className="pz-round" data-danger disabled={busy} aria-label={`Borrar para siempre ${t.nombre}`} onClick={() => { setBad(""); setSegura(t); }}><Trash2 size={20} /></button></div>)}</div>
    {items && items.length > 0 && <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => { setBad(""); setVaciar(true); }}>Vaciar la papelera</button></div>}
  </Hoja>;
}
