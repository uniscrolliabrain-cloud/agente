import { Paperclip } from "lucide-react";
import type { ChatMessage } from "../../types/api";
import { sentText } from "./sent-text";
import "./sent-attachment.css";

/** Lo que envió la persona: su texto y, si lo hubo, el nombre del archivo. */
export default function SentMessage({ message }: { message: ChatMessage }) {
  const text = sentText(message);
  return <>
    {text}
    {message.attachment && (
      <span className="sent-attachment" data-alone={text ? undefined : "true"} title={message.attachment.name}>
        <Paperclip size={14} aria-hidden="true" />
        <span className="v2-sr-only">Archivo adjunto: </span>
        <span className="sent-attachment-name">{message.attachment.name}</span>
      </span>
    )}
  </>;
}
