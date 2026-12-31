// Lo que hay en el menú de abajo: cada sitio con una explicación muy corta y lo que lleva dentro.
//
// MENU_ABAJO_V1 - un sitio nuevo de la app entra aquí con su línea; así todo lo que se puede abrir está en el menú.
import { Activity, Archive, BookOpen, Building2, Code2, Feather, Gamepad2, GraduationCap, House, LayoutGrid, Lightbulb, ListChecks, MessageCircle, MessagesSquare, PanelLeft, PanelsTopLeft, Phone, Mail, Plus, Search, Settings, UserRound, Users, BarChart3, CalendarDays, FolderKanban, type LucideIcon } from "lucide-react";
import { APPS_MODELO } from "@agente/domain/modelos-chat";
import { MODULO_IDS } from "@agente/domain/fichas";
import { APP, CARPETAS } from "../workspaces/escritorio-v1/catalogo";
import { MI_ESPACIO } from "./mi-espacio";
import type { AppView } from "./SidebarV2";

export interface Fila { id: string; label: string; que: string; icon?: LucideIcon; foto?: string; abre?: (() => void) | undefined; dentro?: Fila[] }

/** Una línea por sitio: qué haces ahí. Tiene que caber en media pantalla de móvil. */
export const QUE: Partial<Record<AppView, string>> = {
  today: "Lo que te espera hoy", tasks: "Lo que hay que hacer", agenda: "Tu día y el del equipo", projects: "En qué andáis", whatsapp: "Correo, WhatsApp y llamadas", correo: "Escribir un correo",
  drive: "Tus archivos", docs: "Escribir textos", hojas: "Cuentas y tablas", pdf: "Leer y firmar", perfil: "Tu página y tu cuenta", documents: "Lo guardado por todos", team: "Personas y agentes", memory: "Lo que la app sabe",
  "command-studio": "Crear imagen, vídeo y web", gaming: "El Mundo y los juegos", elia: "Charlar con ella", "centro-mando": "Tus números", formation: "Aprender a usar esto", libro: "Cómo funciona todo", patrimonio: "Historia de tus archivos", apps: "Todas juntas",
  clientes: "Quién te compra", compras: "Lo que pides", gastos: "Lo que pagas", inventario: "Lo que te queda", contratos: "Lo firmado y cuándo acaba", personal: "Datos de tu gente", facturas: "Lo que cobras y pagas", tesoreria: "Dinero que entra y sale",
  cobros: "Quién te debe", tienda: "Lo que vendes", atencion: "Lo que te piden", posventa: "Volver a quien compró", portal: "La página de tu cliente", diseno: "Pedir un diseño", redes: "Lo que publicas", objetivos: "Tus metas",
  seleccion: "Quién quiere entrar", automatizaciones: "Pedir siempre lo mismo", procedimientos: "Cómo se hace, paso a paso", mantenimiento: "Lo que toca revisar", produccion: "Cada pedido y su fecha", cumplimiento: "Impuestos y licencias",
};
const CARPETA_QUE: Record<string, string> = { "c-dinero": "Facturas, cobros y caja", "c-clientes": "Cuidar a quien compra", "c-crecer": "Darte a conocer", "c-operar": "El trabajo de cada día", "c-modelos": "Hablar con cada IA" };

export interface Puertas {
  ir: (v: AppView) => void; canal: (c: string) => void; talk: (id: string) => void; perfil: (id: string) => void; chatNuevo: () => void; buscar: () => void; ajustes: () => void; empresa: () => void; codigo: () => void; observar: () => void; menuDeAntes: () => void;
  agentes: readonly { id: string; title: string }[];
}
export function filas(p: Puertas): Fila[] {
  const va = (id: AppView, label: string, icon: LucideIcon, dentro?: Fila[]): Fila => ({ id, label, que: QUE[id] ?? "", icon, abre: () => p.ir(id), ...(dentro ? { dentro } : {}) });
  const app = (id: string): Fila[] => { const a = APP.get(id); if (!a || !("va" in a.abre)) return []; const v = a.abre.va; return [{ id: v, label: a.nombre, que: QUE[v] ?? APPS_MODELO.find((m) => m.id === v)?.casa ?? "", icon: a.dibujo, abre: () => p.ir(v) }]; };
  const nombres = p.agentes.map((a) => a.title);
  return [
    { id: "buscar", label: "Buscar", que: "En toda la app", icon: Search, abre: p.buscar },
    { id: "chats", label: "Chats", que: nombres.length > 2 ? `${nombres.slice(0, 2).join(", ")} y más` : nombres.join(" y ") || "Tus conversaciones", icon: MessagesSquare, dentro: [
      { id: "chat-nuevo", label: "Chat nuevo", que: "El de antes se guarda", icon: Plus, abre: p.chatNuevo }, ...p.agentes.map((a): Fila => ({ id: `chat-${a.id}`, label: a.title, que: "Seguir hablando", foto: a.id, abre: () => p.talk(a.id) }))] },
    va("today", "Inicio", House), va("tasks", "Tareas", ListChecks), va("agenda", "Agenda", CalendarDays),
    va("whatsapp", "Mensajes", MessageCircle, [{ id: "canal-correo", label: "Correo", que: "Lo que te escriben", icon: Mail, abre: () => p.canal("Correo") }, { id: "canal-whatsapp", label: "WhatsApp", que: "Mensajes de clientes", icon: MessageCircle, abre: () => p.canal("WhatsApp") }, { id: "canal-telefono", label: "Teléfono", que: "Tus llamadas", icon: Phone, abre: () => p.canal("Teléfono") }]),
    { id: "espacio", label: "Mi espacio", que: "Tus archivos y tu página", icon: UserRound, dentro: [...MI_ESPACIO.map((i) => va(i.id, i.label, i.icon)), ...app("perfil"), ...app("patrimonio")] },
    { id: "trabajo", label: "Mi negocio", que: "Clientes, compras y gastos", icon: Building2, dentro: [...["clientes", "compras", "gastos", "inventario", "contratos", "personal"].flatMap(app), ...CARPETAS.filter((c) => c.id !== "c-modelos").flatMap((c) => c.dentro.flatMap(app)), va("documents", "Archivos de la empresa", Archive)] },
    va("projects", "Proyectos", FolderKanban),
    va("team", "Equipo", Users, p.agentes.map((a): Fila => ({ id: `perfil-${a.id}`, label: a.title, que: "Su perfil y su muro", foto: a.id, abre: () => p.perfil(a.id) }))),
    va("memory", "Conocimiento", Lightbulb), va("command-studio", "Estudio", PanelsTopLeft), va("elia", "Elia", Feather), va("gaming", "Gaming", Gamepad2),
    va("apps", "Apps", LayoutGrid, CARPETAS.map((c): Fila => ({ id: c.id, label: c.nombre, que: CARPETA_QUE[c.id] ?? "", icon: LayoutGrid, dentro: c.dentro.flatMap(app) }))),
    va("centro-mando", "Analítica", BarChart3), va("formation", "Formación", GraduationCap), va("libro", "El libro", BookOpen),
    { id: "empresa", label: "Mi empresa", que: "Cómo es y cómo trabaja", icon: Building2, abre: p.empresa },
    { id: "codigo", label: "Agntia Code", que: "Hacer programas", icon: Code2, abre: p.codigo }, { id: "observar", label: "Observabilidad", que: "Qué hacen los agentes", icon: Activity, abre: p.observar },
    { id: "ajustes", label: "Ajustes", que: "Voces, tema y sesión", icon: Settings, abre: p.ajustes },
    { id: "menu-antes", label: "Menú de antes", que: "Ordenar chats y accesos", icon: PanelLeft, abre: p.menuDeAntes },
  ];
}
/** Todos los sitios que se alcanzan desde aquí, para comprobar que no falta ninguno. */
export const alcanza = (f: readonly Fila[]): string[] => f.flatMap((x) => [x.id, ...alcanza(x.dentro ?? [])]);
export const DE_LA_EMPRESA: readonly string[] = MODULO_IDS;
/** Lo que importa menos baja; lo marcado sube. */
export function coloca(f: readonly Fila[], g: { arriba: readonly string[]; abajo: readonly string[] }): Fila[] {
  const n = (x: Fila) => { const a = g.arriba.indexOf(x.id), b = g.abajo.indexOf(x.id); return a >= 0 ? a - 1000 : b >= 0 ? 1000 + b : 0; };
  return f.map((x, i) => ({ x, i })).sort((a, b) => n(a.x) - n(b.x) || a.i - b.i).map(({ x }) => x);
}
