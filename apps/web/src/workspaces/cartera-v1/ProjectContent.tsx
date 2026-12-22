// CARTERA_VIVA_V1 - lo que hay dentro de un proyecto: su descripción, sus notas y lo entregado.
import { useEffect, useState } from "react";
import { getProject, type ProjectDetail } from "../../api/projects";
import { useTalkTo } from "../../hooks/useTalkTo";

export default function ProjectContent({ id, name }: { id: string; name: string }) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const talk = useTalkTo("laia");
  useEffect(() => {
    let active = true;
    setProject(null); setFailed(false);
    getProject(id).then((p) => { if (active) setProject(p); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id]);
  const notes = project?.blocks.filter((b) => b.text.trim()) ?? [];
  return <>
    {failed ? <p role="alert">No se ha podido abrir su contenido.</p> : !project ? <p role="status">Abriendo su contenido…</p> : <>
      {project.description && <p>{project.description}</p>}
      {notes.length > 0 && <><h3>Notas</h3><ul>{notes.map((b) => <li key={b.id}>{b.type === "checklist" ? `${b.checked ? "Hecho" : "Pendiente"}: ` : ""}{b.text}</li>)}</ul></>}
      {project.artifacts.length > 0 && <><h3>Entregado</h3><ul>{project.artifacts.map((a) => <li key={a.id}><strong>{a.title}</strong> {a.summary}</li>)}</ul></>}
      {!project.description && !notes.length && !project.artifacts.length && <p>Este proyecto todavía está vacío.</p>}
    </>}
    {talk && <button type="button" onClick={() => talk(`Quiero avanzar en el proyecto «${name}». `)}>Hablarlo con LAIA</button>}
  </>;
}
