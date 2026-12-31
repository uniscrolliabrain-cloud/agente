// GESTORIA_FICHAS_V1 - el repaso de la gestoría de cada aplicación. Solo aparece si la gestoría está unida a la empresa.
import { useEffect, useState } from "react";
import { txt } from "../../i18n";
import { ChevronRight, Landmark } from "lucide-react";
import { MODULOS, type ModuloId } from "@agente/domain/fichas";
import { askGestoria, readGestoria, type Repaso } from "../../api/fichas";
import { Hoja } from "../piel-v1/Piel";
import { said } from "../piel-v1/Pedir";
import { Aviso } from "./VistaPiezas";

export function Gestoria({ modulo }: { modulo: ModuloId }) {
  const [on, setOn] = useState(false), [open, setOpen] = useState(false), [data, setData] = useState<{ repasos: Repaso[]; nota: string } | null>(null), [bad, setBad] = useState("");
  useEffect(() => { const stop = new AbortController(); readGestoria(stop.signal).then((r) => { if (!stop.signal.aborted) setOn(r.unida && r.donde.includes(modulo)); }, () => undefined); return () => stop.abort(); }, [modulo]);
  const ask = () => { setOpen(true); setData(null); setBad(""); askGestoria(modulo).then(setData, (e) => setBad(said(e))); };
  if (!on) return null;
  return <>
    <button type="button" className="vi-gestoria" onClick={ask}><Landmark size={20} aria-hidden="true" /><span><b>{txt("Repaso de la gestoría")}</b><small>{txt("Mira")}{" "}{MODULOS[modulo].nombre.toLowerCase()} {" "}{txt("y te dice qué falta")}</small></span><ChevronRight size={20} aria-hidden="true" /></button>
    {open && <Hoja title={txt("Repaso de la gestoría")} onClose={() => setOpen(false)}>{bad && <p className="pz-error" role="alert">{bad}</p>}{!data && !bad && <p className="pz-quiet" role="status">{txt("Mirando tus fichas…")}</p>}
      {data?.repasos.map((r, i) => <section key={i} className="vi-repaso"><h3>{r.titulo}</h3>{r.nota && <p className="pz-quiet">{r.nota}</p>}{!r.nota && !r.lineas.length && <p className="pz-quiet">{txt("Nada que mirar.")}</p>}<ul>{r.lineas.map((l, j) => <li key={j}><span>{l.texto}</span>{l.valor && (l.mira ? <Aviso>{l.valor}</Aviso> : <b>{l.valor}</b>)}</li>)}</ul></section>)}
      {data && !data.repasos.length && <p className="pz-quiet">{txt("Aún no hay nada apuntado que repasar.")}</p>}{data && <p className="fi-note">{data.nota}</p>}</Hoja>}
  </>;
}
