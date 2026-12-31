// TAREAS_V2 - lo que el equipo tiene entre manos: qué te espera, qué está en marcha, qué viene y qué acabó.
import { useEffect, useRef, useState } from "react";
import { txt, local } from "../../i18n";
import { ListChecks, Plus, Search } from "lucide-react";
import { listAgents } from "../../api/agents";
import { controlTask } from "../../api/tasks";
import { ApiError, apiFetch, captureSession } from "../../api/client";
import { useLiveRefresh } from "../../hooks/useLiveRefresh";
import { useTalkTo } from "../../hooks/useTalkTo";
import { useAppBridge } from "../../lib/app-bridge";
import { filterWork, groupWork, workStatusLabel, type Stage, type WorkItem } from "../../product/work/model";
import { groupSchedule, scheduledWork } from "../../product/work/schedule";
import { projectRuntimeTask } from "../../product/work/task-projection";
import { professionalOf } from "../agenda-v1/model";
import { Foto } from "../piel-v1/Piel";
import Acciones from "../piel-v1/Acciones";
import { validatePage, type TaskCursor, type TaskRow } from "./live-task-model";

const GROUPS: readonly [Stage, string][] = [["review", txt("Te esperan")], ["running", txt("En marcha")], ["pending", txt("Por empezar")], ["interrupted", txt("No salieron")], ["done", txt("Terminadas")], ["unknown", txt("Sin confirmar")]];
const when = (iso: string | undefined) => iso && Number.isFinite(Date.parse(iso)) ? new Date(iso).toLocaleString(local(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
const SHOWN = 12;

export default function LiveTaskBoard({ view }: { view: "trabajo" | "calendario" }) {
  const [session] = useState(captureSession), [rows, setRows] = useState<TaskRow[]>([]), [cursor, setCursor] = useState<TaskCursor | null>(null);
  const [request, setRequest] = useState<{ cursor: TaskCursor | null; revision: number; quiet?: boolean }>({ cursor: null, revision: 0 }), paged = useRef(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading"), [error, setError] = useState("");
  const [query, setQuery] = useState(""), [owner, setOwner] = useState(""), [open, setOpen] = useState<readonly Stage[]>([]);
  useEffect(() => {
    const controller = new AbortController(); if (!request.quiet) setState("loading");
    if (!session.session?.tenantId || !session.isCurrent()) { setState("error"); setError(txt("No he podido confirmar tu empresa.")); return; }
    const tenant = session.session.tenantId, suffix = request.cursor ? "?" + new URLSearchParams(request.cursor).toString() : "";
    void apiFetch<unknown>("/api/agent/tasks" + suffix, { signal: controller.signal }).then((raw) => {
      const page = validatePage(raw, tenant); if (controller.signal.aborted || !session.isCurrent()) return;
      const more = paged.current = Boolean(request.cursor) || (paged.current && Boolean(request.quiet));
      setRows((old) => more ? [...new Map([...old, ...page.items].map((t) => [t.id, t])).values()] : page.items); if (!request.quiet || !more) setCursor(page.nextCursor); setState("ready");
    }).catch((e) => {
      const denied = e instanceof ApiError && e.status === 403;
      if (controller.signal.aborted || !session.isCurrent() || (request.quiet && !denied)) return;
      setRows([]); setCursor(null); setState("error"); setError(denied ? txt("No tienes permiso para ver las tareas.") : txt("Ahora mismo no puedo leer las tareas."));
    });
    return () => controller.abort();
  }, [request, session]);
  // Los nombres solo mejoran la lista: si no se pueden leer, las tareas salen igual.
  const [names, setNames] = useState<ReadonlyMap<string, string>>(new Map());
  useEffect(() => {
    let active = true;
    if (session.isCurrent() && session.session?.tenantId) void listAgents().then((list) => { if (active && session.isCurrent() && Array.isArray(list)) setNames(new Map(list.filter((r) => typeof r?.id === "string" && typeof r.name === "string" && r.name.trim()).map((r) => [r.id, r.name]))); }).catch(() => {});
    return () => { active = false; };
  }, [session]);
  const bridge = useAppBridge(), talk = useTalkTo("laia"), changes = bridge?.tasksRevision ?? 0, seen = useRef(changes);
  const refresh = (quiet: boolean) => setRequest((old) => ({ cursor: null, revision: old.revision + 1, quiet }));
  // Lo que se pausa, responde o cancela en el detalle se vuelve a leer aquí.
  useEffect(() => { if (seen.current !== changes) { seen.current = changes; refresh(true); } }, [changes]);
  useLiveRefresh(() => { if (state === "ready") refresh(true); });
  if (!session.isCurrent()) return null;

  // Un profesional se llama siempre igual, tenga o no ficha de agente.
  const known = new Map([...rows.flatMap((t) => { const p = professionalOf(t.assignedTo ?? ""); return p ? [[t.assignedTo!, p.name] as const] : []; }), ...names]);
  const people = [...new Set(rows.flatMap((t) => t.assignedTo && known.has(t.assignedTo) ? [t.assignedTo] : []))].sort((x, y) => known.get(x)!.localeCompare(known.get(y)!, "es"));
  const items = filterWork(rows.filter((t) => !owner || t.assignedTo === owner).map((t) => projectRuntimeTask(t, known)), { query });
  const ask = talk && <button type="button" className="pz-main" onClick={() => talk(txt("Quiero encargar un trabajo: "))}><Plus size={18} /> {" "}{txt("Encargar algo")}</button>;
  const row = (i: WorkItem, time: string) => (
    <div className="es-row" key={i.ref.id}>
      <button type="button" disabled={!bridge} onClick={() => bridge?.openTask(i.ref.id)}>
        {i.assignee ? <Foto agent={professionalOf(i.assignee.ref.id)?.id} name={i.assignee.name} size={44} /> : <span className="es-icon"><ListChecks size={20} /></span>}
        <span><b className="cu-two">{i.title}</b><small>{[i.assignee?.name, workStatusLabel(i), time].filter(Boolean).join(" · ")}</small></span>
      </button>
    </div>
  );
  const groups = groupWork(items), days = groupSchedule(scheduledWork(items, Date.now()));
  return (
    <div className="es-body">
      {rows.length > 0 && <label className="es-search"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={txt("Buscar tareas")} aria-label={txt("Buscar tareas")} /></label>}
      {people.length > 1 && <div className="cu-filter" role="group" aria-label={txt("De quién")}>
        <button type="button" aria-pressed={!owner} onClick={() => setOwner("")}>{txt("Todo el equipo")}</button>
        {people.map((id) => <button key={id} type="button" aria-pressed={owner === id} onClick={() => setOwner(id)}><Foto agent={professionalOf(id)?.id} name={known.get(id)!} size={32} />{known.get(id)}</button>)}
      </div>}
      {state === "error" ? <div className="pz-empty"><p role="alert">{error}</p><button type="button" className="pz-second" onClick={() => refresh(false)}>{txt("Probar otra vez")}</button></div>
        : state === "loading" && !rows.length ? <p className="pz-quiet" role="status">{txt("Abriendo…")}</p>
        : !rows.length ? <div className="pz-empty"><h2>{txt("Todo tranquilo")}</h2><p>{txt("Cuando encargues algo a tu equipo, aquí verás cómo va.")}</p>{ask}</div>
        : !items.length ? <div className="pz-empty"><p>{txt("No encuentro nada con eso.")}</p></div>
        : view === "calendario" ? days.length ? <div className="cu-groups">{days.map((d) => (
          <section className="cu-group" key={d.day}><h2>{new Date(d.entries[0]!.at).toLocaleDateString(local(), { weekday: "long", day: "numeric", month: "long" })}</h2>
            {d.entries.map((e) => row(e.item, `${new Date(e.at).toLocaleTimeString(local(), { hour: "2-digit", minute: "2-digit" })}${e.elapsed ? txt(", ya pasó la hora") : ""}`))}</section>))}</div>
          : <div className="pz-empty"><h2>{txt("Nada programado")}</h2><p>{txt("Aquí salen los trabajos que tienen día y hora.")}</p></div>
        : <div className="cu-groups cu-board">{GROUPS.filter(([s]) => groups[s].length).map(([stage, name]) => { const all = groups[stage], list = open.includes(stage) ? all : all.slice(0, SHOWN); return (
          <section className="cu-group" key={stage}><h2>{name} <small>{all.length}</small></h2>{list.map((i) => row(i, when(i.updatedAt)))}
            {all.length > list.length && <div className="cu-more"><button type="button" className="pz-second" onClick={() => setOpen((o) => [...o, stage])}>{txt("Ver las")}{" "}{all.length}</button></div>}</section>); })}</div>}
      {state !== "error" && <Acciones nombre={txt("tus tareas")} {...(talk ? { crear: { dice: txt("Encargar algo"), haz: () => talk(txt("Quiero encargar un trabajo: ")) } } : {})} cosas={items.map((i) => ({ id: i.ref.id, nombre: i.title, detalle: [i.assignee?.name, workStatusLabel(i)].filter(Boolean).join(" · ") }))}
        {...(bridge ? { editar: (id: string) => bridge.openTask(id) } : {})} borrar={{ dice: txt("Cancelar la tarea"), vale: (id) => { const s = rows.find((t) => t.id === id)?.status ?? ""; return !["completed", "failed", "cancelled", "done"].includes(s); }, aviso: () => txt("Tu equipo deja de trabajar en ella. Lo que ya haya hecho se queda."), haz: async (id) => { await controlTask(id, "cancel"); refresh(true); } }}
          enviar={(id) => { const i = items.find((x) => x.ref.id === id)!; return { titulo: i.title, texto: txt("Tarea{de}. {estado}.", { de: i.assignee ? txt(" de {nombre}", { nombre: i.assignee.name }) : "", estado: workStatusLabel(i) }) }; }} />}
      {cursor && state !== "error" && rows.length > 0 && <div className="cu-more"><button type="button" className="pz-second" disabled={state === "loading"} onClick={() => setRequest((old) => ({ cursor, revision: old.revision + 1 }))}>{state === "loading" ? txt("Un momento…") : txt("Ver tareas más antiguas")}</button></div>}
    </div>
  );
}
