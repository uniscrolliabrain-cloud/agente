// CONNECTED_SPACES_V1 - que espacios tienen ya capa de datos real.
//
// Sesion demo (la publica del navegador): todo se pinta con fixtures, como
// siempre. Sesion real: un espacio solo se pinta si esta en este registro;
// el resto muestra "Todavia no conectado" en vez de datos de ejemplo escritos
// dentro del componente. Un espacio entra aqui cuando su capa de datos lee de
// la API real de la empresa activa y esta probada con dos empresas.
import type { AppView } from "../components/SidebarV2";

const CONNECTED: ReadonlySet<AppView> = new Set<AppView>([
  "today", // Centro de mando: /api/company y /api/actions.
  "chat", // Cognition V2 con los profesionales de la empresa.
  "whatsapp", // Bandeja real de la empresa activa (lectura).
  "formation", // Contenido comun a todas las empresas (decision 2026-12-08).
]);

export function isSpaceConnected(view: AppView): boolean {
  return CONNECTED.has(view);
}

export const SPACE_LABELS: Partial<Record<AppView, string>> = {
  today: "Centro de mando",
  "command-studio": "Estudio",
  chat: "Chat",
  tasks: "Tareas",
  whatsapp: "WhatsApp",
  documents: "Documentos",
  memory: "Conocimiento",
  projects: "Cartera",
  "control-center": "Centro de control",
  operations: "Operaciones",
  team: "Equipo",
  workspace: "Workspaces",
  "centro-mando": "Analítica",
  apps: "Apps",
  formation: "Formación",
  users: "Usuarios",
};

// Explicitly opt-in, uncertified read candidates. Never promote CONNECTED here.
export function isPilotSpace(view:AppView,live:boolean,pilot:boolean,knowledge=false){
 return live&&((pilot&&(["memory","centro-mando","apps","tasks","projects","documents"].includes(view)))||(knowledge&&view==="memory"));
}
export function isPilotMetaapp(app:string,live:boolean,pilot:boolean){return live&&pilot&&(app==="company"||app==="observability");}
