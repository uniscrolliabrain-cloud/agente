// DRIVE_V1 - el dibujo de cada tipo de archivo.
import { FileText, FileType2, Film, Folder, ImageIcon, Music, Paperclip } from "lucide-react";
import type { DriveItem } from "../../api/espacio";
import { lookOf, type Look } from "./modelo";

export const ICONS: Record<Look, typeof Folder> = { carpeta: Folder, documento: FileText, pdf: FileType2, foto: ImageIcon, video: Film, audio: Music, texto: FileText, otro: Paperclip };
export function Icono({ item }: { item: Pick<DriveItem, "kind" | "mime"> }) { const look = lookOf(item), I = ICONS[look]; return <span className="es-icon" data-kind={look} aria-hidden="true"><I size={21} /></span>; }
