// ESCRITORIO_V1 - qué aplicaciones hay, qué abre cada una y dónde empieza.
import {
  Activity, Atom, AudioWaveform, BarChart3, Bot, Cat, Cpu, Diamond, Flame, Gem, Orbit, Package, Rabbit, Sparkle, Waves, Wind, Zap, BookOpen, Boxes, Brush, Building2, CalendarDays, ClipboardCheck, Code2, CreditCard, Factory, Feather, FileSignature, FileText, FileType2, Files, Flag, FolderKanban, Gamepad2, Gauge, GraduationCap, Handshake, HardDrive, HeartHandshake,
  IdCard, Landmark, LayoutDashboard, Library, Lightbulb, LifeBuoy, ListChecks, Mail, MessageCircle, Mic, PanelsTopLeft, Receipt, Settings, Share2, Sheet, ShieldCheck, ShoppingCart, Store, UserPlus, UserRound, Users, Workflow, Wrench, type LucideIcon,
} from "lucide-react";
import { APPS_MODELO, type ModeloAppId } from "@agente/domain/modelos-chat";
import type { AppView } from "../../components/SidebarV2";

export type Capa = "empresa" | "codigo" | "observabilidad" | "ajustes";
export interface App { id: string; nombre: string; dibujo: LucideIcon; busca?: string; abre: { va: AppView } | { capa: Capa } | { falta: string } }

const va = (id: string, nombre: string, dibujo: LucideIcon, view: AppView, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { va: view } });
const capa = (id: Capa, nombre: string, dibujo: LucideIcon, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { capa: id } });
/** Para una aplicación que aún no funciona: dice qué le falta. Hoy no hay ninguna. */
export const falta = (id: string, nombre: string, dibujo: LucideIcon, que: string, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { falta: que } });

/** Dibujos propios: los logos de cada casa son suyos. */
const DIBUJO: Readonly<Record<ModeloAppId, LucideIcon>> = { "m-gpt": Bot, "m-claude": Sparkle, "m-gemini": Gem, "m-grok": Orbit, "m-muse": AudioWaveform, "m-deepseek": Waves, "m-qwen": Cat, "m-ergo": Package, "m-mistral": Wind, "m-minimax": Rabbit, "m-glm": Diamond, "m-nemotron": Cpu, "m-particle": Atom, "m-flint": Zap, "m-salamandra": Flame };

export const APPS: readonly App[] = [
  va("agenda", "Agenda", CalendarDays, "agenda", "calendario citas"), va("correo", "Correo", Mail, "correo", "email mensaje escribir"), va("mensajes", "Mensajes", MessageCircle, "whatsapp", "whatsapp teléfono"), va("tareas", "Tareas", ListChecks, "tasks", "pendiente"),
  va("clientes", "Clientes", Handshake, "clientes", "crm contactos ventas"), va("proyectos", "Proyectos", FolderKanban, "projects", "cartera oportunidades"), va("documentos", "Documentos", FileText, "docs", "word escribir"), va("hojas", "Hojas", Sheet, "hojas", "excel cálculo"),
  va("drive", "Drive", HardDrive, "drive", "archivos carpetas fotos"), va("pdf", "PDF", FileType2, "pdf", "firmar leer"), va("equipo", "Equipo", Users, "team", "personas agentes"), va("centro-de-mando", "Mando", Gauge, "today", "centro hoy inicio"),
  va("compras", "Compras", ShoppingCart, "compras", "proveedores pedidos"), va("gastos", "Gastos", Receipt, "gastos", "tickets"), va("inventario", "Inventario", Boxes, "inventario", "almacén stock"), va("contratos", "Contratos", FileSignature, "contratos", "firma"),
  va("personal", "Personal", IdCard, "personal", "plantilla empleados"), va("analitica", "Analítica", BarChart3, "centro-mando", "datos números"), va("archivos", "Archivos", Files, "documents", "empresa compartido"), va("formacion", "Formación", GraduationCap, "formation", "cursos aprender"),
  va("gaming", "Gaming", Gamepad2, "gaming", "juegos mundo"), va("elia", "Elia", Feather, "elia", "personaje isla charla amiga"), va("perfil", "Perfil", UserRound, "perfil", "cuenta contraseña muro"), va("estudio", "Estudio", PanelsTopLeft, "command-studio", "crear imagen vídeo música web creativo"), va("conocimiento", "Conocimiento", Lightbulb, "memory", "memoria fotos vídeos buscar saber"),
  capa("empresa", "Mi empresa", Building2, "cuaderno"), capa("codigo", "Código", Code2, "agntia code terminal"), capa("observabilidad", "Observar", Activity, "agentes registros consumo"), capa("ajustes", "Ajustes", Settings, "configuración voces caras tema"),
  va("facturas", "Facturas", FileText, "facturas", "iva emitida recibida dinero"), va("tesoreria", "Tesorería", Landmark, "tesoreria", "banco dinero saldo caja"), va("cobros", "Cobros", CreditCard, "cobros", "pagos deben tarjeta dinero"), va("tienda", "Tienda", Store, "tienda", "productos precios catálogo"),
  va("atencion", "Atención", LifeBuoy, "atencion", "soporte incidencias consultas"), va("posventa", "Posventa", HeartHandshake, "posventa", "garantía seguimiento"), va("portal", "Portal", LayoutDashboard, "portal", "página cliente enlace"),
  va("diseno", "Diseño", Brush, "diseno", "logo cartel"), va("redes", "Redes", Share2, "redes", "instagram publicar"), va("objetivos", "Objetivos", Flag, "objetivos", "metas"), va("seleccion", "Selección", UserPlus, "seleccion", "candidatos currículum"),
  va("automatizaciones", "Automático", Workflow, "automatizaciones", "automatizaciones encargos laia"), va("procedimientos", "Procesos", ClipboardCheck, "procedimientos", "procedimientos pasos lista"), va("mantenimiento", "Mantener", Wrench, "mantenimiento", "mantenimiento averías revisar"),
  va("produccion", "Producción", Factory, "produccion", "pedidos entregas"), va("cumplimiento", "Normas", ShieldCheck, "cumplimiento", "cumplimiento impuestos seguros licencias"),
  va("libro", "El libro", BookOpen, "libro", "ayuda manual wiki ebook guía cómo se hace duda"),
  va("podcast", "Podcast", Mic, "podcast", "entrevista grabar voz cantar autotune vídeo"),
  va("patrimonio", "Patrimonio", Library, "patrimonio", "archivos descargas grafo colecciones historial versiones damask"),
  ...APPS_MODELO.map((a) => va(a.id, a.nombre, DIBUJO[a.id], a.id, `modelo ia inteligencia artificial chat ${a.casa} ${a.busca}`)),
];
export const APP = new Map(APPS.map((a) => [a.id, a]));
export interface Carpeta { id: string; nombre: string; dentro: readonly string[] }
export const CARPETAS: readonly Carpeta[] = [
  { id: "c-dinero", nombre: "Dinero", dentro: ["facturas", "tesoreria", "cobros", "tienda"] },
  { id: "c-clientes", nombre: "Atender", dentro: ["atencion", "posventa", "portal"] },
  { id: "c-crecer", nombre: "Crecer", dentro: ["diseno", "redes", "objetivos", "seleccion"] },
  { id: "c-operar", nombre: "Operar", dentro: ["automatizaciones", "procedimientos", "mantenimiento", "produccion", "cumplimiento"] },
  { id: "c-modelos", nombre: "Modelos IA", dentro: APPS_MODELO.map((a) => a.id) },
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
