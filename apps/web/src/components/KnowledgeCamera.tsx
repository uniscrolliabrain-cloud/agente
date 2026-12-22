import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Camera, X } from "lucide-react";
import { captureSession, getSessionRevision, isSyntheticWorkspace, subscribeToSessionChanges } from "../api/client";
import { uploadMedia } from "../api/mediateca";
import "./knowledge-camera.css";

export default function KnowledgeCamera() {
  const revision = useSyncExternalStore(subscribeToSessionChanges, getSessionRevision, getSessionRevision);
  if (isSyntheticWorkspace() || !captureSession().session) return null;
  return <ScopedCamera key={revision} />;
}

type State =
  | { kind: "idle" }
  | { kind: "uploading"; progress: number }
  | { kind: "saved" }
  | { kind: "error"; message: string; file: File };

function ScopedCamera() {
  const input = useRef<HTMLInputElement>(null);
  const scope = useRef<ReturnType<typeof captureSession> | null>(null);
  const busy = useRef(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [download, setDownload] = useState("");
  useEffect(() => {
    if (state.kind !== "error") { setDownload(""); return; }
    const url = URL.createObjectURL(state.file);
    setDownload(url);
    return () => URL.revokeObjectURL(url);
  }, [state]);

  const openCamera = () => {
    if (busy.current) return;
    scope.current = captureSession();
    if (!scope.current.session || isSyntheticWorkspace()) return;
    input.current?.click();
  };

  const save = async (file: File) => {
    const captured = scope.current;
    if (!captured?.session || !captured.isCurrent() || busy.current) return;
    busy.current = true;
    setState({ kind: "uploading", progress: 0 });
    try {
      // The native capture may return MOV, MP4 or WebM depending on the device.
      // Keep the original file and let Files validate the allowed extension/size.
      const result = await uploadMedia(file, "videos", (progress) => {
        if (captured.isCurrent()) setState({ kind: "uploading", progress });
      }, {
        title: "SOP empresarial · " + new Date().toLocaleString("es-ES"),
        tags: ["sop-empresarial", "captura-conocimiento"],
      });
      if (!captured.isCurrent()) return;
      if (!result.fileId || !result.id || result.collection !== "videos" || !result.tags?.includes("sop-empresarial")) {
        throw new Error("No se ha podido verificar la referencia de la grabación.");
      }
      setState({ kind: "saved" });
      window.dispatchEvent(new Event("agntia:knowledge-capture-saved"));
    } catch (error) {
      if (captured.isCurrent()) setState({
        kind: "error",
        message: error instanceof Error ? error.message : "No se pudo confirmar la subida.",
        file,
      });
    } finally { busy.current = false; }
  };

  return <>
    <button type="button" className="v2-topbar-gear" aria-label="Grabar conocimiento" title="Grabar conocimiento"
      disabled={state.kind === "uploading"} onClick={openCamera}>
      <Camera size={20} aria-hidden="true" />
    </button>
    <input ref={input} hidden type="file" accept="video/*" capture="user"
      onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file) void save(file);
      }} />
    {state.kind !== "idle" && <div className="knowledge-camera-status" role={state.kind === "error" ? "alert" : "status"}>
      {state.kind === "uploading" ? <span>Guardando vídeo… {state.progress}%</span>
        : state.kind === "saved" ? <span>Guardado en Conocimiento · Mediateca</span>
        : <div><p>{state.message} Comprueba la Mediateca antes de volver a subirlo.</p>
          {download && <a href={download} download={state.file.name}>Conservar copia del vídeo</a>}</div>}
      {state.kind !== "uploading" && <button type="button" aria-label="Cerrar aviso" onClick={() => setState({ kind: "idle" })}><X size={16} /></button>}
    </div>}
  </>;
}
