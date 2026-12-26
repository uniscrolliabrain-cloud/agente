// FICHAS_V1 - ejemplos solo en memoria. En una empresa real no aparecen.
import { aviso, MODULO_IDS, MODULOS, type Ficha, type ModuloId, type Valor } from "@agente/domain/fichas";

const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const make = (nombre: string, estado: string, datos: Record<string, Valor>): Ficha => { const now = new Date().toISOString(); return { id: crypto.randomUUID(), nombre, estado, datos, archivada: false, mia: true, de: "Tú", version: 1, creada: now, cambiada: now, historial: [{ cuando: now, quien: "Tú", que: "La creó" }] }; };
const seed = (): Record<ModuloId, Ficha[]> => ({
  clientes: [make("Clínica Dental Ruiz", "Cliente", { contacto: "Marta Ruiz", valor: 1200, siguiente: inDays(0) }), make("Taller Hermanos Gil", "En conversación", { contacto: "Andrés Gil", valor: 850 })],
  compras: [make("Dos micrófonos", "Por aprobar", { proveedor: "Sonido Norte", importe: 180, cantidad: 2 })], gastos: [make("Tren a Madrid", "Por revisar", { importe: 64.5, fecha: inDays(-2), tipo: "Viajes" })],
  inventario: [make("Tarjetas de visita", "En uso", { cantidad: 40, minimo: 100, lugar: "Oficina" }), make("Portátil", "En uso", { cantidad: 3, lugar: "Oficina" })],
  contratos: [make("Mantenimiento web", "Firmado", { con: "Clínica Dental Ruiz", fin: inDays(20), importe: 1200 })], personal: [make("Eva Martín", "En el equipo", { puesto: "Diseño", jornada: "Completa" })],
  facturas: [make("Web nueva", "Pendiente", { tipo: "Emitida", numero: "14", base: 1000, iva: "21 %", vence: inDays(-3) }), make("Alojamiento", "Pendiente", { tipo: "Recibida", proveedor: "Servidores Norte", base: 60, iva: "21 %", vence: inDays(9) })],
  tesoreria: [make("Lo que hay en el banco", "Hecho", { tipo: "Entra", importe: 6200, fecha: inDays(-20) }), make("Alquiler", "Previsto", { tipo: "Sale", importe: 700, fecha: inDays(6) })],
  cobros: [make("Web nueva", "Pendiente", { importe: 1210, vence: inDays(-3), como: "Transferencia" })], tienda: [make("Revisión de web", "A la venta", { precio: 150, iva: "Aparte" }), make("Taza Agntia", "A la venta", { precio: 12, quedan: 4 })],
  atencion: [make("No puede entrar en su correo", "Nueva", { urgencia: "Alta", canal: "WhatsApp", responde: inDays(0) })], posventa: [make("Web nueva", "Por llamar", { motivo: "Cómo le va", siguiente: inDays(2) })],
  portal: [make("Web nueva", "Preparando", { mensaje: "Vamos según lo previsto.", hecho: "Diseño\nTextos", siguiente: "Pruebas", fecha: inDays(12) })],
  diseno: [make("Cartel de enero", "Por aprobar", { tipo: "Cartel", medida: "A3", para: inDays(4) })], redes: [make("Consejo de la semana", "Aprobada", { red: "Instagram", fecha: inDays(0), texto: "Tres ideas para atender mejor." })],
  objetivos: [make("Diez clientes nuevos", "En marcha", { va: 6, meta: 10, unidad: "clientes", fin: inDays(40) })], seleccion: [make("Leo Vidal", "Entrevista", { puesto: "Ventas", entrevista: inDays(1) })],
  automatizaciones: [make("Resumen de la semana", "En uso", { pide: "Resume lo que hemos hecho esta semana y lo que falta.", cada: "Cada semana", toca: inDays(0) })],
  procedimientos: [make("Abrir la oficina", "En uso", { pasos: "Encender las luces\nMirar el correo\nRepasar la agenda", cada: "Cada día", toca: inDays(0) })],
  mantenimiento: [make("Aire acondicionado", "Al día", { lugar: "Oficina", cada: "Cada 6 meses", toca: inDays(-1) })], produccion: [make("Cincuenta camisetas", "En marcha", { cantidad: 50, hechas: 32, entrega: inDays(3) })],
  cumplimiento: [make("IVA del trimestre", "Por hacer", { tipo: "Impuestos", cada: "Cada 3 meses", toca: inDays(25) })],
});
let all: Record<ModuloId, Ficha[]> | null = null;
export function demoFichas(method: string, path: string, body: Record<string, unknown>): unknown {
  all ??= seed();
  const [, , , m, id] = path.split("/") as [string, string, string, ModuloId, string?], list = all[m];
  if (path === "/api/fichas/avisos") { const items = MODULO_IDS.flatMap((x) => all![x].flatMap((f) => { const why = aviso(x, f); return why ? [{ modulo: x, id: f.id, nombre: f.nombre, aviso: why }] : []; })); return { hay: items.length, items }; }
  if (path.endsWith("/enlace")) throw new Error("En la demostración no se crean enlaces.");
  if (!list) throw new Error("Eso no existe");
  if (!id) {
    if (method === "GET") return { dirige: true, items: list };
    const made = { ...make(String(body.nombre), String(body.estado ?? MODULOS[m].estados[0]), Object.fromEntries(Object.entries((body.datos ?? {}) as Record<string, Valor | null>).filter((x): x is [string, Valor] => x[1] !== null))), id: String(body.id) }; all[m] = [made, ...list]; return made;
  }
  const f = list.find((x) => x.id === id); if (!f) throw new Error("Esa ficha ya no está");
  if (method === "GET") return f;
  if (method === "DELETE") { all[m] = list.filter((x) => x !== f); return { ok: true }; }
  const { datos, version: _v, ...rest } = body as { datos?: Record<string, Valor | null>; version: number } & Partial<Ficha>, now = new Date().toISOString();
  return Object.assign(f, rest, { datos: Object.fromEntries(Object.entries({ ...f.datos, ...datos }).filter((x): x is [string, Valor] => x[1] !== null)), version: f.version + 1, cambiada: now, historial: [...f.historial, { cuando: now, quien: "Tú", que: "La cambió" }] });
}
