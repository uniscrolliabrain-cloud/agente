// FICHAS_V1 - lo que guarda la empresa sin depender de otro programa. Un módulo es solo esta descripción: el servidor,
// las pantallas y los agentes la leen, así que no pueden contar cosas distintas.
export type CampoTipo = "texto" | "largo" | "euros" | "numero" | "fecha" | "correo" | "telefono" | "web" | "lista" | "cliente";
export interface Campo { id: string; nombre: string; tipo: CampoTipo; opciones?: readonly string[] }
export interface Modulo {
  id: ModuloId; nombre: string; uno: string; titulo: string; vacio: string;
  /** Quién lo ve: toda la empresa, solo lo suyo (y quien dirige, todo) o solo quien dirige. */
  ve: "empresa" | "lo_suyo" | "direccion";
  estados: readonly string[];
  /** Estados que ya no piden trabajo. */
  cerrados: readonly string[];
  /** Estados que solo pone quien dirige, con su dedo. Un agente nunca. */
  decide: readonly string[];
  campos: readonly Campo[];
  /** Los dos campos que se leen en la lista, y el que se suma. */
  resumen: readonly string[]; suma?: string;
}
export const MODULO_IDS = ["clientes", "compras", "gastos", "inventario", "contratos", "personal"] as const;
export type ModuloId = (typeof MODULO_IDS)[number];

const c = (id: string, nombre: string, tipo: CampoTipo, opciones?: readonly string[]): Campo => ({ id, nombre, tipo, ...(opciones ? { opciones } : {}) });
const notas = c("notas", "Notas", "largo");
export const MODULOS: Readonly<Record<ModuloId, Modulo>> = {
  clientes: { id: "clientes", nombre: "Clientes", uno: "cliente", titulo: "Nombre o empresa", vacio: "Guarda aquí a tus clientes y a quien puede serlo.", ve: "empresa",
    estados: ["Posible", "En conversación", "Cliente", "Parado", "Perdido"], cerrados: ["Parado", "Perdido"], decide: [], resumen: ["contacto", "valor"], suma: "valor",
    campos: [c("contacto", "Persona de contacto", "texto"), c("telefono", "Teléfono", "telefono"), c("correo", "Correo", "correo"), c("web", "Web", "web"), c("direccion", "Dirección", "texto"), c("nif", "NIF", "texto"), c("origen", "De dónde viene", "texto"), c("valor", "Valor", "euros"), c("siguiente", "Próximo contacto", "fecha"), notas] },
  compras: { id: "compras", nombre: "Compras", uno: "compra", titulo: "Qué se compra", vacio: "Pide una compra y sigue si se aprueba y si llega.", ve: "empresa",
    estados: ["Por aprobar", "Aprobada", "Pedida", "Recibida", "Rechazada"], cerrados: ["Recibida", "Rechazada"], decide: ["Aprobada", "Rechazada"], resumen: ["proveedor", "importe"], suma: "importe",
    campos: [c("proveedor", "Proveedor", "texto"), c("importe", "Importe", "euros"), c("cantidad", "Cantidad", "numero"), c("entrega", "Llega el", "fecha"), c("cliente", "Para el cliente", "cliente"), c("enlace", "Enlace", "web"), notas] },
  gastos: { id: "gastos", nombre: "Gastos", uno: "gasto", titulo: "En qué", vacio: "Apunta un gasto. Solo lo veis tú y quien dirige.", ve: "lo_suyo",
    estados: ["Por revisar", "Aprobado", "Pagado", "Rechazado"], cerrados: ["Pagado", "Rechazado"], decide: ["Aprobado", "Pagado", "Rechazado"], resumen: ["fecha", "importe"], suma: "importe",
    campos: [c("importe", "Importe", "euros"), c("fecha", "Fecha", "fecha"), c("tipo", "Tipo", "lista", ["Programas y suscripciones", "Viajes", "Comidas", "Material", "Publicidad", "Suministros", "Otros"]), c("donde", "Dónde", "texto"), notas] },
  inventario: { id: "inventario", nombre: "Inventario", uno: "artículo", titulo: "Artículo", vacio: "Apunta lo que tienes, cuánto queda y dónde está.", ve: "empresa",
    estados: ["En uso", "Pedir más", "Retirado"], cerrados: ["Retirado"], decide: [], resumen: ["lugar", "cantidad"],
    campos: [c("cantidad", "Cuántos hay", "numero"), c("minimo", "Avisar si quedan", "numero"), c("lugar", "Dónde está", "texto"), c("referencia", "Referencia", "texto"), c("coste", "Coste por unidad", "euros"), c("proveedor", "Proveedor", "texto"), notas] },
  contratos: { id: "contratos", nombre: "Contratos", uno: "contrato", titulo: "Contrato", vacio: "Ten a mano tus contratos y cuándo acaban. Solo los ve quien dirige.", ve: "direccion",
    estados: ["Borrador", "Enviado", "Firmado", "Terminado"], cerrados: ["Terminado"], decide: ["Firmado"], resumen: ["con", "fin"], suma: "importe",
    campos: [c("con", "Con quién", "texto"), c("cliente", "Cliente", "cliente"), c("importe", "Importe", "euros"), c("inicio", "Empieza", "fecha"), c("fin", "Acaba", "fecha"), c("renueva", "Se renueva solo", "lista", ["No", "Sí"]), notas] },
  personal: { id: "personal", nombre: "Personal", uno: "persona", titulo: "Nombre", vacio: "Guarda los datos de trabajo de tu equipo. Solo los ve quien dirige.", ve: "direccion",
    estados: ["Por entrar", "En el equipo", "De vacaciones", "Ya no está"], cerrados: ["Ya no está"], decide: [], resumen: ["puesto", "telefono"],
    campos: [c("puesto", "Puesto", "texto"), c("telefono", "Teléfono", "telefono"), c("correo", "Correo", "correo"), c("entrada", "Entró el", "fecha"), c("jornada", "Jornada", "lista", ["Completa", "Media", "Por horas", "Colaborador"]), notas] },
};
export type Valor = string | number;
export interface Cambio { cuando: string; quien: string; que: string }
export interface Ficha {
  id: string; nombre: string; estado: string; datos: Record<string, Valor>; archivada: boolean; mia: boolean; de: string;
  version: number; creada: string; cambiada: string; historial: Cambio[];
}
const day = (at: number) => new Date(at).toISOString().slice(0, 10);
/** Lo que conviene mirar de una ficha, o nada. */
export function aviso(modulo: ModuloId, f: Pick<Ficha, "estado" | "datos" | "archivada">, now = Date.now()): string | null {
  if (f.archivada || MODULOS[modulo].cerrados.includes(f.estado)) return null;
  const d = f.datos, today = day(now);
  if (modulo === "inventario" && typeof d.cantidad === "number" && typeof d.minimo === "number" && d.cantidad <= d.minimo) return d.cantidad <= 0 ? "No queda" : "Queda poco";
  if (modulo === "contratos" && typeof d.fin === "string" && f.estado === "Firmado") return d.fin < today ? "Ha acabado" : d.fin <= day(now + 30 * 864e5) ? "Acaba pronto" : null;
  if (modulo === "clientes" && typeof d.siguiente === "string" && d.siguiente <= today) return d.siguiente === today ? "Toca hoy" : "Contacto pendiente";
  if (modulo === "compras" && typeof d.entrega === "string" && f.estado === "Pedida" && d.entrega < today) return "Llega tarde";
  return null;
}
