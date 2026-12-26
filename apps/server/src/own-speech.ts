// VOZ_PROPIA_V1 - voz y dictado hechos en este servidor (infra/servidor/voz).
//
// Los dos servicios escuchan solo en 127.0.0.1 y piden una llave que no sale de aquí. Ninguna función
// lanza si el servicio falla o tarda: devuelve null y quien llama usa ElevenLabs.
import { randomBytes } from "node:crypto";
import { request, type IncomingMessage, type Server } from "node:http";
import type { Duplex } from "node:stream";
import { AppError } from "./errors.ts";

export interface OwnService { url: string; key: string }
/** Encendido si hay dirección y llave. Con `0` se apaga sin borrar nada. Solo vale una dirección de esta máquina. */
export function ownService(url?: string, key?: string, on?: string): OwnService | undefined {
  if (!url?.trim() || !key?.trim() || /^(?:0|off|no|false)$/i.test(on?.trim() ?? "")) return undefined;
  const at = URL.canParse(url.trim()) ? new URL(url.trim()) : null;
  if (at?.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(at.hostname)) return undefined;
  return { url: at.origin, key: key.trim() };
}

/** Sin llave de ElevenLabs, con qué voz propia habla quien tenía allí la suya. A los demás les toca «lola». */
export const SPARE_VOICES: Readonly<Record<string, string>> = {
  "agntia-marcos": "paul", "agntia-ana-publicista": "eve", "agntia-carla": "vera", "agntia-pedro": "giovanni", "agntia-antonio": "george",
  "agntia-juan-gestoria": "charles", "agntia-lucas": "marius", claude: "michael", codex: "peter_yearsley",
};

/** `ms` es lo que se espera a que empiece a contestar. */
export async function own(http: typeof fetch, service: OwnService, path: string, init: RequestInit, ms: number, signal: AbortSignal): Promise<Response | null> {
  const late = new AbortController(), timer = setTimeout(() => late.abort(), ms);
  try {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${service.key}`);
    const response = await http(service.url + path, { ...init, headers, redirect: "error", signal: AbortSignal.any([signal, late.signal]) });
    if (response.ok) return response;
    await response.body?.cancel();
  } catch { /* quien llama tiene repuesto */ } finally { clearTimeout(timer); }
  return null;
}

export async function ownVoices(http: typeof fetch, service: OwnService, signal: AbortSignal): Promise<{ id: string; name: string; preview: null; provider: "own" }[]> {
  const data = await (await own(http, service, "/voces", {}, 3_000, signal))?.json().catch(() => null) as { voces?: { id: string; nombre: string; tipo: string }[] } | null;
  if (!data?.voces) throw new AppError("La voz propia no responde ahora mismo.", 502);
  return data.voces.map((v) => ({ id: v.id, name: `${v.nombre} · propia, ${v.tipo}`, preview: null, provider: "own" as const }));
}

/** Lo que se espera el primer sonido y, después, cada trozo. */
const FIRST_MS = 1_500, NEXT_MS = 3_000;
/** PCM según se genera, o null si no empieza a tiempo. Si se para a medias, la frase termina ahí y la llamada sigue. */
export async function ownSpeech(http: typeof fetch, service: OwnService, phrase: { voz: string; texto: string; hz: number }, signal: AbortSignal): Promise<ReadableStream<Uint8Array> | null> {
  const from = performance.now(), stop = new AbortController();
  const response = await own(http, service, "/habla", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(phrase) }, FIRST_MS, AbortSignal.any([signal, stop.signal]));
  const reader = response?.body?.getReader() as ReadableStreamDefaultReader<Uint8Array> | undefined;
  if (!reader) return null;
  const read = async (ms: number) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try { return await Promise.race([reader.read(), new Promise<null>((done) => { timer = setTimeout(() => done(null), Math.max(1, ms)); })]); }
    catch { return null; } finally { clearTimeout(timer); }
  };
  const first = await read(FIRST_MS - (performance.now() - from));
  if (!first?.value?.length) { stop.abort(); return null; }
  return new ReadableStream<Uint8Array>({
    start: (out) => out.enqueue(first.value!),
    async pull(out) { const next = await read(NEXT_MS); if (next?.value) out.enqueue(next.value); else { if (!next) stop.abort(); out.close(); } },
    cancel: () => stop.abort(),
  });
}

/** Pases para escuchar en directo: valen una vez y durante medio minuto. Viven en memoria: solo este proceso los reparte y los cobra. */
export class Passes {
  private readonly live = new Map<string, number>();
  constructor(private readonly ms = 30_000, private readonly now: () => number = Date.now) {}
  issue(): string {
    for (const [pass, until] of this.live) if (until <= this.now() || this.live.size > 1000) this.live.delete(pass);
    const pass = randomBytes(32).toString("base64url");
    this.live.set(pass, this.now() + this.ms);
    return pass;
  }
  use(pass: string | null): boolean {
    const until = pass ? this.live.get(pass) : undefined;
    if (pass) this.live.delete(pass);
    return until !== undefined && until > this.now();
  }
}
export const earPasses = new Passes();
export const EAR_PATH = "/api/calls/ear/live";

/** Une el WebSocket del navegador con el dictado propio. Sin pase válido no se llega a él. */
export function attachOwnEar(server: Pick<Server, "on">, service: OwnService, passes: Passes = earPasses): void {
  server.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    socket.on("error", () => socket.destroy());
    const refuse = (status: string) => { socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`); };
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname !== EAR_PATH) return refuse("404 Not Found");
    if (!passes.use(url.searchParams.get("token"))) return refuse("401 Unauthorized");
    const headers: Record<string, string> = { Connection: "Upgrade", Upgrade: "websocket", Authorization: `Bearer ${service.key}` };
    for (const name of ["sec-websocket-key", "sec-websocket-version"]) { const value = req.headers[name]; if (typeof value === "string") headers[name] = value; }
    const out = request(`${service.url}/directo`, { headers, timeout: 3_000 });
    out.on("timeout", () => out.destroy(new Error("tarde")));
    out.on("error", () => refuse("502 Bad Gateway"));
    out.on("response", (response) => { response.resume(); refuse("502 Bad Gateway"); });
    out.on("upgrade", (response, inner, first) => {
      inner.setTimeout(0);
      socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${response.headers["sec-websocket-accept"]}\r\n\r\n`);
      if (first.length) socket.write(first);
      if (head.length) inner.write(head);
      inner.on("error", () => socket.destroy());
      inner.on("close", () => socket.destroy());
      socket.on("close", () => inner.destroy());
      inner.pipe(socket).pipe(inner);
    });
    out.end();
  });
}
