// CODE_VIDEO_V1 - el panel de video: se ve el montaje, los cortes y lo que va haciendo el agente.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Download, Film, LoaderCircle, Music, Play, Plus, Undo2, Upload, X } from "lucide-react";
import { clock, cutStarts, downloadOutput, frameUrl, type VideoCut, type VideoJob } from "../adapters/CodeVideo";
import { HIDE_BELOW, MIN_PANEL, ownTouches, panelHeight } from "../adapters/terminal-touch";
import type { CodeVideo } from "../hooks/useCodeVideo";
import "../styles/code-terminal.css";
import "../styles/code-video.css";

const WITH_PICTURE = 40;
function Cut({ project, cut, index, share, picture, onSeek }: { project: string; cut: VideoCut; index: number; share: number; picture: boolean; onSeek: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!picture) { setUrl(null); return; }
    let gone = false;
    void frameUrl(project, cut.asset_id, cut.start + Math.min(1, (cut.end - cut.start) / 2)).then((value) => { if (!gone) setUrl(value); });
    return () => { gone = true; };
  }, [project, cut.asset_id, cut.start, cut.end, picture]);
  return <button type="button" className="agvid-cut" style={{ flexGrow: share, ...(url ? { backgroundImage: `url(${url})` } : {}) }} onClick={onSeek}
    aria-label={`Corte ${index + 1}, ${(cut.end - cut.start).toFixed(1)} segundos`}><span>{index + 1}</span><small>{clock(cut.end - cut.start)}</small></button>;
}

export default function VideoPanel({ video, available, composer }: { video: CodeVideo; available: number; composer: number }) {
  const { project, live, busy, upload } = video;
  const [drag, setDrag] = useState<number | null>(null);
  const [source, setSource] = useState<{ job: string; name: string; url: string } | null>(null);
  const [chosen, setChosen] = useState(0);
  const [saving, setSaving] = useState(false);
  const grip = useRef<{ y: number; height: number } | null>(null), gripRef = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null), files = useRef<HTMLInputElement>(null);
  useEffect(() => gripRef.current ? ownTouches(gripRef.current) : undefined, []);
  const height = drag ?? panelHeight(video.ratio, available, composer);
  const settle = (value: number) => { setDrag(null); if (value < HIDE_BELOW) video.hide(); else video.resize(Math.max(MIN_PANEL, value) / available); };
  const limit = available - composer - 64;
  const gripMove = (event: ReactPointerEvent) => { if (grip.current) setDrag(Math.max(40, Math.min(limit, grip.current.height + grip.current.y - event.clientY))); };
  const gripUp = (event: ReactPointerEvent) => { const from = grip.current; grip.current = null; if (from) settle(Math.min(limit, from.height + from.y - event.clientY)); };

  const done = (job: VideoJob) => job.status === "done" && job.outputs.length > 0;
  const shown = live?.jobs.find(done), exported = live?.jobs.find((job) => done(job) && job.mode === "export");
  const output = shown?.outputs[chosen] ?? shown?.outputs[0];
  const jobId = shown?.id, outputName = output?.name;
  useEffect(() => setChosen(0), [project?.id]);
  useEffect(() => {
    if (!output || !jobId) { setSource(null); return; }
    const cut = new AbortController();
    let url = "";
    void downloadOutput(output, cut.signal).then((blob) => {
      if (cut.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setSource({ job: jobId, name: output.name, url });
    }).catch(() => { if (!cut.signal.aborted) video.report("No se pudo cargar el vídeo."); });
    return () => { cut.abort(); if (url) URL.revokeObjectURL(url); };
    // El mismo trabajo y la misma salida son siempre el mismo archivo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, outputName]);

  const cuts = project?.plan.segments ?? [], starts = cutStarts(cuts);
  const total = cuts.reduce((sum, cut) => sum + cut.end - cut.start, 0);
  const pictures = new Set(project?.assets.filter((asset) => asset.has_video).map((asset) => asset.id));
  const stale = shown?.revision !== undefined && project !== null && shown.revision < project.revision;
  const running = live?.jobs.find((job) => job.status === "running") ?? live?.jobs.find((job) => job.status === "queued");
  const failed = !running && live?.jobs[0]?.status === "error" ? live.jobs[0] : undefined;
  const last = live?.activity.at(-1);
  const status = upload ? `Subiendo ${upload.name} · ${Math.round(upload.part * 100)} %${upload.left > 1 ? ` · quedan ${upload.left}` : ""}`
    : running ? running.message : last?.state === "running" ? last.text + "…" : failed ? failed.message : stale ? "El montaje ha cambiado: genera otra vista previa" : "";
  const seek = (index: number) => { const box = player.current; if (box && output?.name === "podcast" && !stale) { box.currentTime = starts[index]! + 0.01; void box.play().catch(() => undefined); } };
  async function keep() {
    const target = exported?.outputs[chosen] ?? exported?.outputs[0];
    if (!target || saving) return;
    setSaving(true);
    try {
      const url = URL.createObjectURL(await downloadOutput(target)), link = document.createElement("a");
      link.href = url; link.download = `${(project?.name ?? "video").replace(/[\\/:*?"<>|]+/g, " ").trim()}${target.name === "podcast" ? "" : " " + target.name}.mp4`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch { video.report("No se pudo descargar el vídeo."); } finally { setSaving(false); }
  }
  const pick = () => files.current?.click();
  return <section className="agterm agvid" aria-label="Vídeo" style={{ height }} data-dragging={drag !== null || undefined}>
    <div ref={gripRef} className="agterm-grip" role="separator" aria-orientation="horizontal" aria-label="Cambiar el tamaño del vídeo" tabIndex={0}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((height / Math.max(1, available)) * 100)}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); grip.current = { y: event.clientY, height }; }}
      onPointerMove={gripMove} onPointerUp={gripUp} onPointerCancel={() => { grip.current = null; setDrag(null); }}
      onKeyDown={(event) => { const step = { ArrowUp: 40, ArrowDown: -40 }[event.key]; if (step) { event.preventDefault(); settle(height + step); } }}><i/></div>
    <div className="agterm-title"><Film size={16}/>
      {video.projects.length > 0 ? <select aria-label="Montaje" value={video.id ?? ""} onChange={(event) => { if (event.target.value === "new") void video.create(); else video.select(event.target.value); }}>
        {video.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}<option value="new">+ Vídeo nuevo</option></select> : <span>Vídeo</span>}
      {total > 0 && <span className="agvid-total">{clock(total)}</span>}</div>
    <button type="button" className="agterm-corner" aria-label="Cerrar el panel de vídeo" onClick={video.hide}><X size={20}/></button>
    <input ref={files} type="file" accept="video/*,audio/*" multiple hidden onChange={(event) => { const chosenFiles = Array.from(event.target.files ?? []); event.target.value = ""; if (chosenFiles.length) void video.add(chosenFiles); }}/>
    <div className="agterm-view agvid-view">
      <div className="agvid-stage" data-stale={stale || undefined}>
        {source && source.job === jobId ? <video ref={player} src={source.url} controls playsInline preload="auto"/>
          : <button type="button" className="agvid-empty" disabled={Boolean(upload)} onClick={cuts.length ? () => void video.render("preview") : pick}>
            {busy || upload || jobId ? <LoaderCircle size={30} className="agvid-spin"/> : cuts.length ? <Play size={30}/> : <Upload size={30}/>}
            <span>{upload ? "Subiendo tu vídeo" : busy ? "Preparando el vídeo" : jobId ? "Cargando" : cuts.length ? "Ver cómo queda" : "Sube un vídeo para empezar"}</span></button>}
      </div>
      {status && <p className="agvid-status" role="status" data-kind={upload || running || last?.state === "running" ? "on" : failed ? "bad" : "note"}><i/><span>{status}</span></p>}
      {upload && <progress className="agvid-progress" max={1} value={upload.part} aria-label="Subida"/>}
      {shown && shown.outputs.length > 1 && <div className="agvid-outputs" role="group" aria-label="Versiones">{shown.outputs.map((item, index) => <button key={item.name} type="button" aria-pressed={item === output} onClick={() => setChosen(index)}>{item.name === "podcast" ? "Completo" : `Clip ${Number(item.name.slice(5))}`}</button>)}</div>}
      {cuts.length > 0 && project && <div className="agvid-line" role="group" aria-label={`Montaje: ${cuts.length} cortes`}>
        {cuts.map((cut, index) => <Cut key={index} project={project.id} cut={cut} index={index} share={cut.end - cut.start} picture={index < WITH_PICTURE && pictures.has(cut.asset_id)} onSeek={() => seek(index)}/>)}</div>}
      {project && project.assets.length > 0 && <ul className="agvid-files" aria-label="Archivos">{project.assets.map((asset, index) => <li key={asset.id}>{asset.has_video ? <Film size={14}/> : <Music size={14}/>}<b>A{index + 1}</b><span>{asset.name}</span><small>{clock(asset.duration)}</small></li>)}</ul>}
      {live && live.activity.length > 0 && <ol className="agvid-steps" aria-label="Lo que ha hecho el agente">{live.activity.slice(-6).reverse().map((item) => <li key={item.seq} data-state={item.state}><i/>{item.text}</li>)}</ol>}
    </div>
    <div className="agterm-keys" role="toolbar" aria-label="Vídeo">
      <button type="button" disabled={Boolean(upload)} onClick={pick}><Plus size={16}/>Subir</button>
      <button type="button" disabled={!cuts.length || Boolean(running)} onClick={() => void video.render("preview")}><Play size={16}/>Ver</button>
      <button type="button" disabled={!live?.can_undo || !project?.assets.length || busy} onClick={() => void video.undo()}><Undo2 size={16}/>Deshacer</button>
      {exported && exported.revision === project?.revision ? <button type="button" data-main disabled={saving} onClick={() => void keep()}><Download size={16}/>{saving ? "Bajando…" : "Guardar"}</button>
        : <button type="button" data-main disabled={!cuts.length || Boolean(running)} onClick={() => void video.render("export")}><Film size={16}/>Exportar</button>}
    </div>
  </section>;
}
