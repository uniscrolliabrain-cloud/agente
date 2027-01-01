// CODE_VIDEO_V1 - el panel de video: reproductor instantaneo, linea de tiempo, pasos del agente y subidas.
import { txt } from "../../../i18n";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Check, Download, Film, FolderOpen, Image, LoaderCircle, Music, Play, RotateCcw, SlidersHorizontal, Sparkles, Subtitles, Trash2, Type, Undo2, Upload, X } from "lucide-react";
import { clock, cutsLength, downloadOutput, coverImage, proposeShorts, readBrand, readCovers, readSavedUpload, readTexts, readVision, removeRange, saveBrand, type Brand, type ShortPick, type VideoAsset, type VideoCaptionStyle, type VideoJob, type VideoOutput, type VideoPlan, type VideoSettings, type VideoState } from "../adapters/CodeVideo";
import { projectSubtitles } from "../adapters/video-timing";
import { HIDE_BELOW, MIN_PANEL, ownTouches, panelHeight } from "../adapters/terminal-touch";
import { newOverlay, summaryOf } from "../adapters/video-edit";
import type { CodeVideo } from "../hooks/useCodeVideo";
import { useVideoReplay } from "../hooks/useVideoReplay";
import VideoPlayer, { Slider, Swatches, type Selection } from "./VideoPlayer";
import "../styles/code-terminal.css";
import "../styles/code-video.css";

const DEFAULT_STYLE: VideoCaptionStyle = { template: "clean", color: "#ffffff", size: 44, position: "bottom" };
/** Un video ya generado por el motor, tal cual ha quedado. */
function Rendered({ output }: { output: VideoOutput }) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const stop = new AbortController();
    let made: string | undefined;
    downloadOutput(output, stop.signal).then((blob) => { if (!stop.signal.aborted) setUrl(made = URL.createObjectURL(blob)); }, () => { if (!stop.signal.aborted) setUrl(null); });
    return () => { stop.abort(); if (made) URL.revokeObjectURL(made); };
  }, [output.url]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="agvid-area">{url ? <video className="agvid-rendered" src={url} controls playsInline autoPlay/> : <div className="agvid-wait">{url === null ? txt("No se ha podido abrir el vídeo") : <><LoaderCircle size={24} className="agvid-spin"/>{txt("Abriendo el vídeo")}</>}</div>}</div>;
}

export default function VideoPanel({ video, available, composer }: { video: CodeVideo; available: number; composer: number }) {
  const { project, live, busy, upload } = video;
  const [drag, setDrag] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<VideoState | null>(null), [selection, setSelection] = useState<Selection>(null);
  const [sheet, setSheet] = useState<"files" | "captions" | "guapo" | "text" | "export" | "retouch" | null>(null), [faithful, setFaithful] = useState(false);
  const [polishStyle, setPolishStyle] = useState<"dynamic" | "elegant" | "interview" | "ad">("dynamic"), [wanted, setWanted] = useState<0 | 30 | 60 | 90>(0);
  const [format, setFormat] = useState<"auto" | "horizontal" | "vertical">("auto"), [exportFormat, setExportFormat] = useState<"horizontal" | "vertical" | "square" | undefined>(undefined);
  const [jump, setJump] = useState<{ at: number; seq: number } | null>(null), [textResult, setTextResult] = useState<{ title: string; description: string; tags: string[]; note: string } | null>(null), [shorts, setShorts] = useState<{ note: string; items: (ShortPick & { on: boolean })[] } | null>(null);
  const [covers, setCovers] = useState<{ note: string; items: { title: string; url: string }[] } | null>(null), [canSee, setCanSee] = useState(false);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [cutAway, setCutAway] = useState<{ text: string; at: number } | null>(null), [selectedWord, setSelectedWord] = useState<{ sub: string; text: string; start: number; end: number } | null>(null);
  const time = useRef(0);
  const grip = useRef<{ y: number; height: number } | null>(null), gripRef = useRef<HTMLDivElement>(null);
  const files = useRef<HTMLInputElement>(null);
  useEffect(() => gripRef.current ? ownTouches(gripRef.current) : undefined, []);
  const height = drag ?? panelHeight(video.ratio, available, composer);
  const settle = (value: number) => { setDrag(null); if (value < HIDE_BELOW) video.hide(); else video.resize(Math.max(MIN_PANEL, value) / available); };
  const limit = available - composer - 64;
  const gripMove = (event: ReactPointerEvent) => { if (grip.current) setDrag(Math.max(40, Math.min(limit, grip.current.height + grip.current.y - event.clientY))); };
  const gripUp = (event: ReactPointerEvent) => { const from = grip.current; grip.current = null; if (from) settle(Math.min(limit, from.height + from.y - event.clientY)); };

  const replay = useVideoReplay(video.pending, project?.revision ?? 0);
  useEffect(() => { time.current = 0; setDraft(null); setSelection(null); setSheet(null); setFaithful(false); setJump(null); setTextResult(null); setShorts(null); setCovers(null); setCanSee(false); setCutAway(null); setSelectedWord(null); void readBrand().then((value) => setBrand(value.brand), () => undefined); }, [video.id]);
  // La casilla de enviar imágenes solo sale si el motor puede usarla.
  useEffect(() => { if (!video.id || !video.v3) return; let gone = false; void readVision(video.id).then((value) => { if (!gone) setCanSee(value.available); }, () => undefined); return () => { gone = true; }; }, [video.id, video.v3]);
  useEffect(() => () => { for (const item of covers?.items ?? []) URL.revokeObjectURL(item.url); }, [covers]);
  /** Lo que se ve: el dedo manda sobre la animacion, y la animacion sobre el montaje guardado. */
  const state = draft ?? replay.state, plan = state?.plan ?? project?.plan, settings = state?.settings ?? project?.settings;
  const shown = useMemo(() => project && plan ? { ...project, plan, ...(settings ? { settings } : {}) } : null, [project, plan, settings]);
  const cuts = plan?.segments ?? [], total = cutsLength(cuts), style = settings?.caption_style ?? DEFAULT_STYLE;
  const canEdit = Boolean(project) && !busy && !replay.frame;
  const touch = (next: Partial<VideoState>) => { if (plan) setDraft({ plan, ...(settings ? { settings } : {}), ...next }); };
  const send = (next: VideoState, patch: Parameters<typeof video.edit>[0]) => { setDraft(next); void video.edit(patch, project!.revision).then(() => setDraft((current) => current === next ? null : current)); };
  const savePlan = (next: VideoPlan) => { if (project && canEdit) send({ plan: next, ...(settings ? { settings } : {}) }, { plan: next }); };
  const saveSettings = (patch: Partial<Omit<VideoSettings, "music">> & { music?: { asset_id: string | null } }) => {
    if (project && plan && canEdit) send({ plan, settings: { ...settings, ...patch, music: { volume: 0.15, ducking: true, ...settings?.music, ...patch.music, asset_id: (patch.music ?? settings?.music)?.asset_id ?? null } } }, { settings: patch });
  };
  const placeImage = (asset: VideoAsset) => {
    const base = draft?.plan ?? project?.plan;
    if (!base || !project || total < 0.5) return;
    const item = newOverlay(time.current, total, { kind: "image", asset_id: asset.id, y: 0.5, size: 40 });
    setSheet(null); setSelection({ type: "overlay", id: item.id });
    savePlan({ ...base, overlays: [...(base.overlays ?? []), item] });
  };
  const done = (job: VideoJob) => job.status === "done" && job.outputs.length > 0;
  const exported = live?.jobs.find((job) => done(job) && job.mode === "export");
  const running = live?.jobs.find((job) => job.kind !== "materials" && job.status === "running") ?? live?.jobs.find((job) => job.kind !== "materials" && job.status === "queued");
  const failed = !running && live?.jobs[0]?.status === "error" ? live.jobs[0] : undefined;
  const last = live?.activity.at(-1);
  const savedUpload = project ? readSavedUpload() : null;
  const resumeNote = savedUpload && project && savedUpload.project === project.id ? txt("Subida a medias: elige otra vez «{name}» para seguir donde iba.", { name: savedUpload.name }) : "";
  const status = upload ? txt("Subiendo {name} · {round} %{left}", { name: upload.name, round: Math.round(upload.part * 100), left: upload.left > 1 ? (" " + txt("· quedan {n}", { n: upload.left })) : "" })
    : running ? running.message : last?.state === "running" ? last.text + "…" : failed ? failed.message : "";
  const old = Boolean(project && !video.modern), preview = live?.jobs.find((job) => done(job) && (job.mode ? job.mode === "preview" : job.kind === "preview"));
  const watched = (old || faithful) && preview?.revision === project?.revision ? preview?.outputs[0] : old && cuts.length ? preview?.outputs[0] : undefined;

  // Lo que ha hecho el agente y falta por aceptar. Con varios encargos seguidos manda el ultimo.
  const group = replay.frame ? undefined : video.pending.at(-1)?.group, changes = video.pending.filter((change) => change.group === group);
  const again = () => replay.again(changes);

  const pick = () => files.current?.click();
  /** El montaje que se ve ahora: una respuesta que llega tarde no se pinta en otro. */
  const shownId = useRef(video.id); shownId.current = video.id;
  const findCovers = async (id: string) => {
    const made: { title: string; url: string }[] = [];
    try {
      const found = await readCovers(id);
      for (const cover of found.covers) made.push({ title: cover.title, url: URL.createObjectURL(await coverImage(id, cover.index)) });
      if (shownId.current === id) { setCovers({ note: found.note, items: made }); return; }
    } catch { video.report(txt("No se pudieron preparar las portadas.")); }
    for (const item of made) URL.revokeObjectURL(item.url);
  };
  async function keep() {
    const target = exported?.outputs[0];
    if (!target || saving) return;
    setSaving(true);
    try {
      const url = URL.createObjectURL(await downloadOutput(target)), link = document.createElement("a");
      link.href = url; link.download = `${(project?.name ?? "video").replace(/[\\/:*?"<>|]+/g, " ").trim()}${target.name === "podcast" ? "" : " " + target.name}.mp4`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch { video.report(txt("No se pudo descargar el vídeo.")); } finally { setSaving(false); }
  }
  function destroy() {
    if (!project) return;
    if (window.confirm(txt("¿Borrar el montaje «{name}»? Se borran sus vistas previas y exportaciones. Los archivos originales no se tocan.", { name: project.name }))) void video.remove();
  }
  async function undoGroup(target: string) {
    if (await video.undoGroup(target) !== "conflict") return;
    if (window.confirm(txt("Después de este encargo hay otros cambios. ¿Volver a como estaba antes del encargo y perderlos también?"))) await video.undoGroup(target, true);
  }

  return <section className="agterm agvid" aria-label={txt("Vídeo")} style={{ height }} data-dragging={drag !== null || undefined}>
    <div ref={gripRef} className="agterm-grip" role="separator" aria-orientation="horizontal" aria-label={txt("Cambiar el tamaño del vídeo")} tabIndex={0}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((height / Math.max(1, available)) * 100)}
      onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); grip.current = { y: event.clientY, height }; }}
      onPointerMove={gripMove} onPointerUp={gripUp} onPointerCancel={() => { grip.current = null; setDrag(null); }}
      onKeyDown={(event) => { const step = { ArrowUp: 40, ArrowDown: -40 }[event.key]; if (step) { event.preventDefault(); settle(height + step); } }}><i/></div>
    <div className="agterm-title"><Film size={16}/>
      {video.projects.length > 0 ? <select aria-label={txt("Montaje", undefined, "vídeo")} value={video.id ?? ""} onChange={(event) => { if (event.target.value === "new") void video.create(); else video.select(event.target.value); }}>
        {video.projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}<option value="new">{txt("+ Vídeo nuevo")}</option></select> : <span>{txt("Vídeo")}</span>}
      <span className="agvid-total" aria-label={txt("Duración {clock}", { clock: clock(total) })}>{clock(total)}</span>
      {video.id && !old && <button type="button" className="agvid-delete" aria-label={txt("Borrar vídeo")} onClick={destroy} disabled={busy}><Trash2 size={15}/></button>}
    </div>
    <button type="button" className="agterm-corner" aria-label={txt("Cerrar el panel de vídeo")} onClick={video.hide}><X size={20}/></button>
    <input ref={files} type="file" accept={old ? "video/*,audio/*" : "video/*,audio/*,image/png,image/jpeg,image/webp"} multiple hidden onChange={(event) => { const chosenFiles = Array.from(event.target.files ?? []); event.target.value = ""; if (chosenFiles.length) void video.add(chosenFiles, (asset) => { if (asset.is_image) setSheet("files"); }); }}/>

    <div className="agterm-view agvid-view">
      {group && <div className="agvid-agentbar" role="group" aria-label={txt("Cambios del agente")}>
        <p><b>{txt("Agentia Code")}</b>{summaryOf(changes, clock)}</p>
        <button type="button" data-main onClick={() => video.applyGroup(group)}><Check size={14}/>{txt("Aceptar")}</button>
        <button type="button" disabled={busy} onClick={() => void undoGroup(group)}><Undo2 size={14}/>{txt("Deshacer")}</button>
        <button type="button" aria-label={txt("Repetir los pasos")} onClick={again}><RotateCcw size={14}/></button>
      </div>}
      {replay.frame && <div className="agvid-agentbar" role="group" aria-label={txt("Pasos del agente")}>
        <p role="status"><b>{txt("Agentia Code ·")}{" "}{replay.frame.step}{" "}{txt("de")}{" "}{replay.frame.steps}</b>{replay.frame.text}</p>
        <button type="button" onClick={replay.toggle}>{replay.paused ? txt("Seguir") : txt("Pausa")}</button><button type="button" onClick={replay.skip}>{txt("Saltar", undefined, "pasar")}</button>
      </div>}
      {video.unseen.length > 0 && !group && !replay.frame && <div className="agvid-agentbar" role="group" aria-label={txt("Cambios que no has visto")}>
        <p><b>{txt("Agentia Code")}</b>{txt("Cambió el montaje mientras no mirabas.")}</p>
        <button type="button" data-main onClick={video.showSteps}><Play size={14}/>{txt("Ver los pasos")}</button><button type="button" aria-label={txt("Descartar aviso")} onClick={video.dismissSteps}><X size={14}/></button>
      </div>}

      {watched ? <><Rendered output={watched}/>{!old && <button type="button" className="agvid-back" onClick={() => setFaithful(false)}>{txt("Volver a editar")}</button>}</>
        : shown && cuts.length > 0 && !old ? <VideoPlayer project={shown} canEdit={canEdit} mediaReady={video.mediaReady} frame={replay.frame} time={time} selection={selection} jump={jump}
          onSelect={(next) => { setSelection(next); if (next) setSheet(null); }} onDraft={(next) => touch({ plan: next })} onSave={savePlan} onError={video.report}/>
        : <button type="button" className="agvid-empty" disabled={Boolean(upload) || busy || Boolean(running)} onClick={cuts.length ? () => void video.render("preview") : pick}>
          {upload || running ? <LoaderCircle size={30} className="agvid-spin"/> : cuts.length ? <Play size={30}/> : <Upload size={30}/>}
          <span>{upload ? txt("Subiendo tu vídeo") : running ? txt("Preparando el vídeo") : cuts.length ? txt("Ver cómo queda") : txt("Sube un vídeo para empezar")}</span>
        </button>}

      {sheet === "files" && project && <div className="agvid-sheet agvid-files" role="group" aria-label={txt("Archivos del montaje")}>
        <button type="button" data-main disabled={Boolean(upload)} onClick={pick}><Upload size={15}/>{txt("Subir")}{" "}{old ? txt("vídeo o música") : txt("vídeo, foto o música")}</button>
        {project.assets.map((asset, index) => { const song = settings?.music?.asset_id === asset.id; return <div key={asset.id}>
          {asset.is_image ? <Image size={14}/> : asset.has_video ? <Film size={14}/> : <Music size={14}/>}<b>A{index + 1}</b><span>{asset.name}</span>{!asset.is_image && <small>{clock(asset.duration)}</small>}
          {asset.is_image && <button type="button" disabled={!canEdit || total < 0.5} onClick={() => placeImage(asset)}>{txt("Poner encima")}</button>}
          {!asset.is_image && !asset.has_video && !old && <button type="button" aria-pressed={song} disabled={!canEdit} onClick={() => saveSettings({ music: { asset_id: song ? null : asset.id } })}>{song ? txt("Quitar música") : txt("Usar de música")}</button>}
        </div>; })}
      </div>}
      {sheet === "captions" && plan?.subtitles && <div className="agvid-sheet" role="group" aria-label={txt("Estilo de los subtítulos")}>
        {([["clean", txt("Limpia")], ["highlight", txt("Destacada")], ["word", txt("Palabra a palabra")], ["bounce", txt("Rebote")], ["pop", txt("Palabra clave")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={style.template === key} disabled={!canEdit} onClick={() => saveSettings({ caption_style: { ...style, template: key } })}>{text}</button>)}
        {([["top", txt("Arriba")], ["middle", txt("Centro")], ["bottom", txt("Abajo")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={style.position === key} disabled={!canEdit} onClick={() => saveSettings({ caption_style: { ...style, position: key } })}>{text}</button>)}
        <button type="button" aria-pressed={Boolean(style.emoji)} disabled={!canEdit || (style.template !== "clean" && style.template !== "highlight" && style.template !== "word" && style.template !== "bounce" && style.template !== "pop")} onClick={() => saveSettings({ caption_style: { ...style, emoji: !style.emoji } })}>{txt("Emoji")}</button>
        <Swatches value={style.color} disabled={!canEdit} onPick={(color) => saveSettings({ caption_style: { ...style, color } })}/>
        <Slider label={txt("Tamaño")} value={style.size} min={24} max={96} step={1} disabled={!canEdit} onDraft={(size) => touch({ settings: { ...settings, caption_style: { ...style, size } } })} onSave={() => saveSettings({ caption_style: style })}/>
        <button type="button" disabled={!canEdit} onClick={() => saveSettings({ subtitles: settings?.subtitles === "off" ? "original" : "off" })}>{settings?.subtitles === "off" ? txt("Mostrar") : txt("Ocultar")}</button>
        <button type="button" disabled={!canEdit} onClick={() => void video.caption("auto")}>{txt("Volver a transcribir")}</button>
      </div>}

      {sheet === "guapo" && project && <div className="agvid-sheet" role="group" aria-label={txt("Déjalo guapo")}>
        <p className="agvid-hint">{txt("Elige estilo. Agentia Code lo monta y lo puedes deshacer entero.")}</p>
        {([["dynamic", txt("Dinámico")], ["elegant", txt("Elegante")], ["interview", txt("Entrevista")], ["ad", txt("Anuncio")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={polishStyle === key} disabled={!canEdit} onClick={() => setPolishStyle(key)}>{text}</button>)}
        <p className="agvid-hint">{txt("Duración")}</p>
        <button type="button" aria-pressed={wanted === 0} disabled={!canEdit} onClick={() => setWanted(0)}>{txt("Sin cambiar")}</button>
        {([30, 60, 90] as const).map((value) => <button key={value} type="button" aria-pressed={wanted === value} disabled={!canEdit} onClick={() => setWanted(value)}>{value} s</button>)}
        <p className="agvid-hint">{txt("Formato")}</p>
        {([["auto", txt("Como está")], ["vertical", txt("Vertical")], ["horizontal", txt("Horizontal")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={format === key} disabled={!canEdit} onClick={() => setFormat(key)}>{text}</button>)}
        {canSee && <label className="agvid-hint"><input type="checkbox" checked={Boolean(settings?.vision)} disabled={!canEdit} onChange={(event) => saveSettings({ vision: event.target.checked })}/>{" "}{txt("Para verlo, envío algunas imágenes a Google")}</label>}
        <button type="button" data-main disabled={!canEdit || busy || !cuts.length} onClick={() => { setSheet(null); void video.polish(polishStyle, wanted || undefined, format === "auto" ? undefined : format); }}><Sparkles size={15}/>{txt("Hazlo guapo")}</button>
      </div>}
      {sheet === "retouch" && <div className="agvid-sheet" role="group" aria-label={txt("Retocar")}>
        <button type="button" disabled={Boolean(upload)} onClick={() => { if (!project?.assets.length) { pick(); return; } setSelection(null); setSheet("files"); }}><FolderOpen size={16}/>{txt("Archivos")}</button>
        {!old && <button type="button" disabled={!cuts.length || (!plan?.subtitles?.length && !canEdit)} onClick={() => {
          if (!plan?.subtitles?.length) { if (live?.captions_ready === false) video.report(txt("Los subtítulos automáticos no están instalados en el servidor.")); else void video.caption("auto"); return; }
          setSelection(null); setSheet("captions"); }}><Subtitles size={16}/>{txt("Subtítulos")}</button>}
        <button type="button" disabled={!cuts.length || Boolean(running) || busy} onClick={() => { setFaithful(true); if (preview?.revision !== project?.revision) void video.render("preview"); }}><Play size={16}/>{txt("Vista fiel")}</button>
        <button type="button" disabled={!live?.can_undo || busy} onClick={() => { setSheet(null); void video.undo(); }}><Undo2 size={16}/>{txt("Deshacer")}</button>
        {brand && <div className="agvid-textrow">
          <input className="agvid-text" aria-label={txt("Nombre de la marca")} placeholder={txt("Nombre")} value={brand.name} onChange={(event) => setBrand({ ...brand, name: event.target.value })}/>
          <input className="agvid-text" aria-label={txt("Cargo")} placeholder={txt("Cargo")} value={brand.role ?? ""} onChange={(event) => setBrand({ ...brand, role: event.target.value })}/>
          <input className="agvid-text" aria-label={txt("Colores")} placeholder="#ffd166, #ffffff" value={brand.colors.join(", ")} onChange={(event) => setBrand({ ...brand, colors: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })}/>
          <input className="agvid-text" aria-label={txt("Frase de entrada")} placeholder={txt("Frase de entrada")} maxLength={60} value={brand.intro ?? ""} onChange={(event) => setBrand({ ...brand, intro: event.target.value })}/>
          <button type="button" disabled={!canEdit} onClick={() => { void saveBrand(brand).then(() => video.report(txt("Marca guardada.")), () => video.report(txt("No se pudo guardar la marca."))); }}>{txt("Guardar marca")}</button>
        </div>}
      </div>}
      {sheet === "text" && project && plan && <div className="agvid-sheet agvid-texts" role="group" aria-label={txt("Texto del vídeo")}>
        {!plan.subtitles?.length ? <button type="button" data-main disabled={!canEdit || busy} onClick={() => void video.caption("auto")}><Subtitles size={15}/>{txt("Poner subtítulos")}</button>
          : <><button type="button" disabled={!canEdit || busy} onClick={() => void video.cleanSpeech("suave", true)}>{txt("Quitar muletillas")}</button>
            {plan.subtitles.map((sub) => { const cue = projectSubtitles(plan, [sub])[0]; const words = cue?.words?.length ? cue.words : []; return <div key={sub.id} className="agvid-textrow">
              {words.length > 0 ? <span className="agvid-phrase">{words.map((word, index) => <button key={index} type="button" className="agvid-word" aria-pressed={selectedWord?.sub === sub.id && selectedWord.text === word.text && Math.abs(selectedWord.start - word.start) < 0.01}
                onClick={() => { setJump({ at: word.start, seq: Date.now() }); setSelectedWord({ sub: sub.id, text: word.text, start: word.start, end: word.end }); }}>{word.text}</button>)}</span>
                : <button type="button" className="agvid-word" onClick={() => { if (cue) setJump({ at: cue.start, seq: Date.now() }); }}>{sub.text.replace(/\n/g, " ")}</button>}
              <button type="button" disabled={!canEdit || !cue} onClick={() => { if (!cue) return; savePlan({ ...plan, segments: removeRange(plan, cue.start, cue.end), clips: [] }); setCutAway({ text: sub.text.replace(/\n/g, " "), at: cue.start }); setSelectedWord(null); }}>{txt("Quitar")}</button>
              <button type="button" disabled={!canEdit} onClick={() => { const next = window.prompt(txt("Corregir subtítulo (no corta el vídeo)"), sub.text.replace(/\n/g, " ")); if (next && next.trim()) savePlan({ ...plan, subtitles: plan.subtitles!.map((item) => item.id === sub.id ? { ...item, text: next.trim(), words: [], edited: true } : item) }); }}>{txt("Corregir")}</button>
            </div>; })}
            {selectedWord && <div className="agvid-textrow agvid-marked"><span>{txt("Palabra marcada:")}{" "}<b>{selectedWord.text}</b></span>
              <button type="button" disabled={!canEdit} onClick={() => { savePlan({ ...plan, segments: removeRange(plan, selectedWord.start, selectedWord.end), clips: [] }); setCutAway({ text: selectedWord.text, at: selectedWord.start }); setSelectedWord(null); }}>{txt("Quitar palabra")}</button>
              <button type="button" onClick={() => setSelectedWord(null)}>{txt("Soltar")}</button></div>}
            {cutAway && <div className="agvid-textrow agvid-cutaway"><s>{cutAway.text}</s><button type="button" disabled={busy} onClick={() => { setCutAway(null); void video.undo(); }}>{txt("Recuperar")}</button></div>}
          </>}
        <p className="agvid-hint">{txt("Toca una palabra para ir a ese momento y marcarla. Quitar corta ese trozo; Recuperar lo devuelve. Corregir cambia el subtítulo sin cortar el vídeo; Quitar muletillas recorta y se deshace.")}</p>
      </div>}
      {sheet === "export" && project && <div className="agvid-sheet" role="group" aria-label={txt("Exportar")}>
        <button type="button" aria-pressed={exportFormat === undefined} onClick={() => setExportFormat(undefined)}>{txt("Como el montaje")}</button>
        {([["vertical", txt("Vertical")], ["horizontal", txt("Horizontal")], ["square", txt("Cuadrado")]] as const).map(([key, text]) => <button key={key} type="button" aria-pressed={exportFormat === key} disabled={Boolean(running) || busy} onClick={() => setExportFormat(key)}>{text}</button>)}
        <button type="button" data-main disabled={!cuts.length || Boolean(running) || busy} onClick={() => { setSheet(null); void video.render("export", exportFormat); }}><Film size={15}/>{txt("Exportar ahora")}</button>
        <button type="button" disabled={busy} onClick={() => { void readTexts(project.id).then(setTextResult, () => video.report(txt("No se pudo preparar el texto."))); }}>{txt("Textos para publicar")}</button>
        {video.v3 && <button type="button" disabled={busy} onClick={() => { const id = project.id; void proposeShorts(id).then((result) => { if (shownId.current === id) setShorts({ note: result.note, items: result.shorts.map((item) => ({ start: item.start, end: item.end, title: item.title, text: item.text, on: true })) }); }, () => video.report(txt("Para buscar cortos hace falta transcripción."))); }}>{txt("Buscar cortos")}</button>}
        {video.v3 && <button type="button" disabled={busy || !cuts.length} onClick={() => void findCovers(project.id)}><Image size={15}/>{txt("Portadas")}</button>}
      </div>}
      {textResult && <div className="agvid-sheet" role="group" aria-label={txt("Textos para publicar")}>
        <b>{textResult.title}</b><span>{textResult.description}</span><span>{textResult.tags.join(" ")}</span>
        <button type="button" disabled={!navigator.clipboard} onClick={() => void navigator.clipboard?.writeText(`${textResult.title}\n\n${textResult.description}\n\n${textResult.tags.join(" ")}`).catch(() => video.report(txt("No se pudo copiar.")))}>{txt("Copiar")}</button>
        <button type="button" aria-label={txt("Cerrar textos")} onClick={() => setTextResult(null)}><X size={14}/></button>
      </div>}
      {shorts && <div className="agvid-sheet" role="group" aria-label={txt("Cortos propuestos")}>
        {shorts.items.map((item, index) => <button key={index} type="button" aria-pressed={item.on} onClick={() => setShorts({ ...shorts, items: shorts.items.map((old, at) => at === index ? { ...old, on: !old.on } : old) })}>{item.on && <Check size={14}/>}{clock(item.start)}–{clock(item.end)} · {item.title}</button>)}
        <p className="agvid-hint">{shorts.items.length ? shorts.note || txt("Cada corto marcado será un montaje nuevo. Este no cambia.") : txt("Sin cortos claros.")}</p>
        {shorts.items.length > 0 && <button type="button" data-main disabled={!canEdit || busy || !shorts.items.some((item) => item.on)} onClick={() => { const picks = shorts.items.filter((item) => item.on).map(({ on: _on, ...item }) => item); setShorts(null); setSheet(null); void video.shorts(picks); }}>{txt("Crear cortos")}</button>}
        <button type="button" aria-label={txt("Cerrar cortos")} onClick={() => setShorts(null)}><X size={14}/></button>
      </div>}
      {covers && <div className="agvid-sheet agvid-covers" role="group" aria-label={txt("Portadas propuestas")}>
        {covers.items.map((item, index) => <a key={item.url} href={item.url} download={`portada-${index + 1}.png`}><img src={item.url} alt={txt("Portada: {title}", { title: item.title })}/><span><Download size={14}/>{txt("Guardar")}</span></a>)}
        <p className="agvid-hint">{covers.note}</p>
        <button type="button" aria-label={txt("Cerrar portadas")} onClick={() => setCovers(null)}><X size={14}/></button>
      </div>}
      {video.error ? <p className="agvid-status" role="alert" data-kind="bad"><i/><span>{video.error}</span></p>
        : status ? <p className="agvid-status" role="status" data-kind={upload || running || last?.state === "running" ? "on" : "bad"}><i/><span>{status}</span>{!upload && !old && (busy || running) && <button type="button" onClick={() => void video.cancel()}>{txt("Parar")}</button>}</p>
        : resumeNote ? <p className="agvid-status" data-kind="note"><i/><span>{resumeNote}</span></p>
        : old ? <p className="agvid-status" data-kind="note"><i/><span>{txt("El motor de vídeo del servidor está sin actualizar: de momento solo se puede subir, ver y exportar.")}</span></p> : null}
      {upload && <progress className="agvid-progress" max={1} value={upload.part} aria-label={txt("Subida")}/>}
    </div>

    <div className="agterm-keys agvid-keys" role="toolbar" aria-label={txt("Vídeo")}>
      {old ? <button type="button" aria-expanded={sheet === "files"} disabled={Boolean(upload)} onClick={() => { if (!project?.assets.length) { pick(); return; } setSelection(null); setSheet((value) => value === "files" ? null : "files"); }}><FolderOpen size={18}/>{txt("Archivos")}</button>
        : <>
          {video.v3 && <button type="button" data-main disabled={!cuts.length || busy} onClick={() => { setSelection(null); setSheet((value) => value === "guapo" ? null : "guapo"); }}><Sparkles size={18}/>{txt("Déjalo guapo")}</button>}
          <button type="button" aria-expanded={sheet === "text"} disabled={!cuts.length || busy} onClick={() => { setSelection(null); setSheet((value) => value === "text" ? null : "text"); }}><Type size={18}/>{txt("Texto")}</button>
          <button type="button" aria-expanded={sheet === "retouch" || sheet === "files" || sheet === "captions"} onClick={() => { setSelection(null); setSheet((value) => value === "retouch" ? null : "retouch"); }}><SlidersHorizontal size={18}/>{txt("Retocar")}</button>
        </>}
      {exported && exported.revision === project?.revision ? <button type="button" data-main disabled={saving} onClick={() => void keep()}><Download size={18}/>{saving ? txt("Bajando") : txt("Guardar")}</button>
        : <button type="button" data-main disabled={!cuts.length || Boolean(running) || busy} onClick={() => { if (old) void video.render("export"); else { setSelection(null); setSheet((value) => value === "export" ? null : "export"); } }}><Film size={18}/>{txt("Exportar")}</button>}
    </div>
  </section>;
}
