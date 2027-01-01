// CODE_VIDEO_V1 - que montaje se ve, que esta haciendo el agente, pasos nuevos y subidas del movil.
import { txt, local } from "../../../i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../../api/client";
import {
  applyVideoChange, cancelVideo, captionsVideo, cleanSpeechVideo, createShorts, createVideo, deleteVideo, listVideos, mediaSession, polishVideo, readChanges, readSavedUpload,
  readVideo, renderVideo, sameUpload, saveUpload, undoVideo, undoVideoChange, updateVideo, uploadPort, uploadVideo,
  type ExportFormat, type PolishStyle, type VideoAsset, type VideoChange, type VideoList, type VideoLive, type VideoProject,
} from "../adapters/CodeVideo";

const KEY = "agntia-code.video.v1";
type Saved = { ratio: number; project: string | null; open: boolean };
const ID = /^[a-f0-9]{32}$/;
function readSaved(): Saved {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Saved> | null;
    if (value) return { ratio: typeof value.ratio === "number" && value.ratio > 0.1 && value.ratio < 0.95 ? value.ratio : 0.74, project: typeof value.project === "string" && ID.test(value.project) ? value.project : null, open: value.open === true };
  } catch { /* sin memoria: se empieza de cero */ }
  return { ratio: 0.74, project: null, open: false };
}
function seenKey(project: string) { return `agntia-code.video.seen.${project}`; }
function readSeen(project: string): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(seenKey(project)) ?? "[]") as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(-50) : [];
  } catch { return []; }
}
function videoError(error: unknown) {
  if (!(error instanceof ApiError)) return txt("No se pudo hablar con el editor de vídeo. Prueba otra vez.");
  return { video_changed: txt("El montaje acaba de cambiar. Prueba otra vez."), video_disabled: txt("El editor de vídeo está apagado."), video_unavailable: txt("El editor de vídeo no responde."), video_busy: txt("El editor está trabajando ahora mismo. Espera o pulsa Parar.") }[error.message]
    ?? (error.status === 404 && error.message === "not_found" ? txt("Ese montaje ya no existe.") : error.status === 422 && error.message !== "video_rejected" && error.message !== "upload" ? error.message : txt("No se pudo hablar con el editor de vídeo. Prueba otra vez."));
}

export function useCodeVideo(enabled: boolean, blocked: boolean) {
  const [list, setList] = useState<VideoList | null>(null);
  const [live, setLive] = useState<VideoLive | null>(null);
  const [saved, setSaved] = useState(readSaved);
  const [error, setError] = useState("");
  const [upload, setUpload] = useState<{ name: string; part: number; left: number } | null>(null);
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
  /** Revision que dejo cada edicion propia: la siguiente, hecha encima, parte de esa. */
  const mine = useRef(new Map<number, number>()), line = useRef<Promise<unknown>>(Promise.resolve());
  const latest = useRef({ blocked, project: saved.project, open: saved.open, revision: 0, modern: undefined as boolean | undefined, seen: new Set<string>(), });
  latest.current = { modern: live ? (live.editor ?? 1) >= 2 : undefined, blocked, project: saved.project, open: saved.open, revision: live?.project.id === saved.project ? live.project.revision : 0,
    seen: saved.project ? new Set(readSeen(saved.project)) : new Set<string>() };
  /** Si el agente abre otro montaje, el panel va con el. */
  const follow = useCallback((focus: VideoList["focus"]) => {
    const seq = focus?.seq ?? 0, first = followed.current === null;
    if (first || seq < followed.current!) { followed.current = seq; return; }
    if (seq === followed.current) return;
    followed.current = seq;
    if (!latest.current.blocked && focus) save({ project: focus.project, open: true });
  }, [save]);
  /** Montaje y pasos nuevos en la misma lectura: si llegaran por separado se veria el final antes que la animacion. */
  const refresh = useCallback(async () => {
    const id = latest.current.project;
    if (!id) return;
    try {
      const next = await readVideo(id);
      const fresh = polledProject.current !== id || cursor.current === null;
      const page = (next.editor ?? 1) >= 2 ? await readChanges(id, fresh ? 0 : cursor.current!).catch(() => null) : null;
      if (latest.current.project !== id) return;
      if (page && (fresh || page.cursor > (cursor.current ?? 0))) {
        polledProject.current = id; cursor.current = page.cursor;
        const seen = latest.current.seen, news = page.changes.filter((change) => change.actor === "agent" && !seen.has(change.group));
        // Al abrir solo se ofrece «Ver los pasos» del ultimo encargo, y si nada lo ha cambiado despues.
        if (fresh) { const last = page.changes.at(-1); setUnseen(last && news.includes(last) ? news.filter((change) => change.group === last.group) : []); }
        else if (news.length) { setUnseen([]); setPending((previous) => [...previous, ...news.filter((change) => !previous.some((old) => old.id === change.id))]); }
      }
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
  /** Trabajos que cambian el montaje, o el agente a media tarea. Preparar copias y generar video no impiden editar. */
  const jobs = live?.jobs.filter((job) => job.status === "queued" || job.status === "running") ?? [];
  const moving = jobs.length > 0 || live?.activity.at(-1)?.state === "running";
  const busy = live?.activity.at(-1)?.state === "running" || jobs.some((job) => !["materials", "preview", "export"].includes(job.kind));
  useEffect(() => { setLive((previous) => previous?.project.id === saved.project ? previous : null); setPending([]); setUnseen([]); cursor.current = null; polledProject.current = null; mine.current.clear(); }, [saved.project]);
  useEffect(() => { if (!open && upload === null) { setPending([]); setUnseen([]); cursor.current = null; } }, [open, upload]);

  // Latido del montaje y de los trabajos.
  useEffect(() => {
    if (!open || !saved.project) return;
    let disposed = false, timer: number | undefined;
    const poll = async () => {
      if (document.visibilityState === "visible") await refresh();
      if (!disposed) timer = window.setTimeout(poll, moving ? 1200 : 2500);
    };
    void poll();
    return () => { disposed = true; window.clearTimeout(timer); };
  }, [open, saved.project, moving, refresh]);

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
    const made = await createVideo((txt("Vídeo del") + " ") + new Date().toLocaleDateString(local(), { day: "numeric", month: "long" }));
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
    id: open ? saved.project : null, busy, upload, mediaReady, modern: (live?.editor ?? 1) >= 2, v3: (live?.editor ?? 1) >= 3, pending, unseen,
    report: setError, clearError: () => setError(""),
    show: () => save({ open: true, project: saved.project ?? list?.projects[0]?.id ?? null }),
    hide: () => save({ open: false }),
    resize: (ratio: number) => save({ ratio }),
    select: (id: string) => save({ project: id }),
    create: () => act(start),
    /** Un montaje nuevo por cada corto marcado; se abre el primero. */
    shorts: (picks: Parameters<typeof createShorts>[1]) => act(async () => {
      if (!saved.project || !picks.length) return;
      const made = (await createShorts(saved.project, picks)).projects;
      setList((previous) => previous && { ...previous, projects: [...made.map(({ id, name }) => ({ id, name })), ...previous.projects] });
      if (made[0]) save({ project: made[0].id, open: true });
    }),
    render: (mode: "preview" | "export", format?: ExportFormat) => act(async () => { if (saved.project) await renderVideo(saved.project, mode, format); }),
    polish: (style: PolishStyle, duration?: 30 | 60 | 90, format?: "horizontal" | "vertical" | "auto") => act(async () => { if (saved.project) await polishVideo(saved.project, style, duration, format); }),
    cleanSpeech: (level: "suave" | "normal" | "fuerte" = "suave", apply = true) => act(async () => { if (saved.project) await cleanSpeechVideo(saved.project, latest.current.revision ?? 0, level, apply); }),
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
    /** Cambio hecho con el dedo. `from` es la revision que se veia: si el montaje cambio mientras tanto, no se pisa. */
    edit: (patch: Parameters<typeof updateVideo>[2], from: number) => {
      const id = latest.current.project;
      const run = async () => {
        if (!id || latest.current.project !== id) return;
        let revision = from;
        while (mine.current.has(revision)) revision = mine.current.get(revision)!;
        setError("");
        try { mine.current.set(revision, (await updateVideo(id, revision, patch)).revision); } catch (cause) { setError(videoError(cause)); }
        await refresh();
      };
      return line.current = line.current.then(run, run);
    },
    showSteps: () => { setPending((previous) => [...unseen, ...previous]); setUnseen([]); },
    dismissSteps: () => setUnseen([]),
    /** Aceptar: el cambio ya esta hecho, solo se da por visto. */
    applyGroup: (group: string) => { for (const change of pending) rememberSeen(change.group); setPending([]); if (latest.current.project) void applyVideoChange(latest.current.project, group, latest.current.revision).catch(() => undefined); },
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
        if (cause instanceof ApiError && cause.status === 409 && cause.message === "video_changed") return "conflict";
        setError(videoError(cause));
        return "error";
      }
    },
    add: (files: File[], onAsset?: (asset: VideoAsset) => void) => act(async () => {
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
          const asset = await uploadVideo(port, file, show, undefined, resume && { ...resume }, (uploadId) => saveUpload({ project: id, upload: uploadId, name: file.name, size: file.size, date: file.lastModified }));
          saveUpload(null);
          await refresh();
          if (asset) onAsset?.(asset);
        }
      } finally { setUpload(null); }
      // Sin reproductor instantaneo (motor antiguo) hace falta generar algo que ver.
      if (!latest.current.blocked && latest.current.modern === false) await renderVideo(id, "preview").catch(() => undefined);
    }),
  };
}
export type CodeVideo = ReturnType<typeof useCodeVideo>;
export type { VideoChange, VideoProject };
