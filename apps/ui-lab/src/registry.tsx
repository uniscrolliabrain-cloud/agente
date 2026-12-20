import { lazy, type ComponentType } from "react";
import { memories,files,tasks } from "./fixtures";
const FullApp=lazy(()=>import("./FullAppPreview"));
const TopBar=lazy(()=>import("../../web/src/components/TopBarV2"));
const Chat=lazy(()=>import("../../web/src/components/ChatPanel"));
const ChatUXV2=lazy(()=>import("./chat-ux-v2/ChatUXV2Preview"));
const AdaptiveMenu=lazy(()=>import("./adaptive-menu/AdaptiveMenuWorkspace"));
const Kpi=lazy(()=>import("../../web/src/components/KpiCard"));
const Brand=lazy(()=>import("./BrandGallery"));
const Landing=lazy(()=>import("./vendor/landing/Landing.jsx"));
const Studio=lazy(()=>import("./vendor/studio/BusinessCommandStudio"));
const Formation=lazy(()=>import("./formation/FormationWorkspace"));
const FormationV4=lazy(()=>import("./formation-v4/FormationV4Workspace"));
const LoginV3=lazy(()=>import("./login-v3/LoginV3"));
const Legal=lazy(()=>import("./legal/LegalV1"));

const Knowledge=lazy(()=>import("../../web/src/components/MemoryView"));

const Centro=lazy(()=>import("../../web/src/workspaces/35-centro-mando/CentroMandoWorkspace"));
const Tasks=lazy(()=>import("../../web/src/components/TasksView"));
const Docs=lazy(()=>import("../../web/src/components/DocumentsView"));
const Projects=lazy(()=>import("../../web/src/components/ProjectsView"));
const Team=lazy(()=>import("../../web/src/components/TeamView"));
const Comunicaciones=lazy(()=>import("./comunicaciones/ComunicacionesWorkspace"));
const Today=lazy(()=>import("../../web/src/components/CommandCenterView"));
const TodayEditorial=lazy(()=>import("./command-center-editorial/CommandCenterEditorialPreview"));
const AppsLauncher=lazy(()=>import("./apps-launcher/AppsLauncher"));
const ChatTransversalV3=lazy(()=>import("./chat-transversal-v3/ChatTransversalV3"));
const DocumentsExplorer=lazy(()=>import("./documents-explorer/DocumentsExplorer"));
const KnowledgeV1=lazy(()=>import("./knowledge-v1/KnowledgeWorkspace"));
const KnowledgeV4=lazy(()=>import("./knowledge-v4/KnowledgeWorkspace"));
const V2Inicio=lazy(()=>import("../projects/agntiapro/pages/v2/Inicio"));
const V2Menu=lazy(()=>import("../projects/agntiapro/pages/v2/Menu"));
const V2Chat=lazy(()=>import("../projects/agntiapro/pages/v2/Chat"));
const V2Equipo=lazy(()=>import("../projects/agntiapro/pages/v2/Equipo"));
const V2Permiso=lazy(()=>import("../projects/agntiapro/pages/v2/Permiso"));
const V2Presupuesto=lazy(()=>import("../projects/agntiapro/pages/v2/Presupuesto"));
export type Preview={id:string;name:string;category:string;description:string;Component:ComponentType;status:"fixture"|"demo"|"api";};
export const previews:Preview[]=[
{id:"v2-inicio",name:"V2 · Inicio briefing",category:"AgntiaPro V2",description:"Nuevo branding: saludo, cifras con banda dorada, lo ocurrido y tu equipo",Component:V2Inicio,status:"fixture"},
{id:"v2-menu",name:"V2 · Menú con chats paralelos",category:"AgntiaPro V2",description:"Pestañas, Más, Chats paralelos y pie con Ajustes, Buscar y Nuevo chat",Component:V2Menu,status:"fixture"},
{id:"v2-chat",name:"V2 · Chat",category:"AgntiaPro V2",description:"Cabecera de cristal, mensaje en tarjeta, pasos de herramienta y compositor limpio",Component:V2Chat,status:"fixture"},
{id:"v2-equipo",name:"V2 · Tu equipo",category:"AgntiaPro V2",description:"Fichas de empleados digitales con estado en vivo",Component:V2Equipo,status:"fixture"},
{id:"v2-permiso",name:"V2 · Solicitud de permiso",category:"AgntiaPro V2",description:"LAIA propone, tú decides: ficha, verificación y Denegar/Permitir",Component:V2Permiso,status:"fixture"},
{id:"v2-presupuesto",name:"V2 · Presupuesto con evidencias",category:"AgntiaPro V2",description:"Tarjeta con banda dorada, importes y línea de tiempo",Component:V2Presupuesto,status:"fixture"},
{id:"full-app",name:"Aplicación completa",category:"Aplicación",description:"App.tsx original, navegación y shell reales en tenant demo",Component:FullApp,status:"demo"},
{id:"landing",name:"Landing",category:"Público",description:"Landing real recuperada de la rama de diseño, aislada en UI Lab",Component:Landing,status:"demo"},
{id:"login-v3",name:"Login V3 · Acceso",category:"Público",description:"Acceso editorial V3: OAuth, LAIA sin cuenta, contraseña e invitación, sin servicios conectados",Component:LoginV3,status:"fixture"},
{id:"studio",name:"Estudio de Operaciones",category:"Trabajo",description:"Business Command Studio original recuperado como vista de laboratorio",Component:Studio,status:"demo"},
{id:"legal",name:"Legal V1 · Transparencia",category:"Público",description:"Lectura editorial de los seis documentos legales: índices reales, estados de borrador y banners de consentimiento sin simular acciones",Component:Legal,status:"fixture"},
{id:"formation",name:"Formación · Legacy",category:"Trabajo",description:"Interfaz anterior preservada para comparación y rollback",Component:Formation,status:"fixture"},
{id:"formation-v4",name:"Formación V4 · Editorial",category:"Trabajo",description:"Nueva biblioteca editorial con 12 lecciones de demostración, fotografía y fichas accesibles",Component:FormationV4,status:"fixture"},
{id:"brand",name:"Identidad visual",category:"Componentes",description:"Marca real y tokens visuales",Component:Brand,status:"demo"},
{id:"topbar",name:"Barra superior",category:"Componentes",description:"TopBarV2 original, sin backend",Component:()=> <TopBar status="ok" statusLabel="Agente activo" contextLabel="DEMO" onNewChat={()=>{}} onOpenPalette={()=>{}} onOpenMenu={()=>{}} onOpenSettings={()=>{}} inChat={false}/>,status:"demo"},
{id:"kpi",name:"Tarjetas KPI",category:"Componentes",description:"KpiCard original con datos sintéticos",Component:()=> <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:16,padding:24}}><Kpi label="Actividades" value={128} meta="+12 esta semana" icon="purple" series={[4,6,5,9,7,12]}/><Kpi label="Completadas" value={94} meta="Datos de ejemplo" icon="green" series={[2,3,6,7,8,11]}/><Kpi label="Pendientes" value={12} icon="orange" series={[8,7,6,7,5,4]}/></div>,status:"fixture"},
{id:"chat",name:"Chat",category:"Componentes",description:"ChatPanel original con conversación ficticia",Component:()=> <Chat chat={{messages:[],streaming:false,streamBuf:"",tools:[],error:null,send:()=>{},cancel:()=>{},threadId:"ui-lab"}} userName="Demo"/>,status:"fixture"},
{id:"adaptive-menu",name:"Menú adaptativo · Reordenar",category:"Componentes",description:"Menú de producción con riel de iconos; pulsación larga y arrastre para reordenar, con hueco y línea de destino",Component:AdaptiveMenu,status:"fixture"},
{id:"chat-ux-v2",name:"Chat UX V2 · Refinamiento",category:"Componentes",description:"Propuesta aislada del chat: acabados, tipografía, motion y contenedor estrecho, con fixture interactiva sin red",Component:ChatUXV2,status:"fixture"},
{id:"knowledge-v4",name:"Conocimiento · V4",category:"Trabajo",description:"Biblioteca editorial, artículos, colecciones, grafo y cuadernos con datos locales",Component:KnowledgeV4,status:"fixture"},
{id:"knowledge-v1",name:"Conocimiento · V1",category:"Trabajo",description:"Prototipo editorial de páginas y bloques, navegación contextual y relaciones sintéticas",Component:KnowledgeV1,status:"fixture"},
{id:"knowledge",name:"Conocimiento",category:"Trabajo",description:"Biblioteca editorial C01",Component:()=> <Knowledge memories={memories}/>,status:"fixture"},
{id:"centro",name:"Centro de Mando",category:"Trabajo",description:"Workspace 35; inspeccionar dependencias",Component:Centro,status:"demo"},
{id:"today",name:"Inicio / Hoy · Legacy",category:"Trabajo",description:"Vista original con API simulada en memoria",Component:Today,status:"demo"},
{id:"today-editorial",name:"Inicio · Ingeniería perceptiva V5",category:"Trabajo",description:"Refinamiento editorial del Centro de Mando sobre los mismos datos demo, filtros, permisos y callbacks",Component:TodayEditorial,status:"demo"},
{id:"tasks",name:"Tareas",category:"Trabajo",description:"Componente original con tareas ficticias",Component:()=> <Tasks tasks={tasks} currentUserId={null} onOpenTask={()=>{}} onReviewTask={()=>{}}/>,status:"fixture"},
{id:"documents-explorer",name:"Documentos · Explorador V1",category:"Trabajo",description:"Explorador experimental con navegación y operaciones locales sintéticas",Component:DocumentsExplorer,status:"fixture"},
{id:"documents",name:"Documentos",category:"Trabajo",description:"Vista original con archivos ficticios",Component:()=> <Docs files={files}/>,status:"api"},
{id:"projects",name:"Proyectos",category:"Trabajo",description:"Vista original con API simulada en memoria",Component:()=> <Projects enabled={true}/>,status:"api"},
{id:"team",name:"Equipo",category:"Trabajo",description:"Vista original con sesión demo aislada",Component:Team,status:"api"},
{id:"comunicaciones",name:"Comunicación",category:"Canales",description:"WhatsApp Business, llamadas y SMS, Slack · demo agéntica con supervisión humana",Component:Comunicaciones,status:"demo"},
{id:"apps-launcher-v3",name:"Apps · Launcher V3",category:"Trabajo",description:"Launcher empresarial: reposo, escritorio, cajón de 35 apps, carpetas, recientes y apertura con transición",Component:AppsLauncher,status:"demo"},
{id:"chat-transversal-v3",name:"Chat transversal V3",category:"Canales",description:"Chat transversal sobre cualquier workspace: panel izquierdo en PC con cuatro anchos, hoja inferior móvil, voz y videollamada de demostración",Component:ChatTransversalV3,status:"demo"},
];
