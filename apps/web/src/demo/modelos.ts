// MODELOS_CHAT_V1 - las apps de modelos en la demostración: guardan en memoria y dicen que son de ejemplo.
import { ajustesDe, APP_MODELO, type AjustesModelo, type ChatModelo, type MensajeChat, type ModeloAppId, type ProyectoModelo, tituloDe } from "@agente/domain/modelos-chat";
import type { Envio, Paso } from "../api/modelos";

interface Caja { chats: ChatModelo[]; proyectos: ProyectoModelo[]; ajustes: AjustesModelo; hojas: Map<string, MensajeChat[]> }
const cajas = new Map<ModeloAppId, Caja>();
const caja = (id: ModeloAppId): Caja => { let c = cajas.get(id); if (!c) cajas.set(id, c = { chats: [], proyectos: [], ajustes: ajustesDe(APP_MODELO[id]), hojas: new Map() }); return c; };
export function demoModelos(method: string, path: string, body: Record<string, unknown>): unknown {
  const [id, que, cual] = path.split("/").slice(3) as [ModeloAppId, string?, string?], c = caja(id);
  if (!que) return { chats: c.chats, proyectos: c.proyectos, ajustes: c.ajustes, modelos: APP_MODELO[id].modelos, gasto: 0 };
  if (que === "ajustes") return c.ajustes = { ...c.ajustes, ...body };
  if (que === "chats") {
    if (method === "DELETE") { c.chats = cual ? c.chats.filter((x) => x.id !== cual) : []; return { ok: true }; }
    if (method === "PATCH") c.chats = c.chats.map((x) => x.id === cual ? { ...x, ...body } : x);
    const chat = c.chats.find((x) => x.id === cual); if (!chat) throw new Error("Ese chat ya no existe");
    return method === "PATCH" ? chat : { chat, mensajes: c.hojas.get(chat.id) ?? [] };
  }
  if (method === "POST") { const p: ProyectoModelo = { id: crypto.randomUUID(), app: id, nombre: String(body.nombre), instrucciones: String(body.instrucciones ?? ""), at: new Date().toISOString() }; c.proyectos = [p, ...c.proyectos]; return p; }
  if (method === "DELETE") { c.proyectos = c.proyectos.filter((x) => x.id !== cual); c.chats = c.chats.map((x) => x.proyecto === cual ? { ...x, proyecto: null } : x); return { ok: true }; }
  c.proyectos = c.proyectos.map((x) => x.id === cual ? { ...x, ...body } : x); return c.proyectos.find((x) => x.id === cual);
}
export async function demoDecir(id: ModeloAppId, input: Envio, paso: (p: Paso) => void, signal: AbortSignal): Promise<void> {
  const c = caja(id), at = new Date().toISOString(), old = c.chats.find((x) => x.id === input.chat), before = old ? c.hojas.get(old.id) ?? [] : [], cut = input.desde ? before.findIndex((x) => x.id === input.desde) : before.length;
  const chat: ChatModelo = old ? { ...old, at } : { id: crypto.randomUUID(), app: id, titulo: tituloDe(input.texto), proyecto: input.proyecto ?? null, fijado: false, at };
  const mensaje: MensajeChat = { id: crypto.randomUUID(), de: "persona", texto: input.texto, at };
  if (input.coding !== undefined) chat.coding = input.coding;
  c.chats = [chat, ...c.chats.filter((x) => x.id !== chat.id)]; const hoja = [...before.slice(0, cut), mensaje]; c.hojas.set(chat.id, hoja);
  paso({ empieza: { chat, mensaje } });
  const words = `Esto es una demostración: aquí contestaría **${APP_MODELO[id].nombre}** de verdad.\n\n- Entra con tu cuenta para hablar con él.\n- Tus chats se guardan solos.`.split(/(?<= )/); let texto = "";
  for (const t of words) { await new Promise((r) => setTimeout(r, 25)); signal.throwIfAborted(); texto += t; paso({ t }); }
  const suyo: MensajeChat = { id: crypto.randomUUID(), de: "modelo", texto, at: new Date().toISOString(), modelo: c.ajustes.modelo }; c.hojas.set(chat.id, [...hoja, suyo]); paso({ acaba: { mensaje: suyo } });
}
