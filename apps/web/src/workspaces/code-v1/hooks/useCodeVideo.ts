// CODE_VIDEO_V1 - que montaje se ve, que esta haciendo el agente, pasos nuevos y subidas del movil.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/client";
import {
  applyVideoChange, cancelVideo, captionsVideo, createVideo, deleteVideo, listVideos, mediaSession, readChanges, readSavedUpload,
  readVideo, renderVideo, sameUpload, saveUpload, undoVideo, undoVideoChange, updateVideo, uploadPort, uploadVideo,
  type VideoChange, type VideoList, type VideoLive, type VideoPlan, type VideoProject, type VideoSettings,
} from "../adapters/CodeVideo";

const KEY = "agntia-code.video.v1";
type Saved = { ratio: number; project: string | null; open: boolean };
const ID = /^[a-f0-9]{32}$/;
function readSaved(): Saved {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    if (value) return { ratio: typeof value.ratio === "number" && value.ratio > 0.1 && value.ratio < 0.95 ? value.ratio : 0.62, project: typeof value.project === "string" && ID.test(value.project) ? value.project : null, open: value.open === true };
  } catch { /* sin memoria: se empieza de cero */ }
  return { ratio: 0.62, project: null, open: false };
}
function seenKey(project: string) { return `agntia-code.video.seen.${project}`; }
function readSeen(project: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(seenKey(project)) ?? "[]") as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(-50) : [];
  } catch { return []; }
}
function videoError(error: unknown) {
  if (!(error instanceof ApiError)) return "No se pudo hablar con el editor de vídeo. Prueba otra vez.";
  return { video_changed: "El montaje acaba de cambiar. Prueba otra vez.", video_disabled: "El editor de vídeo está apagado.", video_unavailable: "El editor de vídeo no responde.", video_busy: "El editor está trabajando ahora mismo. Espera o pulsa Parar." }[error.message]
    ?? (error.status === 404 && error.message === "not_found" ? "Ese montaje ya no existe." : error.status === 422 && error.message !== "video_rejected" && error.message !== "upload" ? error.message : "No se pudo hablar con el editor de vídeo. Prueba otra vez.");
}

export function useCodeVideo(enabled: boolean, blocked: boolean) {
  const [list, setList] = useState<VideoList | null>(null);
  const [live, setLive] = useState<VideoLive | null>(null);
  const [saved, setSaved] = useState(readSaved);
  const [error, setError] = useState("");
  const [upload, setUpload] = useState<{ name: string; part: number; left: number } | null>(null);
  const [resumeHint, setResumeHint] = useState<{ name: string; part: number } | null>(null);
  /** Pasos de cambios del agente que faltan por ver (se reproducen en orden). */
  const [pending, setPending] = useState<VideoChange[]>([]);
  const [unseen, setUnseen] = useState<VideoChange[]>([]);
  const [mediaReady, setMediaReady] = useState(false);
  const working = useRef(false), followed = useRef<number | null>(null);
  const cursor = useRef<number | null>(null), polledProject = useRef<string | null>(null);
  const save = useCallback((change: Partial<Saved>) => setSaved((previous) => {
    const next = { ...previous, ...change };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* solo esta vez */ }
    return next;
  }), []);
  const latest = useRef({ blocked, project: saved.project, open: saved.open, revision: 0, seen: new Set<string>(), jobs: [] as VideoLive["jobs"] });
  latest.current = { ...latest.current, blocked, project: saved.project, open: saved.open, revision: live?.project.id === saved.project ? live.project.revision : 0,
    seen: saved.project ? new Set(readSeen(saved.project)) : new Set<string>() };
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
  useEffect(() => { setLive((previous) => previous?.project.id === saved.project ? previous : null); setPending([]); setUnseen([]); cursor.current = null; polledProject.current = null; setResumeHint(null); }, [saved.project]);
  useEffect(() => { if (!open && upload === null) { setPending([]); setUnseen([]); cursor.current = null; } }, [open, upload]);

  // Latido del montaje y de los trabajos.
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

  // Cookie del material ligero: se pide al abrir y se renueva cada 10 minutos (dura 15).
  useEffect(() => {
    if (!open || !saved.project) { setMediaReady(false); return; }
    let disposed = false;
    const renew = async () => {
      const ok = await mediaSession().then(() => true, () => false);
      if (!disposed) setMediaReady(ok);
    };
    void renew();
    const timer = window.setInterval(() => void renew(), 10 * 60_000);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [open, saved.project]);

  // Registro de cambios: al abrir solo se ofrece «Ver los pasos»; con el panel abierto, lo nuevo se reproduce.
  useEffect(() => {
    if (!open || !saved.project) return;
    const id = saved.project;
    let disposed = false, timer: number | undefined;
    const poll = async () => {
      if (document.visibilityState === "visible") {
        try {
          const fresh = polledProject.current !== id || cursor.current === null;
          const page = await readChanges(id, fresh ? 0 : cursor.current!);
          if (!disposed && latest.current.project === id) {
            const seen = latest.current.seen;
            if (fresh) {
              polledProject.current = id; cursor.current = page.cursor;
              const groups = new Map<string, VideoChange[]>();
              for (const change of page.changes) if (change.actor === "agent" && !seen.has(change.group)) groups.set(change.group, [...(groups.get(change.group) ?? []), change]);
              const last = [...groups.values()].at(-1) ?? [];
              setUnseen(last);
            } else if (page.changes.length) {
              cursor.current = page.cursor;
              const newest = page.changes.filter((change) => change.actor === "agent" && !seen.has(change.group));
              if (newest.length) setPending((previous) => [...previous, ...newest]);
            }
          }
        } catch { /* sin cambios esta vez */ }
      }
      if (!disposed) timer = window.setTimeout(poll, 2500);
    };
    void poll();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [open, saved.project]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(""), 6000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const act = useCallback(async (work: () => Promise<unknown>) => {
    if (working.current) return;
    working.current = true;
    setError("");
    try { await work(); await refresh(); } catch (cause) { setError(videoError(cause)); await refresh(); } finally { working.current = false; }
  }, [refresh]);
  const start = async () => {
    const made = await createVideo("Vídeo del " + new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long" }));
    setList((previous) => previous && { ...previous, projects: [{ id: made.id, name: made.name }, ...previous.projects] });
    latest.current.project = made.id;
    save({ project: made.id, open: true });
    return made.id;
  };
  const project = live?.project.id === saved.project ? live.project : null;
  const rememberSeen = (group: string) => {
    const id = latest.current.project; if (!id) return;
    try {
      const seen = readSeen(id).filter((value) => value !== group);
      seen.push(group);
      localStorage.setItem(seenKey(id), JSON.stringify(seen.slice(-50)));
    } catch { /* solo esta vez */ }
  };
  return {
    available: list?.enabled === true, projects: list?.projects ?? [], open, ratio: saved.ratio, error, live: project ? live : null, project,
    id: open ? saved.project : null, busy, upload, resumeHint, mediaReady, pending, unseen,
    report: setError, clearError: () => setError(""),
    show: () => save({ open: true, project: saved.project ?? list?.projects[0]?.id ?? null }),
    hide: () => save({ open: false }),
    resize: (ratio: number) => save({ ratio }),
    select: (id: string) => save({ project: id }),
    create: () => act(start),
    render: (mode: "preview" | "export") => act(async () => { if (saved.project) await renderVideo(saved.project, mode); }),
    undo: () => act(async () => { if (saved.project) await undoVideo(saved.project); }),
    remove: () => act(async () => {
      if (!saved.project) return;
      await deleteVideo(saved.project);
      setLive(null);
      setList((previous) => previous && { ...previous, projects: previous.projects.filter((item) => item.id !== saved.project) });
      save({ project: null, open: true });
    }),
    caption: (language: "es" | "en" | "fr" | "auto" = "es") => act(async () => { if (saved.project) await captionsVideo(saved.project, language); }),
    cancel: () => act(async () => { if (saved.project) await cancelVideo(saved.project); }),
    /** Cambio hecho con el dedo: si el motor lo rechaza por revisión, se vuelve a lo real. */
    edit: (patch: { plan?: VideoPlan; settings?: VideoSettings }) => act(async () => {
      const id = latest.current.project;
      if (!id) return;
      const revision = (await readVideo(id)).project.revision;
      await updateVideo(id, revision, patch);
    }),
    showSteps: () => { setPending((previous) => [...unseen, ...previous]); setUnseen([]); },
    dismissSteps: () => setUnseen([]),
    applyGroup: (group: string) => { rememberSeen(group); setPending((previous) => previous.filter((change) => change.group !== group)); if (latest.current.project) void applyVideoChange(latest.current.project, group, latest.current.revision).catch(() => undefined); },
    undoGroup: async (group: string, force = false): Promise<"ok" | "conflict" | "error"> => {
      const id = latest.current.project;
      if (!id) return "error";
      setError("");
      try {
        const revision = (await readVideo(id)).project.revision;
        await undoVideoChange(id, group, revision, force);
        rememberSeen(group);
        setPending((previous) => previous.filter((change) => change.group !== group));
        await refresh();
        return "ok";
      } catch (cause) {
        await refresh();
        if (cause instanceof ApiError && cause.status === 409 && /later_changes|después|cambiado/.test(cause.message)) return "conflict";
        setError(videoError(cause));
        return "error";
      }
    },
    add: (files: File[]) => act(async () => {
      const id = saved.project ?? await start(), port = uploadPort(id);
      const remembered = readSavedUpload();
      try {
        for (const [index, file] of files.entries()) {
          const show = (part: number) => setUpload({ name: file.name, part, left: files.length - index });
          show(0);
          const previous = sameUpload(remembered, id, file) ? remembered : null;
          let resume: { id: string; received: number } | undefined;
          if (previous) {
            const state = await port.state(previous.upload).catch(() => null);
            if (state && state.received > 0 && state.received < file.size) resume = { id: previous.upload, received: state.received };
          }
          await uploadVideo(port, file, show, undefined, resume && { ...resume }, (uploadId) => saveUpload({ project: id, upload: uploadId, name: file.name, size: file.size, date: file.lastModified }));
          saveUpload(null);
          setResumeHint(null);
          await refresh();
        }
      } catch (cause) {
        const left = readSavedUpload();
        setResumeHint(left ? { name: left.name, part: 0 } : null);
        throw cause;
      } finally { setUpload(null); }
      if (!latest.current.blocked) await renderVideo(id, "preview").catch(() => undefined);
    }),
  };
}
export type CodeVideo = ReturnType<typeof useCodeVideo>;
export type { VideoChange, VideoProject };
