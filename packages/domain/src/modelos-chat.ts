// MODELOS_CHAT_V1 - una aplicación por cada casa de modelos: qué modelos ofrece y qué se puede ajustar. Lo leen el servidor y las pantallas.
export type Nivel = "gratis" | "barato" | "medio" | "potente";
export interface ModeloChat { id: string; nombre: string; nota: string; nivel: Nivel; /** Entiende fotos. */ fotos?: true; /** Deja elegir cuánta imaginación pone. */ calor?: true }
export interface AppModelo { id: ModeloAppId; nombre: string; casa: string; busca: string; /** El primero es el que sale puesto. */ modelos: readonly ModeloChat[] }
export const MODELO_APP_IDS = ["m-gpt", "m-claude", "m-gemini", "m-grok", "m-muse", "m-deepseek", "m-qwen", "m-ergo", "m-mistral", "m-minimax", "m-glm", "m-nemotron", "m-particle", "m-flint", "m-salamandra"] as const;
export type ModeloAppId = (typeof MODELO_APP_IDS)[number];

const m = (id: string, nombre: string, nivel: Nivel, nota: string, sabe = ""): ModeloChat => ({ id, nombre, nota, nivel, ...(sabe.includes("f") ? { fotos: true as const } : {}), ...(sabe.includes("c") ? { calor: true as const } : {}) });
const app = (id: ModeloAppId, nombre: string, casa: string, busca: string, modelos: readonly ModeloChat[]): AppModelo => ({ id, nombre, casa, busca, modelos });
export const APPS_MODELO: readonly AppModelo[] = [
  app("m-gpt", "GPT", "OpenAI", "chatgpt openai luna terra sol astra", [m("openai/gpt-6-luna", "Luna", "barato", "GPT 6. Rápido, para el día a día", "f"), m("openai/gpt-6.1-terra", "Terra", "medio", "GPT 6.1. Escribe y razona mejor", "f"), m("openai/gpt-6.2-sol", "Sol", "medio", "GPT 6.2. Para trabajo serio", "f"), m("openai/gpt-6.3-astra", "Astra", "potente", "GPT 6.3. El más capaz", "f")]),
  app("m-claude", "Claude", "Anthropic", "anthropic haiku sonnet opus fable", [m("anthropic/claude-haiku-5.5", "Haiku", "barato", "5.5. Rápido, para el día a día", "f"), m("anthropic/claude-sonnet-5.6", "Sonnet", "medio", "5.6. Escribe y programa bien", "f"), m("anthropic/claude-opus-5.6", "Opus", "potente", "5.6. Para lo difícil", "f"), m("anthropic/claude-fable-5.2", "Fable", "potente", "5.2. El más capaz y el más caro", "f")]),
  app("m-gemini", "Gemini", "Google", "google flash hydrogen neon argon", [m("google/gemini-3.8-flash", "Flash", "medio", "3.8. Rápido", "fc"), m("gratis/gemini-3.5-flash-lite", "Flash Lite", "gratis", "3.5. Gratis, con un cupo al día", "f"), m("google/gemini-4-hydrogen", "Hydrogen", "medio", "Gemini 4. El de cada día", "fc"), m("google/gemini-4-neon", "Neon", "medio", "Gemini 4. Más fuerte", "fc"), m("google/gemini-4-argon", "Argon", "potente", "Gemini 4. El más capaz", "fc")]),
  app("m-grok", "Grok", "SpaceXSI", "xai spacex elon", [m("x-ai/grok-4.3", "Grok 4.3", "medio", "El más barato de la casa", "fc"), m("x-ai/grok-4.7", "Grok 4.7", "medio", "El más capaz", "fc")]),
  app("m-muse", "Muse", "Meta", "meta ember glimmer spark wonder", [m("meta/muse-ember-1.1", "Ember", "barato", "1.1. Rápido, para el día a día", "fc"), m("meta/muse-glimmer-1.5", "Glimmer", "barato", "1.5. Un poco más fuerte", "fc"), m("meta/muse-spark-1.3", "Spark", "medio", "1.3. Para trabajo serio", "fc"), m("meta/muse-wonder", "Wonder", "potente", "El más capaz", "fc")]),
  app("m-deepseek", "DeepSeek", "DeepSeek", "china", [m("deepseek/deepseek-v4.1-flash-1214", "Flash", "barato", "4.1. Rápido y muy barato", "fc"), m("deepseek/deepseek-v4-pro-0813", "Pro", "medio", "4. Razona mejor", "c")]),
  app("m-qwen", "Qwen", "Alibaba", "alibaba", [m("qwen/qwen4-35b-a3b", "Qwen 4", "barato", "Rápido y muy barato", "fc"), m("qwen/qwen4-max", "Qwen 4 Max", "medio", "El más capaz", "fc")]),
  app("m-ergo", "Ergo", "Amazon", "amazon", [m("amazon/ergo-1.0", "Ergo 1.0", "medio", "Ordenado, para trabajo de empresa", "c")]),
  app("m-mistral", "Mistral", "Mistral", "francia europa", [m("mistralai/mistral-5-flash", "Flash", "barato", "5. Rápido", "f"), m("mistralai/mistral-5-nano", "Nano", "barato", "5. El más barato", "f"), m("mistralai/mistral-large-4-0", "Large", "medio", "4. El más capaz", "fc")]),
  app("m-minimax", "MiniMax", "MiniMax", "china", [m("minimax/minimax-m3.1-flash", "Flash", "barato", "3.1. Rápido", "fc"), m("minimax/minimax-m4", "M4", "medio", "El más capaz", "fc")]),
  app("m-glm", "GLM", "Z.ai", "zai china", [m("z-ai/glm-5.3-flash", "Flash", "barato", "5.3. Rápido", "fc"), m("z-ai/glm-5.3:free", "GLM 5.3 gratis", "gratis", "A menudo está lleno", "c"), m("z-ai/glm-5.4", "GLM 5.4", "medio", "El más capaz", "fc")]),
  app("m-nemotron", "Nemotron", "NVIDIA", "nvidia", [m("nvidia-gratis/nemotron-3.5-super-vl-120b-a12b", "Super", "gratis", "3.5. El más capaz", "fc"), m("nvidia-gratis/nemotron-3.5-lightning-30b-a3b", "Lightning", "gratis", "3.5. El más rápido", "c")]),
  app("m-particle", "Particle", "Particle AI", "", [m("particle-ai/particle-1", "Particle 1", "barato", "Contesta al momento", "fc"), m("particle-ai/particle-1:free", "Particle 1 gratis", "gratis", "A menudo está lleno", "fc")]),
  app("m-flint", "Flint", "Recursive", "", [m("recursive/flint-v1.1:free", "Flint 1.1", "gratis", "Pequeño; mejor en inglés", "c")]),
  app("m-salamandra", "Salamandra", "BSC", "casa español privado", [m("casa/salamandra", "Salamandra", "gratis", "Vive en tu servidor: nada sale de aquí. Tarda más", "c")]),
];
export const APP_MODELO: Readonly<Record<ModeloAppId, AppModelo>> = Object.fromEntries(APPS_MODELO.map((a) => [a.id, a])) as Record<ModeloAppId, AppModelo>;
export const NIVELES: Readonly<Record<Nivel, string>> = { gratis: "Gratis", barato: "Barato", medio: "Medio", potente: "Caro" };

export type Esfuerzo = "rapido" | "normal" | "fondo";
export type Largo = "corto" | "normal" | "largo";
export type Calor = "preciso" | "normal" | "creativo";
/** Lo que más se toca en estos chats. */
export interface AjustesModelo { modelo: string; esfuerzo: Esfuerzo; largo: Largo; calor: Calor; /** Lo que debe saber de la persona y cómo quiere que le hable. */ instrucciones: string }
export interface FotoChat { id: string; nombre: string }
export interface MensajeChat { id: string; de: "persona" | "modelo"; texto: string; at: string; modelo?: string; foto?: FotoChat; /** Se paró antes de acabar. */ parada?: true }
export interface ChatModelo { id: string; app: ModeloAppId; titulo: string; proyecto: string | null; fijado: boolean; at: string; /** Puede usar el GitHub de la persona. */ coding?: boolean }
export interface ProyectoModelo { id: string; app: ModeloAppId; nombre: string; instrucciones: string; at: string }
export interface VistaModelo { chats: ChatModelo[]; proyectos: ProyectoModelo[]; ajustes: AjustesModelo; modelos: ModeloChat[]; /** Lo gastado este mes en esta aplicación, en dólares. */ gasto: number }
export const ajustesDe = (app: AppModelo): AjustesModelo => ({ modelo: app.modelos[0]!.id, esfuerzo: "normal", largo: "normal", calor: "normal", instrucciones: "" });
/** El título sale de la primera frase: no se gasta otra llamada. */
export const tituloDe = (texto: string): string => { const t = texto.replace(/\s+/g, " ").trim(); return t.length <= 48 ? t || "Chat nuevo" : `${t.slice(0, 48).replace(/\s+\S*$/, "")}…`; };
