// CARTERA_VIVA_V1 - lo que hay dentro de un proyecto: de qué va, cómo está, sus notas y lo entregado.
import { useEffect, useState } from "react";
import { txt, local } from "../../i18n";
import { getProject, updateProject, type ProjectDetail, type ProjectStatus } from "../../api/projects";
import { useTalkTo } from "../../hooks/useTalkTo";
import { said } from "../piel-v1/Pedir";

const ESTADOS: readonly [ProjectStatus, string][] = [["active", txt("Activo")], ["paused", txt("En pausa")], ["completed", txt("Terminado")], ["archived", txt("Archivado")]];
const day = (iso: string) => (Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleDateString(local(), { dateStyle: "medium" }) : "");
/** `revision` cambia cuando el proyecto cambia: se vuelve a leer sin vaciar la ficha. */
export default function ProjectContent({ id, name, revision, onChanged, onLeave }: { id: string; name: string; revision: string; onChanged: () => void; onLeave: () => void }) {
  const [project, setProject] = useState<ProjectDetail | null>(null), [failed, setFailed] = useState(false), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const talk = useTalkTo("laia");
  useEffect(() => {
    let active = true; setFailed(false);
    getProject(id).then((p) => { if (active) setProject(p); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, revision]);
  if (!project) return failed ? <p className="pz-error" role="alert">{txt("No he podido abrir este proyecto.")}</p> : <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>;
  const move = async (status: ProjectStatus) => {
    setBusy(true); setBad("");
    try { const p = await updateProject(id, { status }, project.updatedAt); setProject({ ...project, ...p }); onChanged(); } catch (e) { setBad(said(e)); } finally { setBusy(false); }
  };
  const notes = project.blocks.filter((b) => b.text.trim()), done = [...project.artifacts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <>
    {project.description && <p>{project.description}</p>}
    <div className="pz-wrap" role="group" aria-label={txt("Cómo está")}>{ESTADOS.map(([s, label]) => <button key={s} type="button" className="pz-second" aria-pressed={project.status === s} disabled={busy} onClick={() => { if (s !== project.status) void move(s); }}>{label}</button>)}</div>
    {bad && <p className="pz-error" role="alert">{bad}</p>}
    {notes.length > 0 && <section className="cu-part"><h3>{txt("Notas y pasos")}</h3><ul>{notes.map((b) => <li key={b.id}>{b.type === "checklist" && <small>{b.checked ? txt("Hecho") : txt("Pendiente")}</small>}{b.text}</li>)}</ul></section>}
    {done.length > 0 && <section className="cu-part"><h3>{txt("Lo que ha entregado tu equipo")}</h3><ul>{done.map((a) => <li key={a.id}><small>{day(a.createdAt)}</small><b>{a.title}</b><br />{a.summary}</li>)}</ul></section>}
    {!notes.length && !done.length && <p className="pz-quiet">{txt("Todavía no hay notas ni entregas.")}</p>}
    {talk && <button type="button" className="pz-main" onClick={() => { onLeave(); talk(txt("Quiero avanzar en el proyecto «{nombre}». ", { nombre: name })); }}>{txt("Hablarlo con LAIA")}</button>}
  </>;
}
