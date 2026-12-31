// ESCRITORIO_V1 - qué aplicaciones hay, qué abre cada una y dónde empieza.
import {
  Activity, Atom, AudioWaveform, BarChart3, Bot, Cat, Cpu, Diamond, Flame, Gem, Orbit, Package, Rabbit, Sparkle, Waves, Wind, Zap, BookOpen, Boxes, Brush, Building2, CalendarDays, ClipboardCheck, Code2, CreditCard, Factory, Feather, FileSignature, FileText, FileType2, Files, Flag, FolderKanban, Gamepad2, Gauge, GraduationCap, Handshake, HardDrive, HeartHandshake,
  IdCard, Landmark, LayoutDashboard, Library, Lightbulb, LifeBuoy, ListChecks, Mail, MessageCircle, PanelsTopLeft, Receipt, Settings, Share2, Sheet, ShieldCheck, ShoppingCart, Store, UserPlus, UserRound, Users, Workflow, Wrench, type LucideIcon,
} from "lucide-react";
import { APPS_MODELO, type ModeloAppId } from "@agente/domain/modelos-chat";
import type { AppView } from "../../components/SidebarV2";
import { txt } from "../../i18n";

export type Capa = "empresa" | "codigo" | "observabilidad" | "ajustes";
export interface App { id: string; nombre: string; dibujo: LucideIcon; busca?: string; abre: { va: AppView } | { capa: Capa } | { falta: string } }

const va = (id: string, nombre: string, dibujo: LucideIcon, view: AppView, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { va: view } });
const capa = (id: Capa, nombre: string, dibujo: LucideIcon, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { capa: id } });
/** Para una aplicación que aún no funciona: dice qué le falta. Hoy no hay ninguna. */
export const falta = (id: string, nombre: string, dibujo: LucideIcon, que: string, busca = ""): App => ({ id, nombre, dibujo, busca, abre: { falta: que } });

/** Dibujos propios: los logos de cada casa son suyos. */
const DIBUJO: Readonly<Record<ModeloAppId, LucideIcon>> = { "m-gpt": Bot, "m-claude": Sparkle, "m-gemini": Gem, "m-grok": Orbit, "m-muse": AudioWaveform, "m-deepseek": Waves, "m-qwen": Cat, "m-ergo": Package, "m-mistral": Wind, "m-minimax": Rabbit, "m-glm": Diamond, "m-nemotron": Cpu, "m-particle": Atom, "m-flint": Zap, "m-salamandra": Flame };

export const APPS: readonly App[] = [
  va("agenda", txt("Agenda"), CalendarDays, "agenda", txt("calendario citas")), va("correo", txt("Correo"), Mail, "correo", txt("email mensaje escribir")), va("mensajes", txt("Mensajes"), MessageCircle, "whatsapp", txt("whatsapp teléfono")), va("tareas", txt("Tareas"), ListChecks, "tasks", txt("pendiente")),
  va("clientes", txt("Clientes"), Handshake, "clientes", txt("crm contactos ventas")), va("proyectos", txt("Proyectos"), FolderKanban, "projects", txt("cartera oportunidades")), va("documentos", txt("Documentos"), FileText, "docs", txt("word escribir")), va("hojas", txt("Hojas"), Sheet, "hojas", txt("excel cálculo")),
  va("drive", txt("Drive"), HardDrive, "drive", txt("archivos carpetas fotos")), va("pdf", txt("PDF"), FileType2, "pdf", txt("firmar leer")), va("equipo", txt("Equipo"), Users, "team", txt("personas agentes")), va("centro-de-mando", txt("Mando"), Gauge, "today", txt("centro hoy inicio")),
  va("compras", txt("Compras"), ShoppingCart, "compras", txt("proveedores pedidos")), va("gastos", txt("Gastos"), Receipt, "gastos", txt("tickets")), va("inventario", txt("Inventario"), Boxes, "inventario", txt("almacén stock")), va("contratos", txt("Contratos"), FileSignature, "contratos", txt("firma")),
  va("personal", txt("Personal"), IdCard, "personal", txt("plantilla empleados")), va("analitica", txt("Analítica"), BarChart3, "centro-mando", txt("datos números")), va("archivos", txt("Archivos"), Files, "documents", txt("empresa compartido")), va("formacion", txt("Formación"), GraduationCap, "formation", txt("cursos aprender")),
  va("gaming", txt("Gaming"), Gamepad2, "gaming", txt("juegos mundo")), va("elia", txt("Elia"), Feather, "elia", txt("personaje isla charla amiga")), va("perfil", txt("Perfil"), UserRound, "perfil", txt("cuenta contraseña muro")), va("estudio", txt("Estudio"), PanelsTopLeft, "command-studio", txt("crear imagen vídeo música web creativo")), va("conocimiento", txt("Conocimiento"), Lightbulb, "memory", txt("memoria fotos vídeos buscar saber")),
  capa("empresa", txt("Mi empresa"), Building2, txt("cuaderno")), capa("codigo", txt("Código"), Code2, txt("agntia code terminal")), capa("observabilidad", txt("Observar"), Activity, txt("agentes registros consumo")), capa("ajustes", txt("Ajustes"), Settings, txt("configuración voces caras tema")),
  va("facturas", txt("Facturas"), FileText, "facturas", txt("iva emitida recibida dinero")), va("tesoreria", txt("Tesorería"), Landmark, "tesoreria", txt("banco dinero saldo caja")), va("cobros", txt("Cobros"), CreditCard, "cobros", txt("pagos deben tarjeta dinero")), va("tienda", txt("Tienda"), Store, "tienda", txt("productos precios catálogo")),
  va("atencion", txt("Atención"), LifeBuoy, "atencion", txt("soporte incidencias consultas")), va("posventa", txt("Posventa"), HeartHandshake, "posventa", txt("garantía seguimiento")), va("portal", txt("Portal"), LayoutDashboard, "portal", txt("página cliente enlace")),
  va("diseno", txt("Diseño"), Brush, "diseno", txt("logo cartel")), va("redes", txt("Redes"), Share2, "redes", txt("instagram publicar")), va("objetivos", txt("Objetivos"), Flag, "objetivos", txt("metas")), va("seleccion", txt("Selección"), UserPlus, "seleccion", txt("candidatos currículum")),
  va("automatizaciones", txt("Automático"), Workflow, "automatizaciones", txt("automatizaciones encargos laia")), va("procedimientos", txt("Procesos"), ClipboardCheck, "procedimientos", txt("procedimientos pasos lista")), va("mantenimiento", txt("Mantener"), Wrench, "mantenimiento", txt("mantenimiento averías revisar")),
  va("produccion", txt("Producción"), Factory, "produccion", txt("pedidos entregas")), va("cumplimiento", txt("Normas"), ShieldCheck, "cumplimiento", txt("cumplimiento impuestos seguros licencias")),
  va("libro", txt("El libro"), BookOpen, "libro", txt("ayuda manual wiki ebook guía cómo se hace duda")),
  va("patrimonio", txt("Patrimonio"), Library, "patrimonio", txt("archivos descargas grafo colecciones historial versiones damask")),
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
