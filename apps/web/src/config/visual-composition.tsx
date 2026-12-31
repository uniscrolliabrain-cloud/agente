import { MODULO_IDS, type ModuloId } from "@agente/domain/fichas";
import { MODELO_APP_IDS, type ModeloAppId } from "@agente/domain/modelos-chat";
import type { CanonicalCodeChatProps } from "../workspaces/code-v1/components/CanonicalCodeChat";
import { lazy, Suspense, type ReactNode } from "react";
import type { CompanyNotebookProps } from "../workspaces/company-v2/CompanyNotebook";
import type { AppView } from "../components/SidebarV2";

// CENTRO_DE_MANDO_ESPACIAL_V1 - la vista anterior sigue en
// ../workspaces/command-center-editorial/CommandCenterEditorial (mismo contrato).
const CommandCenterV5 = lazy(() => import("../workspaces/command-center-spatial/CommandCenterSpatial"));
const KnowledgeWorkspace = lazy(() => import("../workspaces/knowledge-v1/KnowledgeWorkspace"));
const DocumentsExplorer = lazy(() => import("../workspaces/documents-explorer/DocumentsExplorer"));
// COMUNICACION_V1 - correo, WhatsApp y teléfono en un solo sitio.
const Comunicacion = lazy(() => import("../workspaces/comunicacion-v1/Comunicacion"));
const AppsLauncher = lazy(() => import("../workspaces/apps-launcher/AppsLauncher"));
const FormationV4 = lazy(() => import("../workspaces/formation-v4/FormationV4Workspace"));
// TU_EMPRESA_V1 - meta-app del clon: se abre desde Ajustes y tapa el shell.
const CompanyApp = lazy(() => import("../workspaces/company-v2/CompanyNotebook"));
// AGNTIA_CODE_V1 - plataforma de IA coding del clon, con su propio shell.
const CodeApp = lazy(() => import("../workspaces/code-v1/CodeApp"));
// OBSERVABILITY_METAAPP_V1 - tercer clon abierto desde Ajustes: 18 workspaces
// de observabilidad y ciberseguridad, de momento con relleno.
const ObservabilityApp = lazy(() => import("../workspaces/observability-v1/ObservabilityApp"));

function View({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<p style={{ padding: 24, color: "var(--text-2, #6b7280)" }}>Preparando la vista…</p>}
    >
      {children}
    </Suspense>
  );
}

const TasksAutomationsWorkspace = lazy(() => import("../workspaces/tasks-automations-v1/TasksAutomationsWorkspace"));

// AGENDA_V1 - semana del equipo.
// PANTALLAS_V1 - correo y hojas con la piel de la marca.
const ComposeWorkspace = lazy(() => import("../workspaces/correo-v1/ComposeWorkspace"));
const LibroWorkspace = lazy(() => import("../workspaces/libro-v1/Libro"));
// PATRIMONIO_V1 - archivos de Drive y Conocimiento juntos, con grafo, historial y propuestas.
const Patrimonio = lazy(() => import("../workspaces/patrimonio-v1/Patrimonio"));
const SheetWorkspace = lazy(() => import("../workspaces/hojas-v1/SheetWorkspace"));
// ESPACIO_V1 - Drive con documentos y PDF, y perfil con la cuenta.
const Drive = lazy(() => import("../workspaces/drive-v1/Drive"));
const Perfil = lazy(() => import("../workspaces/perfil-v1/Perfil"));
// PODCAST_V1 - entrevista con cara, voces con efectos y entrega al editor de vídeo.
const Podcast = lazy(() => import("../workspaces/podcast-v1/Podcast"));
// FICHAS_V1 - una pantalla para todos los sitios donde la empresa guarda lo suyo.
const Fichas = lazy(() => import("../workspaces/fichas-v1/Fichas"));
const AgendaWorkspace = lazy(() => import("../workspaces/agenda-v1/AgendaWorkspace"));

// WORLD_STUDIO_V1 - interfaz sin motor ni guardado; sus conexiones están en su README.
const WorldStudioWorkspace = lazy(() => import("../workspaces/world-studio-v1/live/WorldStudio"));

// ELIA_V1 - un personaje de Agntia World con quien se habla.
const Modelo = lazy(() => import("../workspaces/modelos-v1/Modelo"));
const Elia = lazy(() => import("../workspaces/elia-v1/Elia"));

const TeamWorkspace = lazy(() => import("../workspaces/team-v1/TeamWorkspace"));

const AnalyticsWorkspace = lazy(() => import("../workspaces/analytics-v1/AnalyticsWorkspace"));

// CARTERA_DEMO_V1 - Cartera ocupa la entrada Proyectos del menú: es el mismo
// puesto de trabajo, con la cartera V2 en lugar de la vista antigua.
const PortfolioWorkspace = lazy(() => import("../workspaces/cartera-v1/PortfolioWorkspace"));

const demoViews = {
  gaming: <View><WorldStudioWorkspace /></View>,
  elia: <View><Elia /></View>,
  podcast: <View><Podcast /></View>,
  "centro-mando": <View><AnalyticsWorkspace /></View>,
  projects: (
    <View>
      <PortfolioWorkspace />
    </View>
  ),
  team: (nav: (view: AppView) => void) => <View><TeamWorkspace onNavigate={nav} /></View>,
  tasks: <View><TasksAutomationsWorkspace /></View>,
  // NAV_KNOWLEDGE_V1 - recibe la navegación del shell para que su menú general
  // cambie de vista de verdad en lugar de dejar los botones muertos.
  memory: (nav: (view: AppView) => void) => (
    <View>
      <KnowledgeWorkspace onNavigate={nav} />
    </View>
  ),
  documents: (
    <View>
      <DocumentsExplorer />
    </View>
  ),
  correo: <View><ComposeWorkspace /></View>,
  hojas: <View><SheetWorkspace /></View>,
  libro: <View><LibroWorkspace /></View>,
  patrimonio: <View><Patrimonio /></View>,
  drive: <View><Drive key="drive" /></View>,
  docs: <View><Drive key="docs" only="documentos" /></View>,
  pdf: <View><Drive key="pdf" only="pdf" /></View>,
  perfil: <View><Perfil /></View>,
  ...(Object.fromEntries(MODULO_IDS.map((id) => [id, <View key={id}><Fichas modulo={id} /></View>])) as Record<ModuloId, ReactNode>),
  ...(Object.fromEntries(MODELO_APP_IDS.map((id) => [id, <View key={id}><Modelo key={id} app={id} /></View>])) as Record<ModeloAppId, ReactNode>),
  apps: (
    <View>
      <AppsLauncher />
    </View>
  ),
  formation: (
    <View>
      <FormationV4 />
    </View>
  ),
};


export const visualComposition = {
  demoViews,
  agendaArea: (props: { onTalk: (person: string) => void }) => <View><AgendaWorkspace {...props} /></View>,
  communicationsArea: ({ real }: { real: boolean }) => <View><Comunicacion key={real ? 'real' : 'synthetic'} real={real} /></View>,
  demoCommandCenterPresentation: CommandCenterV5,
  companyArea: (props: CompanyNotebookProps) => <View><CompanyApp {...props} /></View>,
  codeArea: ({ onClose, live = false, recoveryScope, canonical }: { onClose: () => void; live?: boolean; canonical?:CanonicalCodeChatProps; recoveryScope?: {tenantId:string;actorId:string} }) => <View><CodeApp key={JSON.stringify(recoveryScope ?? null)} onClose={onClose} live={live} recoveryScope={recoveryScope} canonical={canonical} /></View>,
  observabilityArea: ({ onClose }: { onClose: () => void }) => <View><ObservabilityApp onClose={onClose} /></View>,
};
