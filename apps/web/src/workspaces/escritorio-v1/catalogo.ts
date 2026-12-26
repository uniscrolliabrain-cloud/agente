// ESCRITORIO_V1 - qué aplicaciones hay, qué abre cada una y dónde empieza.
import {
  Activity, BarChart3, Boxes, Brush, Building2, CalendarDays, ClipboardCheck, Code2, CreditCard, Factory, FileSignature, FileText, FileType2, Files, Flag, FolderKanban, Gamepad2, Gauge, GraduationCap, Handshake, HardDrive, HeartHandshake,
  IdCard, Landmark, LayoutDashboard, LifeBuoy, ListChecks, Mail, MessageCircle, PanelsTopLeft, Receipt, Settings, Share2, Sheet, ShieldCheck, ShoppingCart, Store, UserPlus, UserRound, Users, Workflow, Wrench, type LucideIcon,
} from "lucide-react";
import type { AppView } from "../../components/SidebarV2";

export type Capa = "empresa" | "codigo" | "observabilidad" | "ajustes";
/** Color del dibujo provisional, mientras no haya logo. */
export type Tono = "violeta" | "noche" | "lila" | "oro" | "niebla";
export interface App { id: string; nombre: string; dibujo: LucideIcon; tono: Tono; busca?: string; abre: { va: AppView } | { capa: Capa } | { falta: string } }

const va = (id: string, nombre: string, dibujo: LucideIcon, tono: Tono, view: AppView, busca = ""): App => ({ id, nombre, dibujo, tono, busca, abre: { va: view } });
const capa = (id: Capa, nombre: string, dibujo: LucideIcon, busca = ""): App => ({ id, nombre, dibujo, tono: "noche", busca, abre: { capa: id } });
/** Para una aplicación que aún no funciona: dice qué le falta. Hoy no hay ninguna. */
export const falta = (id: string, nombre: string, dibujo: LucideIcon, que: string, busca = ""): App => ({ id, nombre, dibujo, tono: "niebla", busca, abre: { falta: que } });

export const APPS: readonly App[] = [
  va("agenda", "Agenda", CalendarDays, "violeta", "agenda", "calendario citas"), va("correo", "Correo", Mail, "violeta", "correo", "email mensaje escribir"), va("mensajes", "Mensajes", MessageCircle, "violeta", "whatsapp", "whatsapp teléfono"), va("tareas", "Tareas", ListChecks, "violeta", "tasks", "pendiente"),
  va("clientes", "Clientes", Handshake, "noche", "clientes", "crm contactos ventas"), va("proyectos", "Proyectos", FolderKanban, "noche", "projects", "cartera oportunidades"), va("documentos", "Documentos", FileText, "lila", "docs", "word escribir"), va("hojas", "Hojas", Sheet, "lila", "hojas", "excel cálculo"),
  va("drive", "Drive", HardDrive, "lila", "drive", "archivos carpetas fotos"), va("pdf", "PDF", FileType2, "lila", "pdf", "firmar leer"), va("equipo", "Equipo", Users, "violeta", "team", "personas agentes"), va("centro-de-mando", "Mando", Gauge, "noche", "today", "centro hoy inicio"),
  va("compras", "Compras", ShoppingCart, "oro", "compras", "proveedores pedidos"), va("gastos", "Gastos", Receipt, "oro", "gastos", "tickets"), va("inventario", "Inventario", Boxes, "oro", "inventario", "almacén stock"), va("contratos", "Contratos", FileSignature, "oro", "contratos", "firma"),
  va("personal", "Personal", IdCard, "oro", "personal", "plantilla empleados"), va("analitica", "Analítica", BarChart3, "noche", "centro-mando", "datos números"), va("archivos", "Archivos", Files, "lila", "documents", "empresa compartido"), va("formacion", "Formación", GraduationCap, "violeta", "formation", "cursos aprender"),
  va("gaming", "Gaming", Gamepad2, "violeta", "gaming", "juegos mundo"), va("perfil", "Perfil", UserRound, "violeta", "perfil", "cuenta contraseña muro"), va("estudio", "Estudio", PanelsTopLeft, "noche", "command-studio", "operaciones"),
  capa("empresa", "Mi empresa", Building2, "cuaderno"), capa("codigo", "Código", Code2, "agntia code terminal"), capa("observabilidad", "Observar", Activity, "agentes registros consumo"), capa("ajustes", "Ajustes", Settings, "configuración voces caras tema"),
  va("facturas", "Facturas", FileText, "oro", "facturas", "iva emitida recibida dinero"), va("tesoreria", "Tesorería", Landmark, "oro", "tesoreria", "banco dinero saldo caja"), va("cobros", "Cobros", CreditCard, "oro", "cobros", "pagos deben tarjeta dinero"), va("tienda", "Tienda", Store, "oro", "tienda", "productos precios catálogo"),
  va("atencion", "Atención", LifeBuoy, "violeta", "atencion", "soporte incidencias consultas"), va("posventa", "Posventa", HeartHandshake, "violeta", "posventa", "garantía seguimiento"), va("portal", "Portal", LayoutDashboard, "violeta", "portal", "página cliente enlace"),
  va("diseno", "Diseño", Brush, "lila", "diseno", "logo cartel"), va("redes", "Redes", Share2, "lila", "redes", "instagram publicar"), va("objetivos", "Objetivos", Flag, "lila", "objetivos", "metas"), va("seleccion", "Selección", UserPlus, "lila", "seleccion", "candidatos currículum"),
  va("automatizaciones", "Automático", Workflow, "noche", "automatizaciones", "automatizaciones encargos laia"), va("procedimientos", "Procesos", ClipboardCheck, "noche", "procedimientos", "procedimientos pasos lista"), va("mantenimiento", "Mantener", Wrench, "noche", "mantenimiento", "mantenimiento averías revisar"),
  va("produccion", "Producción", Factory, "noche", "produccion", "pedidos entregas"), va("cumplimiento", "Normas", ShieldCheck, "noche", "cumplimiento", "cumplimiento impuestos seguros licencias"),
];
export const APP = new Map(APPS.map((a) => [a.id, a]));
export interface Carpeta { id: string; nombre: string; dentro: readonly string[] }
export const CARPETAS: readonly Carpeta[] = [
  { id: "c-dinero", nombre: "Dinero", dentro: ["facturas", "tesoreria", "cobros", "tienda"] },
  { id: "c-clientes", nombre: "Atender", dentro: ["atencion", "posventa", "portal"] },
  { id: "c-crecer", nombre: "Crecer", dentro: ["diseno", "redes", "objetivos", "seleccion"] },
  { id: "c-operar", nombre: "Operar", dentro: ["automatizaciones", "procedimientos", "mantenimiento", "produccion", "cumplimiento"] },
];
export const CARPETA = new Map(CARPETAS.map((c) => [c.id, c]));
export const lista = (a: App) => !("falta" in a.abre);

const INICIO: string[][] = [APPS.slice(0, 16).map((a) => a.id), [...APPS.slice(16).map((a) => a.id).filter((id) => !CARPETAS.some((c) => c.dentro.includes(id))), ...CARPETAS.map((c) => c.id)]];
/** Caben menos en la primera, que lleva la tarjeta de hoy. */
export const CABEN = (page: number) => page === 0 ? 16 : 24;
/** El orden guardado, sin inventos ni repetidos y con lo nuevo al final. */
export function ordena(saved: unknown): string[][] {
  const known = new Set(INICIO.flat()), seen = new Set<string>(), pages = Array.isArray(saved) ? saved.slice(0, 8).map((p) => Array.isArray(p) ? p.filter((id): id is string => typeof id === "string" && known.has(id) && !seen.has(id) && Boolean(seen.add(id))) : []) : [];
  if (!seen.size) return INICIO.map((p) => [...p]);
  return reparte([...pages.slice(0, -1), [...pages.at(-1)!, ...[...known].filter((id) => !seen.has(id))]]);
}
/** Lo que no cabe pasa a la siguiente; las páginas vacías desaparecen. */
export function reparte(pages: readonly (readonly string[])[]): string[][] {
  const out: string[][] = []; let over: string[] = [];
  for (let i = 0; i < pages.length || over.length; i++) { const all = [...over, ...pages[i] ?? []]; out.push(all.slice(0, CABEN(i))); over = all.slice(CABEN(i)); }
  return out.filter((p, i) => i === 0 || p.length);
}
/** Pone `id` en el sitio de `antes` o, si no hay, al final de la página. */
export function mueve(pages: readonly (readonly string[])[], id: string, page: number, antes: string | null): string[][] {
  if (id === antes) return pages.map((p) => [...p]);
  const from = pages[page]?.indexOf(id) ?? -1, to = antes ? pages[page]?.indexOf(antes) ?? -1 : -1;
  const next = pages.map((p) => p.filter((x) => x !== id)); while (next.length <= page) next.push([]);
  const list = next[page]!, at = antes ? list.indexOf(antes) : -1;
  // Hacia delante ocupa el sitio del otro; hacia atrás, se pone delante.
  list.splice(at < 0 ? list.length : from >= 0 && from < to ? at + 1 : at, 0, id);
  return next;
}
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function encuentra(text: string): App[] {
  const words = plain(text).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const score = (a: App) => { const name = plain(a.nombre), all = `${name} ${a.id} ${plain(a.busca ?? "")}`; return words.every((w) => all.includes(w)) ? (name.startsWith(words[0]!) ? 0 : name.includes(words[0]!) ? 1 : 2) + (lista(a) ? 0 : 3) : -1; };
  return APPS.map((a) => ({ a, n: score(a) })).filter((x) => x.n >= 0).sort((x, y) => x.n - y.n).map((x) => x.a);
}
