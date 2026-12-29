// ESTUDIO_NANO_V1 - habla con NanoGPT desde la app: pide muñecos, arreglos, dibujos y vídeos, espera y trae el archivo. La llave solo va a NanoGPT.
import { ARREGLOS_IA, CINE_IA, DIBUJOS_NANO, MUNECOS_IA, precioArreglo, precioCine } from "../../../packages/domain/src/estudio/nano.ts";

const CASA = "https://nano-gpt.com", TOPE = 60 * 1024 * 1024;
/** Un fallo que se cuenta tal cual a la persona. */
export class NoSale extends Error {}
export interface EncargoNano { que: "crear" | "arreglar" | "cine" | "dibujo"; modelo: string; texto?: string; fotos?: string[]; malla?: string; voz?: string; video?: string; segundos?: number; animaciones?: string[]; accion?: number }
export interface CajaNano { cobra: (usd: number) => Promise<unknown>; devuelve: (usd: number) => Promise<unknown>; ajusta: (usd: number) => Promise<unknown> }
type Json = Record<string, unknown>;
const obj = (v: unknown): Json => v && typeof v === "object" && !Array.isArray(v) ? v as Json : {};
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;

/** Lo que se manda y lo que se calcula que cuesta. */
export function pedidoNano(e: EncargoNano): { ruta: string; catalogo: string; modelo: string; usd: number; cuerpo: Json } {
  const mal = () => new NoSale("Eso no se puede pedir así."), texto = e.texto ? { prompt: e.texto } : {};
  if (e.que === "dibujo") { const m = DIBUJOS_NANO.find((x) => x.id === e.modelo); if (!m || !e.texto) throw mal(); return { ruta: "/v1/images/generations", catalogo: "", modelo: m.modelo, usd: m.precio, cuerpo: { model: m.modelo, prompt: e.texto, n: 1, size: "1024x1024", response_format: "b64_json" } }; }
  if (e.que === "crear") {
    const m = MUNECOS_IA.find((x) => x.id === e.modelo), fotos = e.fotos ?? []; if (!m || !fotos.length) throw mal();
    return { ruta: "/api/generate-video", catalogo: "3d", modelo: m.modelo, usd: m.precio, cuerpo: { model: m.modelo, ...m.pone, imageDataUrl: fotos[0] } };
  }
  if (e.que === "arreglar") {
    const m = ARREGLOS_IA.find((x) => x.id === e.modelo); if (!m || !e.malla) throw mal(); if (m.hace === "pintar" && !e.texto) throw new NoSale("Di cómo lo quieres pintado.");
    // Meshy solo acepta la malla como archivo sin tipo.
    const malla = m.modelo.startsWith("meshy/") ? e.malla.replace(/^data:[^;]+;/, "data:application/octet-stream;") : e.malla;
    return { ruta: "/api/generate-video", catalogo: "3d", modelo: m.modelo, usd: precioArreglo(m.id, e.animaciones?.length), cuerpo: { model: m.modelo, ...m.pone, model_url: malla, ...(m.hace === "pintar" ? texto : {}), ...(m.id === "mover-tripo" ? { animations: e.animaciones?.length ? e.animaciones : ["walk"] } : {}), ...(m.id === "mover-meshy" ? { animation_action_id: e.accion ?? 0 } : {}) } };
  }
  const m = CINE_IA.find((x) => x.id === e.modelo), s = Math.ceil(e.segundos ?? 0); if (!m || s < 1 || s > m.max) throw mal();
  const foto = e.fotos?.[0]; if ((m.entra.startsWith("foto") && !foto) || (m.entra.endsWith("voz") && !e.voz) || (m.entra.includes("video") && !e.video)) throw mal();
  return { ruta: "/api/generate-video", catalogo: "video", modelo: m.modelo, usd: precioCine(m.id, s), cuerpo: { model: m.modelo, ...m.pone, ...texto, ...(m.entra.startsWith("foto") ? { imageDataUrl: foto } : {}), ...(m.entra.endsWith("voz") ? { audioDataUrl: e.voz } : {}), ...(m.entra.includes("video") ? { videoDataUrl: e.video } : {}), ...(m.entra === "foto" ? { duration: String(s) } : {}) } };
}
/** La dirección del archivo dentro de una respuesta acabada. */
export function salidaNano(data: Json): string | null {
  const o = obj(data.output), de = (v: unknown) => typeof v === "string" ? v : typeof obj(v).url === "string" ? obj(v).url as string : null, lista = Array.isArray(o.videoUrls) ? o.videoUrls : [];
  return de(o.model_url) ?? de(o.model) ?? de(o.video) ?? de(o.videoUrl) ?? de(lista[0]) ?? de(data.videoUrl) ?? null;
}
const publica = (u: string) => { let v: URL; try { v = new URL(u); } catch { throw new NoSale("La IA no ha contestado bien. Prueba otra vez."); } if (v.protocol !== "https:" || v.port || v.username || !v.hostname.includes(".") || /^[\d.]+$|^\[|\.(local|internal|localhost)$/i.test(v.hostname)) throw new NoSale("La IA ha dado una dirección que no me fío de abrir."); return v.href; };

export function nano(http: typeof fetch, llave: string, caja: CajaNano, esperaMs = 5000) {
  const catalogos = new Map<string, { hasta: number; filas: Promise<Json[]> }>();
  const pide = (ruta: string, body?: unknown, ms = 60_000) => http(CASA + ruta, { method: body ? "POST" : "GET", redirect: "error", headers: { "x-api-key": llave, ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(ms) });
  const porQue = (s: number) => new NoSale(s === 401 ? "NanoGPT no acepta la llave. Mírala en Doppler." : s === 402 ? "Se ha acabado el saldo de NanoGPT." : s === 429 ? "Está lleno ahora mismo. Prueba en un rato." : s === 413 ? "El archivo pesa demasiado para NanoGPT." : s === 400 || s === 403 || s === 422 ? "NanoGPT no ha aceptado ese encargo. Prueba con otra foto u otro modelo." : "NanoGPT no ha contestado bien. Prueba otra vez.");
  /** Si el catálogo dice que ahora cuesta bastante más de lo que se enseñó, no se pide. */
  async function comprueba(tipo: string, modelo: string, usd: number, segundos: number) {
    let c = catalogos.get(tipo);
    if (!c || c.hasta < Date.now()) catalogos.set(tipo, c = { hasta: Date.now() + 3_600_000, filas: http(`${CASA}/api/v1/${tipo === "3d" ? "3d" : "video"}-models?detailed=true`, { redirect: "error", signal: AbortSignal.timeout(8000) }).then(async (r) => r.ok ? ((await r.json()) as { data?: Json[] }).data ?? [] : []).catch(() => []) });
    const p = obj((await c.filas).find((x) => x.id === modelo)?.pricing), porSegundo = num(p.per_second) ?? num(p.price_per_second), ahora = Math.max(num(p.per_run) ?? 0, porSegundo === null ? 0 : porSegundo * Math.max(segundos, num(p.minimum_billable_duration) ?? 0));
    if (ahora > usd * 1.25 + 0.005) throw new NoSale(`Ha subido de precio: ahora cuesta unos ${ahora.toFixed(2)} dólares. No lo he pedido.`);
  }
  async function trae(url: string): Promise<Uint8Array> {
    let u = publica(url);
    for (let k = 0; k < 3; k++) {
      const r = await http(u, { redirect: "manual", signal: AbortSignal.timeout(180_000) }), a = r.headers.get("location"); if (r.status >= 300 && r.status < 400 && a) { u = publica(new URL(a, u).href); continue; }
      if (!r.ok || !r.body) throw new NoSale("El archivo está hecho pero no se ha podido bajar."); if (Number(r.headers.get("content-length") ?? 0) > TOPE) throw new NoSale("El archivo pesa más de 60 MB.");
      const trozos: Uint8Array[] = []; let n = 0; for await (const x of r.body as unknown as AsyncIterable<Uint8Array>) { n += x.length; if (n > TOPE) throw new NoSale("El archivo pesa más de 60 MB."); trozos.push(x); } return new Uint8Array(Buffer.concat(trozos));
    }
    throw new NoSale("El archivo está hecho pero no se ha podido bajar.");
  }
  return async (e: EncargoNano): Promise<{ bytes: Uint8Array; usd: number }> => {
    const p = pedidoNano(e); if (p.catalogo) await comprueba(p.catalogo, p.modelo, p.usd, Math.ceil(e.segundos ?? 0)); await caja.cobra(p.usd); let usd = p.usd;
    const r = await pide(p.ruta, p.cuerpo, 180_000).catch(() => { throw new NoSale("NanoGPT no ha respondido a tiempo. Mira allí si lo ha cobrado antes de repetir."); });
    if (!r.ok) { await caja.devuelve(usd); throw porQue(r.status); }
    const hecho = obj(await r.json().catch(() => null)), real = num(hecho.cost); if (real !== null && real !== usd) { await caja.ajusta(real - usd); usd = real; }
    if (e.que === "dibujo") { const d = obj((hecho.data as unknown[] | undefined)?.[0]); if (typeof d.b64_json === "string" && d.b64_json) return { bytes: new Uint8Array(Buffer.from(d.b64_json, "base64")), usd }; if (typeof d.url === "string") return { bytes: await trae(d.url), usd }; throw new NoSale("La IA no ha dado ninguna imagen."); }
    const id = String(hecho.runId ?? hecho.id ?? ""); if (!/^[\w.:-]{1,200}$/.test(id)) throw new NoSale("NanoGPT no ha contestado bien. Prueba otra vez."); const tope = Date.now() + 18 * 60_000; let espera = esperaMs;
    while (Date.now() < tope) {
      await new Promise((ya) => setTimeout(ya, espera));
      // Un corte al preguntar, o un «aún no lo encuentro», no pierde el encargo, que ya está pagado.
      const v = await pide(`/api/video/status?requestId=${encodeURIComponent(id)}`).catch(() => null); espera = Math.max(esperaMs, Math.min(60, Number(v?.headers.get("retry-after")) || 0) * 1000); if (!v?.ok) continue;
      const j = obj(await v.json().catch(() => null)), d = Object.keys(obj(j.data)).length ? obj(j.data) : j, estado = String(d.status ?? "").toUpperCase();
      if (estado === "COMPLETED" || estado === "SUCCEEDED") { const url = salidaNano(d); if (!url) throw new NoSale("NanoGPT dice que ha acabado, pero no da el archivo."); return { bytes: await trae(url), usd }; }
      if (["FAILED", "ERROR", "CANCELED", "CANCELLED", "CONTENT_POLICY_VIOLATION"].includes(estado)) { await caja.devuelve(usd); throw new NoSale(estado === "CONTENT_POLICY_VIOLATION" ? "El modelo no acepta esa foto o esa descripción." : "El modelo no ha podido hacerlo. Prueba con otra foto u otro modelo."); }
    }
    throw new NoSale(`Ha tardado demasiado. Está pagado: búscalo en NanoGPT con el número ${id}.`);
  };
}
