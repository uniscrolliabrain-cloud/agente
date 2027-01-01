// ASISTENTE_VOZ_V1 - el oído del móvil. Reconoce los nombres aquí dentro: hasta oír uno, no sale nada de sonido.
import { openMic, type Mic } from "../lib/call-audio";
import { VOCABULARY, type SpokenWord } from "./nombres";

import { txt } from "../i18n";
const MODEL = "/modelos-voz/oido-es-0.42.tar.gz";
interface Answer { result: { partial?: string; text?: string; result?: SpokenWord[] } }
interface Recognizer { on(event: "result" | "partialresult", listener: (message: Answer) => void): void; setWords(on: boolean): void; acceptWaveformFloat(sound: Float32Array, rate: number): void; retrieveFinalResult(): void; remove(): void }
type Model = { KaldiRecognizer: new (rate: number, grammar?: string) => Recognizer; terminate(): void };
let loading: Promise<Model> | undefined;
/** Se queda cargado: encender y apagar no lo baja otra vez. */
export const loadEar = (): Promise<Model> => loading ??= import("vosk-browser").then(({ Model: Vosk }) => new Promise<Model>((done, reject) => {
    const model = new Vosk(new URL(MODEL, location.origin).href, -1), late = window.setTimeout(() => fail(), 180_000);
    const fail = () => { window.clearTimeout(late); model.terminate(); reject(new Error()); };
    model.on("load", (message) => { if (message.event === "load" && message.result) { window.clearTimeout(late); done(model as unknown as Model); } else fail(); });
    model.on("error", fail);
  }))
  .catch(() => { loading = undefined; throw new Error(txt("No se ha podido preparar la escucha. Revisa la conexión y prueba otra vez.")); });

export interface Heard { words: SpokenWord[]; audio: Blob; sound: Float32Array[]; rate: number }
export interface Ear { close(): void }
export async function openHearing(events: { talking(): boolean; patience(): number; onPartial(words: string[]): void; onHeard(heard: Heard): void; onLevel?(level: number): void }): Promise<Ear> {
  const model = await loadEar();
  let recognizer: Recognizer | undefined, closed = false, rate = 16000, sound: Float32Array[] = [];
  // Una respuesta por trozo y una más al cerrar: contándolas se sabe cuál cierra la frase.
  let words: SpokenWord[] = [], owed = 0;
  const closing: { at: number; done(words: SpokenWord[]): void }[] = [];
  const answered = (more: SpokenWord[]) => {
    words.push(...more); owed -= 1;
    for (const item of closing) item.at -= 1;
    while (closing.length && closing[0]!.at <= 0) { const { done } = closing.shift()!; const said = words; words = []; done(said); }
  };
  const start = (value: number) => {
    rate = value;
    recognizer = new model.KaldiRecognizer(value, JSON.stringify(VOCABULARY));
    recognizer.setWords(true);
    recognizer.on("result", ({ result }) => answered(result.result ?? []));
    recognizer.on("partialresult", ({ result }) => { if (result.partial && !words.length && !closing.length) events.onPartial(result.partial.split(" ")); answered([]); });
  };
  const push = (chunk: Float32Array) => { sound.push(chunk); owed += 1; recognizer!.acceptWaveformFloat(chunk.slice(), rate); };
  const finish = () => new Promise<SpokenWord[]>((done) => { owed += 1; closing.push({ at: owed, done }); recognizer!.retrieveFinalResult(); });
  const mic: Mic = await openMic({
    onReady: start, talking: events.talking, patience: events.patience, onResume() {}, onLevel: (level) => events.onLevel?.(level),
    onStart: (before) => { sound = []; for (const chunk of before) push(chunk); },
    onAudio: push,
    onDrop: () => { sound = []; void finish(); },
    onSaid: (audio) => { const said = sound; sound = []; void finish().then((heard) => { if (!closed) events.onHeard({ words: heard, audio, sound: said, rate }); }); },
  });
  return { close() { if (closed) return; closed = true; mic.close(); recognizer?.remove(); } };
}
/** Graba mientras la persona lee, para aprender su voz. */
export async function record(onChunk: (chunk: Float32Array, rate: number, level: number) => void): Promise<{ stop(): void }> {
  let rate = 16000, level = 0;
  const mic = await openMic({ onReady: (value) => { rate = value; }, talking: () => false, patience: () => 700, onResume() {}, onDrop() {}, onSaid() {}, onStart() {}, onAudio: (chunk) => onChunk(chunk, rate, level), onLevel: (value) => { level = value; } });
  return { stop: () => mic.close() };
}
