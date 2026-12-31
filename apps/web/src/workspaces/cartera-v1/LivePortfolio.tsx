// PROYECTOS_V2 - los proyectos de la empresa y las oportunidades guardadas.
import { useEffect, useRef, useState } from "react";
import { txt, txtDato, local } from "../../i18n";
import { FolderKanban, Plus, Search } from "lucide-react";
import { ApiError, apiFetch, captureSession } from "../../api/client";
import { createProject, deleteProject } from "../../api/projects";
import Acciones from "../piel-v1/Acciones";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useAppBridge } from "../../lib/app-bridge";
import { matchingProjects, projectPortfolio, projectStatus, searchDirectory } from "../../product/company/directory";
import { Cabecera, Hoja, Pantalla } from "../piel-v1/Piel";
import { validatePortfolioPage, type PortfolioCursor, type PortfolioProject } from "./live-portfolio-model";
import LeadShelf from "./LeadShelf";
import ProjectContent from "./ProjectContent";
import "../piel-v1/espacio.css";
import "../piel-v1/cuadros.css";

type Parte = "marcha" | "terminados" | "oportunidades";
const PARTES: readonly [Parte, string][] = [["marcha", txt("En marcha")], ["terminados", txt("Terminados")], ["oportunidades", txt("Oportunidades")]];
const ended = (p: PortfolioProject) => p.status === "completed" || p.status === "archived";
const when = (at: string) => Number.isFinite(Date.parse(at)) ? new Date(at).toLocaleDateString(local(), { dateStyle: "medium" }) : "";

export default function LivePortfolio() {
  const bridge = useAppBridge(), [session] = useState(captureSession), [rows, setRows] = useState<PortfolioProject[]>([]), [cursor, setCursor] = useState<PortfolioCursor | null>(null);
  const [request, setRequest] = useState<{ cursor: PortfolioCursor | null; revision: number; quiet?: boolean }>({ cursor: null, revision: 0 }), paged = useRef(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"), [error, setError] = useState("");
  const [parte, setParte] = useState<Parte>("marcha"), [query, setQuery] = useState(""), [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string | null>(bridge?.target?.view === "projects" ? bridge.target.id : null);
  useEffect(() => {
    const controller = new AbortController(); if (!request.quiet) setState("loading");
    if (!session.session?.tenantId || !session.isCurrent()) { setState("error"); setError(txt("No he podido confirmar tu empresa.")); return; }
    const tenant = session.session.tenantId, suffix = request.cursor ? "?" + new URLSearchParams(request.cursor).toString() : "";
    void apiFetch<unknown>("/api/portfolio/projects" + suffix, { signal: controller.signal }).then((raw) => {
      const page = validatePortfolioPage(raw, tenant); if (controller.signal.aborted || !session.isCurrent()) return;
      const more = paged.current = Boolean(request.cursor) || (paged.current && Boolean(request.quiet));
      setRows((old) => more ? [...new Map([...old, ...page.items].map((p) => [p.id, p])).values()] : page.items); if (!request.quiet || !more) setCursor(page.nextCursor); setState("ready");
    }).catch((e) => {
      const denied = e instanceof ApiError && e.status === 403;
      if (controller.signal.aborted || !session.isCurrent() || (request.quiet && !denied)) return;
      setRows([]); setSelected(null); setCursor(null); setState("error"); setError(denied ? txt("No tienes permiso para ver los proyectos.") : txt("Ahora mismo no puedo leer los proyectos."));
    });
    return () => controller.abort();
  }, [request, session]);
  const refresh = (quiet: boolean) => setRequest((old) => ({ cursor: null, revision: old.revision + 1, quiet }));
  useLiveRefresh(() => { if (state === "ready") refresh(true); });
  if (!session.isCurrent()) return null;

  const directory = rows.map(projectPortfolio), found = new Set(searchDirectory(directory, query, "project").map((p) => p.ref.id));
  const part = rows.filter((p) => ended(p) === (parte === "terminados")), shown = part.filter((p) => found.has(p.id)), detail = rows.find((p) => p.id === selected);
  const row = (p: { id: string; name: string }, line: string) => (
    <div className="es-row" key={p.id}><button type="button" onClick={() => setSelected(p.id)}><span className="es-icon"><FolderKanban size={20} /></span><span><b className="cu-two">{p.name}</b>{line && <small>{line}</small>}</span></button></div>
  );
  return (
    <Pantalla className="es-root">
      <Cabecera title={txt("Proyectos")} star onBack={() => bridge?.go("apps")} action={null} />
      <nav className="es-tabs" aria-label={txt("Qué ver")}>{PARTES.map(([id, name]) => <button key={id} type="button" aria-current={parte === id ? "page" : undefined} onClick={() => setParte(id)}>{name}</button>)}</nav>
      <div className="es-body">
        {(parte === "oportunidades" || rows.length > 0) && <label className="es-search"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={parte === "oportunidades" ? txt("Buscar oportunidades") : txt("Buscar proyectos")} aria-label={txt("Buscar")} /></label>}
        {parte === "oportunidades" ? <LeadShelf query={query} />
          : state === "error" ? <div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={() => refresh(false)}>{txt("Probar otra vez")}</button></div>
          : state === "loading" && !rows.length ? <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>
          : <>
            {shown.map((p) => row(p, [txtDato(projectStatus(p.status) ?? ""), when(p.updatedAt)].filter(Boolean).join(" · ")))}
            {!shown.length && <div className="pz-empty">{part.length ? <p>{txt("No encuentro nada con eso.")}</p> : parte === "terminados" ? <p>{txt("Aún no hay proyectos terminados.")}</p> : <><h2>{txt("Tu primer proyecto")}</h2><p>{txt("Reúne en un sitio las notas y lo que entrega tu equipo.")}</p><button type="button" className="pz-main" onClick={() => setAdding(true)}><Plus size={18} /> {" "}{txt("Nuevo proyecto")}</button></>}</div>}
            {cursor && <div className="cu-more"><button type="button" className="pz-second" disabled={state === "loading"} onClick={() => setRequest((old) => ({ cursor, revision: old.revision + 1 }))}>{state === "loading" ? txt("Un momento…") : txt("Ver más antiguos")}</button></div>}
          </>}
      </div>
      {parte !== "oportunidades" && state !== "error" && <Acciones nombre={txt("tus proyectos")} crear={{ dice: txt("Nuevo proyecto"), haz: () => setAdding(true) }} cosas={shown.map((p) => ({ id: p.id, nombre: p.name, detalle: txtDato(projectStatus(p.status) ?? "") }))}
        editar={(id) => setSelected(id)} borrar={{ aviso: () => txt("Se borra el proyecto con sus notas. No se puede recuperar."), haz: async (id) => { await deleteProject(id); setRows((l) => l.filter((p) => p.id !== id)); } }}
        enviar={(id) => { const p = rows.find((x) => x.id === id)!; return { titulo: p.name, texto: txt("Proyecto «{nombre}». {estado}. Último cambio, {cambio}.", { nombre: p.name, estado: txtDato(projectStatus(p.status) ?? ""), cambio: when(p.updatedAt) }) }; }} />}
      {adding && <Nuevo onClose={() => setAdding(false)} onDone={() => { setAdding(false); setParte("marcha"); setQuery(""); refresh(true); }} />}
      {detail && <Hoja title={detail.name} onClose={() => setSelected(null)}>
        <ProjectContent key={detail.id} id={detail.id} name={detail.name} revision={detail.updatedAt} onChanged={() => refresh(true)} onLeave={() => setSelected(null)} />
        {(() => { const same = matchingProjects(projectPortfolio(detail), directory); return same.length > 0 && <section className="cu-part"><h3>{txt("Del mismo cliente")}</h3><div className="pz-wrap">{same.map((p) => <button key={p.ref.id} type="button" className="pz-second" onClick={() => setSelected(p.ref.id)}>{p.name}</button>)}</div></section>; })()}
        <p className="pz-quiet">{txt("Creado el")}{" "}{when(detail.createdAt)}{txt(". Último cambio,")}{" "}{when(detail.updatedAt)}.</p>
      </Hoja>}
    </Pantalla>
  );
}
function Nuevo({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [session] = useState(captureSession), [name, setName] = useState(""), [about, setAbout] = useState(""), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const add = async () => {
    if (busy || !name.trim() || !session.isCurrent()) return; setBusy(true); setBad("");
    try { await createProject({ name: name.trim(), ...(about.trim() ? { description: about.trim() } : {}) }); if (session.isCurrent()) onDone(); }
    catch { if (session.isCurrent()) { setBad(txt("No se ha podido confirmar. Mira si ya sale en la lista antes de volver a crearlo.")); setBusy(false); } }
  };
  return (
    <Hoja title={txt("Nuevo proyecto")} onClose={onClose}>
      <form className="cu-part" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <label className="pz-field"><span>{txt("Nombre")}</span><input value={name} maxLength={200} onChange={(e) => setName(e.target.value)} required /></label>
        <label className="pz-field"><span>{txt("De qué va")}</span><textarea rows={3} maxLength={4000} value={about} onChange={(e) => setAbout(e.target.value)} /></label>
        {bad && <p className="pz-error" role="alert">{bad}</p>}
        <button type="submit" className="pz-main" disabled={busy || !name.trim()}>{busy ? txt("Creando…") : txt("Crear proyecto")}</button>
      </form>
    </Hoja>
  );
}
