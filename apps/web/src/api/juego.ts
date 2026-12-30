// Pide al servidor lo del espacio de juegos: quién está, el chat de la familia, cómo son Maya y Gonzo y los chats de cada uno.
import type { Creacion } from "./chat-views";
import { apiFetch } from "./client";

export type Quien = "maya" | "gonzo";
export interface Persona { id: string; nombre: string; dirige: boolean; /** Lo que se dijo al darle de alta: «Mamá», «Hija»… */ rotulo?: string; foto: string | null; enLinea: boolean }
/** CORONA_DENTRO_V1 - lo que va bajo cada nombre en la portada. La corona dice quién está dentro ahora, no quién dirige. */
export const rotulo = (p: Pick<Persona, "dirige" | "enLinea" | "rotulo">) => `${p.rotulo ?? (p.dirige ? "Papá" : "Hijo")}${p.enLinea ? " 👑" : ""}`;
/** FAMILIA_V1 - los nombres de pila seguidos, sean los que sean: «Ana, Luis y Sol». */
export const nombres = (gente: readonly Pick<Persona, "nombre">[]) => new Intl.ListFormat("es").format(gente.map((p) => p.nombre.split(" ")[0]!));
export interface Mensaje { id: string; de: string; texto: string; at: string }
/** Solo le llegan a quien dirige. */
export interface Aviso { id: string; titulo: string; texto: string; at: string; leido: boolean; persona?: string; chat?: string }
export interface Casa { yo: string; avisos: Aviso[]; personas: Persona[]; agentes: Record<Quien, string>; mensajes: Mensaje[] }
export interface Agente { frase: string; como: string; recuerdos: string[] }
export interface ChatDe { id: string; title: string; updatedAt: string; messageCount: number }
export interface ChatsDe { id: string; nombre: string; yo: boolean; chats: ChatDe[] }

export const leeCasa = () => apiFetch<Casa>("/api/juego/casa");
export const enviaMensaje = (id: string, texto: string) => apiFetch<Mensaje>("/api/juego/casa/mensajes", { method: "POST", body: { id, texto } });
export const avisoLeido = (id: string) => apiFetch(`/api/juego/casa/avisos/${encodeURIComponent(id)}/leido`, { method: "POST", body: {} });
export const leeDibujos = (hilo: string) => apiFetch<{ dibujos: Creacion[] }>(`/api/juego/casa/dibujos/${encodeURIComponent(hilo)}`);
export const leeAgente = (quien: Quien) => apiFetch<Agente>(`/api/juego/casa/agentes/${quien}`);
export const guardaAgente = (quien: Quien, agente: Agente) => apiFetch<Agente>(`/api/juego/casa/agentes/${quien}`, { method: "PUT", body: agente });
export const leeChats = () => apiFetch<{ personas: ChatsDe[] }>("/api/juego/chats");
export const leeChat = (persona: string, chat: string) => apiFetch<{ title: string; messages: { id?: string; role?: string; content?: unknown }[]; dibujos?: Creacion[] }>(`/api/juego/chats/${encodeURIComponent(persona)}/${encodeURIComponent(chat)}`);
