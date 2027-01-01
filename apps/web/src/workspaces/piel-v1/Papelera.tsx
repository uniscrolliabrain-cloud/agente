// La ventana de la papelera de archivos: recuperar uno o borrarlo para siempre.
import { txt, local } from "../../i18n";
import { useEffect, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { borraArchivo, listaPapelera, recuperaArchivo, type Tirado } from "../../api/papelera";
import { Hoja } from "./Piel";
import { said } from "./Pedir";
import "./espacio.css";
import "./acciones.css";

export default function Papelera({ onClose, onCambio }: { onClose: () => void; onCambio: () => void }) {
  const [items, setItems] = useState<Tirado[] | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState(false), [segura, setSegura] = useState<Tirado | null>(null), [otra, setOtra] = useState(0);
  useEffect(() => {
    const stop = new AbortController(); setBad("");
    listaPapelera(stop.signal).then((r) => setItems(r.items), (e: unknown) => { if (!stop.signal.aborted) setBad(said(e) || txt("No he podido abrir la papelera.")); });
    return () => stop.abort();
  }, [otra]);
  const haz = async (t: Tirado, job: (id: string) => Promise<unknown>) => {
    if (busy) return; setBusy(true); setBad("");
    try { await job(t.id); setItems((l) => l?.filter((x) => x.id !== t.id) ?? null); setSegura(null); onCambio(); } catch (e) { setBad(said(e) || txt("No se ha podido hacer.")); } finally { setBusy(false); }
  };
  if (segura) return <Hoja title={txt("¿Borrar «{nombre}» para siempre?", { nombre: segura.nombre })} onClose={() => setSegura(null)}>
    <p className="pz-quiet">{txt("No se podrá recuperar.")}</p>{bad && <p className="pz-error" role="alert">{bad}</p>}
    <div className="pz-wrap"><button type="button" className="pz-second" data-danger disabled={busy} onClick={() => void haz(segura, borraArchivo)}>{busy ? txt("Un momento…") : txt("Borrar para siempre")}</button><button type="button" className="pz-second" onClick={() => setSegura(null)}>{txt("No, dejarlo")}</button></div>
  </Hoja>;
  return <Hoja title={txt("Papelera")} onClose={onClose}>
    {bad && <div><p className="pz-error" role="alert">{bad}</p>{!items && <button type="button" className="pz-second" onClick={() => setOtra(otra + 1)}>{txt("Probar otra vez")}</button>}</div>}
    {!items && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
    {items && !items.length && <p className="pz-quiet">{txt("La papelera está vacía.")}</p>}
    <div className="pa-lista">{items?.map((t) => <div key={t.id}><span><b>{t.nombre}</b><small>{txt("Borrado el")}{" "}{new Date(t.at).toLocaleDateString(local(), { day: "numeric", month: "long" })}</small></span>
      <button type="button" className="pz-round" disabled={busy} aria-label={txt("Recuperar {nombre}", { nombre: t.nombre })} onClick={() => void haz(t, recuperaArchivo)}><RotateCcw size={20} /></button>
      <button type="button" className="pz-round" data-danger disabled={busy} aria-label={txt("Borrar para siempre {nombre}", { nombre: t.nombre })} onClick={() => { setBad(""); setSegura(t); }}><Trash2 size={20} /></button></div>)}</div>
  </Hoja>;
}
