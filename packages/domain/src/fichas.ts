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
  /** A dónde puede seguir cualquiera lo que ya está decidido. A esos estados no se llega sin la decisión. */
  tras?: Readonly<Record<string, readonly string[]>>;
  /** Lo que ya no cambia después de decidido, salvo que lo cambie quien dirige. */
  fijos?: readonly string[];
  campos: readonly Campo[];
  /** Los dos campos que se leen en la lista, y el que se suma. */
  resumen: readonly string[]; suma?: string;
  /** Un número que se sube y se baja desde la lista. */
  cuenta?: string;
  /** Una barra: cuánto va y hasta dónde. */
  progreso?: { va: string; meta: string };
  /** Se hace cada cierto tiempo: usa los campos `toca`, `cada` y `ultima`. `estado` es como queda al hacerlo. */
  repite?: { estado?: string; desde: "hoy" | "fecha" };
  /** Lo que conviene saber antes de usarlo. */
  ojo?: string;
}
export const MODULO_IDS = ["clientes", "compras", "gastos", "inventario", "contratos", "personal",
  "facturas", "tesoreria", "cobros", "tienda", "atencion", "posventa", "portal", "diseno", "redes", "objetivos", "seleccion", "automatizaciones", "procedimientos", "mantenimiento", "produccion", "cumplimiento"] as const;
export type ModuloId = (typeof MODULO_IDS)[number];

const c = (id: string, nombre: string, tipo: CampoTipo, opciones?: readonly string[]): Campo => ({ id, nombre, tipo, ...(opciones ? { opciones } : {}) });
const notas = c("notas", "Notas", "largo"), cliente = c("cliente", "Cliente", "cliente");
export const CADA = ["Cada día", "Cada semana", "Cada mes", "Cada 3 meses", "Cada 6 meses", "Cada año"] as const;
const vueltas = [c("cada", "Se repite", "lista", CADA), c("toca", "Toca el", "fecha"), c("ultima", "Última vez", "fecha")];
export const MODULOS: Readonly<Record<ModuloId, Modulo>> = {
  clientes: { id: "clientes", nombre: "Clientes", uno: "cliente", titulo: "Nombre o empresa", vacio: "Guarda aquí a tus clientes y a quien puede serlo.", ve: "empresa",
    estados: ["Posible", "En conversación", "Cliente", "Parado", "Perdido"], cerrados: ["Parado", "Perdido"], decide: [], resumen: ["contacto", "valor"], suma: "valor",
    campos: [c("contacto", "Persona de contacto", "texto"), c("telefono", "Teléfono", "telefono"), c("correo", "Correo", "correo"), c("web", "Web", "web"), c("direccion", "Dirección", "texto"), c("nif", "NIF", "texto"), c("origen", "De dónde viene", "texto"), c("valor", "Valor", "euros"), c("siguiente", "Próximo contacto", "fecha"), notas] },
  compras: { id: "compras", nombre: "Compras", uno: "compra", titulo: "Qué se compra", vacio: "Pide una compra y sigue si se aprueba y si llega.", ve: "empresa",
    estados: ["Por aprobar", "Aprobada", "Pedida", "Recibida", "Rechazada"], cerrados: ["Recibida", "Rechazada"], decide: ["Aprobada", "Rechazada"], tras: { Aprobada: ["Pedida", "Recibida"] }, fijos: ["importe", "proveedor"], resumen: ["proveedor", "importe"], suma: "importe",
    campos: [c("proveedor", "Proveedor", "texto"), c("importe", "Importe", "euros"), c("cantidad", "Cantidad", "numero"), c("entrega", "Llega el", "fecha"), c("cliente", "Para el cliente", "cliente"), c("enlace", "Enlace", "web"), notas] },
  gastos: { id: "gastos", nombre: "Gastos", uno: "gasto", titulo: "En qué", vacio: "Apunta un gasto. Solo lo veis tú y quien dirige.", ve: "lo_suyo",
    estados: ["Por revisar", "Aprobado", "Pagado", "Rechazado"], cerrados: ["Pagado", "Rechazado"], decide: ["Aprobado", "Pagado", "Rechazado"], resumen: ["fecha", "importe"], suma: "importe",
    campos: [c("importe", "Importe", "euros"), c("fecha", "Fecha", "fecha"), c("tipo", "Tipo", "lista", ["Programas y suscripciones", "Viajes", "Comidas", "Material", "Publicidad", "Suministros", "Otros"]), c("donde", "Dónde", "texto"), notas] },
  inventario: { id: "inventario", nombre: "Inventario", uno: "artículo", titulo: "Artículo", vacio: "Apunta lo que tienes, cuánto queda y dónde está.", ve: "empresa",
    estados: ["En uso", "Pedir más", "Retirado"], cerrados: ["Retirado"], decide: [], resumen: ["lugar", "cantidad"], cuenta: "cantidad",
    campos: [c("cantidad", "Cuántos hay", "numero"), c("minimo", "Avisar si quedan", "numero"), c("lugar", "Dónde está", "texto"), c("referencia", "Referencia", "texto"), c("coste", "Coste por unidad", "euros"), c("proveedor", "Proveedor", "texto"), notas] },
  contratos: { id: "contratos", nombre: "Contratos", uno: "contrato", titulo: "Contrato", vacio: "Ten a mano tus contratos y cuándo acaban. Solo los ve quien dirige.", ve: "direccion",
    estados: ["Borrador", "Enviado", "Firmado", "Terminado"], cerrados: ["Terminado"], decide: ["Firmado"], resumen: ["con", "fin"], suma: "importe",
    campos: [c("con", "Con quién", "texto"), c("cliente", "Cliente", "cliente"), c("importe", "Importe", "euros"), c("inicio", "Empieza", "fecha"), c("fin", "Acaba", "fecha"), c("renueva", "Se renueva solo", "lista", ["No", "Sí"]), notas] },
  personal: { id: "personal", nombre: "Personal", uno: "persona", titulo: "Nombre", vacio: "Guarda los datos de trabajo de tu equipo. Solo los ve quien dirige.", ve: "direccion",
    estados: ["Por entrar", "En el equipo", "De vacaciones", "Ya no está"], cerrados: ["Ya no está"], decide: [], resumen: ["puesto", "telefono"],
    campos: [c("puesto", "Puesto", "texto"), c("telefono", "Teléfono", "telefono"), c("correo", "Correo", "correo"), c("entrada", "Entró el", "fecha"), c("jornada", "Jornada", "lista", ["Completa", "Media", "Por horas", "Colaborador"]), notas] },

  // DINERO
  facturas: { id: "facturas", nombre: "Facturas", uno: "factura", titulo: "Concepto", vacio: "Lleva la cuenta de lo que facturas y de lo que te facturan.", ve: "direccion", ojo: "Aquí llevas el control. La factura que vale ante Hacienda la hace tu programa de facturas.",
    estados: ["Borrador", "Pendiente", "Pagada", "Anulada"], cerrados: ["Pagada", "Anulada"], decide: ["Pagada", "Anulada"], fijos: [], resumen: ["tipo", "numero", "vence"],
    campos: [c("tipo", "Tipo", "lista", ["Emitida", "Recibida"]), c("numero", "Número", "texto"), cliente, c("proveedor", "Proveedor", "texto"), c("base", "Importe sin IVA", "euros"), c("iva", "IVA", "lista", ["21 %", "10 %", "4 %", "Sin IVA"]), c("irpf", "Retención", "lista", ["15 %", "7 %"]), c("fecha", "Fecha", "fecha"), c("vence", "Se paga antes del", "fecha"), notas] },
  tesoreria: { id: "tesoreria", nombre: "Tesorería", uno: "movimiento", titulo: "Qué es", vacio: "Apunta lo que entra y lo que sale. Empieza por lo que tienes hoy.", ve: "direccion", ojo: "No está unida a tu banco: cuenta lo que apuntes.",
    estados: ["Previsto", "Hecho"], cerrados: ["Hecho"], decide: ["Hecho"], resumen: ["fecha", "tipo", "importe"],
    campos: [c("tipo", "Entra o sale", "lista", ["Entra", "Sale"]), c("importe", "Importe", "euros"), c("fecha", "Fecha", "fecha"), c("cuenta", "Cuenta", "texto"), notas] },
  cobros: { id: "cobros", nombre: "Cobros", uno: "cobro", titulo: "Concepto", vacio: "Apunta quién te debe y para cuándo. Desde aquí se lo recuerdas.", ve: "direccion",
    estados: ["Pendiente", "Reclamado", "Cobrado", "Perdido"], cerrados: ["Cobrado", "Perdido"], decide: ["Cobrado", "Perdido"], resumen: ["cliente", "vence", "importe"],
    campos: [cliente, c("importe", "Importe", "euros"), c("vence", "Para el", "fecha"), c("como", "Cómo paga", "lista", ["Transferencia", "Bizum", "Tarjeta", "Efectivo", "Domiciliado"]), c("enlace", "Enlace para pagar", "web"), notas] },
  tienda: { id: "tienda", nombre: "Tienda", uno: "producto", titulo: "Producto o servicio", vacio: "Pon aquí lo que vendes, con su precio.", ve: "empresa", ojo: "Es tu catálogo por dentro. Todavía no vende por internet.",
    estados: ["Preparando", "A la venta", "Agotado", "Retirado"], cerrados: ["Retirado"], decide: ["A la venta"], tras: { "A la venta": ["Agotado"] }, fijos: ["precio", "iva"], resumen: ["precio", "quedan"], cuenta: "quedan",
    campos: [c("precio", "Precio", "euros"), c("iva", "IVA", "lista", ["Incluido", "Aparte"]), c("quedan", "Cuántos quedan", "numero"), c("coste", "Lo que te cuesta", "euros"), c("descripcion", "Descripción", "largo"), c("enlace", "Enlace", "web"), notas] },
  // CLIENTES
  atencion: { id: "atencion", nombre: "Atención", uno: "consulta", titulo: "Qué necesita", vacio: "Apunta lo que te piden tus clientes para que nadie se quede sin respuesta.", ve: "empresa",
    estados: ["Nueva", "En ello", "Esperando al cliente", "Resuelta"], cerrados: ["Resuelta"], decide: [], resumen: ["cliente", "responde"],
    campos: [cliente, c("urgencia", "Urgencia", "lista", ["Alta", "Normal", "Baja"]), c("responde", "Contestar antes del", "fecha"), c("canal", "Por dónde llegó", "lista", ["WhatsApp", "Teléfono", "Correo", "En persona", "Web"]), c("lleva", "Quién lo lleva", "texto"), c("respuesta", "Qué se le ha dicho", "largo"), notas] },
  posventa: { id: "posventa", nombre: "Posventa", uno: "seguimiento", titulo: "Qué se le vendió", vacio: "Vuelve a hablar con quien ya te compró.", ve: "empresa",
    estados: ["Por llamar", "En seguimiento", "Con un problema", "Contento"], cerrados: ["Contento"], decide: [], resumen: ["cliente", "siguiente"],
    campos: [cliente, c("motivo", "Motivo", "lista", ["Cómo le va", "Garantía", "Devolución", "Revisión", "Renovar"]), c("siguiente", "Hablar el", "fecha"), c("valora", "Qué nota nos pone", "lista", ["5", "4", "3", "2", "1"]), c("dice", "Qué dice", "largo"), notas] },
  portal: { id: "portal", nombre: "Portal", uno: "página", titulo: "Trabajo", vacio: "Prepara una página para que tu cliente vea cómo va su trabajo.", ve: "empresa", ojo: "Tu cliente solo ve lo que pone en «Lo ve el cliente». Las notas no.",
    estados: ["Preparando", "Abierto", "Cerrado"], cerrados: ["Cerrado"], decide: ["Abierto"], resumen: ["cliente", "fecha"],
    campos: [cliente, c("mensaje", "Lo ve el cliente: mensaje", "largo"), c("hecho", "Lo ve el cliente: ya está hecho", "largo"), c("siguiente", "Lo ve el cliente: qué viene ahora", "largo"), c("fecha", "Lo ve el cliente: fecha de entrega", "fecha"), c("enlace", "Lo ve el cliente: enlace", "web"), notas] },
  // CRECER
  diseno: { id: "diseno", nombre: "Diseño", uno: "pieza", titulo: "Qué hay que diseñar", vacio: "Pide un diseño y sigue si se aprueba y si se entrega.", ve: "empresa",
    estados: ["Idea", "En ello", "Por aprobar", "Aprobado", "Entregado"], cerrados: ["Entregado"], decide: ["Aprobado"], tras: { Aprobado: ["Entregado"] }, fijos: ["enlace"], resumen: ["tipo", "para"],
    campos: [c("tipo", "Tipo", "lista", ["Logo", "Cartel", "Redes", "Web", "Vídeo", "Papelería", "Otro"]), c("medida", "Medida", "texto"), c("para", "Para el", "fecha"), cliente, c("lleva", "Quién lo hace", "texto"), c("pide", "Cómo tiene que ser", "largo"), c("enlace", "Dónde está", "web"), notas] },
  redes: { id: "redes", nombre: "Redes", uno: "publicación", titulo: "De qué va", vacio: "Prepara tus publicaciones y decide cuándo salen.", ve: "empresa", ojo: "Aquí se preparan y se aprueban. Publicar lo haces tú, con un toque.",
    estados: ["Idea", "Escrita", "Aprobada", "Publicada"], cerrados: ["Publicada"], decide: ["Aprobada"], tras: { Aprobada: ["Publicada"] }, fijos: ["texto", "red", "imagen"], resumen: ["red", "fecha"],
    campos: [c("red", "Dónde", "lista", ["Instagram", "LinkedIn", "TikTok", "YouTube", "Facebook", "X", "WhatsApp"]), c("fecha", "Sale el", "fecha"), c("texto", "Texto", "largo"), c("imagen", "Enlace a la foto o el vídeo", "web"), notas] },
  objetivos: { id: "objetivos", nombre: "Objetivos", uno: "objetivo", titulo: "Qué quieres conseguir", vacio: "Pon una meta con número y fecha, y mira cuánto falta.", ve: "empresa",
    estados: ["En marcha", "Conseguido", "Aparcado"], cerrados: ["Conseguido", "Aparcado"], decide: [], resumen: ["fin"], progreso: { va: "va", meta: "meta" },
    campos: [c("va", "Cuánto llevamos", "numero"), c("meta", "Hasta dónde", "numero"), c("unidad", "Qué se cuenta", "texto"), c("fin", "Para el", "fecha"), c("lleva", "Quién lo lleva", "texto"), c("plan", "Cómo lo haremos", "largo"), notas] },
  seleccion: { id: "seleccion", nombre: "Selección", uno: "candidatura", titulo: "Nombre", vacio: "Lleva a las personas que quieren trabajar contigo. Solo lo ve quien dirige.", ve: "direccion", ojo: "Borra los datos de quien no se quede cuando ya no los necesites.",
    estados: ["Nueva", "Entrevista", "Prueba", "Elegida", "Descartada"], cerrados: ["Elegida", "Descartada"], decide: ["Elegida", "Descartada"], resumen: ["puesto", "entrevista"],
    campos: [c("puesto", "Puesto", "texto"), c("telefono", "Teléfono", "telefono"), c("correo", "Correo", "correo"), c("entrevista", "Entrevista el", "fecha"), c("curriculum", "Enlace al currículum", "web"), c("origen", "De dónde viene", "texto"), notas] },
  // OPERAR
  automatizaciones: { id: "automatizaciones", nombre: "Automatizaciones", uno: "encargo", titulo: "Nombre", vacio: "Guarda lo que pides siempre a LAIA y hazlo con un toque.", ve: "empresa", ojo: "Nada se pone en marcha solo. Te avisa cuando toca y tú lo lanzas.",
    estados: ["En uso", "Parado"], cerrados: ["Parado"], decide: [], resumen: ["cada", "toca"], repite: { desde: "hoy" },
    campos: [c("pide", "Qué le pides a LAIA", "largo"), ...vueltas, notas] },
  procedimientos: { id: "procedimientos", nombre: "Procedimientos", uno: "procedimiento", titulo: "Nombre", vacio: "Escribe cómo se hace algo, paso a paso, y sigue la lista cada vez.", ve: "empresa",
    estados: ["Borrador", "En uso", "Retirado"], cerrados: ["Retirado"], decide: [], resumen: ["cada", "toca"], repite: { desde: "hoy" },
    campos: [c("pasos", "Pasos, uno en cada línea", "largo"), c("lleva", "Quién lo hace", "texto"), ...vueltas, notas] },
  mantenimiento: { id: "mantenimiento", nombre: "Mantenimiento", uno: "equipo", titulo: "Qué hay que cuidar", vacio: "Apunta lo que hay que revisar y cada cuánto.", ve: "empresa",
    estados: ["Al día", "Averiado", "En reparación", "Retirado"], cerrados: ["Retirado"], decide: [], resumen: ["lugar", "toca"], repite: { estado: "Al día", desde: "hoy" },
    campos: [c("lugar", "Dónde está", "texto"), ...vueltas, c("quien", "Quién lo arregla", "texto"), c("telefono", "Teléfono", "telefono"), c("coste", "Lo que cuesta", "euros"), notas] },
  produccion: { id: "produccion", nombre: "Producción", uno: "pedido", titulo: "Qué hay que hacer", vacio: "Sigue cada pedido, cuánto va hecho y cuándo se entrega.", ve: "empresa",
    estados: ["Por empezar", "En marcha", "Parado", "En revisión", "Terminado"], cerrados: ["Terminado"], decide: [], resumen: ["cliente", "entrega"], cuenta: "hechas", progreso: { va: "hechas", meta: "cantidad" },
    campos: [cliente, c("cantidad", "Cuántas hay que hacer", "numero"), c("hechas", "Cuántas van", "numero"), c("entrega", "Se entrega el", "fecha"), c("lleva", "Quién lo lleva", "texto"), notas] },
  cumplimiento: { id: "cumplimiento", nombre: "Cumplimiento", uno: "obligación", titulo: "Qué hay que cumplir", vacio: "Apunta impuestos, seguros y licencias para que no se pase la fecha. Solo lo ve quien dirige.", ve: "direccion", ojo: "Te recuerda las fechas que pongas. No sustituye a tu gestoría.",
    estados: ["Por hacer", "Al día", "No aplica"], cerrados: ["No aplica"], decide: ["Al día", "No aplica"], resumen: ["tipo", "toca"], repite: { estado: "Al día", desde: "fecha" },
    campos: [c("tipo", "Tipo", "lista", ["Impuestos", "Seguro", "Licencia", "Protección de datos", "Seguridad y salud", "Otro"]), ...vueltas, c("quien", "Quién lo lleva", "texto"), c("enlace", "Dónde está el papel", "web"), notas] },
};
export type Valor = string | number;
/** `detalle`: el valor de antes y el de ahora de cada dato. Vive en la ficha: lo ve quien ve la ficha y se borra con ella. */
export interface Cambio { cuando: string; quien: string; que: string; detalle?: { dato: string; antes: Valor | null; ahora: Valor | null }[] }
export interface Ficha {
  id: string; nombre: string; estado: string; datos: Record<string, Valor>; archivada: boolean; mia: boolean; de: string;
  version: number; creada: string; cambiada: string; historial: Cambio[];
}
/** Lo que solo existe después de decidir. */
export const despues = (m: Modulo): string[] => Object.values(m.tras ?? {}).flat();
const day = (at: number) => new Date(at).toISOString().slice(0, 10);
const cents = (n: number) => Math.round(n * 100) / 100, num = (v: Valor | undefined) => typeof v === "number" ? v : 0;
type Leida = Pick<Ficha, "estado" | "datos" | "archivada">;
/** La fecha de la próxima vez. El 31 de enero más un mes es el último día de febrero. */
export function proxima(cada: Valor | undefined, desde: string): string | null {
  const [y, m, d] = desde.split("-").map(Number) as [number, number, number], days = { "Cada día": 1, "Cada semana": 7 }[String(cada)], months = { "Cada mes": 1, "Cada 3 meses": 3, "Cada 6 meses": 6, "Cada año": 12 }[String(cada)];
  if (days) return day(Date.UTC(y, m - 1, d + days));
  if (!months) return null;
  return day(Date.UTC(y, m - 1 + months, Math.min(d, new Date(Date.UTC(y, m + months, 0)).getUTCDate())));
}
/** Lo que cambia al decir «hecho» en algo que se repite. Nunca deja la próxima vez en el pasado. */
export function hecho(modulo: ModuloId, f: Leida, today = day(Date.now())): { estado?: string; datos: Record<string, Valor | null> } {
  const r = MODULOS[modulo].repite; if (!r) return { datos: {} };
  let next = proxima(f.datos.cada, r.desde === "fecha" && typeof f.datos.toca === "string" ? f.datos.toca : today);
  for (let i = 0; next && next <= today && i < 400; i++) next = proxima(f.datos.cada, next);
  return { datos: { ultima: today, toca: next && next > today ? next : null }, ...(r.estado && r.estado !== f.estado ? { estado: r.estado } : {}) };
}
/** Lo que se paga de verdad en una factura: con IVA y sin la retención. */
export function impuestos(d: Ficha["datos"]) { const base = num(d.base), iva = cents(base * (Number.parseInt(String(d.iva ?? "0"), 10) || 0) / 100), irpf = cents(base * (Number.parseInt(String(d.irpf ?? "0"), 10) || 0) / 100); return { base, iva, irpf, total: cents(base + iva - irpf) }; }
/** Las cuentas de arriba. Solo salen de lo apuntado. */
export function cuentas(modulo: ModuloId, items: readonly Leida[], today = day(Date.now())): { nombre: string; euros: number }[] {
  const live = items.filter((f) => !f.archivada), sum = (list: readonly Leida[], of: (f: Leida) => number) => cents(list.reduce((n, f) => n + of(f), 0));
  if (modulo === "facturas") {
    const open = live.filter((f) => f.estado === "Pendiente"), total = (f: Leida) => impuestos(f.datos).total;
    return [{ nombre: "Te deben", euros: sum(open.filter((f) => f.datos.tipo === "Emitida"), total) }, { nombre: "Debes", euros: sum(open.filter((f) => f.datos.tipo === "Recibida"), total) }];
  }
  if (modulo === "tesoreria") {
    const signed = (f: Leida) => f.datos.tipo === "Entra" ? num(f.datos.importe) : f.datos.tipo === "Sale" ? -num(f.datos.importe) : 0, now = sum(live.filter((f) => f.estado === "Hecho"), signed);
    return [{ nombre: "Tienes", euros: now }, { nombre: "Con lo previsto", euros: cents(now + sum(live.filter((f) => f.estado === "Previsto"), signed)) }];
  }
  if (modulo === "cobros") { const open = live.filter((f) => !MODULOS.cobros.cerrados.includes(f.estado)), of = (f: Leida) => num(f.datos.importe); return [{ nombre: "Te deben", euros: sum(open, of) }, { nombre: "Ya tenía que estar", euros: sum(open.filter((f) => typeof f.datos.vence === "string" && f.datos.vence < today), of) }]; }
  return [];
}
/** Con qué otra ficha sigue el trabajo. Se abre ya rellena y la persona la guarda. */
export interface Paso { a: ModuloId; texto: string; nombre: string; estado?: string; datos: Record<string, Valor> }
export function sigue(modulo: ModuloId, f: Pick<Ficha, "id" | "nombre" | "estado" | "datos" | "archivada">, today = day(Date.now())): Paso | null {
  if (f.archivada) return null;
  const d = f.datos, take = (map: Record<string, Valor | undefined>) => Object.fromEntries(Object.entries(map).filter((x): x is [string, Valor] => x[1] !== undefined));
  if (modulo === "clientes") return { a: "portal", texto: "Hacerle su página", nombre: f.nombre, datos: { cliente: f.id } };
  if (modulo === "facturas" && f.estado === "Pendiente" && d.tipo === "Emitida") return { a: "cobros", texto: "Pasar a Cobros", nombre: f.nombre, datos: take({ cliente: d.cliente, importe: impuestos(d).total, vence: d.vence }) };
  if (modulo === "facturas" && f.estado === "Pagada" && d.tipo === "Recibida") return { a: "tesoreria", texto: "Apuntar en Tesorería", nombre: f.nombre, estado: "Hecho", datos: { tipo: "Sale", importe: impuestos(d).total, fecha: today } };
  if (modulo === "cobros" && f.estado === "Cobrado") return { a: "tesoreria", texto: "Apuntar en Tesorería", nombre: f.nombre, estado: "Hecho", datos: take({ tipo: "Entra", importe: d.importe, fecha: today }) };
  if (modulo === "gastos" && f.estado === "Pagado") return { a: "tesoreria", texto: "Apuntar en Tesorería", nombre: f.nombre, estado: "Hecho", datos: take({ tipo: "Sale", importe: d.importe, fecha: d.fecha ?? today }) };
  if (modulo === "compras" && f.estado === "Recibida") return { a: "inventario", texto: "Pasar a Inventario", nombre: f.nombre, datos: take({ cantidad: d.cantidad, proveedor: d.proveedor }) };
  if (modulo === "atencion" && f.estado === "Resuelta") return { a: "posventa", texto: "Hacer seguimiento", nombre: f.nombre, datos: take({ cliente: d.cliente, motivo: "Cómo le va", siguiente: proxima("Cada semana", today)! }) };
  if (modulo === "posventa" && f.estado === "Con un problema") return { a: "atencion", texto: "Abrir una consulta", nombre: f.nombre, datos: take({ cliente: d.cliente, urgencia: "Alta" }) };
  if (modulo === "diseno" && ["Aprobado", "Entregado"].includes(f.estado)) return { a: "redes", texto: "Preparar una publicación", nombre: f.nombre, datos: take({ imagen: d.enlace }) };
  if (modulo === "produccion" && f.estado === "Terminado") return { a: "facturas", texto: "Apuntar su factura", nombre: f.nombre, datos: take({ tipo: "Emitida", cliente: d.cliente, fecha: today }) };
  if (modulo === "seleccion" && f.estado === "Elegida") return { a: "personal", texto: "Pasar a Personal", nombre: f.nombre, datos: take({ puesto: d.puesto, telefono: d.telefono, correo: d.correo }) };
  return null;
}
export const pasos = (f: Pick<Ficha, "datos">): string[] => String(f.datos.pasos ?? "").split("\n").map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean);
/** Una página que la empresa enseña a su cliente. */
export interface Pagina { empresa: string; nombre: string; mensaje?: string; hecho?: string; siguiente?: string; fecha?: string; enlace?: string; cambiada: string }
/** Lo que conviene mirar de una ficha, o nada. */
export function aviso(modulo: ModuloId, f: Leida, now = Date.now()): string | null {
  const mod = MODULOS[modulo];
  if (f.archivada || mod.cerrados.includes(f.estado)) return null;
  const d = f.datos, today = day(now), date = (id: string) => typeof d[id] === "string" ? d[id] as string : "9999", soon = (n: number) => day(now + n * 864e5);
  if (mod.repite) return modulo === "mantenimiento" && f.estado === "Averiado" ? "Averiado" : date("toca") < today ? "Se ha pasado" : date("toca") === today ? "Toca hoy" : modulo === "cumplimiento" && date("toca") <= soon(30) ? "Toca pronto" : null;
  switch (modulo) {
    case "inventario": return typeof d.cantidad === "number" && typeof d.minimo === "number" && d.cantidad <= d.minimo ? d.cantidad <= 0 ? "No queda" : "Queda poco" : null;
    case "contratos": return f.estado !== "Firmado" ? null : date("fin") < today ? "Ha acabado" : date("fin") <= soon(30) ? "Acaba pronto" : null;
    case "clientes": return date("siguiente") === today ? "Toca hoy" : date("siguiente") < today ? "Contacto pendiente" : null;
    case "compras": return f.estado === "Pedida" && date("entrega") < today ? "Llega tarde" : null;
    case "facturas": return f.estado === "Pendiente" && date("vence") < today ? d.tipo === "Recibida" ? "Sin pagar" : "Sin cobrar" : null;
    case "cobros": return date("vence") < today ? "Sin cobrar" : date("vence") === today ? "Vence hoy" : null;
    case "tesoreria": return date("fecha") < today ? "¿Ya está hecho?" : null;
    case "tienda": return f.estado === "A la venta" && typeof d.quedan === "number" && d.quedan <= 0 ? "No queda" : null;
    case "atencion": return date("responde") <= today ? "Toca contestar" : f.estado === "Nueva" && d.urgencia === "Alta" ? "Urgente" : null;
    case "posventa": return f.estado === "Con un problema" ? "Con un problema" : date("siguiente") <= today ? "Toca llamar" : null;
    case "diseno": return date("para") < today ? "Va tarde" : f.estado === "Por aprobar" ? "Por aprobar" : null;
    case "redes": return date("fecha") > today ? null : f.estado === "Aprobada" ? "Toca publicar" : "Falta aprobarla";
    case "objetivos": return typeof d.va === "number" && typeof d.meta === "number" && d.meta > 0 && d.va >= d.meta ? "¡Conseguido!" : date("fin") < today ? "Se acabó el plazo" : null;
    case "seleccion": return date("entrevista") === today ? "Entrevista hoy" : f.estado === "Entrevista" && date("entrevista") < today ? "¿Cómo fue?" : null;
    case "produccion": return date("entrega") < today ? "Va tarde" : date("entrega") <= soon(3) ? "Se entrega pronto" : null;
    default: return null;
  }
}
