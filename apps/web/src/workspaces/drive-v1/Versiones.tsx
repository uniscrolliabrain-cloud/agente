// DAMASK_DRIVE_V2 - las versiones guardadas de un archivo: encenderlas, subir una nueva, verlas y volver a una.
import { useCallback, useEffect, useRef, useState } from "react";
import { txt, txtN } from "../../i18n";
import { History, RotateCcw, Upload } from "lucide-react";
import { guardaVersiones, uploadToDrive, versionesDe, vuelveAVersion, type DriveItem, type VersionesArchivo } from "../../api/espacio";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { dayOf, sizeOf, valeComoVersion } from "./modelo";

export default function Versiones({ item, onClose, onCambio }: { item: DriveItem; onClose: () => void; onCambio: () => void }) {
  const [v, setV] = useState<VersionesArchivo | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState(false), [part, setPart] = useState<number | null>(null), pick = useRef<HTMLInputElement>(null);
  const lee = useCallback((signal?: AbortSignal) => versionesDe(item.id, signal).then((x) => { if (!signal?.aborted) setV(x); }, (e: unknown) => { if (!signal?.aborted) setBad(said(e)); }), [item.id]);
  useEffect(() => { const c = new AbortController(); void lee(c.signal); return () => c.abort(); }, [lee]);
  // Si falla a medias no se repite solo: se vuelve a leer cómo ha quedado.
  const haz = async (job: () => Promise<unknown>) => { setBusy(true); setBad(""); try { await job(); onCambio(); } catch (e) { setBad(said(e)); } setPart(null); await lee(); setBusy(false); };
  const sube = (file: File) => {
    const no = valeComoVersion(item.name, file); if (no) { setBad(no); return; }
    void haz(async () => {
      // Primero se guarda la de ahora: subir una versión nunca borra la anterior.
      if (!v?.activo) await guardaVersiones(item.id, true);
      setPart(0); await uploadToDrive(file, item.name, { carpeta: item.parent, reemplaza: item.id, onProgress: setPart });
    });
  };
  const fin = /\.[^.]+$/.exec(item.name)?.[0];
  return <Hoja title={txt("Versiones de {nombre}", { nombre: item.name })} onClose={onClose}>
    {bad && <p className="pz-error" role="alert">{bad}</p>}{!v && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
    {v && !v.activo && <p className="pz-quiet">{v.versiones.length ? txt("Ahora mismo no se guardan versiones. Las de antes siguen aquí si lo vuelves a encender.") : txt("Todavía no se guardan sus versiones. Al encenderlo se guarda la de ahora y cada cambio que venga.")}</p>}
    {v?.activo && <div className="es-menu">{v.versiones.map((x) => <button key={x.id} type="button" disabled={busy || x.is_current} onClick={() => void haz(() => vuelveAVersion(item.id, x.id))}>{x.is_current ? <History size={20} /> : <RotateCcw size={20} />}{txt("Versión")}{" "}{x.version_num}{x.is_current ? " " + txt("(la de ahora)") : txt(". Volver a ella")}<small className="pz-quiet">{dayOf(x.created_at)} · {sizeOf(x.size)}</small></button>)}</div>}
    {v && v.esperando > 0 && <p className="pz-quiet" role="status">{txtN(v.esperando, "Hay {n} versión esperando para guardarse. No se ha perdido", "Hay {n} versiones esperando para guardarse. No se han perdido")}{": "}{txt("se guardará sola en cuanto se pueda.")}</p>}
    {part !== null && <div className="es-bar" role="progressbar" aria-label={txt("Subiendo la versión nueva")} aria-valuenow={Math.round(part * 100)}><i style={{ width: `${Math.max(3, part * 100)}%` }} /></div>}
    {v && <button type="button" className="pz-main" disabled={busy} onClick={() => pick.current?.click()}><Upload size={19} aria-hidden="true" />{part !== null ? txt("Subiendo…") : txt("Subir una versión nueva")}</button>}
    {v && !v.activo && <button type="button" className="pz-second" disabled={busy} onClick={() => void haz(() => guardaVersiones(item.id, true))}><History size={18} aria-hidden="true" />{busy ? txt("Guardando…") : txt("Guardar sus versiones")}</button>}
    {v?.activo && <button type="button" className="pz-second" disabled={busy} onClick={() => void haz(() => guardaVersiones(item.id, false))}>{txt("Dejar de guardar versiones")}</button>}
    <input ref={pick} type="file" hidden accept={fin} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) sube(f); }} />
  </Hoja>;
}
