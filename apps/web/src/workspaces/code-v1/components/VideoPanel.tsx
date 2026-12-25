// CODE_VIDEO_V1 - el panel de video: reproductor instantaneo, linea de tiempo, pasos del agente y subidas.
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Check, Download, Film, LoaderCircle, Play, Plus, RotateCcw, Subtitles, Trash2, Undo2, Upload, X } from "lucide-react";
import {
  clock, cutsLength, downloadOutput, readSavedUpload, type VideoChange, type VideoJob, type VideoPlan,
} from "../adapters/CodeVideo";
import { HIDE_BELOW, MIN_PANEL, ownTouches, panelHeight } from "../adapters/terminal-touch";
import type { CodeVideo } from "../hooks/useCodeVideo";
import VideoPlayer from "./VideoPlayer";
import "../styles/code-terminal.css";
import "../styles/code-video.css";

const STEP_MS = 600, BURST_MS = 900;
interface Anim { group: string; changes: VideoChange[]; index: number; step: number; elapsed: number; paused: boolean; burst: number | null }
function stepsOf(changes: VideoChange[]) {
  return changes.flatMap((change, ci) => change.steps.map((step, si) => ({ change, ci, si, step })));
}
function summaryOf(changes: VideoChange[]) {
  const texts = stepsOf(changes).slice(0, 2).map((item) => item.step.text.replace(/^"|"$/g, ""));
  const count = stepsOf(changes).length;
  const label = count > 2 ? `${texts[0]} y ${count - 1} cambios más` : texts.join(" · ") || "Cambio el montaje";
  const before = changes[0]?.before?.plan, after = changes.at(-1)?.after?.plan;
  const from = before?.segments ? `${clock(cutsLength(before.segments))}` : null, to = after?.segments ? `${clock(cutsLength(after.segments))}` : null;
  return from && to ? `${label} · de ${from} a ${to}` : label;
}

export default function VideoPanel({ video, available, composer }: { video: CodeVideo; available: number; composer: number }) {
  const { project, live, busy, upload } = video;
  const [drag, setDrag] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [anim, setAnim] = useState<Anim | null>(null);
  const [bar, setBar] = useState<{ group: string; changes: VideoChange[] } | null>(null);
  const [reduced, setReduced] = useState(false);
  const grip = useRef<{ y: number; height: number } | null>(null), gripRef = useRef<HTMLDivElement>(null);
  const files = useRef<HTMLInputElement>(null);
  useEffect(() => gripRef.current ? ownTouches(gripRef.current) : undefined, []);
  useEffect(() => {
    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!query) return;
    setReduced(query.matches);
    const change = () => setReduced(query.matches);
    query.addEventListener?.("change", change);
    return () => query.removeEventListener?.("change", change);
  }, []);
  const height = drag ?? panelHeight(video.ratio, available, composer);
  const settle = (value: number) => { setDrag(null); if (value < HIDE_BELOW) video.hide(); else video.resize(Math.max(MIN_PANEL, value) / available); };
  const limit = available - composer - 64;
  const gripMove = (event: ReactPointerEvent) => { if (grip.current) setDrag(Math.max(40, Math.min(limit, grip.current.height + grip.current.y - event.clientY))); };
  const gripUp = (event: ReactPointerEvent) => { const from = grip.current; grip.current = null; if (from) settle(Math.min(limit, from.height + from.y - event.clientY)); };

  const cuts = project?.plan.segments ?? [];
  const total = useMemo(() => cutsLength(cuts), [cuts]);
  const done = (job: VideoJob) => job.status === "done" && job.outputs.length > 0;
  const exported = live?.jobs.find((job) => done(job) && job.mode === "export");
  const running = live?.jobs.find((job) => job.status === "running") ?? live?.jobs.find((job) => job.status === "queued");
  const failed = !running && live?.jobs[0]?.status === "error" ? live.jobs[0] : undefined;
  const last = live?.activity.at(-1);
  const savedUpload = project ? readSavedUpload() : null;
  const resumeNote = savedUpload && project && savedUpload.project === project.id ? `Subida a medias: elige otra vez «${savedUpload.name}» para seguir donde iba.` : "";
  const status = upload ? `Subiendo ${upload.name} · ${Math.round(upload.part * 100)} %${upload.left > 1 ? ` · quedan ${upload.left}` : ""}`
    : running ? running.message : last?.state === "running" ? last.text + "…" : failed ? failed.message : "";
  const offline = Boolean(project && project.assets.length > 0 && !cuts.length);

  // Pasos nuevos del agente: primero se reproducen, después queda la barra con Aplicar y Deshacer.
  const pending = video.pending;
  const firstGroup = pending[0]?.group;
  useEffect(() => {
    if (anim || bar || !firstGroup) return;
    const changes = pending.filter((change) => change.group === firstGroup);
    if (reduced) { setBar({ group: firstGroup, changes }); return; }
    setAnim({ group: firstGroup, changes, index: 0, step: 0, elapsed: 0, paused: false, burst: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstGroup, reduced]);
  useEffect(() => {
    if (!anim) return;
    if (anim.burst !== null) {
      const timer = window.setTimeout(() => finishAnim(anim), BURST_MS);
      return () => window.clearTimeout(timer);
    }
    if (anim.paused) return;
    const timer = window.setTimeout(() => {
      setAnim((current) => {
        if (!current || current.paused) return current;
        const steps = stepsOf(current.changes);
        if (current.step + 1 < steps.length) {
          if (current.step + 1 >= 6) return { ...current, burst: steps.length - 6 };
          return { ...current, step: current.step + 1, elapsed: current.elapsed + STEP_MS };
        }
        return current;
      });
      const steps = stepsOf(anim.changes);
      if (anim.step + 1 >= steps.length) window.setTimeout(() => finishAnim(anim), 0);
    }, STEP_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anim]);
  useEffect(() => {
    if (bar && !pending.some((change) => change.group === bar.group)) setBar(null);
  }, [pending, bar]);
  function finishAnim(current: Anim) {
    setAnim(null);
    setBar({ group: current.group, changes: current.changes });
  }
  const animSteps = anim ? stepsOf(anim.changes) : [];
  const current = anim ? animSteps[Math.min(anim.step, animSteps.length - 1)] : undefined;
  const stepTotal = cutsLength(anim?.changes.at(-1)?.after?.plan?.segments ?? []) || total;
  const highlight = anim && current && anim.burst === null && !(current.step.type === "replace") && !reduced
    ? { from: Math.max(0, Math.min(stepTotal, current.step.at)), to: Math.max(current.step.at + 0.05, Math.min(stepTotal, current.step.at + (current.step.duration ?? 0.6))) }
    : null;
  const stepLabel = anim ? (anim.burst !== null ? `Y ${anim.burst} pasos más…` : current?.step.text ?? null) : null;

  const pick = () => files.current?.click();
  const postPlan = (plan: VideoPlan) => video.edit({ plan });
  async function keep() {
    const target = exported?.outputs[0];
    if (!target || saving) return;
    setSaving(true);
    try {
      const url = URL.createObjectURL(await downloadOutput(target)), link = document.createElement("a");
      link.href = url; link.download = `${(project?.name ?? "video").replace(/[\\/:*?"<>|]+/g, " ").trim()}${target.name === "podcast" ? "" : " " + target.name}.mp4`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch { video.report("No se pudo descargar el vídeo."); } finally { setSaving(false); }
  }
  function destroy() {
    if (!project) return;
    if (window.confirm(`¿Borrar el montaje «${project.name}»? Se borran sus vistas previas y exportaciones. Los archivos originales no se tocan.`)) void video.remove();
  }
  async function undoBar(group: string) {
    const result = await video.undoGroup(group);
    if (result === "conflict") {
      if (window.confirm("Después de este encargo hay cambios posteriores. ¿Deshacer el encargo y perderlos?")) {
        if (await video.undoGroup(group, true) === "ok") setBar(null);
      }
      return;
    }
    if (result === "ok") setBar(null);
  }

  return <section className="agterm agvid" aria-label="Vídeo" style={{ height }} data-dragging={drag !== null || undefined}>
    <div ref={gripRef} className="agterm-grip" role="separator" aria-orientation="horizontal" aria-label="Cambiar el tamaño del vídeo" tabIndex={0}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((height / Math.max(1, available)) * 100)}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); grip.current = { y: event.clientY, height }; }}
      onPointerMove={gripMove} onPointerUp={gripUp} onPointerCancel={() => { grip.current = null; setDrag(null); }}
      onKeyDown={(event) => { const step = { ArrowUp: 40, ArrowDown: -40 }[event.key]; if (step) { event.preventDefault(); settle(height + step); } }}><i/></div>
    <div className="agterm-title"><Film size={16}/>
      {video.projects.length > 0 ? <select aria-label="Montaje" value={video.id ?? ""} onChange={(event) => { if (event.target.value === "new") void video.create(); else video.select(event.target.value); }}>
        {video.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}<option value="new">+ Vídeo nuevo</option></select> : <span>Vídeo</span>}
      <span className="agvid-total" aria-label={`Duración ${clock(total)}`}>{clock(total)}</span>
      {video.id && <button type="button" className="agvid-delete" aria-label="Borrar vídeo" onClick={destroy} disabled={busy}><Trash2 size={15}/></button>}
    </div>
    <button type="button" className="agterm-corner" aria-label="Cerrar el panel de vídeo" onClick={video.hide}><X size={20}/></button>
    <input ref={files} type="file" accept="video/*,audio/*" multiple hidden onChange={(event) => { const chosenFiles = Array.from(event.target.files ?? []); event.target.value = ""; if (chosenFiles.length) void video.add(chosenFiles); }}/>

    <div className="agterm-view agvid-view">
      {project && video.live && cuts.length > 0 ? <VideoPlayer project={project} busy={busy} mediaReady={video.mediaReady} editBlocked={upload !== null}
        highlight={highlight} label={stepLabel} onEditPlan={(plan) => postPlan(plan)} onCancel={() => void video.cancel()} onError={(message) => video.report(message)}/>
        : <div className="agvid-stage" data-format="vertical">
          <button type="button" className="agvid-empty" disabled={Boolean(upload)} onClick={pick}>
            {busy || upload ? <LoaderCircle size={30} className="agvid-spin"/> : cuts.length ? <Play size={30}/> : <Upload size={30}/>}
            <span>{upload ? "Subiendo tu vídeo" : busy ? "Preparando el vídeo" : cuts.length ? "Ver cómo queda" : "Sube un vídeo para empezar"}</span>
          </button>
        </div>}
      {anim && <div className="agvid-anim" role="group" aria-label="Pasos del agente">
        <button type="button" onClick={() => setAnim((value) => value && { ...value, paused: !value.paused })}>{anim.paused ? "Seguir" : "Pausa"}</button>
        <button type="button" onClick={() => finishAnim(anim)}>Saltar</button>
        <span>{anim.burst !== null ? `Y ${anim.burst} pasos más` : `${anim.step + 1} de ${animSteps.length}`}</span>
      </div>}
      {bar && <div className="agvid-agentbar" role="status" aria-label="Cambios del agente">
        <span className="agvid-agentmark">Agentia Code</span>
        <span className="agvid-agentsum">{summaryOf(bar.changes)}</span>
        <span className="agvid-agentacts">
          <button type="button" onClick={() => { video.applyGroup(bar.group); setBar(null); }}><Check size={14}/>Aplicar</button>
          <button type="button" onClick={() => void undoBar(bar.group)}><Undo2 size={14}/>Deshacer</button>
          <button type="button" aria-label="Repetir los pasos" onClick={() => { const changes = bar.changes; setBar(null); if (reduced) setBar({ group: bar.group, changes }); else setAnim({ group: bar.group, changes, index: 0, step: 0, elapsed: 0, paused: false, burst: null }); }}><RotateCcw size={14}/></button>
        </span>
      </div>}
      {video.unseen.length > 0 && !anim && !bar && <div className="agvid-unseen" role="status">
        <span>El agente cambió el montaje mientras no mirabas.</span>
        <button type="button" onClick={() => video.showSteps()}><Play size={14}/>Ver los pasos</button>
        <button type="button" aria-label="Descartar aviso" onClick={() => video.dismissSteps()}><X size={14}/></button>
      </div>}
      {status && <p className="agvid-status" role="status" data-kind={upload || running || last?.state === "running" ? "on" : failed ? "bad" : "note"}><i/><span>{status}</span></p>}
      {video.error && <p className="agvid-status" role="alert" data-kind="bad"><i/><span>{video.error}</span></p>}
      {upload && <progress className="agvid-progress" max={1} value={upload.part} aria-label="Subida"/>}
      {resumeNote && !upload && <p className="agvid-status" data-kind="note"><i/><span>{resumeNote}</span></p>}
      {offline && <p className="agvid-status" data-kind="note"><i/><span>El montaje está vacío. Pide al agente que monte los archivos o vuelve a subirlos.</span></p>}
    </div>

    <div className="agterm-keys agvid-keys" role="toolbar" aria-label="Vídeo">
      <button type="button" disabled={Boolean(upload) || busy} onClick={pick}><Plus size={16}/>Subir</button>
      <details className="agvid-filesmenu">
        <summary aria-label="Archivos del montaje">Archivos{project ? ` (${project.assets.length})` : ""}</summary>
        <ul aria-label="Archivos">{project?.assets.map((asset, index) => <li key={asset.id}><Film size={13}/><b>A{index + 1}</b><span>{asset.name}</span><small>{clock(asset.duration)}</small></li>)}</ul>
      </details>
      <button type="button" disabled={!cuts.length || Boolean(running) || busy} onClick={() => void video.render("preview")}><Play size={16}/>Ver</button>
      <button type="button" disabled={!cuts.length || busy} onClick={() => void video.caption("es")}><Subtitles size={16}/>Subtítulos</button>
      <button type="button" disabled={!live?.can_undo || !project?.assets.length || busy} onClick={() => void video.undo()}><Undo2 size={16}/>Deshacer</button>
      {exported && exported.revision === project?.revision ? <button type="button" data-main disabled={saving} onClick={() => void keep()}><Download size={16}/>{saving ? "Bajando…" : "Guardar"}</button>
        : <button type="button" data-main disabled={!cuts.length || Boolean(running) || busy} onClick={() => void video.render("export")}><Film size={16}/>Exportar</button>}
    </div>
  </section>;
}
