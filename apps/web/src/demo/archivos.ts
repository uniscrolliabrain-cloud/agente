// ARCHIVOS_V1 - permisos, fichas y Neo de ejemplo, solo en memoria. En una empresa real no aparecen.
import type { EstadoPermisos, FichaEnLista, FichaVista, PedidoPermiso, RespuestaNeo } from "../api/archivos";
import type { DriveList } from "../api/espacio";
import { llano, tarjetasDe, VACIA, type FichaArchivo } from "../../../../packages/domain/src/ficha-archivo";
import { cambia, type Quien, type Regla } from "../../../../packages/domain/src/permisos-agentes";
import { demoSpace } from "./espacio";
import { demoMedios } from "./patrimonio";

interface Archivo { clave: string; nombre: string; at: string; parent: string | null }
type Guardada = Omit<FichaVista, "nombre" | "mio">;
const drive = (q: string) => demoSpace("GET", new URL(`http://demo/api/drive?${q}`), {}) as DriveList;
const archivos = (): Archivo[] => [...drive("vista=recientes").items.map((n) => ({ clave: `drive:${n.id}`, nombre: n.name, at: n.updatedAt, parent: n.parent })), ...demoMedios().items.map((m) => ({ clave: `empresa:${m.id}`, nombre: m.title, at: m.updatedAt, parent: null }))];
const f = (x: Partial<FichaArchivo>): FichaArchivo => ({ ...VACIA, ...x });
const SEMILLA: Record<string, FichaArchivo> = {
  "Propuesta para Clínica Ruiz": f({ resumen: "Una web nueva y dos campañas al mes para la clínica.", tipo: "Propuesta", empresas: ["Clínica Ruiz"], personas: ["Pilar Gómez"], temas: ["Web", "Campaña de Navidad"], datos: [{ nombre: "Campañas al mes", valor: "2" }], tarjetas: [{ pregunta: "¿Qué incluye la propuesta de la clínica?", respuesta: "Una web nueva y dos campañas al mes.", cita: "Una web nueva y dos campañas al mes." }] }),
  "Factura marzo.pdf": f({ resumen: "Factura de marzo a la clínica por la web.", tipo: "Factura", empresas: ["Clínica Ruiz"], personas: ["Pilar Gómez"], temas: ["Web"], fechas: ["31 de marzo"], datos: [{ nombre: "Total", valor: "1.200 €" }], tarjetas: [{ pregunta: "¿Cuánto se facturó a la clínica en marzo?", respuesta: "1.200 €." }] }),
  "tienda-de-ejemplo-con-un-nombre-largo-para-la-portada.webp": f({ resumen: "Escaparate de la tienda, para la portada de Navidad.", tipo: "Foto", empresas: ["Tienda Lola"], personas: ["Lola Vera"], temas: ["Campaña de Navidad"], etiquetas: ["campaña"] }),
  "portada-de-la-web.webp": f({ resumen: "Portada elegida para la web de la clínica.", tipo: "Imagen", empresas: ["Clínica Ruiz"], temas: ["Web"], etiquetas: ["campaña"] }),
  "Propuesta de ejemplo.pdf": f({ resumen: "Propuesta de campaña de Navidad para la tienda.", tipo: "Propuesta", empresas: ["Tienda Lola"], personas: ["Lola Vera"], temas: ["Campaña de Navidad"], etiquetas: ["campaña"], fechas: ["24 de noviembre"] }),
  "reunion-del-equipo.webp": f({ resumen: "El equipo preparando la campaña de Navidad.", tipo: "Foto", personas: ["Pilar Gómez", "Lola Vera"], temas: ["Campaña de Navidad"] }),
};
let fichas: Map<string, Guardada> | null = null, reglas: Regla[] = [], pedidos: PedidoPermiso[] = [];
function lee() {
  if (fichas) return fichas;
  const todos = archivos(); fichas = new Map();
  for (const a of todos) { const ficha = SEMILLA[a.nombre]; if (ficha) fichas.set(a.clave, { ficha, autor: "Persona de ejemplo", version: 1, updatedAt: a.at, propuesta: null }); }
  const video = todos.find((a) => a.nombre === "Presentación de la marca.mp4"), propuesta = todos.find((a) => a.nombre === "Propuesta para Clínica Ruiz");
  if (video) fichas.set(video.clave, { ficha: null, autor: "", version: 0, updatedAt: null, propuesta: { ficha: f({ resumen: "Vídeo de la marca para abrir la campaña.", tipo: "Vídeo", empresas: ["Tienda Lola"], temas: ["Campaña de Navidad"], etiquetas: ["campaña"] }), autor: "Ana", at: video.at } });
  if (propuesta) { reglas = cambia([], propuesta.clave, "marcos", { editar: "preguntar" }); pedidos = [{ id: "a".repeat(40), agente: "marcos", op: "editar", clave: propuesta.clave, nombre: propuesta.nombre, at: new Date().toISOString() }]; }
  return fichas;
}
const VACIO: Guardada = { ficha: null, autor: "", version: 0, updatedAt: null, propuesta: null };
/** En la demo Neo no usa IA: busca la tarjeta que más palabras comparte con la pregunta. */
function pregunta(texto: string): RespuestaNeo {
  const palabras = llano(texto).split(/[^\p{L}\p{N}]+/u).filter((p) => p.length > 3);
  const filas = archivos().flatMap((a) => { const g = lee().get(a.clave); return g?.ficha ? tarjetasDe(a.nombre, g.ficha).map((t) => ({ a, t, n: palabras.filter((p) => llano(`${t.titulo} ${t.texto}`).includes(p)).length })) : []; }).filter((x) => x.n).sort((x, y) => y.n - x.n).slice(0, 2);
  return filas.length ? { respuesta: filas[0]!.t.texto.split("\n")[0]!, fuentes: filas.map(({ a, t }) => ({ clave: a.clave, nombre: a.nombre, dice: t.texto })) } : { respuesta: "No encuentro nada sobre eso en las fichas de ejemplo.", fuentes: [] };
}
export function demoArchivos(method: string, url: URL, body: Record<string, unknown>): unknown {
  const guardadas = lee(), todos = archivos(), [parte, id = "", resto = ""] = url.pathname.split("/").slice(3).map(decodeURIComponent);
  if (parte === "permisos") {
    if (method === "PUT") { reglas = cambia(reglas, String(body.en), body.quien as Quien, body.permisos as Parameters<typeof cambia>[3]); return { reglas }; }
    if (id === "pedidos") { pedidos = pedidos.filter((p) => p.id !== resto); return { pedidos }; }
    const en = url.searchParams.get("en"), base: EstadoPermisos = { reglas, pedidos }; if (!en) return base;
    const todo = { en: "todo", nombre: "Todos los archivos" }, empresa = { en: "empresa", nombre: "Conocimiento" };
    if (en === "todo") return { ...base, camino: [todo], carpeta: true, ajeno: false };
    if (!/^(?:drive|empresa):/.test(en)) return { ...base, camino: [...(en === "empresa" ? [] : [{ en, nombre: en.slice(10) }]), empresa, todo], carpeta: true, ajeno: false };
    const a = todos.find((x) => x.clave === en); if (!a) throw new Error("Ese archivo ya no está");
    const carpetas = a.parent ? drive(`carpeta=${a.parent}`).camino.map((x) => ({ en: `drive:${x.id}`, nombre: x.name })).reverse() : [];
    return { ...base, camino: [{ en, nombre: a.nombre }, ...carpetas, ...(en.startsWith("empresa:") ? [empresa] : []), todo], carpeta: false, ajeno: false };
  }
  if (parte === "preguntar") return pregunta(String(body.pregunta ?? ""));
  if (!id) return { items: todos.flatMap((a): FichaEnLista[] => { const g = guardadas.get(a.clave); return g ? [{ clave: a.clave, nombre: a.nombre, at: a.at, ...g }] : []; }) };
  const a = todos.find((x) => x.clave === id), g = guardadas.get(id) ?? VACIO; if (!a) throw new Error("Ese archivo ya no está");
  if (resto === "escribir") throw new Error("En la demo no se usa la IA. En tu cuenta sí.");
  let sale = g;
  if (resto === "propuesta") { sale = { ...g, propuesta: null }; guardadas.set(id, sale); }
  else if (method === "PUT") { if (body.version !== g.version) throw new Error("La ficha ha cambiado. Vuelve a abrirla."); sale = { ficha: body.ficha as FichaArchivo, autor: "Persona de ejemplo", version: g.version + 1, updatedAt: new Date().toISOString(), propuesta: null }; guardadas.set(id, sale); }
  return { nombre: a.nombre, mio: true, ...sale };
}
