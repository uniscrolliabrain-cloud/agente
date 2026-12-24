import { ForceLight } from "../projects/agntiapro/pages/v2/theme";
import { createElement, lazy, type ComponentType } from "react";
import { memories,files,tasks } from "./fixtures";
const FullApp=lazy(()=>import("./FullAppPreview"));
const TopBar=lazy(()=>import("../../web/src/components/TopBarV2"));
const Chat=lazy(()=>import("../../web/src/components/ChatPanel"));
const ChatUXV2=lazy(()=>import("./chat-ux-v2/ChatUXV2Preview"));
const AdaptiveMenu=lazy(()=>import("./adaptive-menu/AdaptiveMenuWorkspace"));
const Kpi=lazy(()=>import("./legacy-web/components/KpiCard"));
const Brand=lazy(()=>import("./BrandGallery"));
const Landing=lazy(()=>import("./vendor/landing/Landing.jsx"));
const Studio=lazy(()=>import("./vendor/studio/BusinessCommandStudio"));
const Formation=lazy(()=>import("./formation/FormationWorkspace"));
const FormationV4=lazy(()=>import("./formation-v4/FormationV4Workspace"));
const LoginV3=lazy(()=>import("./login-v3/LoginV3"));
const Legal=lazy(()=>import("./legal/LegalV1"));
const WorldStudio=lazy(()=>import("./world-studio/WorldStudioPreview"));

const Knowledge=lazy(()=>import("./legacy-web/components/MemoryView"));

const Centro=lazy(()=>import("./legacy-web/workspaces/35-centro-mando/CentroMandoWorkspace"));
const Tasks=lazy(()=>import("./legacy-web/components/TasksView"));
const Docs=lazy(()=>import("./legacy-web/components/DocumentsView"));
const Projects=lazy(()=>import("./legacy-web/components/ProjectsView"));
const Team=lazy(()=>import("./legacy-web/components/TeamView"));
const Comunicaciones=lazy(()=>import("./comunicaciones/ComunicacionesWorkspace"));
const Today=lazy(()=>import("./legacy-web/components/CommandCenterView"));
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
const V2ChatVacio=lazy(()=>import("../projects/agntiapro/pages/v2/ChatVacio"));
const V2Offline=lazy(()=>import("../projects/agntiapro/pages/v2/Offline"));
const V2PermisoVuelo=lazy(()=>import("../projects/agntiapro/pages/v2/PermisoVuelo"));
const V2Leads=lazy(()=>import("../projects/agntiapro/pages/v2/Leads"));
const V2Auditoria=lazy(()=>import("../projects/agntiapro/pages/v2/Auditoria"));
const V2Verifactu=lazy(()=>import("../projects/agntiapro/pages/v2/Verifactu"));
const V2Baja=lazy(()=>import("../projects/agntiapro/pages/v2/Baja"));
const V2Alta=lazy(()=>import("../projects/agntiapro/pages/v2/Alta"));
const V2Nomina=lazy(()=>import("../projects/agntiapro/pages/v2/Nomina"));
const V2SegundoPlano=lazy(()=>import("../projects/agntiapro/pages/v2/SegundoPlano"));
const V2Compartir=lazy(()=>import("../projects/agntiapro/pages/v2/Compartir"));
const V2Llamada=lazy(()=>import("../projects/agntiapro/pages/v2/Llamada"));
const V2InicioBuscador=lazy(()=>import("../projects/agntiapro/pages/v2/InicioBuscador"));
const V2PerfilLaia=lazy(()=>import("../projects/agntiapro/pages/v2/PerfilLaia"));
const V2Verificacion=lazy(()=>import("../projects/agntiapro/pages/v2/Verificacion"));
const V2Noticias=lazy(()=>import("../projects/agntiapro/pages/v2/Noticias"));
const V2Reels=lazy(()=>import("../projects/agntiapro/pages/v2/Reels"));
const V2Cursos=lazy(()=>import("../projects/agntiapro/pages/v2/Cursos"));
const V2Formacion=lazy(()=>import("../projects/agntiapro/pages/v2/Formacion"));
const V2ControlLaia=lazy(()=>import("../projects/agntiapro/pages/v2/ControlLaia"));
const V2Videollamada=lazy(()=>import("../projects/agntiapro/pages/v2/Videollamada"));
const V2AgendaEmpleado=lazy(()=>import("../projects/agntiapro/pages/v2/AgendaEmpleado"));
const V2TareasPendientes=lazy(()=>import("../projects/agntiapro/pages/v2/TareasPendientes"));
const V2EditarTarea=lazy(()=>import("../projects/agntiapro/pages/v2/EditarTarea"));
const V2CalendarioMes=lazy(()=>import("../projects/agntiapro/pages/v2/CalendarioMes"));
const V2SprintSemana=lazy(()=>import("../projects/agntiapro/pages/v2/SprintSemana"));
const V2RotaDiaria=lazy(()=>import("../projects/agntiapro/pages/v2/RotaDiaria"));
const V2Solicitudes=lazy(()=>import("../projects/agntiapro/pages/v2/Solicitudes"));
const V2CentroMando=lazy(()=>import("../projects/agntiapro/pages/v2/CentroMando"));
const V2TuEquipo=lazy(()=>import("../projects/agntiapro/pages/v2/TuEquipo"));
const V2VideoLaia=lazy(()=>import("../projects/agntiapro/pages/v2/VideoLaia"));
const V2Biblioteca=lazy(()=>import("../projects/agntiapro/pages/v2/Biblioteca"));
const V2NuevaAutomatizacion=lazy(()=>import("../projects/agntiapro/pages/v2/NuevaAutomatizacion"));
const V2Automatizaciones=lazy(()=>import("../projects/agntiapro/pages/v2/Automatizaciones"));
const V2ProyectosVacio=lazy(()=>import("../projects/agntiapro/pages/v2/ProyectosVacio"));
const V2Sandbox=lazy(()=>import("../projects/agntiapro/pages/v2/Sandbox"));
const V2MapaMisiones=lazy(()=>import("../projects/agntiapro/pages/v2/MapaMisiones"));
const V2Precios=lazy(()=>import("../projects/agntiapro/pages/v2/Precios"));
const V2NivelDesbloqueado=lazy(()=>import("../projects/agntiapro/pages/v2/NivelDesbloqueado"));
const V2Semana1=lazy(()=>import("../projects/agntiapro/pages/v2/Semana1"));
const V2EligeEmpresa=lazy(()=>import("../projects/agntiapro/pages/v2/EligeEmpresa"));
const V2FormacionInicio=lazy(()=>import("../projects/agntiapro/pages/v2/FormacionInicio"));
const V2SeriePortada=lazy(()=>import("../projects/agntiapro/pages/v2/SeriePortada"));
const V2BienvenidaFormacion=lazy(()=>import("../projects/agntiapro/pages/v2/BienvenidaFormacion"));
const V2FormacionEquipo=lazy(()=>import("../projects/agntiapro/pages/v2/FormacionEquipo"));
const V2PerfilEmpresa=lazy(()=>import("../projects/agntiapro/pages/v2/PerfilEmpresa"));
const V2PerfilPortada=lazy(()=>import("../projects/agntiapro/pages/v2/PerfilPortada"));
const V2GaleriaEquipo=lazy(()=>import("../projects/agntiapro/pages/v2/GaleriaEquipo"));
const V2HolaLaia=lazy(()=>import("../projects/agntiapro/pages/v2/HolaLaia"));
const claro=(C:ComponentType)=>{const W=()=>createElement(ForceLight.Provider,{value:true},createElement(C));return W;};
export type Preview={id:string;name:string;category:string;description:string;Component:ComponentType;status:"fixture"|"demo"|"api";};
export const previews:Preview[]=[
{id:"top-claro-1",name:"★ Claro 1 · Inicio briefing",category:"AgntiaPro · Top 10",description:"Selección: la misma pantalla en modo claro",Component:claro(V2Inicio),status:"fixture"},
{id:"top-claro-2",name:"★ Claro 2 · Chat",category:"AgntiaPro · Top 10",description:"Selección: la misma pantalla en modo claro",Component:claro(V2Chat),status:"fixture"},
{id:"top-claro-3",name:"★ Claro 3 · Presupuesto con evidencias",category:"AgntiaPro · Top 10",description:"Selección: la misma pantalla en modo claro",Component:claro(V2Presupuesto),status:"fixture"},
{id:"top-claro-4",name:"★ Claro 4 · Perfil de Laia",category:"AgntiaPro · Top 10",description:"Selección: la misma pantalla en modo claro",Component:claro(V2PerfilLaia),status:"fixture"},
{id:"top-claro-5",name:"★ Claro 5 · Compartir (hoja emergente)",category:"AgntiaPro · Top 10",description:"Selección: la misma pantalla en modo claro",Component:claro(V2Compartir),status:"fixture"},
{id:"v2b-centro-mando",name:"★ Oscuro 1 · Centro de mando",category:"AgntiaPro · Top 10",description:"Marca · foto del equipo, cifras y Kernel",Component:V2CentroMando,status:"fixture"},
{id:"v2n-hola-laia",name:"★ Oscuro 2 · Hola, soy LAIA",category:"AgntiaPro · Top 10",description:"Modo oscuro con fotos reales",Component:V2HolaLaia,status:"fixture"},
{id:"v2d-agenda",name:"★ Oscuro 3 · Agenda del empleado",category:"AgntiaPro · Top 10",description:"Oscuro · selector, vistas semana/3 días/día/hora",Component:V2AgendaEmpleado,status:"fixture"},
{id:"v2n-biblioteca",name:"★ Oscuro 4 · Biblioteca",category:"AgntiaPro · Top 10",description:"Modo oscuro con fotos reales",Component:V2Biblioteca,status:"fixture"},
{id:"v2-verificacion",name:"★ Oscuro 5 · Verificación (pop-up)",category:"AgntiaPro · Top 10",description:"Modal con código",Component:V2Verificacion,status:"fixture"},
{id:"v2-inicio",name:"V2 · Inicio briefing",category:"AgntiaPro V2",description:"Nuevo branding: saludo, cifras con banda dorada, lo ocurrido y tu equipo",Component:V2Inicio,status:"fixture"},
{id:"v2-menu",name:"V2 · Menú con chats paralelos",category:"AgntiaPro V2",description:"Pestañas, Más, Chats paralelos y pie con Ajustes, Buscar y Nuevo chat",Component:V2Menu,status:"fixture"},
{id:"v2-chat",name:"V2 · Chat",category:"AgntiaPro V2",description:"Cabecera de cristal, mensaje en tarjeta, pasos de herramienta y compositor limpio",Component:V2Chat,status:"fixture"},
{id:"v2-equipo",name:"V2 · Tu equipo",category:"AgntiaPro V2",description:"Fichas de empleados digitales con estado en vivo",Component:V2Equipo,status:"fixture"},
{id:"v2-permiso",name:"V2 · Solicitud de permiso",category:"AgntiaPro V2",description:"LAIA propone, tú decides: ficha, verificación y Denegar/Permitir",Component:V2Permiso,status:"fixture"},
{id:"v2-presupuesto",name:"V2 · Presupuesto con evidencias",category:"AgntiaPro V2",description:"Tarjeta con banda dorada, importes y línea de tiempo",Component:V2Presupuesto,status:"fixture"},
{id:"v2-chat-vacio",name:"V2 · Chat nuevo",category:"AgntiaPro V2",description:"Chat vacío con sugerencias",Component:V2ChatVacio,status:"fixture"},
{id:"v2-offline",name:"V2 · Sin conexión",category:"AgntiaPro V2",description:"Aviso offline en el chat",Component:V2Offline,status:"fixture"},
{id:"v2-permiso-vuelo",name:"V2 · Permiso · vuelo",category:"AgntiaPro V2",description:"LAIA pide permiso para comprar un vuelo",Component:V2PermisoVuelo,status:"fixture"},
{id:"v2-leads",name:"V2 · Clientes potenciales",category:"AgntiaPro V2",description:"Leads con filtros y estado",Component:V2Leads,status:"fixture"},
{id:"v2-auditoria",name:"V2 · Auditoría",category:"AgntiaPro V2",description:"Hallazgos numerados",Component:V2Auditoria,status:"fixture"},
{id:"v2-verifactu",name:"V2 · Factura VERI*FACTU",category:"AgntiaPro V2",description:"Factura aceptada y trazada",Component:V2Verifactu,status:"fixture"},
{id:"v2-baja",name:"V2 · Baja médica",category:"AgntiaPro V2",description:"Baja de una persona del equipo",Component:V2Baja,status:"fixture"},
{id:"v2-alta",name:"V2 · Alta",category:"AgntiaPro V2",description:"Nueva incorporación",Component:V2Alta,status:"fixture"},
{id:"v2-nomina",name:"V2 · Nóminas",category:"AgntiaPro V2",description:"Nóminas del mes",Component:V2Nomina,status:"fixture"},
{id:"v2-segundo-plano",name:"V2 · Segundo plano",category:"AgntiaPro V2",description:"Opciones de autonomía",Component:V2SegundoPlano,status:"fixture"},
{id:"v2-compartir",name:"V2 · Compartir",category:"AgntiaPro V2",description:"Hoja inferior de compartir",Component:V2Compartir,status:"fixture"},
{id:"v2-llamada",name:"V2 · Llamada en directo",category:"AgntiaPro V2",description:"LAIA atiende una llamada",Component:V2Llamada,status:"fixture"},
{id:"v2-inicio-buscador",name:"V2 · Inicio con buscador",category:"AgntiaPro V2",description:"Buscador y apps",Component:V2InicioBuscador,status:"fixture"},
{id:"v2-perfil-laia",name:"V2 · Perfil de Laia",category:"AgntiaPro V2",description:"Perfil, nivel y habilidades",Component:V2PerfilLaia,status:"fixture"},
{id:"v2-noticias",name:"V2 · Noticias",category:"AgntiaPro V2",description:"Noticias para tu negocio",Component:V2Noticias,status:"fixture"},
{id:"v2-reels",name:"V2 · Reels",category:"AgntiaPro V2",description:"Vídeo corto vertical",Component:V2Reels,status:"fixture"},
{id:"v2-cursos",name:"V2 · Cursos",category:"AgntiaPro V2",description:"Catálogo de cursos",Component:V2Cursos,status:"fixture"},
{id:"v2-formacion",name:"V2 · Formación",category:"AgntiaPro V2",description:"Lecciones de un curso",Component:V2Formacion,status:"fixture"},
{id:"v2-control-laia",name:"V2 · Control de LAIA",category:"AgntiaPro V2",description:"Grafo, modos y consumo",Component:V2ControlLaia,status:"fixture"},
{id:"v2-videollamada",name:"V2 · Videollamada",category:"AgntiaPro V2",description:"Llamada con notas en vivo",Component:V2Videollamada,status:"fixture"},
{id:"v2d-tareas",name:"V2 oscuro · Tareas pendientes",category:"AgntiaPro V2",description:"Oscuro · lista por persona",Component:V2TareasPendientes,status:"fixture"},
{id:"v2d-editar-tarea",name:"V2 oscuro · Editar tarea",category:"AgntiaPro V2",description:"Oscuro · hoja de edición",Component:V2EditarTarea,status:"fixture"},
{id:"v2d-mes",name:"V2 oscuro · Calendario mensual",category:"AgntiaPro V2",description:"Oscuro · eventos por persona",Component:V2CalendarioMes,status:"fixture"},
{id:"v2d-sprint",name:"V2 oscuro · Sprint semanal",category:"AgntiaPro V2",description:"Oscuro · columnas y carga por persona",Component:V2SprintSemana,status:"fixture"},
{id:"v2d-rota",name:"V2 oscuro · Rota diaria",category:"AgntiaPro V2",description:"Oscuro · jornada de Laia",Component:V2RotaDiaria,status:"fixture"},
{id:"v2d-solicitudes",name:"V2 oscuro · Solicitudes de equipo",category:"AgntiaPro V2",description:"Oscuro · confirmar o suprimir",Component:V2Solicitudes,status:"fixture"},
{id:"v2b-tu-equipo",name:"V2 marca · Tu equipo digital",category:"AgntiaPro V2",description:"Marca · fotos reales y estado",Component:V2TuEquipo,status:"fixture"},
{id:"v2b-video-laia",name:"V2 marca · Videollamada con Laia",category:"AgntiaPro V2",description:"Marca · Laia a pantalla completa",Component:V2VideoLaia,status:"fixture"},
{id:"v2n-nueva-automatizacion",name:"V2 negro · Nueva automatización",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2NuevaAutomatizacion,status:"fixture"},
{id:"v2n-automatizaciones",name:"V2 negro · Automatizaciones",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2Automatizaciones,status:"fixture"},
{id:"v2n-proyectos",name:"V2 negro · Proyectos vacío",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2ProyectosVacio,status:"fixture"},
{id:"v2n-sandbox",name:"V2 negro · Tu empresa al 70%",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2Sandbox,status:"fixture"},
{id:"v2n-misiones",name:"V2 negro · Mapa de misiones",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2MapaMisiones,status:"fixture"},
{id:"v2n-precios",name:"V2 negro · Precios",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2Precios,status:"fixture"},
{id:"v2n-nivel",name:"V2 negro · Nivel desbloqueado",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2NivelDesbloqueado,status:"fixture"},
{id:"v2n-semana1",name:"V2 negro · Semana 1",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2Semana1,status:"fixture"},
{id:"v2n-elige-empresa",name:"V2 negro · Elige tu empresa",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2EligeEmpresa,status:"fixture"},
{id:"v2n-formacion-inicio",name:"V2 negro · Formación · inicio",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2FormacionInicio,status:"fixture"},
{id:"v2n-serie",name:"V2 negro · Serie · portada",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2SeriePortada,status:"fixture"},
{id:"v2n-bienvenida-formacion",name:"V2 negro · Bienvenida Formación",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2BienvenidaFormacion,status:"fixture"},
{id:"v2n-formacion-equipo",name:"V2 negro · Formación del equipo",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2FormacionEquipo,status:"fixture"},
{id:"v2n-perfil-empresa",name:"V2 negro · Perfil de empresa",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2PerfilEmpresa,status:"fixture"},
{id:"v2n-perfil-portada",name:"V2 negro · Perfil con portada",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2PerfilPortada,status:"fixture"},
{id:"v2n-galeria",name:"V2 negro · Fotos del equipo",category:"AgntiaPro V2",description:"Modo oscuro con fotos reales",Component:V2GaleriaEquipo,status:"fixture"},
{id:"full-app",name:"Aplicación completa",category:"Aplicación",description:"App.tsx original, navegación y shell reales en tenant demo",Component:FullApp,status:"demo"},
{id:"landing",name:"Landing",category:"Público",description:"Landing real recuperada de la rama de diseño, aislada en UI Lab",Component:Landing,status:"demo"},
{id:"login-v3",name:"Login V3 · Acceso",category:"Público",description:"Acceso editorial V3: OAuth, LAIA sin cuenta, contraseña e invitación, sin servicios conectados",Component:LoginV3,status:"fixture"},
{id:"lucas-world-studio",name:"Gonzo · Agntia World Studio",category:"Trabajo",description:"Estudio de mundos: botones que se transforman, menú derecho, personajes y modo jugar. Foto de referencia, sin motor",Component:WorldStudio,status:"fixture"},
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
