// ESTUDIO_V1 - el lado de la app: deja pasar solo al dueño y pone la voz y el dibujo por IA, que son los que tienen llave.
import type { Hono, MiddlewareHandler } from "hono";
import { ownVoices, own, type OwnService } from "./own-speech.ts";

const RUTA = /^(?:\/(?:latido|proyectos(?:\/[a-f0-9]{32}(?:\/(?:mando|deshacer|rehacer|nombre|versiones|pantalla))?)?|medios(?:\/[a-f0-9]{32})?|trabajos\/[a-f0-9]{32}\/parar))?$/;
const SUBE = 60 * 1024 * 1024;
interface Encargo { id: string; tipo: "voz" | "imagen"; voz?: string; texto?: string; descripcion?: string }
export interface EstudioApp {
  puente: () => string; llave: () => string | undefined; dueno: (c: Parameters<MiddlewareHandler>[0]) => Promise<boolean>;
  voz?: OwnService; /** Modelo de imagen por OpenRouter. Sin él, «En preparación»: cada imagen cuesta dinero. */ imagen?: { modelo: string; llave: string } | undefined; http?: typeof fetch;
}
/** PCM de 16 bits mono dentro de un WAV. */
export function wavDe(pcm: Uint8Array, hz: number): Uint8Array {
  const n = pcm.length - pcm.length % 2, y = new Uint8Array(44 + n), v = new DataView(y.buffer), pon = (i: number, t: string) => { for (let k = 0; k < t.length; k++) y[i + k] = t.charCodeAt(k); };
  pon(0, "RIFF"); v.setUint32(4, 36 + n, true); pon(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); pon(36, "data"); v.setUint32(40, n, true); y.set(pcm.subarray(0, n), 44); return y;
}

export function montaEstudio(app: Hono<never>, o: EstudioApp) {
  const http = o.http ?? fetch; let voces: { id: string; nombre: string }[] = [], miradas = 0;
  const puente = (ruta: string, init: RequestInit = {}) => http(o.puente() + "/estudio" + ruta, { ...init, redirect: "error", headers: { ...init.headers as Record<string, string>, authorization: "Bearer " + o.llave() } });
  async function atiende(e: Encargo) {
    const entrega = (cuerpo: Uint8Array | null, fallo?: string) => puente(`/encargos/${e.id}`, { method: "PUT", headers: { "content-type": "application/octet-stream", ...(fallo ? { "x-fallo": encodeURIComponent(fallo) } : {}) }, body: cuerpo ? new Uint8Array(cuerpo) : new Uint8Array(1), signal: AbortSignal.timeout(60_000) }).then(() => undefined, () => undefined);
    try {
      if (e.tipo === "voz" && o.voz) {
        const r = await own(http, o.voz, "/habla", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voz: e.voz, texto: e.texto, hz: 24000 }) }, 10_000, AbortSignal.timeout(170_000));
        return r?.ok ? entrega(wavDe(new Uint8Array(await r.arrayBuffer()), 24000)) : entrega(null, "La voz está ocupada. Prueba otra vez.");
      }
      if (e.tipo === "imagen" && o.imagen) {
        const r = await http("https://openrouter.ai/api/v1/chat/completions", { method: "POST", headers: { authorization: "Bearer " + o.imagen.llave, "content-type": "application/json" }, body: JSON.stringify({ model: o.imagen.modelo, modalities: ["image"], messages: [{ role: "user", content: e.descripcion }] }), signal: AbortSignal.timeout(150_000) });
        const v = await r.json().catch(() => null) as { choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[] } | null, url = v?.choices?.[0]?.message?.images?.[0]?.image_url?.url, b = url && /^data:image\/[a-z]+;base64,/.test(url) ? Buffer.from(url.slice(url.indexOf(",") + 1), "base64") : null;
        return b?.length ? entrega(b) : entrega(null, "La IA no ha dado ninguna imagen.");
      }
      return entrega(null, e.tipo === "voz" ? "Las voces no están encendidas." : "Las imágenes por IA están en preparación.");
    } catch { return entrega(null, "No ha respondido a tiempo."); }
  }
  const pasa: MiddlewareHandler = async (c) => {
    if (!await o.dueno(c)) return c.json({ error: "code_forbidden" }, 403);
    if (!o.llave() || process.env.CODE_PROXY_ENABLED !== "1") return c.json({ error: "code_unavailable" }, 503);
    const ruta = c.req.path.slice("/api/code/estudio".length), metodo = c.req.method;
    if (!RUTA.test(ruta) || !["GET", "POST", "DELETE"].includes(metodo)) return c.json({ error: "code_route_denied" }, 404);
    if (Number(c.req.header("content-length") ?? 0) > SUBE) return c.json({ error: "body_too_large" }, 413);
    try {
      if (ruta === "/latido") {
        // La pantalla está abierta: se miran las voces y se recoge lo que el motor no puede hacer sin llave.
        if (o.voz && !voces.length && Date.now() - miradas > 60_000) { miradas = Date.now(); voces = (await ownVoices(http, o.voz, AbortSignal.timeout(4000)).catch(() => [])).map((v) => ({ id: v.id, nombre: v.name.split(" · ")[0]! })); }
        const r = await puente("/latido", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ voces, imagenIa: Boolean(o.imagen) }), signal: AbortSignal.timeout(10_000) });
        if (r.ok) for (const e of (await r.json() as { encargos: Encargo[] }).encargos) void atiende(e); return c.json({ vale: r.ok });
      }
      const cabeceras: Record<string, string> = {}; for (const n of ["content-type", "range", "x-nombre", "x-licencia", "x-origen"]) { const v = c.req.header(n); if (v) cabeceras[n] = v; }
      const cuerpo = metodo === "POST" && ruta === "/medios" ? c.req.raw.body : metodo === "POST" ? await c.req.text() : null;
      const r = await puente(ruta, { method: metodo, headers: cabeceras, ...(cuerpo ? { body: cuerpo, duplex: "half" } : {}), signal: AbortSignal.timeout(120_000) } as RequestInit);
      const sale = new Headers({ "cache-control": "no-store", "x-content-type-options": "nosniff" }); for (const n of ["content-type", "content-length", "content-range", "accept-ranges", "cache-control"]) { const v = r.headers.get(n); if (v) sale.set(n, v); }
      return new Response(r.body, { status: r.status, headers: sale });
    } catch { return c.json({ error: "code_unavailable" }, 503); }
  };
  app.all("/api/code/estudio", pasa as never); app.all("/api/code/estudio/*", pasa as never);
}
