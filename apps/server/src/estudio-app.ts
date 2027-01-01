// ESTUDIO_V1 - el lado de la app: deja pasar solo al dueño y pone la voz y el dibujo por IA, que son los que tienen llave.
import type { EstadoNano } from "../../../packages/domain/src/estudio/tipos.ts";
import type { Hono, MiddlewareHandler } from "hono";
import { CANCION_IA, type Forma, IMAGENES_IA, TOPE_DIA, VIDEOS_IA } from "../../../packages/domain/src/estudio/ia.ts";
import type { PuertaCode } from "./juego.ts";
import { AppError } from "./errors.ts";
import { nano, NoSale, type EncargoNano } from "./estudio-nano.ts";
import { ownVoices, own, withVoiceTurn, type OwnService } from "./own-speech.ts";

const RUTA = /^(?:\/(?:latido|control(?:\/buscar)?|proyectos(?:\/[a-f0-9]{32}(?:\/(?:mando|deshacer|rehacer|nombre|versiones|pantalla))?)?|medios(?:\/[a-f0-9]{32})?|trabajos\/[a-f0-9]{32}\/parar))?$/;
const SUBE = 60 * 1024 * 1024;
interface Encargo { id: string; tipo: "voz" | "imagen" | "clip" | "guardar" | "nano"; nano?: EncargoNano; voz?: string; texto?: string; descripcion?: string; modelo?: string; forma?: Forma; segundos?: number; foto?: string; archivo?: string; medio?: string; donde?: "drive" | "mediateca"; nombre?: string }
export type PideImagen = Pick<Encargo, "descripcion" | "modelo" | "forma"> & { /** La imagen de la que se parte, como `data:`. Solo con un modelo que las admita. */ parte?: string };
export type PideVideo = PideImagen & Pick<Encargo, "segundos" | "foto">;
/** Lo mismo que usa el Estudio, con su mismo tope del día, para el chat de los agentes. */
export interface CreaConIa { dibuja: (e: PideImagen) => Promise<Uint8Array>; filma: (e: PideVideo) => Promise<Uint8Array> }
/** MUSICA_IA_V1 - lo que hace falta para pedir una canción. */
export interface PideCancion { descripcion: string; /** Sin nadie cantando. */ instrumental: boolean; letra?: string; minutos: number }
export interface ComponeConIa { compone: (e: PideCancion) => Promise<Uint8Array> }
const ROUTER = "https://openrouter.ai/api/v1";
export { NoSale };
export interface EstudioApp {
  /** El puente de quien pide: cada espacio tiene el suyo. */ puerta: (c: Parameters<MiddlewareHandler>[0]) => Promise<PuertaCode>;
  voz?: OwnService; /** La llave de OpenRouter para dibujar y hacer vídeo. Sin ella, «En preparación»: cada uno cuesta dinero. */ ia?: { llave: string } | undefined; /** La de NanoGPT: muñecos 3D, arreglos y vídeos que hablan. */ nano?: { llave: string } | undefined; http?: typeof fetch; /** Cada cuánto se pregunta si el vídeo está. */ esperaMs?: number;
  /** Dónde se guarda lo gastado en el día. */ gasto?: { lee: () => Promise<{ dia: string; usd: number } | null>; guarda: (g: { dia: string; usd: number }) => Promise<unknown> };
  /** Lleva un archivo al Drive o a la mediateca de quien está delante y dice cómo ha quedado. */ lleva?: (c: Parameters<MiddlewareHandler>[0], que: { archivo: string } | { nombre: string; bytes: Uint8Array }, donde: "drive" | "mediateca", nombre?: string) => Promise<string>;
}
/** PCM de 16 bits mono dentro de un WAV. */
export function wavDe(pcm: Uint8Array, hz: number): Uint8Array {
  const n = pcm.length - pcm.length % 2, y = new Uint8Array(44 + n), v = new DataView(y.buffer), pon = (i: number, t: string) => { for (let k = 0; k < t.length; k++) y[i + k] = t.charCodeAt(k); };
  pon(0, "RIFF"); v.setUint32(4, 36 + n, true); pon(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); pon(36, "data"); v.setUint32(40, n, true); y.set(pcm.subarray(0, n), 44); return y;
}

export function montaEstudio(app: Hono<never>, o: EstudioApp): (CreaConIa & ComponeConIa) | undefined {
  const http = o.http ?? fetch; let voces: { id: string; nombre: string }[] = [], miradas = 0;
  type Puente = (ruta: string, init?: RequestInit) => Promise<Response>;
  const puenteDe = ({ base, llave }: Exclude<PuertaCode, string>): Puente => (ruta, init = {}) => http(base + "/estudio" + ruta, { ...init, redirect: "error", headers: { ...init.headers as Record<string, string>, authorization: "Bearer " + llave } });
  // Lo gastado hoy. Se guarda antes de pedir nada: reiniciar la app no estrena tope.
  let gasto = { dia: "", usd: 0 }, turno: Promise<unknown> = Promise.resolve();
  const uno = <T>(f: () => Promise<T>): Promise<T> => { const r = turno.then(f, f); turno = r.catch(() => undefined); return r; };
  const cobra = (usd: number) => uno(async () => { const dia = new Date().toISOString().slice(0, 10); if (gasto.dia !== dia) { const antes = await o.gasto?.lee(); gasto = antes?.dia === dia ? { ...antes } : { dia, usd: 0 }; } if (gasto.usd + usd > TOPE_DIA) throw new NoSale(`Hoy ya se ha gastado el tope de ${TOPE_DIA} dólares en cosas de IA.`); await o.gasto?.guarda({ dia, usd: gasto.usd + usd }); gasto.usd += usd; });
  const devuelve = (usd: number) => uno(async () => { gasto.usd = Math.max(0, gasto.usd - usd); await o.gasto?.guarda({ ...gasto }); }).catch(() => undefined);
  // Lo que de verdad ha costado puede no ser lo calculado: ya está gastado, así que se apunta aunque pase del tope.
  const ajusta = (usd: number) => uno(async () => { gasto.usd = Math.max(0, gasto.usd + usd); await o.gasto?.guarda({ ...gasto }); }).catch(() => undefined);
  const hazNano = o.nano ? nano(http, o.nano.llave, { cobra, devuelve, ajusta }, o.esperaMs) : null;
  const router = (ruta: string, llave: string, body?: unknown, ms = 60_000) => http(ruta.startsWith("https:") ? ruta : ROUTER + ruta, { method: body ? "POST" : "GET", redirect: "error", headers: { authorization: "Bearer " + llave, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(ms) });
  const porQue = (s: number) => new NoSale(s === 402 ? "Se ha acabado el saldo de OpenRouter." : s === 400 || s === 403 ? "La IA no ha aceptado esa descripción. Prueba con otras palabras." : s === 429 ? "Está lleno ahora mismo. Prueba en un rato." : "La IA no ha contestado bien. Prueba otra vez.");
  async function dibuja(e: PideImagen, llave: string): Promise<Uint8Array> {
    const m = IMAGENES_IA.find((x) => x.id === e.modelo); if (!m) throw new NoSale("Ese modelo no existe."); await cobra(m.precio);
    const r = await router("/images", llave, { model: m.modelo, prompt: e.descripcion, aspect_ratio: e.forma ?? "1:1", provider: { data_collection: "deny" }, ...(e.parte ? { input_references: [{ type: "image_url", image_url: { url: e.parte } }] } : {}), ...(m.id === "gpt" ? { quality: "medium" } : { resolution: "1K" }) }, 170_000);
    if (!r.ok) { await devuelve(m.precio); throw porQue(r.status); }
    const b = Buffer.from((await r.json() as { data?: { b64_json?: string }[] }).data?.[0]?.b64_json ?? "", "base64"); if (!b.length) throw new NoSale("La IA no ha dado ninguna imagen."); return b;
  }
  /** La canción llega a trozos, cada uno con su propio base64. El modelo da MP3 aunque se le pida otra cosa. */
  async function compone(e: PideCancion, llave: string): Promise<Uint8Array> {
    const usd = CANCION_IA.precio, texto = [e.descripcion, e.instrumental ? "Instrumental only, no vocals." : e.letra ? `Sing exactly these lyrics:\n${e.letra}` : "Vocals in Spanish.", `Create a ${e.minutos}-minute song with a steady tempo. Start and end with 8 bars of rhythm only, so a DJ can mix it.`].join("\n");
    await cobra(usd); const r = await router("/chat/completions", llave, { model: CANCION_IA.modelo, modalities: ["audio", "text"], stream: true, messages: [{ role: "user", content: texto }], provider: { data_collection: "deny" } }, 280_000);
    if (!r.ok || !r.body) { await devuelve(usd); throw porQue(r.status); }
    const trozos: Buffer[] = []; let peso = 0, resto = ""; const lee = new TextDecoder();
    const mira = async (linea: string) => {
      if (!linea.startsWith("data:")) return; let v: { error?: { code?: number }; choices?: { delta?: { audio?: { data?: string } } }[] }; try { v = JSON.parse(linea.slice(5)) as typeof v; } catch { return; }
      if (v.error) { if (!peso) await devuelve(usd); throw porQue(Number(v.error.code) || 502); }
      const d = v.choices?.[0]?.delta?.audio?.data; if (!d) return; const b = Buffer.from(d, "base64"); peso += b.length; if (peso > SUBE) throw new NoSale("La canción pesa demasiado."); trozos.push(b);
    };
    for await (const b of r.body as unknown as AsyncIterable<Uint8Array>) { resto += lee.decode(b, { stream: true }); const v = resto.split("\n"); resto = v.pop() ?? ""; for (const l of v) await mira(l.trim()); }
    await mira(resto.trim()); if (!peso) throw new NoSale("La IA no ha dado ninguna canción. Prueba con otras palabras."); return Buffer.concat(trozos);
  }
  async function filma(e: PideVideo, llave: string): Promise<Uint8Array> {
    const m = VIDEOS_IA.find((x) => x.id === e.modelo), s = Math.round(e.segundos ?? 0); if (!m || s < m.min || s > m.max) throw new NoSale("Ese vídeo no se puede pedir así."); const usd = m.precio * s; await cobra(usd);
    const r = await router("/videos", llave, { model: m.modelo, prompt: e.descripcion, duration: s, resolution: m.calidad, aspect_ratio: e.forma ?? "16:9", provider: { data_collection: "deny" }, ...(e.foto ? { frame_images: [{ type: "image_url", image_url: { url: e.foto }, frame_type: "first_frame" }] } : {}) });
    if (!r.ok) { await devuelve(usd); throw porQue(r.status); }
    // La llave solo va a OpenRouter, diga lo que diga la respuesta.
    const suya = (u: unknown) => { if (typeof u !== "string" || !u.startsWith(ROUTER + "/videos/")) throw new NoSale("La IA no ha contestado bien. Prueba otra vez."); return u; }, mira = suya((await r.json() as { polling_url?: string }).polling_url), tope = Date.now() + 11 * 60_000;
    while (Date.now() < tope) {
      await new Promise((ya) => setTimeout(ya, o.esperaMs ?? 6000));
      // Un corte suelto al preguntar no pierde el vídeo, que ya está pagado.
      const v = await router(mira, llave).then((x) => x.ok ? x.json() : null).catch(() => null) as { status?: string; unsigned_urls?: string[] } | null;
      if (v?.status === "completed") { const f = await router(suya(v.unsigned_urls?.[0]), llave, undefined, 120_000); if (!f.ok) throw porQue(f.status); const b = new Uint8Array(await f.arrayBuffer()); if (b.length > SUBE) throw new NoSale("El vídeo pesa demasiado."); return b; }
      if (v?.status === "failed" || v?.status === "cancelled" || v?.status === "expired") { await devuelve(usd); throw new NoSale("La IA no ha podido hacer ese vídeo. Prueba con otra descripción."); }
    }
    throw new NoSale("El vídeo ha tardado demasiado.");
  }
  async function atiende(e: Encargo, c: Parameters<MiddlewareHandler>[0], puente: Puente, ia = o.ia, haz = hazNano) {
    const entrega = (cuerpo: Uint8Array | null, fallo?: string, usd?: number) => puente(`/encargos/${e.id}`, { method: "PUT", headers: { "content-type": "application/octet-stream", ...(fallo ? { "x-fallo": encodeURIComponent(fallo) } : {}), ...(usd === undefined ? {} : { "x-coste": usd.toFixed(4) }) }, body: cuerpo ? new Uint8Array(cuerpo) : new Uint8Array(1), signal: AbortSignal.timeout(60_000) }).then(() => undefined, () => undefined);
    try {
      if (e.tipo === "voz" && o.voz) {
        const corte = AbortSignal.timeout(170_000), sonido = await withVoiceTurn(o.voz, 20_000, corte, async () => { const r = await own(http, o.voz!, "/habla", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voz: e.voz, texto: e.texto, hz: 24000 }) }, 10_000, corte); return r?.ok ? new Uint8Array(await r.arrayBuffer()) : null; });
        return sonido ? entrega(wavDe(sonido, 24000)) : entrega(null, "La voz está ocupada. Prueba otra vez.");
      }
      if (e.tipo === "guardar" && o.lleva && e.donde) {
        const r = e.medio ? await puente(`/medios/${e.medio}`, { signal: AbortSignal.timeout(60_000) }) : null; if (r && !r.ok) throw new NoSale("Ese archivo ya no está.");
        return entrega(new TextEncoder().encode(await o.lleva(c, r ? { nombre: e.nombre ?? "Archivo", bytes: new Uint8Array(await r.arrayBuffer()) } : { archivo: e.archivo ?? "" }, e.donde, e.nombre)));
      }
      if (e.tipo === "imagen" && ia) return entrega(await dibuja(e, ia.llave));
      if (e.tipo === "clip" && ia) return entrega(await filma(e, ia.llave));
      if (e.tipo === "nano" && e.nano && haz) { const h = await haz(e.nano); return entrega(h.bytes, undefined, h.usd); }
      return entrega(null, e.tipo === "voz" ? "Las voces no están encendidas." : e.tipo === "nano" ? "Falta la llave de NanoGPT." : "Dibujar con IA está en preparación.");
    } catch (x) { return entrega(null, x instanceof NoSale || x instanceof AppError ? x.message : "No ha respondido a tiempo."); }
  }
  const pasa: MiddlewareHandler = async (c) => {
    const puerta = await o.puerta(c);
    if (puerta === "cerrada") return c.json({ error: "code_forbidden" }, 403);
    if (puerta === "sin_puente" || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    const puente = puenteDe(puerta), ia = puerta.sinIa ? undefined : o.ia, haz = puerta.sinIa ? null : hazNano; // Con un menor, el dibujo por IA solo pasa por Maya, con su filtro.
    const ruta = c.req.path.slice("/api/code/estudio".length), metodo = c.req.method;
    if (!RUTA.test(ruta) || !["GET", "POST", "DELETE"].includes(metodo)) return c.json({ error: "code_route_denied" }, 404);
    if (Number(c.req.header("content-length") ?? 0) > SUBE) return c.json({ error: "body_too_large" }, 413);
    try {
      if (ruta === "/latido") {
        // La pantalla está abierta: se miran las voces y se recoge lo que el motor no puede hacer sin llave.
        if (o.voz && !voces.length && Date.now() - miradas > 60_000) { miradas = Date.now(); voces = (await ownVoices(http, o.voz, AbortSignal.timeout(4000)).catch(() => [])).map((v) => ({ id: v.id, nombre: v.name.split(" · ")[0]! })); }
        const r = await puente("/latido", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ voces, imagenIa: Boolean(ia), videoIa: Boolean(ia), nanoIa: Boolean(haz) }), signal: AbortSignal.timeout(10_000) });
        if (r.ok) for (const e of (await r.json() as { encargos: Encargo[] }).encargos) void atiende(e, c, puente, ia, haz); return c.json({ vale: r.ok, nano: (puerta.sinIa ? "juego" : !haz ? "sin_llave" : r.ok ? "lista" : "motor") satisfies EstadoNano });
      }
      const cabeceras: Record<string, string> = {}; for (const n of ["content-type", "range", "x-nombre", "x-licencia", "x-origen"]) { const v = c.req.header(n); if (v) cabeceras[n] = v; }
      const cuerpo = metodo === "POST" && ruta === "/medios" ? c.req.raw.body : metodo === "POST" ? await c.req.text() : null;
      const r = await puente(ruta, { method: metodo, headers: cabeceras, ...(cuerpo ? { body: cuerpo, duplex: "half" } : {}), signal: AbortSignal.timeout(120_000) } as RequestInit);
      const sale = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" }); for (const n of ["content-type", "content-length", "content-range", "accept-ranges", "cache-control"]) { const v = r.headers.get(n); if (v) sale.set(n, v); }
      return new Response(r.body, { status: r.status, headers: sale });
    } catch { return c.json({ error: "code_unavailable" }, 503); }
  };
  app.all("/api/code/estudio", pasa as never); app.all("/api/code/estudio/*", pasa as never);
  const llave = o.ia?.llave; return llave ? { dibuja: (e) => dibuja(e, llave), filma: (e) => filma(e, llave), compone: (e) => compone(e, llave) } : undefined;
}
