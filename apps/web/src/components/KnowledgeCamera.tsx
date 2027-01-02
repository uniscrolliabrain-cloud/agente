import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { local, txt, txtDato } from "../i18n";
import { Camera, Check, Circle, Download, Mic, Square, X } from "lucide-react";
import { captureSession, getSessionRevision, isSyntheticWorkspace, subscribeToSessionChanges } from "../api/client";
import { READING, readCapture, readMedia, setCapture, uploadMedia, type CaptureState } from "../api/mediateca";
import { useTalkTo } from "../hooks/useTalkTo";
import "./knowledge-camera.css";

// Lo que se puede leer de una vez: unos tres minutos con la calidad de abajo. Al llegar, se para sola y se sigue en otra.
const MAX_RECORDING_BYTES = 14 * 1024 * 1024;

type Phase =
  | { kind: "opening" }
  | { kind: "ready" }
  | { kind: "recording"; started: number }
  | { kind: "finishing" }
  | { kind: "unavailable"; message: string }
  | { kind: "review"; file: File; notice?: string }
  | { kind: "uploading"; file: File; progress: number }
  | { kind: "failed"; file: File; message: string }
  | { kind: "saved"; id: string; title: string; processing?: string };

const stopTracks = (stream: MediaStream | null) => stream?.getTracks().forEach(track => track.stop());
const videoOptions: MediaRecorderOptions = { videoBitsPerSecond: 500_000, audioBitsPerSecond: 64_000 };
const formats = ["video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
const timeLabel = (seconds: number) => [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");

export default function KnowledgeCamera() {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  if (isSyntheticWorkspace() || !captureSession().session) return null;
  return <ScopedCamera key={revision} />;
}

function ScopedCamera() {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="v2-topbar-gear knowledge-camera-trigger" aria-label={txt("Grabar conocimiento")} title={txt("Grabar conocimiento")}
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <Camera size={20} aria-hidden="true" />
    </button>
    {open && <CaptureDialog onClose={() => setOpen(false)} />}
  </>;
}

export function CaptureDialog({ onClose }: { onClose: () => void }) {
  const [scope] = useState(captureSession);
  const [phase, setPhase] = useState<Phase>({ kind: "opening" });
  const [elapsed, setElapsed] = useState(0);
  const [previewState, setPreview] = useState<{ file: File; url: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const generation = useRef(0);
  const uploading = useRef(false);

  const [capture, setCaptureState] = useState<CaptureState | null>(null), [note, setNote] = useState("");
  const talk = useTalkTo("juan");
  useEffect(() => {
    const control = new AbortController();
    readCapture(control.signal).then(setCaptureState, () => undefined);
    return () => control.abort();
  }, []);
  // Mientras Juan la lee, se mira cada poco; con la ventana cerrada no se pregunta nada.
  const reading = phase.kind === "saved" && phase.processing === "accepted" ? phase.id : null;
  useEffect(() => {
    if (!reading) return;
    const control = new AbortController();
    const timer = window.setInterval(() => {
      readMedia(reading, control.signal).then((item) => setPhase((now) => now.kind === "saved" && now.id === reading && item.processing ? { ...now, processing: item.processing.status } : now), () => undefined);
    }, 3000);
    return () => { control.abort(); window.clearInterval(timer); };
  }, [reading]);

  const stillCurrent = (attempt: number) => generation.current === attempt && scope.isCurrent();
  const closeStream = () => { stopTracks(stream.current); stream.current = null; };

  const startCamera = async () => {
    const attempt = ++generation.current;
    closeStream();
    setPhase({ kind: "opening" });
    try {
      if (!scope.isCurrent() || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
        throw new Error(txt("Este navegador no permite grabar directamente."));
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 }, frameRate: { ideal: 24, max: 30 } },
        audio: true,
      });
      if (!stillCurrent(attempt)) { stopTracks(next); return; }
      stream.current = next;
      if (!next.getVideoTracks().some(t => t.readyState === "live") || !next.getAudioTracks().some(t => t.readyState === "live"))
        throw new Error(txt("La cámara o el micrófono no están disponibles."));
      setPhase({ kind: "ready" });
    } catch (error) {
      if (!stillCurrent(attempt)) return;
      closeStream();
      setPhase({ kind: "unavailable", message: error instanceof DOMException && error.name === "NotAllowedError"
        ? txt("Permite el acceso a la cámara y al micrófono o usa la cámara del dispositivo.")
        : txt("No se pudo abrir la cámara. Puedes usar la cámara del dispositivo.") });
    }
  };

  useEffect(() => {
    const panel = dialog.current;
    panel?.showModal();
    void startCamera();
    const release = () => {
      generation.current++;
      const active = recorder.current;
      recorder.current = null;
      if (active && active.state !== "inactive") active.stop();
      closeStream();
    };
    window.addEventListener("pagehide", release);
    return () => { window.removeEventListener("pagehide", release); release(); panel?.close(); };
    // A capture belongs to the session present when the dialog was mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase.kind === "ready" || phase.kind === "recording" || phase.kind === "finishing") {
      const element = video.current;
      if (element && element.srcObject !== stream.current) element.srcObject = stream.current;
    }
  }, [phase.kind]);

  useEffect(() => {
    if (phase.kind !== "recording") return;
    const tick = () => setElapsed(Math.floor((Date.now() - phase.started) / 1000));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const file = "file" in phase ? phase.file : null;
  const preview = previewState?.file === file ? previewState?.url ?? "" : "";
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview({ file, url });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const finish = () => {
    const active = recorder.current;
    if (active?.state === "recording") {
      setPhase({ kind: "finishing" });
      active.stop();
    }
  };

  const record = () => {
    if (phase.kind !== "ready" || !stream.current || !scope.isCurrent() || recorder.current) return;
    const attempt = generation.current;
    try {
      if (!stream.current.getTracks().every(t => t.readyState === "live")) throw new Error("Media ended");
      const mimeType = formats.find(type => MediaRecorder.isTypeSupported(type));
      const active = new MediaRecorder(stream.current, { ...videoOptions, ...(mimeType ? { mimeType } : {}) });
      const chunks: Blob[] = [];
      let bytes = 0;
      recorder.current = active;
      active.ondataavailable = event => {
        if (!stillCurrent(attempt) || !event.data.size) return;
        chunks.push(event.data);
        bytes += event.data.size;
        if (bytes >= MAX_RECORDING_BYTES && active.state === "recording") finish();
      };
      active.onstop = () => {
        if (!stillCurrent(attempt) || recorder.current !== active) return;
        recorder.current = null;
        closeStream();
        const type = active.mimeType || chunks[0]?.type || "";
        const base = type.split(";")[0];
        const extension = base === "video/mp4" ? "mp4" : base === "video/webm" ? "webm" : "";
        if (!bytes || !extension) {
          setPhase({ kind: "unavailable", message: txt("No se obtuvo una grabación compatible. Usa la cámara del dispositivo.") });
          return;
        }
        const name = "sop-empresarial-" + new Date().toISOString().replace(/[:.]/g, "-") + "." + extension;
        setPhase({ kind: "review", file: new File(chunks, name, { type: base }),
          ...(bytes >= MAX_RECORDING_BYTES ? { notice: txt("Se ha alcanzado el límite de esta grabación. Puedes guardar el vídeo y continuar en otra.") } : {}) });
      };
      active.onerror = () => {
        if (!stillCurrent(attempt)) return;
        recorder.current = null;
        if (active.state !== "inactive") active.stop();
        closeStream();
        setPhase({ kind: "unavailable", message: txt("Se interrumpió la grabación. Usa la cámara del dispositivo.") });
      };
      active.start(1000);
      setElapsed(0);
      setPhase({ kind: "recording", started: Date.now() });
    } catch {
      recorder.current = null;
      closeStream();
      setPhase({ kind: "unavailable", message: txt("No se pudo iniciar la grabación. Usa la cámara del dispositivo.") });
    }
  };

  const readable = Boolean(capture?.available && capture.can);
  const stopReading = () => { setNote(""); setCapture(false).then((next) => { setCaptureState(next); setNote(txt("Juan ya no leerá tus grabaciones.")); }, () => setNote(txt("No se pudo cambiar. Inténtalo de nuevo."))); };
  const save = async (process: boolean) => {
    if (phase.kind !== "review" || uploading.current || !scope.isCurrent()) return;
    const original = phase.file;
    uploading.current = true;
    setPhase({ kind: "uploading", file: original, progress: 0 });
    try {
      if (process && !capture?.active) setCaptureState(await setCapture(true));
      if (!scope.isCurrent()) return;
      const title = txt("Grabación del {fecha}", { fecha: new Date().toLocaleString(local(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) });
      const result = await uploadMedia(original, "videos", progress => {
        if (scope.isCurrent()) setPhase({ kind: "uploading", file: original, progress });
      }, {
        title,
        tags: ["sop-empresarial", "captura-conocimiento"],
        processKnowledge: process,
      });
      if (!scope.isCurrent()) return;
      if (!result.fileId || !result.id || result.collection !== "videos" || !result.tags?.includes("sop-empresarial"))
        throw new Error(txt("No se pudo verificar la referencia de la grabación."));
      setPhase({ kind: "saved", id: result.id, title: result.title || title, processing: result.processing?.status });
      window.dispatchEvent(new Event("agntia:knowledge-capture-saved"));
    } catch (error) {
      if (scope.isCurrent()) setPhase({ kind: "failed", file: original,
        message: error instanceof Error ? error.message : txt("No se pudo confirmar la subida.") });
    } finally { uploading.current = false; }
  };

  const live = ["ready", "recording", "finishing"].includes(phase.kind);
  const locked = ["recording", "finishing", "uploading", "review", "failed"].includes(phase.kind);
  return <dialog ref={dialog} className="kc-dialog" aria-label={txt("Grabar conocimiento")}
    onCancel={event => { event.preventDefault(); if (!locked) onClose(); else if (phase.kind === "recording") finish(); }}>
    <header className="kc-head">
      <div><h2>{txt("Grabar conocimiento")}</h2><p>{txt("Hasta 3 minutos cada vez")}</p></div>
      <button type="button" className="kc-icon" aria-label={txt("Cerrar")} disabled={locked} onClick={onClose}><X size={21}/></button>
    </header>
    <input ref={input} hidden type="file" accept="video/*" capture="user" onChange={event => {
      const selected = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (selected && scope.isCurrent()) setPhase({ kind: "review", file: selected });
    }}/>
    {live && <div className="kc-stage">
      <video ref={video} className="kc-live" autoPlay muted playsInline aria-label={txt("Vista previa de la cámara frontal")}/>
      <span className="kc-indicator"><Mic size={14} aria-hidden="true" /> {phase.kind === "recording" ? <><i />{timeLabel(elapsed)}</> : txt("Micrófono activo")}</span>
    </div>}
    {phase.kind === "opening" && <div className="kc-placeholder" role="status"><Camera size={30} strokeWidth={1.5}/><p>{txt("Abriendo cámara…")}</p></div>}
    {phase.kind === "unavailable" && <div className="kc-placeholder"><Camera size={30} strokeWidth={1.5}/><p role="alert">{phase.message}</p></div>}
    {file && preview && <div className="kc-stage"><video src={preview} controls playsInline preload="metadata" aria-label={txt("Grabación de conocimiento")}/></div>}
    {phase.kind === "saved" && <section className="kc-result" role="status"><span className="kc-success"><Check size={30}/></span><h3>{txt("Grabación guardada")}</h3>
      <p>{txtDato(READING[phase.processing as keyof typeof READING] ?? "") || txt("Está en Conocimiento · Mediateca")}</p></section>}
    <footer className="kc-footer">
      {phase.kind === "opening" && <button className="kc-secondary" type="button" onClick={() => { generation.current++; closeStream(); setPhase({ kind: "unavailable", message: txt("Usa la cámara del dispositivo.") }); input.current?.click(); }}>{txt("Usar cámara del dispositivo")}</button>}
      {phase.kind === "unavailable" && <><button className="kc-primary" type="button" onClick={() => input.current?.click()}><Camera size={18}/> {" "}{txt("Abrir cámara del dispositivo")}</button><button className="kc-text" type="button" onClick={() => void startCamera()}>{txt("Volver a intentar")}</button></>}
      {phase.kind === "ready" && <button className="kc-record" type="button" onClick={record}><Circle fill="currentColor" size={20}/> {" "}{txt("Grabar")}</button>}
      {phase.kind === "recording" && <button className="kc-record" type="button" onClick={finish}><Square fill="currentColor" size={19}/> {" "}{txt("Finalizar")}</button>}
      {phase.kind === "finishing" && <p role="status">{txt("Preparando grabación…")}</p>}
      {phase.kind === "review" && <>{phase.notice && <p className="kc-error" role="status">{phase.notice}</p>}
        {readable ? <><p>{phase.file.size > 15 * 1024 * 1024 ? txt("Es demasiado larga para que Juan la lea. Puedes guardarla igual.") : txt("Al enviarla, autorizas que Juan la lea con Gemini, de Google.")}</p>
          {phase.file.size <= 15 * 1024 * 1024 && <button className="kc-primary" type="button" onClick={() => void save(true)}><Check size={18}/> {" "}{txt("Enviar a Juan")}</button>}
          <button className={phase.file.size > 15 * 1024 * 1024 ? "kc-primary" : "kc-secondary"} type="button" onClick={() => void save(false)}>{txt("Solo guardar")}</button></>
          : <button className="kc-primary" type="button" onClick={() => void save(false)}><Check size={18}/> {" "}{txt("Guardar en Conocimiento")}</button>}
        <button className="kc-text" type="button" onClick={onClose}>{txt("Descartar grabación")}</button></>}
      {phase.kind === "uploading" && <div className="kc-progress"><p role="status">{phase.progress === 100 ? txt("Verificando guardado…") : txt("Guardando vídeo…")}</p><progress max={100} value={phase.progress} aria-label={txt("Progreso de guardado")}/><span>{phase.progress}%</span></div>}
      {phase.kind === "failed" && <><p className="kc-error" role="alert">{phase.message} {" "}{txt("Comprueba la Mediateca antes de repetir la subida.")}</p>{preview && <a className="kc-secondary" href={preview} download={phase.file.name}><Download size={18}/> {" "}{txt("Conservar copia local")}</a>}<button className="kc-text" type="button" onClick={onClose}>{txt("Cerrar")}</button></>}
      {phase.kind === "saved" && <>
        {phase.processing === "ready" && talk && <button className="kc-primary" type="button" onClick={() => { const title = phase.title; onClose(); talk(txt("Acabo de grabar «{titulo}». Dime qué has entendido y qué propones hacer con ello.", { titulo: title })); }}>{txt("Hablarlo con Juan")}</button>}
        <button className={phase.processing === "ready" && talk ? "kc-secondary" : "kc-primary"} type="button" onClick={onClose}>{txt("Listo")}</button>
        {capture?.active && <button className="kc-text" type="button" onClick={stopReading}>{txt("Que Juan deje de leerlas")}</button>}
        {note && <p role="status">{note}</p>}
      </>}
    </footer>
  </dialog>;
}
