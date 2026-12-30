// EVIDENCIA_V1 - parte cada archivo en trozos con su sitio (página, minuto o apartado) y abre el punto exacto del que sale una afirmación.
//
// El original no se toca: los trozos van ligados a la huella de esa versión. Si el archivo cambia, la prueba no se borra:
// se avisa de que es de una versión anterior.
import { createHash } from "node:crypto";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import { extractKnowledgeRecording, MAX_RECORDING_BYTES } from "../engine/knowledge-recording.ts";
import { MAX_SCAN_BYTES, readScanText, SCAN_MIME } from "../engine/scan-reading.ts";
import type { Archivo, Archivos, Conocimiento } from "../espacio/archivos.ts";
import { toMarkdown } from "../espacio/documento.ts";
import type { Drive } from "../espacio/drive.ts";
import { partition } from "../espacio/permisos.ts";
import { llano } from "../../../../packages/domain/src/ficha-archivo.ts";
import type { Trozo } from "../../../../packages/domain/src/patrimonio/busqueda.ts";
import { donde, type Prueba } from "../../../../packages/domain/src/patrimonio/relaciones.ts";
import { nudoDe, parteNudo } from "../../../../packages/domain/src/patrimonio/tipos.ts";
import type { Quien } from "./nucleo.ts";
import type { Red } from "./red.ts";

export const sha = (x: string | Uint8Array) => createHash("sha256").update(x).digest("hex");
interface Guardados { id: string; huella: string; trozos: Trozo[]; aviso: string; at: string }
const KIND = "patrimonio-trozos", GRABA = ["video/mp4", "video/webm", "video/quicktime", "audio/mpeg", "audio/mp4", "audio/wav", "audio/ogg"] as const;
export type PerfilLector = { model: string; apiKey: string } | null;
export interface EvidenciaDeps { red: Red; drive: Drive; archivos: Archivos; conocimiento: Conocimiento; /** La clave de Google de la empresa para leer escaneos y escuchar. Sin ella se dice, no se inventa. */ lector: (tenantId: string) => Promise<PerfilLector> }

export class Evidencia {
  constructor(private readonly deps: EvidenciaDeps) {}
  private get db() { return this.deps.drive.options.db; }
  /** Qué versión del archivo es esta. Cambia si cambian sus bytes o su texto. */
  async huella(a: Archivo): Promise<string> {
    if (a.access?.node.kind === "documento") return sha(toMarkdown((await this.deps.drive.doc(a.access)).doc));
    return a.access ? `v:${a.access.node.blob ?? a.access.node.id}` : `v:${a.item?.fileId ?? a.id}`;
  }
  async bytes(owner: string, a: Archivo): Promise<{ bytes: Uint8Array; mime: string }> {
    if (a.access) return { bytes: await this.deps.drive.bytes(a.access), mime: a.access.node.mime };
    if (!a.item) throw new AppError("Eso no es un archivo", 422); const f = await this.deps.conocimiento.files.get(owner, a.item.fileId); return { bytes: await this.deps.conocimiento.files.bytes(owner, a.item.fileId), mime: f.mimeType };
  }
  /** Los trozos con su sitio. `escucha`: si hace falta la IA para leerlo, la usa; si no, solo lo que ya se sepa. */
  async trozos(q: Quien, a: Archivo, escucha = false): Promise<{ huella: string; trozos: Trozo[]; aviso: string }> {
    const huella = await this.huella(a); if (a.carpeta) return { huella, trozos: [], aviso: "Es una carpeta" };
    const ya = await this.db.get<Guardados>(partition(q.owner), KIND, a.clave); if (ya?.huella === huella && (ya.trozos.length || !escucha)) return ya;
    let trozos: Trozo[] = [], aviso = "";
    if (a.access?.node.kind === "documento") trozos = apartados(toMarkdown((await this.deps.drive.doc(a.access)).doc));
    else {
      const { bytes, mime } = await this.bytes(q.owner, a);
      if (mime === "application/pdf") trozos = await paginas(bytes).catch(() => []);
      if (!trozos.length && SCAN_MIME.test(mime)) ({ trozos, aviso } = await this.lee(q, bytes, mime, escucha));
      else if ((GRABA as readonly string[]).includes(mime)) ({ trozos, aviso } = await this.oye(q, a, bytes, mime as (typeof GRABA)[number], escucha));
      else if (!trozos.length) { const t = await this.deps.archivos.texto(q.owner, a); if (t) trozos = apartados(t); else aviso = "Por dentro no se puede leer."; }
    }
    const hecho: Guardados = { id: a.clave, huella, trozos: trozos.slice(0, 5000), aviso, at: new Date().toISOString() };
    if (trozos.length) await this.db.put(partition(q.owner), KIND, hecho); return hecho;
  }
  private async lee(q: Quien, bytes: Uint8Array, mime: string, escucha: boolean): Promise<{ trozos: Trozo[]; aviso: string }> {
    const perfil = await this.deps.lector(q.tenantId); if (!perfil) return { trozos: [], aviso: "Es una imagen o un escaneo, y falta la clave de Google para leerlo." }; if (!escucha) return { trozos: [], aviso: "Es una imagen o un escaneo. Todavía no se ha leído." };
    const senal = q.signal ?? AbortSignal.timeout(300_000);
    try {
      if (mime !== "application/pdf") { if (bytes.length > MAX_SCAN_BYTES) return { trozos: [], aviso: "Es demasiado grande para leerlo." }; const { text } = await readScanText(mime, bytes, perfil, senal); return { trozos: text ? [{ texto: text, pagina: 1 }] : [], aviso: text ? "" : "No tiene texto." }; }
      // Página a página: así cada frase sabe en cuál está.
      const { PDFDocument } = await import("pdf-lib"), pdf = await PDFDocument.load(bytes, { ignoreEncryption: true }), total = pdf.getPageCount(), out: Trozo[] = [];
      for (let i = 0; i < Math.min(total, 60); i++) { senal.throwIfAborted(); const una = await PDFDocument.create(), [p] = await una.copyPages(pdf, [i]); una.addPage(p!); const b = await una.save(); if (b.length > MAX_SCAN_BYTES) continue; const { text } = await readScanText(mime, b, perfil, senal); if (text) out.push({ texto: text, pagina: i + 1 }); }
      return { trozos: out, aviso: total > 60 ? `Solo se han leído 60 de sus ${total} páginas.` : "" };
    } catch (e) { senal.throwIfAborted(); backgroundFailure("leer un escaneo", e); return { trozos: [], aviso: "Ahora no se ha podido leer. Prueba más tarde." }; }
  }
  private async oye(q: Quien, a: Archivo, bytes: Uint8Array, mimeType: (typeof GRABA)[number], escucha: boolean): Promise<{ trozos: Trozo[]; aviso: string }> {
    const perfil = await this.deps.lector(q.tenantId); if (!perfil) return { trozos: [], aviso: "Falta la clave de Google para escucharlo." }; if (!escucha) return { trozos: [], aviso: "Todavía no se ha escuchado." }; if (bytes.length > MAX_RECORDING_BYTES) return { trozos: [], aviso: "Pesa más de 15 MB: todavía no se puede escuchar entero." };
    try { const { extraction } = await extractKnowledgeRecording({ fileId: a.id.slice(0, 200), sha256: sha(bytes), mimeType }, bytes, perfil, q.signal ?? AbortSignal.timeout(180_000)); return { trozos: [...extraction.transcript, ...extraction.observations.map((o) => ({ ...o, text: `(Se ve) ${o.text}` }))].sort((x, y) => x.startMs - y.startMs).map((s) => ({ texto: s.text, desdeMs: s.startMs, hastaMs: s.endMs })), aviso: extraction.speechStatus === "detected" ? "" : "No se oye a nadie hablar." }; }
    catch (e) { q.signal?.throwIfAborted(); backgroundFailure("escuchar un archivo", e); return { trozos: [], aviso: "Ahora no se ha podido escuchar. Prueba más tarde." }; }
  }
  /** Convierte una cita en una prueba, solo si de verdad está. `null`: no aparece, y sin eso no hay prueba. */
  async prueba(q: Quien, nudo: string, cita: string): Promise<Prueba | null> {
    const p = parteNudo(nudo), c = llano(cita).replace(/^["«]+|["»]+$/g, ""); if (!p || c.length < 4) return null;
    if (p.clase === "chat") { const m = (await this.deps.red.mensajes(q, p.id)).mensajes.find((x) => llano(x.texto).includes(c)); return m ? { activo: nudo, huella: sha(m.texto), mensaje: m.id, cita: cita.slice(0, 400) } : null; }
    if (p.clase !== "archivo") return null;
    const { huella, trozos } = await this.trozos(q, await this.archivo(q, p.id)), t = trozos.find((x) => llano(x.texto).includes(c)); if (!t) return null; const { texto: _, ...sitio } = t; return { activo: nudo, huella, ...sitio, cita: cita.slice(0, 400) };
  }
  private async archivo(q: Quien, clave: string): Promise<Archivo> { const a = await this.deps.archivos.abre(q.owner, clave); if (q.agente) await this.deps.drive.permisos.exige(q.owner, q.agente, [{ op: "leer", sitio: a.sitio }]); return a; }
  /** Va al punto exacto. Dice si la versión sigue siendo la misma. */
  async abre(q: Quien, x: Prueba) {
    const p = parteNudo(x.activo); if (!p) throw new AppError("Esa prueba no vale", 422);
    if (p.clase === "chat") { const { titulo, mensajes } = await this.deps.red.mensajes(q, p.id), i = mensajes.findIndex((m) => m.id === x.mensaje), m = mensajes[i]; return { nudo: x.activo, nombre: titulo, sitio: donde(x), esta: Boolean(m), vigente: m ? sha(m.texto) === x.huella : false, cita: x.cita ?? "", contexto: mensajes.slice(Math.max(0, i - 2), i < 0 ? 0 : i + 3).map((y) => ({ id: y.id, quien: y.quien, texto: y.texto.slice(0, 2000), at: y.at, es: y.id === x.mensaje })) }; }
    if (p.clase !== "archivo") { const t = (await this.deps.red.panorama(q)).tarjetas.get(x.activo); if (!t) throw new AppError("Eso ya no está o no tienes acceso", 404); return { nudo: x.activo, nombre: t.nombre, sitio: "todo", esta: true, vigente: true, cita: x.cita ?? "", contexto: [] }; }
    const a = await this.archivo(q, p.id), huella = await this.huella(a), { trozos } = await this.trozos(q, a), c = llano(x.cita ?? ""), t = trozos.find((y) => (x.pagina === undefined || y.pagina === x.pagina) && (x.desdeMs === undefined || y.desdeMs === x.desdeMs) && (!c || llano(y.texto).includes(c)));
    return { nudo: x.activo, clave: a.clave, nombre: a.nombre, sitio: donde(x), esta: Boolean(t) || !x.cita, vigente: huella === x.huella, cita: x.cita ?? "", ...(x.pagina ? { pagina: x.pagina } : {}), ...(x.desdeMs === undefined ? {} : { desdeMs: x.desdeMs }), contexto: t ? [{ id: "t", quien: "", texto: t.texto.slice(0, 3000), at: "", es: true }] : [] };
  }
  /** ¿Sigue siendo la misma versión? Se usa al repasar uniones y decisiones. */
  async vigente(q: Quien, x: Prueba): Promise<"si" | "cambio" | "falta"> { try { const r = await this.abre(q, x); return !r.esta ? "falta" : r.vigente ? "si" : "cambio"; } catch (e) { if (e instanceof AppError) return "falta"; throw e; } }
  nudo(a: Archivo) { return nudoDe("archivo", a.clave); }
}
/** Texto largo en apartados de un tamaño que se lee de una vez. */
export function apartados(texto: string, max = 2400): Trozo[] {
  const out: string[] = []; let va = "";
  for (const p of texto.replace(/\r/g, "").split(/\n{2,}/).flatMap((x) => x.match(new RegExp(`[\\s\\S]{1,${max}}`, "g")) ?? [])) { if (va && (va.length + p.length > max || /^#{1,3} /.test(p))) { out.push(va); va = ""; } va += (va ? "\n\n" : "") + p; }
  if (va.trim()) out.push(va); return out.map((t) => ({ texto: t }));
}
async function paginas(bytes: Uint8Array): Promise<Trozo[]> { const { extractText, getDocumentProxy } = await import("unpdf"), pdf = await getDocumentProxy(Uint8Array.from(bytes)), { text } = await extractText(pdf, { mergePages: false }); return text.flatMap((t, i) => t.trim() ? [{ texto: t.replaceAll("\0", "").trim(), pagina: i + 1 }] : []); }
