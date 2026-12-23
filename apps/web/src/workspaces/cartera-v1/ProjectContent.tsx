// CARTERA_VIVA_V1 - lo que hay dentro de un proyecto, repartido en sus pestañas.
import { useEffect, useState } from "react";
import { getProject, type ProjectDetail } from "../../api/projects";
import { useTalkTo } from "../../hooks/useTalkTo";

const day = (iso: string) => (Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleDateString("es-ES", { dateStyle: "medium" }) : "");
/** `revision` cambia cuando el proyecto cambia: se vuelve a leer sin vaciar la ficha. */
export default function ProjectContent({ id, name, revision, part }: { id: string; name: string; revision: string; part: string }) {
  const [loaded, setLoaded] = useState<ProjectDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const talk = useTalkTo("laia");
  useEffect(() => {
    let active = true;
    setFailed(false);
    getProject(id).then((p) => { if (active) setLoaded(p); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id, revision]);
  const project = loaded?.id === id ? loaded : null;
  if (!project) return failed ? <p role="alert">No se ha podido abrir su contenido.</p> : <p role="status">Abriendo su contenido…</p>;
  const notes = project.blocks.filter((b) => b.text.trim());
  if (part === "Desarrollo") return notes.length
    ? <ul>{notes.map((b) => <li key={b.id}>{b.type === "checklist" ? `${b.checked ? "Hecho" : "Pendiente"}: ` : ""}{b.text}</li>)}</ul>
    : <p>Todavía no hay notas ni pasos en este proyecto.</p>;
  if (part === "Actividad") return project.artifacts.length
    ? <ul>{[...project.artifacts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => <li key={a.id}><strong>{a.title}</strong> · {day(a.createdAt)}<br />{a.summary}</li>)}</ul>
    : <p>Todavía no se ha entregado nada en este proyecto.</p>;
  if (part === "Galería") return <p>Todavía no hay imágenes en este proyecto.</p>;
  return <>
    <p>{project.description || "Este proyecto todavía no tiene descripción."}</p>
    {talk && <button type="button" onClick={() => talk(`Quiero avanzar en el proyecto «${name}». `)}>Hablarlo con LAIA</button>}
  </>;
}
