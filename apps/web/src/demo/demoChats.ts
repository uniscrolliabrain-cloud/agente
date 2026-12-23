// DEMO_CHATS_V1 - conversaciones de ejemplo para probar el joystick de LAIA.
// Se crean con la sesión del usuario y la API normal de hilos (sin acceso
// directo a la base). Abrir la app con ?chats-demo=1 las crea una vez;
// Solo se crean en la demostración: una empresa real no recibe conversaciones inventadas.
// ?chats-demo=borrar elimina solo las que se crearon así (ids guardados aquí).
import { ApiError, isSyntheticWorkspace } from "../api/client";
import { createThread, deleteThread, saveThreadMessages } from "../api/threads";
import type { ChatMessage } from "../types/api";

const KEY = "agntia.demo-chats.ids";

const CHATS: [string, string, string][] = [
  ["Propuesta para Talleres Ruiz", "Prepárame una propuesta para Talleres Ruiz: mantenimiento de 12 furgonetas.", "Te propongo tres paquetes: Básico (revisión trimestral, 1.480 €/mes), Flota (revisión + recogida, 1.920 €/mes) y Total (todo incluido con vehículo de sustitución, 2.450 €/mes). ¿Quieres que lo pase a documento?"],
  ["Facturas de noviembre", "¿Qué facturas de noviembre siguen sin cobrar?", "Quedan 4 pendientes por 6.320 €: Atlas Formación (2.100 €, vence el 28), Clínica Norte (1.850 €), Grupo Ébano (1.420 €) y Café Lira (950 €). Puedo enviar recordatorios a las dos más antiguas."],
  ["Campaña de Navidad", "Ideas para la campaña de Navidad en Instagram.", "Tres líneas: «12 días, 12 clientes» con historias reales; un sorteo de una revisión gratis; y un carrusel con el resumen del año. Empezaría el lunes con la primera historia."],
  ["Contratar a un técnico", "Necesito un anuncio para contratar un técnico de mantenimiento.", "Borrador listo: jornada completa, Madrid sur, carné B, experiencia en climatización valorada. Salario 24–28 k€. ¿Lo publico en InfoJobs o prefieres revisarlo antes?"],
  ["Reunión con Clínica Norte", "Resume la reunión con Clínica Norte de ayer.", "Quieren ampliar el contrato a su segunda sede desde febrero, piden un descuento del 8 % por volumen y una visita técnica la semana que viene. Te dejé una tarea para confirmar fecha."],
  ["Precios 2027", "¿Subimos precios el año que viene?", "Con la inflación de costes (≈4,1 %) y vuestra ocupación del 87 %, una subida del 5 % es razonable. Recomiendo avisar en enero y mantener la tarifa a los 6 clientes más antiguos hasta abril."],
  ["Respuesta a una reseña", "Un cliente nos ha dejado 2 estrellas en Google por el retraso.", "Propuesta: «Hola, Marta. Tienes razón: llegamos tarde y no te avisamos. Ya hemos cambiado cómo confirmamos las visitas. Nos encantaría compensarte con la próxima revisión.» ¿La publico?"],
  ["Plan de la semana", "¿Qué tengo esta semana?", "Lunes: llamada con Grupo Ébano. Martes: visita a Clínica Norte. Miércoles: cierre de nóminas. Jueves libre por la tarde. Viernes: revisión del trimestre con el gestor."],
  ["Proveedor de recambios", "Compara los dos proveedores de recambios.", "Recambios Sur es un 6 % más barato, pero tarda 5 días. Distrimotor entrega en 24 h y tiene devolución gratuita. Para urgencias, Distrimotor; para stock, Recambios Sur."],
  ["Correo a Grupo Ébano", "Escribe un correo a Grupo Ébano por el pago atrasado.", "Asunto: Factura 2026-118 pendiente. «Hola, Javier: te escribo por la factura de octubre (1.420 €), vencida hace 18 días. ¿Podéis confirmarme la fecha de pago? Gracias.»"],
  ["Ideas para el blog", "Dame 5 temas para el blog de la empresa.", "1) Cuánto cuesta no hacer mantenimiento. 2) Checklist de invierno para flotas. 3) Caso real: Talleres Ruiz. 4) Cómo leer un parte de avería. 5) Qué cambia en la ITV en 2027."],
  ["Vacaciones del equipo", "Organiza las vacaciones de Navidad del equipo.", "Propuesta: Ana y Luis del 22 al 29; Pedro y Sara del 29 al 5. Así siempre hay dos técnicos de guardia. Falta que Marcos confirme sus días."],
  ["Seguro de la flota", "¿Cuándo vence el seguro de las furgonetas?", "El 15 de enero. Tu póliza actual cuesta 8.900 €/año. He pedido dos ofertas comparables; te aviso en cuanto lleguen."],
];

const msg = (role: "user" | "assistant", content: string, i: number): ChatMessage =>
  ({ id: `demo-${Date.now().toString(36)}-${i}-${role}`, role, content, timestamp: new Date().toISOString() });

/** Ejecuta la acción pedida en la URL y limpia el parámetro. Devuelve true si cambió algo. */
export async function runDemoChatsFromUrl(): Promise<boolean> {
  const url = new URL(window.location.href);
  const action = url.searchParams.get("chats-demo");
  if (!action) return false;
  url.searchParams.delete("chats-demo");
  window.history.replaceState(null, "", url.toString());
  const saved: string[] = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (action === "borrar") {
    const left: string[] = [];
    for (const id of saved) await deleteThread(id).catch((e: unknown) => { if (!(e instanceof ApiError && e.status === 404)) left.push(id); });
    // Las que no se pudieron borrar siguen apuntadas para repetirlo.
    if (left.length) localStorage.setItem(KEY, JSON.stringify(left));
    else localStorage.removeItem(KEY);
    return saved.length > left.length;
  }
  if (!isSyntheticWorkspace()) return false;
  if (saved.length > 0) return false; // ya creados: no se duplican
  const ids: string[] = [];
  for (const [i, [title, question, answer]] of CHATS.entries()) {
    const thread = await createThread(title);
    ids.push(thread.id);
    localStorage.setItem(KEY, JSON.stringify(ids));
    await saveThreadMessages(thread.id, [msg("user", question, i), msg("assistant", answer, i)]);
  }
  return true;
}
