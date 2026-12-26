// RESPUESTA_ADELANTADA_V1 - en una llamada, la respuesta se empieza a pensar antes de que la persona termine.
//
// Anticipar no es autorizar: lo adelantado no tiene herramientas, no se guarda y no cuenta como turno. Solo sirve si
// el turno de verdad, con sus permisos comprobados en ese momento, llega con las mismas palabras y el mismo contexto.
// Si hace falta mirar o hacer algo, se descarta y contesta el camino de siempre. Vive en memoria.
import type { CognitiveIdentity } from "../../../../../../packages/domain/src/cognition-v2.ts";
import { digest } from "./storage.ts";

export const aheadEnabled = (env: NodeJS.ProcessEnv = process.env): boolean => env.CALLS_AHEAD !== "0";

const LOOK = "[[MIRAR]]", MORE = "[[SIGUE]]", MARKS = [LOOK, MORE];
export const AHEAD_RULES = "\nLa persona quizá no ha terminado de hablar y tú te adelantas: aquí no tienes herramientas. Escribe la respuesta tal como la dirías, salvo en dos casos, y entonces escribe solo la marca, sin nada antes ni después:\n" +
  `${LOOK} si para contestar bien hay que consultar, buscar, comprobar, guardar, cambiar, enviar o encargar algo, enseñar algo en pantalla, pasar con otra persona, o falta un dato que no está aquí.\n` +
  `${MORE} si la idea está claramente a medias y falta lo que pide.\n` +
  "Nunca digas que vas a mirar o a hacer algo, ni que no puedes: para eso está la marca.\n";

/** Lo que tiene que ser igual para que valga. */
export interface AheadBasis { personaId: string | null; profileDigest: string | null; history: string }
export interface AheadPrompt extends AheadBasis {
  snapshotId: string; prompt: string; messages: { id: string; role: "user" | "assistant"; content: string }[];
  /** Lo que tuvo delante, para que Slow siga la llamada. */
  context: string; bridge: string; navigation: string; business: string | null;
}
/** Un signo de interrogación cambia lo que se pide; un punto o una mayúscula, no. */
export const sameWords = (a: string, b: string): boolean => {
  const plain = (text: string) => text.toLowerCase().replace(/[.,;:…"«»]/g, " ").replace(/\s+/g, " ").trim();
  return plain(a) === plain(b) && plain(a) !== "";
};
export const historyDigest = (messages: readonly { role: string; content?: unknown }[]): string => digest(messages.map(({ role, content }) => ({ role, content })));

/** Con esto ya se sabe que contesta y que no es una marca. */
const SURE = 12, KEEP_MS = 20_000, MAX = 200;
export type AheadEnd = "sigue" | "mirar" | "nada";

export class AheadReply {
  readonly startedAt: number;
  text = "";
  /** null: todavía no se sabe. */
  verdict: "speaking" | AheadEnd | null = null;
  adopted = false;
  private raw = "";
  private done = false;
  private failed = false;
  private readonly controller = new AbortController();
  private readonly waiting = new Set<() => void>();
  /** Con qué se está escribiendo. null: aún se está reuniendo. */
  basis: AheadPrompt | null = null;
  constructor(readonly words: string, private readonly now: () => number) { this.startedAt = now(); }
  get signal(): AbortSignal { return this.controller.signal; }
  push(delta: string): void {
    if (this.done) return;
    this.raw += delta;
    const mark = MARKS.map((name) => this.raw.indexOf(name)).filter((at) => at >= 0).sort((a, b) => a - b)[0];
    if (mark !== undefined && !this.adopted) { this.settle(this.raw.startsWith(MORE, mark) ? "sigue" : "mirar"); return; }
    // El final puede ser una marca a medio escribir: no sale hasta saberlo.
    const open = this.raw.lastIndexOf("["), cut = mark ?? (open >= 0 && MARKS.some((name) => name.startsWith(this.raw.slice(open)) || name.startsWith(this.raw.slice(Math.max(0, open - 1)))) ? (this.raw[open - 1] === "[" ? open - 1 : open) : this.raw.length);
    this.text = this.raw.slice(0, cut);
    if (!this.verdict && this.text.trim().length >= SURE) this.verdict = "speaking";
    this.wake();
  }
  /** Terminó bien. Una respuesta corta («Sí, claro») también vale. */
  finish(): void {
    if (this.done) return;
    this.done = true;
    if (!this.text.trim()) { this.verdict ??= "nada"; this.failed = true; } else this.verdict ??= "speaking";
    this.wake();
  }
  fail(): void { if (this.done) return; this.done = this.failed = true; if (this.verdict !== "speaking" || !this.adopted) this.verdict = "nada"; this.wake(); }
  private settle(verdict: AheadEnd): void { this.done = this.failed = true; this.verdict = verdict; this.text = ""; this.wake(); this.controller.abort(); }
  /** La persona ha seguido hablando, o ha colgado. Lo que ya es un turno de verdad no se toca desde aquí. */
  cancel(): void { if (this.adopted || this.done) return; this.settle("nada"); }
  /** Ya es la respuesta de un turno admitido y comprobado. */
  adopt(): boolean { if (this.verdict !== "speaking" || (this.done && this.failed)) return false; this.adopted = true; return true; }
  usable(): boolean { return this.verdict !== "sigue" && this.verdict !== "mirar" && this.verdict !== "nada" && this.now() - this.startedAt < KEEP_MS; }
  private wake(): void { for (const go of [...this.waiting]) go(); }
  private changed(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve) => {
      const go = () => { this.waiting.delete(go); signal?.removeEventListener("abort", go); resolve(); };
      this.waiting.add(go); signal?.addEventListener("abort", go, { once: true });
      if (signal?.aborted) go();
    });
  }
  async decided(signal?: AbortSignal): Promise<void> { while (!this.verdict && !signal?.aborted) await this.changed(signal); }
  /** Vale para este turno: se preparó con el mismo profesional, el mismo perfil y la misma conversación. */
  fits(now: AheadBasis & { bridge: string; navigation: string; business: string | null }): boolean {
    const { basis: was } = this;
    return Boolean(was) && was!.personaId === now.personaId && was!.profileDigest === now.profileDigest && was!.history === now.history &&
      was!.bridge === now.bridge && was!.navigation === now.navigation && was!.business === now.business;
  }
  /** Lo ya escrito de una vez y lo demás según llega. */
  async watch(emit: (delta: string) => void, signal: AbortSignal): Promise<string> {
    for (let sent = 0; ;) {
      signal.throwIfAborted();
      if (this.text.length > sent) { const delta = this.text.slice(sent); sent = this.text.length; emit(delta); }
      else if (this.done) { if (this.failed) throw Error("PROVIDER_ERROR"); return this.text; }
      else await this.changed(signal);
    }
  }
  /** Como `watch`, pero ya es la respuesta del turno: si el turno se corta, el modelo se para. */
  async follow(emit: (delta: string) => void, signal: AbortSignal): Promise<string> {
    const stop = () => { this.adopted = false; this.cancel(); };
    signal.addEventListener("abort", stop, { once: true });
    try { return await this.watch(emit, signal); } finally { signal.removeEventListener("abort", stop); }
  }
}

export class Anticipation {
  private readonly live = new Map<string, AheadReply>();
  constructor(private readonly now: () => number = Date.now) {}
  private key(identity: CognitiveIdentity, threadId: string): string { return digest([identity, threadId]); }
  /** Una por conversación: la nueva anula la anterior al momento. */
  drop(identity: CognitiveIdentity, threadId: string): void { const key = this.key(identity, threadId); this.live.get(key)?.cancel(); this.live.delete(key); }
  open(identity: CognitiveIdentity, threadId: string, words: string): AheadReply {
    this.drop(identity, threadId);
    for (const [old, reply] of this.live) if (this.live.size >= MAX || this.now() - reply.startedAt >= KEEP_MS) { reply.cancel(); this.live.delete(old); }
    const reply = new AheadReply(words, this.now);
    this.live.set(this.key(identity, threadId), reply);
    return reply;
  }
  /** La identidad entera va en la clave: si cambian los permisos, no aparece. Se usa una sola vez. */
  take(identity: CognitiveIdentity, threadId: string, said: string): AheadReply | null {
    const key = this.key(identity, threadId), reply = this.live.get(key);
    this.live.delete(key);
    if (reply?.usable() && sameWords(reply.words, said)) return reply;
    reply?.cancel();
    return null;
  }
}
