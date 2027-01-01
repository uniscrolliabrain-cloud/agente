// CONNECTED_SPACES_V1 - que espacios tienen ya capa de datos real.
//
// Sesion demo (la publica del navegador): todo se pinta con fixtures, como
// siempre. Sesion real: un espacio solo se pinta si esta en este registro;
// el resto muestra "Todavia no conectado" en vez de datos de ejemplo escritos
// dentro del componente. Un espacio entra aqui cuando su capa de datos lee de
// la API real de la empresa activa y esta probada con dos empresas.
import { txt } from "../i18n";
import type { AppView } from "../components/SidebarV2";
import { MODULO_IDS, MODULOS, type ModuloId } from "@agente/domain/fichas";
import { APPS_MODELO, MODELO_APP_IDS, type ModeloAppId } from "@agente/domain/modelos-chat";

const CONNECTED: ReadonlySet<AppView> = new Set<AppView>([
  "today", // Centro de mando: /api/company y /api/actions.
  "chat", // Cognition V2 con los profesionales de la empresa.
  "whatsapp", // Bandeja real de la empresa activa (lectura).
  "formation", // Contenido comun a todas las empresas (decision 2026-12-08).
  // CONNECTED_SPACES_V2 (integracion conexion-20, 2026-12-09): lecturas
  // certificadas con la app y politicas reales en dos empresas
  // (tests/conexion/read-spaces-isolation.test.ts). Solo lectura: ningun
  // boton escribe sin su circuito gobernado.
  "tasks", // GET /api/agent/tasks: tareas nativas de la empresa.
  "agenda", // /api/agenda: planificación de la empresa activa (AGENDA_V1).
  "correo", // /api/correo: buzones de la empresa; apagado, lo dice (CORREO_V1).
  "hojas", // /api/hojas: hojas guardadas de la empresa (HOJAS_V1).
  "libro", // /api/libro: el libro del programa; cada persona ve sus páginas (EL_LIBRO_V1).
  "patrimonio", // /api/drive y /api/mediateca; las ramas, cuando exista /api/patrimonio (PATRIMONIO_V1).
  "drive", // /api/drive: archivos privados de cada persona (ESPACIO_V1).
  "docs", // los documentos de /api/drive, estén en la carpeta que estén (MI_ESPACIO_V1).
  "pdf", // los PDF de /api/drive (MI_ESPACIO_V1).
  "perfil", // /api/perfil y /api/cuenta: su página, el muro y su acceso (ESPACIO_V1).
  ...MODULO_IDS, // /api/fichas (FICHAS_V1).
  ...MODELO_APP_IDS, // /api/modelos: los chats de cada persona (MODELOS_CHAT_V1).
  "projects", // GET /api/portfolio/projects: proyectos de la empresa.
  "documents", // GET /api/documents: metadatos de ficheros de la empresa.
  "apps", // GET /api/workspaces: catalogo registrado, sin fingir instalacion.
  "team", // GET /api/company y /api/agent-personas: personas e identidades (MT42).
  "gaming", // Solo interfaz (WORLD_STUDIO_V1): no lee ni enseña datos de la empresa y avisa de lo que falta conectar.
  "elia", // /api/elia: su charla y lo que recuerda, de cada persona (ELIA_V1).
  "memory", // /api/cognition-v2/memories, /api/mediateca y /api/buscador: lo guardado por la empresa (REPASO_V1).
  "command-studio", // /api/code/estudio: la portada del Estudio Creativo; solo lo abre quien dirige (REPASO_V1).
  "centro-mando", // GET /api/analytics/overview: solo metricas operativas (decision 4).
]);

// Metaapps (overlays) con lectura real certificada en sesion real.
const CONNECTED_METAAPPS: ReadonlySet<string> = new Set([
  "company", // GET /api/company y /api/company/compilation-status (solo owner).
  "observability", // GET /api/observation/*: solo lectura y solo administradores; lo decide el servidor.
]);

export function isMetaappConnected(app: string): boolean {
  return CONNECTED_METAAPPS.has(app);
}

export function isSpaceConnected(view: AppView): boolean {
  return CONNECTED.has(view);
}

export const SPACE_LABELS: Partial<Record<AppView, string>> = {
  today: txt("Centro de mando"),
  "command-studio": txt("Estudio"),
  chat: txt("Chat"),
  tasks: txt("Tareas"),
  agenda: txt("Agenda"),
  correo: txt("Correo"),
  hojas: txt("Hojas de cálculo"),
  libro: txt("El libro"),
  patrimonio: txt("Patrimonio"),
  drive: "Drive",
  docs: txt("Documentos"),
  pdf: "PDF",
  perfil: txt("Perfil y cuenta"),
  ...(Object.fromEntries(MODULO_IDS.map((id) => [id, MODULOS[id].nombre])) as Record<ModuloId, string>),
  ...(Object.fromEntries(APPS_MODELO.map((a) => [a.id, a.nombre])) as Record<ModeloAppId, string>),
  whatsapp: txt("Comunicación"),
  documents: txt("Archivos de la empresa"),
  memory: txt("Conocimiento"),
  projects: txt("Proyectos"),
  "control-center": txt("Centro de control"),
  operations: txt("Operaciones"),
  team: txt("Equipo"),
  workspace: txt("Workspaces"),
  "centro-mando": txt("Analítica"),
  apps: "Apps",
  formation: txt("Formación"),
  gaming: "Gaming",
  elia: "Elia",
  users: txt("Usuarios"),
};

// Explicitly opt-in, uncertified read candidates. Never promote CONNECTED here.
export function isPilotSpace(view:AppView,live:boolean,pilot:boolean,knowledge=false){
 return live&&((pilot||knowledge)&&view==="memory");
}
