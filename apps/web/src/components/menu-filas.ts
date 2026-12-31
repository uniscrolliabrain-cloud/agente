// Lo que hay en el menú de abajo: cada sitio con una explicación muy corta y lo que lleva dentro.
//
// MENU_ABAJO_V1 - un sitio nuevo de la app entra aquí con su línea; así todo lo que se puede abrir está en el menú.
import { txt } from "../i18n/index.ts";
import { Activity, Archive, BookOpen, Building2, Code2, Feather, Gamepad2, GraduationCap, House, LayoutGrid, Lightbulb, ListChecks, MessageCircle, MessagesSquare, PanelLeft, PanelsTopLeft, Phone, Mail, Plus, Search, Settings, UserRound, Users, BarChart3, CalendarDays, FolderKanban, type LucideIcon } from "lucide-react";
import { APPS_MODELO } from "@agente/domain/modelos-chat";
import { MODULO_IDS } from "@agente/domain/fichas";
import { APP, CARPETAS } from "../workspaces/escritorio-v1/catalogo";
import { MI_ESPACIO } from "./mi-espacio";
import type { AppView } from "./SidebarV2";

export interface Fila { id: string; label: string; que: string; icon?: LucideIcon; foto?: string; abre?: (() => void) | undefined; dentro?: Fila[] }

/** Una línea por sitio: qué haces ahí. Tiene que caber en media pantalla de móvil. */
export const QUE: Partial<Record<AppView, string>> = {
  today: txt("Lo que te espera hoy"), tasks: txt("Lo que hay que hacer"), agenda: txt("Tu día y el del equipo"), projects: txt("En qué andáis"), whatsapp: txt("Correo, WhatsApp y llamadas"), correo: txt("Escribir un correo"),
  drive: txt("Tus archivos"), docs: txt("Escribir textos"), hojas: txt("Cuentas y tablas"), pdf: txt("Leer y firmar"), perfil: txt("Tu página y tu cuenta"), documents: txt("Lo guardado por todos"), team: txt("Personas y agentes"), memory: txt("Lo que la app sabe"),
  "command-studio": txt("Crear imagen, vídeo y web"), gaming: "El Mundo y los juegos", elia: txt("Charlar con ella"), "centro-mando": txt("Tus números"), formation: txt("Aprender a usar esto"), libro: txt("Cómo funciona todo"), patrimonio: txt("Historia de tus archivos"), apps: txt("Todas juntas"),
  clientes: txt("Quién te compra"), compras: txt("Lo que pides"), gastos: txt("Lo que pagas"), inventario: txt("Lo que te queda"), contratos: txt("Lo firmado y cuándo acaba"), personal: txt("Datos de tu gente"), facturas: txt("Lo que cobras y pagas"), tesoreria: txt("Dinero que entra y sale"),
  cobros: txt("Quién te debe"), tienda: txt("Lo que vendes"), atencion: txt("Lo que te piden"), posventa: txt("Volver a quien compró"), portal: txt("La página de tu cliente"), diseno: txt("Pedir un diseño"), redes: txt("Lo que publicas"), objetivos: txt("Tus metas"),
  seleccion: txt("Quién quiere entrar"), automatizaciones: txt("Pedir siempre lo mismo"), procedimientos: txt("Cómo se hace, paso a paso"), mantenimiento: txt("Lo que toca revisar"), produccion: txt("Cada pedido y su fecha"), cumplimiento: txt("Impuestos y licencias"),
};
const CARPETA_QUE: Record<string, string> = { "c-dinero": txt("Facturas, cobros y caja"), "c-clientes": txt("Cuidar a quien compra"), "c-crecer": txt("Darte a conocer"), "c-operar": txt("El trabajo de cada día"), "c-modelos": txt("Hablar con cada IA") };

export interface Puertas {
  ir: (v: AppView) => void; canal: (c: string) => void; talk: (id: string) => void; perfil: (id: string) => void; chatNuevo: () => void; buscar: () => void; ajustes: () => void; empresa: () => void; codigo: () => void; observar: () => void; menuDeAntes: () => void;
  agentes: readonly { id: string; title: string }[];
}
export function filas(p: Puertas): Fila[] {
  const va = (id: AppView, label: string, icon: LucideIcon, dentro?: Fila[]): Fila => ({ id, label, que: QUE[id] ?? "", icon, abre: () => p.ir(id), ...(dentro ? { dentro } : {}) });
  const app = (id: string): Fila[] => { const a = APP.get(id); if (!a || !("va" in a.abre)) return []; const v = a.abre.va; return [{ id: v, label: a.nombre, que: QUE[v] ?? APPS_MODELO.find((m) => m.id === v)?.casa ?? "", icon: a.dibujo, abre: () => p.ir(v) }]; };
  const nombres = p.agentes.map((a) => a.title);
  return [
    { id: "buscar", label: txt("Buscar"), que: txt("En toda la app"), icon: Search, abre: p.buscar },
    { id: "chats", label: "Chats", que: nombres.length > 2 ? `${nombres.slice(0, 2).join(", ")} y más` : nombres.join(" y ") || txt("Tus conversaciones"), icon: MessagesSquare, dentro: [
      { id: "chat-nuevo", label: txt("Chat nuevo"), que: txt("El de antes se guarda"), icon: Plus, abre: p.chatNuevo }, ...p.agentes.map((a): Fila => ({ id: `chat-${a.id}`, label: a.title, que: txt("Seguir hablando"), foto: a.id, abre: () => p.talk(a.id) }))] },
    va("today", txt("Inicio"), House), va("tasks", txt("Tareas"), ListChecks), va("agenda", txt("Agenda"), CalendarDays),
    va("whatsapp", txt("Mensajes"), MessageCircle, [{ id: "canal-correo", label: txt("Correo"), que: txt("Lo que te escriben"), icon: Mail, abre: () => p.canal("Correo") }, { id: "canal-whatsapp", label: "WhatsApp", que: txt("Mensajes de clientes"), icon: MessageCircle, abre: () => p.canal("WhatsApp") }, { id: "canal-telefono", label: txt("Teléfono"), que: txt("Tus llamadas"), icon: Phone, abre: () => p.canal("Teléfono") }]),
    { id: "espacio", label: txt("Mi espacio"), que: txt("Tus archivos y tu página"), icon: UserRound, dentro: [...MI_ESPACIO.map((i) => va(i.id, i.label, i.icon)), ...app("perfil"), ...app("patrimonio")] },
    { id: "trabajo", label: txt("Mi negocio"), que: txt("Clientes, compras y gastos"), icon: Building2, dentro: [...["clientes", "compras", "gastos", "inventario", "contratos", "personal"].flatMap(app), ...CARPETAS.filter((c) => c.id !== "c-modelos").flatMap((c) => c.dentro.flatMap(app)), va("documents", txt("Archivos de la empresa"), Archive)] },
    va("projects", txt("Proyectos"), FolderKanban),
    va("team", txt("Equipo"), Users, p.agentes.map((a): Fila => ({ id: `perfil-${a.id}`, label: a.title, que: txt("Su perfil y su muro"), foto: a.id, abre: () => p.perfil(a.id) }))),
    va("memory", txt("Conocimiento"), Lightbulb), va("command-studio", txt("Estudio"), PanelsTopLeft), va("elia", "Elia", Feather), va("gaming", "Gaming", Gamepad2),
    va("apps", "Apps", LayoutGrid, CARPETAS.map((c): Fila => ({ id: c.id, label: c.nombre, que: CARPETA_QUE[c.id] ?? "", icon: LayoutGrid, dentro: c.dentro.flatMap(app) }))),
    va("centro-mando", txt("Analítica"), BarChart3), va("formation", txt("Formación"), GraduationCap), va("libro", txt("El libro"), BookOpen),
    { id: "empresa", label: txt("Mi empresa"), que: txt("Cómo es y cómo trabaja"), icon: Building2, abre: p.empresa },
    { id: "codigo", label: "Agntia Code", que: txt("Hacer programas"), icon: Code2, abre: p.codigo }, { id: "observar", label: txt("Observabilidad"), que: txt("Qué hacen los agentes"), icon: Activity, abre: p.observar },
    { id: "ajustes", label: txt("Ajustes"), que: txt("Voces, tema y sesión"), icon: Settings, abre: p.ajustes },
    { id: "menu-antes", label: txt("Menú de antes"), que: txt("Ordenar chats y accesos"), icon: PanelLeft, abre: p.menuDeAntes },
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
