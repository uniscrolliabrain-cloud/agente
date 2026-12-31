// DAMASK_DRIVE_V1 - las versiones guardadas de un archivo: encenderlas, verlas y volver a una.
import { useCallback, useEffect, useState } from "react";
import { txt } from "../../i18n";
import { History, RotateCcw } from "lucide-react";
import { guardaVersiones, versionesDe, vuelveAVersion, type DriveItem, type VersionesArchivo } from "../../api/espacio";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { dayOf, sizeOf } from "./modelo";

export default function Versiones({ item, onClose, onCambio }: { item: DriveItem; onClose: () => void; onCambio: () => void }) {
  const [v, setV] = useState<VersionesArchivo | null>(null), [bad, setBad] = useState(""), [busy, setBusy] = useState(false);
  const lee = useCallback((signal?: AbortSignal) => versionesDe(item.id, signal).then((x) => { if (!signal?.aborted) setV(x); }, (e: unknown) => { if (!signal?.aborted) setBad(said(e)); }), [item.id]);
  useEffect(() => { const c = new AbortController(); void lee(c.signal); return () => c.abort(); }, [lee]);
  // Si falla a medias no se repite solo: se vuelve a leer cómo ha quedado.
  const haz = async (job: () => Promise<unknown>) => { setBusy(true); setBad(""); try { await job(); onCambio(); } catch (e) { setBad(said(e)); } await lee(); setBusy(false); };
  return <Hoja title={txt("Versiones de {nombre}", { nombre: item.name })} onClose={onClose}>
    {bad && <p className="pz-error" role="alert">{bad}</p>}{!v && !bad && <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>}
    {v && !v.activo && <><p className="pz-quiet">{txt("Todavía no se guardan sus versiones. Al encenderlo se guarda la de ahora y cada cambio que venga.")}</p><button type="button" className="pz-second" disabled={busy} onClick={() => void haz(() => guardaVersiones(item.id, true))}><History size={18} aria-hidden="true" />{busy ? txt("Guardando…") : txt("Guardar sus versiones")}</button></>}
    {v?.activo && <><div className="es-menu">{v.versiones.map((x) => <button key={x.id} type="button" disabled={busy || x.is_current} onClick={() => void haz(() => vuelveAVersion(item.id, x.id))}>{x.is_current ? <History size={20} /> : <RotateCcw size={20} />}{txt("Versión")}{" "}{x.version_num}{x.is_current ? txt("(la de ahora)") : txt(". Volver a ella")}<small className="pz-quiet">{dayOf(x.created_at)} · {sizeOf(x.size)}</small></button>)}</div><button type="button" className="pz-second" disabled={busy} onClick={() => void haz(() => guardaVersiones(item.id, false))}>{txt("Dejar de guardar versiones")}</button></>}
  </Hoja>;
}
