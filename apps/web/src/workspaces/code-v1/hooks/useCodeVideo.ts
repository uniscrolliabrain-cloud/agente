// CODE_VIDEO_V1 - que montaje se ve, que esta haciendo el agente y las subidas del movil.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/client";
import { createVideo, listVideos, readVideo, renderVideo, undoVideo, uploadPort, uploadVideo, type VideoList, type VideoLive } from "../adapters/CodeVideo";

const KEY = "agntia-code.video.v1";
type Saved = { ratio: number; project: string | null; open: boolean };
function readSaved(): Saved {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    if (value) return { ratio: typeof value.ratio === "number" && value.ratio > 0.1 && value.ratio < 0.95 ? value.ratio : 0.62, project: typeof value.project === "string" && /^[a-f0-9]{32}$/.test(value.project) ? value.project : null, open: value.open === true };
  } catch { /* sin memoria: se empieza de cero */ }
  return { ratio: 0.62, project: null, open: false };
}
function videoError(error: unknown) {
  if (!(error instanceof ApiError)) return "No se pudo hablar con el editor de vídeo. Prueba otra vez.";
  return { video_changed: "El montaje acaba de cambiar. Prueba otra vez.", video_disabled: "El editor de vídeo está apagado.", video_unavailable: "El editor de vídeo no responde." }[error.message]
    ?? (error.status === 422 && error.message !== "video_rejected" ? error.message : "No se pudo hablar con el editor de vídeo. Prueba otra vez.");
}
export function useCodeVideo(enabled: boolean, blocked: boolean) {
  const [list, setList] = useState<VideoList | null>(null);
  const [live, setLive] = useState<VideoLive | null>(null);
  const [saved, setSaved] = useState(readSaved);
  const [error, setError] = useState("");
  const [upload, setUpload] = useState<{ name: string; part: number; left: number } | null>(null);
  const working = useRef(false), followed = useRef<number | null>(null);
  const save = useCallback((change: Partial<Saved>) => setSaved((previous) => {
    const next = { ...previous, ...change };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* solo esta vez */ }
    return next;
  }), []);
  const latest = useRef({ blocked, project: saved.project });
  latest.current = { blocked, project: saved.project };
  /** Si el agente abre otro montaje, el panel va con el. */
  const follow = useCallback((focus: VideoList["focus"]) => {
    const seq = focus?.seq ?? 0, first = followed.current === null;
    if (first || seq < followed.current!) { followed.current = seq; return; }
    if (seq === followed.current) return;
    followed.current = seq;
    if (!latest.current.blocked && focus) save({ project: focus.project, open: true });
  }, [save]);
  const refresh = useCallback(async () => {
    const id = latest.current.project;
    if (!id) return;
    try {
      const next = await readVideo(id);
      if (latest.current.project !== id) return;
      setLive((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
      follow(next.focus);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404 && latest.current.project === id) { setLive(null); save({ project: null }); }
    }
  }, [follow, save]);

  useEffect(() => {
    if (!enabled) return;
    let disposed = false, on = false, timer: number | undefined;
    const poll = async () => {
      if (document.visibilityState === "visible") {
        const next = await listVideos().catch(() => undefined);
        if (disposed) return;
        if (next) { on = next.enabled; setList((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next); if (next.enabled) follow(next.focus ?? null); }
      }
      timer = window.setTimeout(poll, on ? 5000 : 60_000);
    };
    void poll();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [enabled, follow]);
  const open = enabled && list?.enabled === true && saved.open;
  const busy = live?.jobs.some((job) => job.status === "queued" || job.status === "running") === true || live?.activity.at(-1)?.state === "running";
  useEffect(() => { setLive((previous) => previous?.project.id === saved.project ? previous : null); }, [saved.project]);
  useEffect(() => {
    if (!open || !saved.project) return;
    let disposed = false, timer: number | undefined;
    const poll = async () => {
      if (document.visibilityState === "visible") await refresh();
      if (!disposed) timer = window.setTimeout(poll, busy ? 1200 : 2500);
    };
    void poll();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [open, saved.project, busy, refresh]);
  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(""), 6000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const act = useCallback(async (work: () => Promise<unknown>) => {
    if (working.current) return;
    working.current = true;
    setError("");
    try { await work(); await refresh(); } catch (cause) { setError(videoError(cause)); } finally { working.current = false; }
  }, [refresh]);
  const start = async () => {
    const made = await createVideo("Vídeo del " + new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long" }));
    setList((previous) => previous && { ...previous, projects: [{ id: made.id, name: made.name }, ...previous.projects] });
    latest.current.project = made.id;
    save({ project: made.id, open: true });
    return made.id;
  };
  const project = live?.project.id === saved.project ? live.project : null;
  return {
    available: list?.enabled === true, projects: list?.projects ?? [], open, ratio: saved.ratio, error, live: project ? live : null, project, id: open ? saved.project : null, busy, upload,
    report: setError, clearError: () => setError(""),
    show: () => save({ open: true, project: saved.project ?? list?.projects[0]?.id ?? null }),
    hide: () => save({ open: false }),
    resize: (ratio: number) => save({ ratio }),
    select: (id: string) => save({ project: id }),
    create: () => act(start),
    render: (mode: "preview" | "export") => act(async () => { if (saved.project) await renderVideo(saved.project, mode); }),
    undo: () => act(async () => { if (saved.project) await undoVideo(saved.project); }),
    add: (files: File[]) => act(async () => {
      const id = saved.project ?? await start(), port = uploadPort(id);
      try {
        for (const [index, file] of files.entries()) {
          const show = (part: number) => setUpload({ name: file.name, part, left: files.length - index });
          show(0);
          await uploadVideo(port, file, show);
          await refresh();
        }
      } finally { setUpload(null); }
      if (!latest.current.blocked) await renderVideo(id, "preview").catch(() => undefined);
    }),
  };
}
export type CodeVideo = ReturnType<typeof useCodeVideo>;
