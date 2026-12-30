// Voces de modelos de pago (Microsoft, Gemini, Deepgram y ElevenLabs) por OpenRouter: la lista, la frase y su tope diario.
//
// VOZ_MODELOS_V1 - solo hablan: no escuchan, no piensan y no tienen permisos. Reciben la frase que se va a oír y nada más.
// Se usan si alguien elige una en Ajustes; si fallan o se llega al tope, habla la voz propia. Se apagan con VOCES_MODELO=0.
import { openRouterLaneKey } from "./modelos.ts";

const URL_SPEECH = "https://openrouter.ai/api/v1/audio/speech";
interface Modelo { model: string; by: string; /** Dólares por letra, según la lista pública del 30-12-2026. */ perChar: number; suffix?: string }
const MODELOS = {
  mai: { model: "microsoft/mai-voice-2.1-flash", by: "Microsoft", perChar: 0.000015, suffix: ":MAI-Voice-2.1-Flash" },
  // Gemini cobra por segundo de audio: unas 15 letras por segundo.
  gemini: { model: "google/gemini-3.8-flash-tts", by: "Gemini", perChar: 0.000016 },
  flux: { model: "deepgram/flux-tts", by: "Deepgram", perChar: 0.000045 },
  eleven: { model: "elevenlabs/eleven-flash-v2.5", by: "ElevenLabs", perChar: 0.00004 },
} satisfies Record<string, Modelo>;
type Casa = keyof typeof MODELOS;
const VOCES: Record<Casa, [voice: string, name: string, kind: "mujer" | "hombre"][]> = {
  mai: [["es-ES-Marta", "Marta", "mujer"], ["es-MX-Valeria", "Valeria (México)", "mujer"], ["es-MX-Alejo", "Alejo (México)", "hombre"]],
  gemini: [["Kore", "Kore", "mujer"], ["Aoede", "Aoede", "mujer"], ["Leda", "Leda", "mujer"], ["Puck", "Puck", "hombre"], ["Charon", "Charon", "hombre"], ["Orus", "Orus", "hombre"]],
  flux: [["flux-carmen-es", "Carmen", "mujer"], ["flux-pilar-es", "Pilar", "mujer"], ["flux-alfredo-es", "Alfredo", "hombre"], ["flux-rafael-es", "Rafael", "hombre"]],
  eleven: [["sarah", "Sarah", "mujer"], ["laura", "Laura", "mujer"], ["george", "George", "hombre"], ["brian", "Brian", "hombre"]],
};
export interface VozModelo { id: string; name: string; preview: null; provider: "model" }
const find = (id: string): { of: Modelo; voice: string } | null => {
  for (const casa of Object.keys(VOCES) as Casa[]) for (const [voice] of VOCES[casa]) if (id === `${casa}_${voice}`) return { of: MODELOS[casa], voice };
  return null;
};
export const isModelVoice = (id: string): boolean => find(id) !== null;
export const MODEL_VOICES: readonly VozModelo[] = (Object.keys(VOCES) as Casa[]).flatMap((casa) => VOCES[casa].map(([voice, name, kind]) =>
  ({ id: `${casa}_${voice}`, name: `${name} · ${MODELOS[casa].by}, ${kind}`, preview: null, provider: "model" as const })));

export interface ModelVoice { key: string; /** Dólares al día por persona. */ dailyUsd: number }
export function modelVoice(env: NodeJS.ProcessEnv = process.env): ModelVoice | undefined {
  const key = /^(?:0|off|no|false)$/i.test(env.VOCES_MODELO?.trim() ?? "") ? undefined : openRouterLaneKey(env), cap = Number(env.VOCES_MODELO_TOPE);
  return key ? { key, dailyUsd: env.VOCES_MODELO_TOPE?.trim() && Number.isFinite(cap) && cap >= 0 ? cap : 1 } : undefined;
}

interface Row { id: string; day: string; usd: number }
interface SpendDb { get<T>(owner: string, kind: string, id: string): Promise<T | null | undefined>; put<T extends { id: string }>(owner: string, kind: string, row: T): Promise<unknown> }
/** Lo gastado hoy por cada persona. Se apunta antes de pedir: una frase cortada cuenta igual, porque puede cobrarse. */
export class Gasto {
  private readonly today = new Map<string, Row>();
  constructor(private readonly db: SpendDb, private readonly now: () => Date = () => new Date()) {}
  async spend(owner: string, usd: number, cap: number): Promise<boolean> {
    const day = this.now().toISOString().slice(0, 10);
    if (this.today.get(owner)?.day !== day) {
      const saved = await this.db.get<Row>(owner, "callVoiceSpend", "hoy");
      // Otra frase ha podido leerlo mientras tanto.
      if (this.today.get(owner)?.day !== day) this.today.set(owner, { id: "hoy", day, usd: saved?.day === day && Number.isFinite(saved.usd) ? saved.usd : 0 });
    }
    const row = this.today.get(owner)!;
    if (row.usd + usd > cap) return false;
    row.usd += usd;
    // La cuenta que manda es la de memoria: guardarla no retrasa la voz.
    void this.db.put<Row>(owner, "callVoiceSpend", { ...row }).catch(() => console.warn(JSON.stringify({ event: "voz_modelo_gasto_sin_guardar" })));
    return true;
  }
}
export const priceOf = (id: string, text: string): number => (find(id)?.of.perChar ?? 0) * text.length;

const FIRST_MS = 3_500, NEXT_MS = 4_000;
/** La frase en PCM de 24 kHz según llega, o el motivo por el que no la hay. No lanza ni enseña lo que diga el proveedor. */
export async function modelSpeech(http: typeof fetch, key: string, phrase: { id: string; text: string }, signal: AbortSignal, firstMs = FIRST_MS): Promise<ReadableStream<Uint8Array> | string> {
  const found = find(phrase.id);
  if (!found) return "desconocida";
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), firstMs);
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined, first: ReadableStreamReadResult<Uint8Array>;
  try {
    const response = await http(URL_SPEECH, { method: "POST", redirect: "error", signal: AbortSignal.any([signal, stop.signal]),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: found.of.model, input: phrase.text, voice: found.voice + (found.of.suffix ?? ""), response_format: "pcm", provider: { data_collection: "deny" } }) });
    const type = response.headers.get("Content-Type") ?? "", rate = /rate=(\d+)/i.exec(type)?.[1];
    // Otro formato u otra velocidad sonarían a ruido.
    if (!response.ok || !response.body || /json|mpeg|wav|ogg|flac/i.test(type) || (rate && rate !== "24000")) {
      await response.body?.cancel();
      return response.ok ? "formato" : `http ${response.status}`;
    }
    reader = response.body.getReader() as ReadableStreamDefaultReader<Uint8Array>;
    do first = await reader.read(); while (!first.done && !first.value.length);
    if (first.done) return "vacía";
  } catch { return signal.aborted ? "cancelada" : "tarda"; } finally { clearTimeout(late); }
  const from = reader, start = first.value;
  return new ReadableStream<Uint8Array>({
    start: (out) => out.enqueue(start),
    async pull(out) {
      const quiet = setTimeout(() => stop.abort(), NEXT_MS);
      // Si se para a medias, la frase termina ahí y la llamada sigue.
      try { const next = await from.read(); if (next.done) out.close(); else out.enqueue(next.value); }
      catch { out.close(); } finally { clearTimeout(quiet); }
    },
    cancel: () => stop.abort(),
  });
}
