// FAMILIA_V1 - de dónde salen los datos del espacio: el servidor, o un ensayo que no guarda nada para el fundador.
import { apiFetch, captureSession, ApiError, handleUnauthorized } from "../api/client";
import { type Speaker, type WelcomeStep, welcomeSteps } from "../../../../packages/domain/src/family-welcome";

export type { Speaker, WelcomeStep };
export type Color = "violeta" | "azul" | "verde" | "naranja" | "rosa";
export type Language = "francés" | "inglés" | "español";
export interface Space { name: string; language: Language | null; color: Color | null; welcome: { step: string | null; doneAt: string | null }; steps: WelcomeStep[]; chat: boolean; voice: boolean }
export interface Message { id: string; role: "user" | "assistant"; text: string }
export interface Change { language?: Language; color?: Color; step?: string; done?: true; restart?: true }
export interface Source {
  rehearsal: boolean;
  load(): Promise<Space>;
  save(change: Change): Promise<void>;
  stepVoice(id: string): Promise<Blob | null>;
  messages(agent: Speaker): Promise<Message[]>;
  messageVoice(agent: Speaker, id: string): Promise<Blob | null>;
  ask(agent: Speaker, text: string, onText: (text: string) => void): Promise<Message>;
}
const authorized = async (path: string, init: RequestInit = {}) => {
  const pending = captureSession(), response = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${pending.session?.token ?? ""}` } });
  pending.assertCurrent();
  if (response.ok) return response;
  if (response.status === 401) handleUnauthorized();
  const body = await response.json().catch(() => null) as { error?: string } | null;
  throw new ApiError(response.status, body?.error ?? "No se pudo completar");
};
/** Sin voz del servidor se usa la del navegador: la bienvenida nunca se queda parada. */
const sound = (path: string) => authorized(path).then((r) => r.blob()).catch(() => null);

export const liveSource: Source = {
  rehearsal: false,
  load: () => apiFetch<Space>("/api/familia"),
  save: async (change) => { await apiFetch("/api/familia", { method: "PATCH", body: change }); },
  stepVoice: (id) => sound(`/api/familia/voz/${id}`),
  messages: async (agent) => (await apiFetch<{ messages: Message[] }>(`/api/familia/chat/${agent}`)).messages,
  messageVoice: (agent, id) => sound(`/api/familia/chat/${agent}/voz/${id}`),
  ask: async (agent, text, onText) => {
    const response = await authorized(`/api/familia/chat/${agent}`, { method: "POST", body: JSON.stringify({ text }) });
    const reader = response.body!.getReader(), decoder = new TextDecoder();
    let answer = "";
    try {
      for (let next = await reader.read(); !next.done; next = await reader.read()) onText(answer += decoder.decode(next.value, { stream: true }));
    } catch { throw new Error("La respuesta se ha cortado. Vuelve a enviármelo."); }
    return { id: response.headers.get("X-Message-Id") ?? crypto.randomUUID(), role: "assistant", text: answer };
  },
};

/** Ensayo: mismas pantallas y mismo guion, sin cuenta, sin guardar y sin llamar a ningún modelo. */
export function rehearsalSource(profile: { name: string; school?: string }): Source {
  let language: Language | null = null, color: Color | null = null;
  const chats: Record<Speaker, Message[]> = { laia: [], gonzo: [] };
  return {
    rehearsal: true,
    load: async () => ({ name: profile.name, language, color, welcome: { step: null, doneAt: null }, steps: welcomeSteps(profile), chat: true, voice: false }),
    save: async (change) => { language = change.language ?? language; color = change.color ?? color; },
    stepVoice: async () => null,
    messages: async (agent) => chats[agent],
    messageVoice: async () => null,
    ask: async (agent, text, onText) => {
      const answer = "Esto es un ensayo: aquí contestaré de verdad cuando se entre con la cuenta.";
      for (let i = 1; i <= answer.length; i += 4) { onText(answer.slice(0, i)); await new Promise((r) => setTimeout(r, 16)); }
      const reply: Message = { id: crypto.randomUUID(), role: "assistant", text: answer };
      chats[agent] = [...chats[agent], { id: crypto.randomUUID(), role: "user", text }, reply];
      return reply;
    },
  };
}
