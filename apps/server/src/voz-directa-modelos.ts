// Traduce el idioma de cada voz en directo (GPT-Live, Muse y Gemini) a unos pocos avisos iguales para todas.
//
// VOZ_DIRECTA_V1 - solo traduce: no abre conexiones, no guarda nada y no decide qué se puede hacer.
// Formatos: https://openrouter.ai/docs/guides/overview/multimodal/realtime y la guía de GPT-Live de OpenAI.

/** Lo que oye el navegador, venga de la voz que venga. */
export type Aviso =
  | { type: "ready" }
  | { type: "audio"; pcm: string }
  /** `whole`: llega la frase entera y sustituye a lo que hubiera a medias. */
  | { type: "mine"; text: string; whole?: true }
  | { type: "theirs"; text: string }
  /** La persona ha empezado a hablar: lo que quede por sonar se calla. */
  | { type: "stop" }
  /** La voz pide que Agntia mire o haga algo. */
  | { type: "ask"; id: string }
  /** Si la voz ha aceptado los apuntes que se le pasan en silencio. */
  | { type: "notes"; ok: boolean }
  | { type: "cost"; dollars: number }
  | { type: "problem"; text: string };

export interface Arranque { instructions: string; said: readonly { who: "yo" | "voz"; text: string }[] }
export interface Traductor {
  start(from: Arranque): object[];
  audio(pcm: string): object;
  /** Datos que la voz puede usar, sin decirlos al llegar. Nulo: esta voz no los admite en plena llamada. */
  note: ((text: string, id: string) => object) | null;
  answer(id: string, text: string): object[];
  close(): object[];
  read(event: Record<string, unknown>): Aviso[];
}
export interface VozDirecta { id: string; name: string; model: string; perMinute: number; make: () => Traductor }

const text = (value: unknown): string => typeof value === "string" ? value : "";
const PCM = { type: "audio/pcm", rate: 24000 } as const;
/** Cada apunte admite unos 500 tokens. */
export const NOTE_CHARS = 1200;
export const parts = (all: string, max = NOTE_CHARS): string[] => {
  const out: string[] = [];
  for (let rest = all.trim(); rest;) {
    if (rest.length <= max) { out.push(rest); break; }
    const cut = Math.max(rest.lastIndexOf("\n", max), rest.lastIndexOf(". ", max) + 1), at = cut > max / 2 ? cut : max;
    out.push(rest.slice(0, at).trim()); rest = rest.slice(at).trim();
  }
  return out;
};
const failure = (event: Record<string, unknown>): Aviso[] => {
  const error = (event.error ?? {}) as Record<string, unknown>, from = text(error.client_event_id) || text(error.event_id);
  if (from.startsWith("apunte")) return [{ type: "notes", ok: false }];
  const code = text(error.code).replace(/[^\w.-]/g, "").slice(0, 60);
  // Un ajuste que la voz no usa no estropea la llamada.
  return code === "session_option_ignored" ? [] : [{ type: "problem", text: `La voz avisa de un problema${code ? ` (${code})` : ""}.` }];
};
const talk = ({ said }: Arranque) => said.length ? `\n\n[Lo hablado hasta ahora en esta llamada; sigue desde ahí, sin saludar otra vez]\n${said.map((line) => `${line.who === "yo" ? "Persona" : "Tú"}: ${line.text}`).join("\n")}` : "";

/** Protocolo propio de OpenAI: escucha y habla a la vez, y admite datos en silencio. */
const gptLive = (): Traductor => ({
  start: (from) => [{ type: "session.start", session: {
    instructions: from.instructions, delegation: { type: "client" }, speech_eagerness: "medium",
    // «senda» es la voz de mujer con acento de España.
    audio: { format: PCM, output: { voice: "senda" } },
    input: from.said.map((line) => ({ type: "message", role: line.who === "yo" ? "user" : "assistant", content: [{ type: line.who === "yo" ? "input_text" : "output_text", text: line.text }] })),
  } }],
  audio: (pcm) => ({ type: "session.input_audio.append", audio: pcm }),
  note: (content, id) => ({ type: "session.thinking.append", event_id: id, delegation_id: null, content }),
  answer: (id, content) => parts(content).map((part) => ({ type: "session.commentary.append", delegation_id: id, content: part })),
  close: () => [{ type: "session.close" }],
  read(event) {
    switch (event.type) {
      case "session.started": return [{ type: "ready" }];
      case "session.output_audio.delta": return [{ type: "audio", pcm: text(event.delta) }];
      case "session.input_transcript.delta": return [{ type: "mine", text: text(event.delta) }];
      case "session.output_transcript.delta": return [{ type: "theirs", text: text(event.delta) }];
      case "session.thinking.appended": return text(event.client_event_id).startsWith("apunte") ? [{ type: "notes", ok: true }] : [];
      case "session.delegation.created": {
        const id = text((event.delegation as { id?: unknown } | undefined)?.id) || text(event.id) || text(event.delegation_id);
        return id ? [{ type: "ask", id }] : [];
      }
      case "error": return failure(event);
      default: return [];
    }
  },
});

/** Lo común de Muse y Gemini, que hablan el protocolo Realtime de OpenAI. */
const realtime = (event: Record<string, unknown>): Aviso[] => {
  switch (event.type) {
    case "session.updated": return [{ type: "ready" }];
    case "response.output_audio.delta": return [{ type: "audio", pcm: text(event.delta) }];
    case "response.output_audio_transcript.delta": return [{ type: "theirs", text: text(event.delta) }];
    case "conversation.item.input_audio_transcription.delta": return [{ type: "mine", text: text(event.delta) }];
    case "conversation.item.input_audio_transcription.completed": return text(event.transcript) ? [{ type: "mine", text: text(event.transcript), whole: true }] : [];
    case "input_audio_buffer.speech_started": return [{ type: "stop" }];
    case "openrouter.session.cost": return typeof event.cost_dollars === "number" ? [{ type: "cost", dollars: event.cost_dollars }] : [];
    case "error": return failure(event);
    default: return [];
  }
};
const append = (pcm: string) => ({ type: "input_audio_buffer.append", audio: pcm });

const muse = (): Traductor => ({
  start: (from) => [{ type: "session.update", session: {
    type: "realtime", instructions: from.instructions + talk(from), output_modalities: ["audio"], delegation: { type: "client" },
    audio: { input: { format: PCM, transcription: {}, turn_detection: { type: "server_vad", silence_duration_ms: 400 } }, output: { format: PCM } },
  } }],
  audio: append,
  note: (content, id) => ({ type: "conversation.item.create", event_id: id, item: { type: "message", role: "system", content: [{ type: "input_text", text: `Apunte para ti. No lo digas ni contestes a esto; úsalo solo si viene a cuento.\n${content}` }] } }),
  answer: (id, output) => [{ type: "conversation.item.create", item: { type: "delegation_output", delegation_id: id, output } }],
  close: () => [],
  read: (event) => event.type === "openrouter.delegation.created" && text(event.delegation_id) ? [{ type: "ask", id: text(event.delegation_id) }] : realtime(event),
});

export const TOOL = "consultar_agntia";
const gemini = (): Traductor => ({
  start: (from) => [{ type: "session.update", session: {
    type: "realtime", instructions: from.instructions + talk(from), output_modalities: ["audio"], reasoning: { effort: "low" }, tool_choice: "auto",
    audio: { input: { format: PCM }, output: { format: PCM } },
    tools: [{ type: "function", name: TOOL, description: "Pasa a Agntia lo que la persona acaba de pedir: un dato de la empresa o suyo, o que se haga algo. Es la única forma de saberlo o de hacerlo.",
      parameters: { type: "object", properties: {} } }],
  } }],
  audio: append,
  note: null,
  answer: (id, output) => [{ type: "conversation.item.create", item: { type: "function_call_output", call_id: id, output } }],
  close: () => [],
  read(event) {
    if (event.type !== "response.function_call_arguments.done") return realtime(event);
    const id = text(event.call_id);
    // Lo que se pide son las palabras de la persona, no las de la voz: la voz no da órdenes en su nombre.
    return id ? [{ type: "ask", id }] : [];
  },
});

export const VOCES: readonly VozDirecta[] = [
  { id: "gpt-live", name: "GPT-Live 1.2", model: "openai/gpt-live-1.2", perMinute: 0.05, make: gptLive },
  { id: "muse", name: "Muse Realtime", model: "meta/muse-realtime-voice-1.0", perMinute: 0.02, make: muse },
  { id: "gemini", name: "Gemini Duplex", model: "google/gemini-live-duplex-1", perMinute: 0.09, make: gemini },
];
