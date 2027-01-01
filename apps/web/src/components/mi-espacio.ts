// MI_ESPACIO_V1 - lo de cada persona, siempre a la vista y en el mismo sitio: menú, Apps y buscador.
import { FileText, FileType2, HardDrive, Mail, Sheet, type LucideIcon } from "lucide-react";
import { txt } from "../i18n";
import type { AppView } from "./SidebarV2";

export const MI_ESPACIO: { id: AppView; label: string; icon: LucideIcon }[] = [
  { id: "drive", label: "Drive", icon: HardDrive },
  { id: "docs", label: txt("Documentos"), icon: FileText },
  { id: "hojas", label: txt("Hojas de cálculo"), icon: Sheet },
  { id: "pdf", label: "PDF", icon: FileType2 },
  { id: "correo", label: txt("Nuevo correo"), icon: Mail },
];
