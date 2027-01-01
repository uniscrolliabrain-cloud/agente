import { useEffect, useRef, useState } from "react";
import { txt } from "../i18n";
import { ArrowLeft, Camera, CodeXml, FileUp, FolderKanban, Image, ListChecks, Phone, Search, UserRound, Video, WandSparkles, X } from "lucide-react";

const actions = [
  { label: txt("Subir archivo"), icon: FileUp, accept: "", capture: false },
  { label: txt("Subir fotos"), icon: Image, accept: "image/*", capture: false },
  { label: txt("Cámara"), icon: Camera, accept: "image/*", capture: true },
  { label: txt("Subir vídeo"), icon: Video, accept: "video/*", capture: false },
  { label: txt("Cliente"), icon: UserRound, placeholder: txt("Nombre del cliente"), prompt: txt("Trabajemos con el cliente") },
  { label: txt("Proyecto"), icon: FolderKanban, placeholder: txt("Nombre del proyecto"), prompt: txt("Trabajemos en el proyecto") },
  { label: txt("Crear SOP"), icon: ListChecks, placeholder: txt("Proceso que quieres documentar"), prompt: txt("Ayúdame a redactar un SOP para") },
  { label: txt("Crear vídeo"), icon: WandSparkles, placeholder: txt("Tema del vídeo"), prompt: txt("Ayúdame a preparar un guion para un vídeo sobre") },
  { label: txt("Buscar en la web"), icon: Search, placeholder: txt("Qué quieres buscar"), prompt: txt("Busca en la web información sobre") },
];

interface Props {
  onClose: () => void;
  onPick: (accept: string, capture: boolean) => void;
  onDraft: (text: string) => void;
  onCall: (mode: "voice" | "video") => void;
  /** CODE_WORK_UI_V1 - presente si el tenant tiene agente de codigo; undefined = sin borrador que encargar. */
  onDelegate?: (() => void) | undefined;
}

export default function MobileChatActions({ onClose, onPick, onDraft, onCall, ...rest }: Props) {
  const delegateAvailable = "onDelegate" in rest;
  const onDelegate = rest.onDelegate;
  const dialog = useRef<HTMLDialogElement>(null);
  const firstAction = useRef<HTMLButtonElement>(null);
  const detail = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<(typeof actions)[number] | null>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (selected) detail.current?.focus();
    else firstAction.current?.focus();
  }, [selected]);

  return (
    <dialog
      ref={dialog}
      className="mobile-chat-actions"
      aria-labelledby="mobile-chat-actions-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="mobile-chat-actions-content">
        <header>
          {selected && <button type="button" aria-label={txt("Volver a acciones")} onClick={() => setSelected(null)}><ArrowLeft size={19} /></button>}
          <h2 id="mobile-chat-actions-title">{selected?.label ?? txt("Acciones del chat")}</h2>
          <button type="button" aria-label={txt("Cerrar acciones")} onClick={onClose}><X size={19} /></button>
        </header>
        {selected?.prompt ? (
          <form onSubmit={(event) => {
            event.preventDefault();
            if (value.trim()) onDraft(`${selected.prompt} ${value.trim()}`);
          }}>
            <label>
              {selected.placeholder}
              <input ref={detail} value={value} onChange={(event) => setValue(event.target.value)} />
            </label>
            <button type="submit" disabled={!value.trim()}>{txt("Añadir al borrador")}</button>
          </form>
        ) : (
          <div className="mobile-chat-actions-grid">
            {actions.map(({ icon: Icon, ...action }, index) => (
              <button
                key={action.label}
                ref={index === 0 ? firstAction : undefined}
                type="button"
                onClick={() => {
                  if (action.accept !== undefined) {
                    dialog.current?.close();
                    onPick(action.accept, action.capture);
                  }
                  else {
                    setValue("");
                    setSelected(actions[index]);
                  }
                }}
              >
                <Icon size={20} aria-hidden="true" />{action.label}
              </button>
            ))}
            <button type="button" onClick={() => { dialog.current?.close(); onCall("voice"); }}><Phone size={20} aria-hidden="true" />{txt("Llamada de voz")}</button>
            <button type="button" onClick={() => { dialog.current?.close(); onCall("video"); }}><Video size={20} aria-hidden="true" />{txt("Videollamada")}</button>
            {delegateAvailable && (
              <button
                type="button"
                disabled={!onDelegate}
                title={onDelegate ? txt("Encargar el borrador al agente de código") : txt("Escribe primero el encargo en el borrador")}
                onClick={() => { dialog.current?.close(); onDelegate?.(); }}
              >
                <CodeXml size={20} aria-hidden="true" />{txt("Encargar al coder")}</button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
