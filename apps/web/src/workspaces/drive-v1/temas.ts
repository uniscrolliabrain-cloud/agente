// DRIVE_MINIATURAS_V1 - de qué tema es un archivo que no se puede enseñar en pequeño, por su nombre y su tipo.
// Las fotos están en `fotos/`, con el nombre `tema-NN.webp`. Basta con añadir una para que salga; no hay lista que tocar.
// Del 01 al 49 son para las nuevas; desde el 51, las que ya tenía la app.
import type { DriveItem } from "../../api/espacio";

/** Palabras sin tildes. Vale el principio: «factura» sirve para «facturas» y «facturación». Con `=` tiene que ser entera. El orden decide si encajan varias. */
const TEMAS: [string, string][] = [
  ["impuestos", "impuesto =iva =irpf =igic renta hacienda modelo303 fiscal tribut"],
  ["presupuestos", "presupuest propuesta oferta"],
  ["facturas", "factur recibo albaran cobro pago =invoice"],
  ["gastos", "gasto ticket tique dieta kilometraje"],
  ["bancos", "banco extracto bancari hipoteca prestamo transferencia"],
  ["seguros", "seguro poliza siniestro"],
  ["contratos", "contrat acuerdo escritura notari clausula convenio =nda firma"],
  ["legal", "legal =rgpd =lopd licencia privacidad estatuto poder aviso condiciones"],
  ["inmobiliaria", "inmobiliari piso vivienda alquiler local terreno inmueble finca =casa =casas =nave catastr"],
  ["obras", "obra reforma construccion licitacion plano"],
  ["clientes", "cliente =lead leads contacto"],
  ["ventas", "venta comercial catalogo tarifa"],
  ["reuniones", "reunion =acta =actas junta comite asamblea"],
  ["marketing", "marketing campan anuncio publicidad redes instagram cartel =seo promocion"],
  ["inventario", "inventario stock almacen compra pedido proveedor"],
  ["tienda", "tienda producto"],
  ["belleza", "peluquer estetic belleza =unas maquillaje"],
  ["web", "=web pagina landing dominio sitio"],
  ["agenda", "agenda calendario horario turno planificacion =semana cronograma"],
  ["presentaciones", "presentacion diapositiva =pitch =deck"],
  ["mensajes", "correo mensaje carta email whatsapp conversacion =chat"],
  ["creatividad", "diseno logo =marca =brand boceto ilustracion creativ"],
  ["colegio", "colegio deberes instituto escuela examen =clase"],
  ["formacion", "curso formacion leccion manual guia tutorial aprend libro"],
  ["tecnologia", "codigo software =app =api servidor tecnic program =ia =prompt prompts"],
  ["salud", "medic salud receta analitica clinica hospital dentista dental"],
  ["viajes", "viaje vuelo hotel reserva billete itinerario"],
  ["recetas", "cocina menu restaurante =carta"],
  ["coches", "=coche =coches vehiculo =itv taller"],
  ["eventos", "evento boda fiesta cumple invitacion"],
  ["juegos", "juego =game roblox personaje"],
  ["personas", "=cv curriculum plantilla equipo personal emplead candidat nomina"],
  ["datos", "datos informe estadistic analisis grafic metric tabla resultado"],
  ["proyectos", "proyecto =plan =planes tarea objetivo memoria"],
];
/** Todos los temas con palabras, para comprobar que ninguna foto se queda sin usar. */ export const NOMBRES: readonly string[] = [...TEMAS.map(([t]) => t), "sonidos", "archivos", "documentos"];
const llano = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();
const porTipo = (mime: string, name: string): string => /spreadsheet|csv|excel/.test(mime) ? "datos" : /presentation|powerpoint/.test(mime) ? "presentaciones" : mime.startsWith("audio/") ? "sonidos" : /^text\/|word|opendocument|pdf/.test(mime) || !mime ? "documentos" : mime.startsWith("image/") || mime.startsWith("video/") ? "creatividad" : /\.(?:zip|rar|7z|gz)$/i.test(name) ? "archivos" : "archivos";
/** Los temas que le van, del que mejor encaja al más general. Si uno aún no tiene fotos, vale el siguiente. */
export function temasDe(n: Pick<DriveItem, "name" | "mime" | "kind">): string[] {
  const palabras = llano(n.name.replace(/\.[a-z0-9]{1,5}$/i, "")).split(/[^a-z0-9]+/).filter(Boolean);
  const suyos = TEMAS.filter(([, claves]) => claves.split(" ").some((k) => k[0] === "=" ? palabras.includes(k.slice(1)) : palabras.some((p) => p.startsWith(k)))).map(([t]) => t);
  return [...new Set([...suyos, porTipo(n.kind === "documento" ? "" : n.mime, n.name), "documentos"])];
}
/** Siempre la misma foto para el mismo archivo. `hay`: las fotos de cada tema. */
export function fotoDe(n: Pick<DriveItem, "id" | "name" | "mime" | "kind">, hay: Readonly<Record<string, readonly string[]>>): string | null {
  const tema = temasDe(n).find((t) => hay[t]?.length); if (!tema) return null;
  let h = 7; for (const c of n.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return hay[tema]![h % hay[tema]!.length]!;
}
/** `fotos/contratos-02.webp` es del tema «contratos». */
export function porTemas(archivos: Readonly<Record<string, string>>): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [ruta, url] of Object.entries(archivos).sort(([a], [b]) => a.localeCompare(b))) { const t = /([a-z-]+)-\d+\.webp$/.exec(ruta)?.[1]; if (t) (out[t] ??= []).push(url); }
  return out;
}
