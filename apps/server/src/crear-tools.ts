// CREAR_EN_EL_CHAT_V1 - pedir una imagen o un vídeo en el chat, y llevar un archivo del chat al Drive o a la mediateca.
//
// Dibuja y filma el motor del Estudio, con su mismo tope del día. Tarda más que una respuesta: se hace por detrás y sale en una tarjeta debajo.
import { createHash } from "node:crypto";
import { z } from "zod";
import { centimos, IMAGENES_IA, SEGUNDOS_CHAT, VIDEOS_IA } from "../../../packages/domain/src/estudio/ia.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import { NAMES, type Professional, professionalOf } from "./engine/agents/personas/professional-brief.ts";
import { imageType } from "./engine/chat-images.ts";
import type { ChatTool, ChatToolset } from "./engine/chat-tool.ts";
import { AppError } from "./errors.ts";
import { Archivos } from "./espacio/archivos.ts";
import type { Drive } from "./espacio/drive.ts";
import { type CreaConIa, NoSale } from "./estudio-app.ts";
import type { Files } from "./files.ts";
import type { LoHizo } from "./lo-hizo.ts";
import { reciboDe } from "./recibos.ts";
import { backgroundFailure } from "./log.ts";
import { fichaDeMedio, MEDIA_KIND } from "./media-routes.ts";
import { runInTenantScope } from "./tenant-scope.ts";

export const CREACIONES = "chat-creaciones";
interface Creacion { id: string; threadId: string; messageId: string; person: Professional; tipo: "imagen" | "video"; que: string; estado: "marcha" | "hecho" | "fallo"; fileId?: string; error?: string; createdAt: string }
export interface CreacionServida { id: string; messageId: string; person: Professional; tipo: "imagen" | "video"; que: string; estado: Creacion["estado"]; error?: string; url?: string; nombre?: string }
interface Sitio { db: TenantScopedStore; files: Files; drive: Drive }
export interface Scope { tenantId: string; actorId: string }
/** Un vídeo puede tardar once minutos. Pasado esto, el servidor se reinició a medias. */
const LARGO_MS = 13 * 60_000, POR_MENSAJE = 3;

/** Lleva un archivo ya subido, o recién hecho, al Drive o a la mediateca. El original no se toca. */
export async function lleva({ db, files, drive }: Sitio, scope: Scope, que: { archivo: string } | { nombre: string; bytes: Uint8Array }, donde: "drive" | "mediateca", o: { nombre?: string | undefined; carpeta?: string | undefined } = {}): Promise<{ id: string; nombre: string }> {
  return runInTenantScope(scope, async () => {
    const owner = scope.actorId, ya = "archivo" in que ? await files.get(owner, que.archivo).catch(() => { throw new AppError("Ese archivo no está entre los tuyos", 404); }) : null;
    const antes = ya?.name ?? (que as { nombre: string }).nombre, ext = /\.[a-z0-9]{1,5}$/i.exec(antes)?.[0] ?? "", limpio = (o.nombre ?? antes).replace(/[\\/\u0000-\u001f\u007f]/g, " ").trim().slice(0, 150) || "Archivo", nombre = /\.[a-z0-9]{1,5}$/i.test(limpio) ? limpio : limpio + ext;
    const bytes = async () => ya ? await files.bytes(owner, ya.id, scope.tenantId) : (que as { bytes: Uint8Array }).bytes;
    if (donde === "drive") { const n = await drive.save(owner, { name: nombre, parent: o.carpeta ?? null, bytes: await bytes() }); return { id: n.id, nombre: n.name }; }
    const file = ya ?? await files.import(owner, nombre, await bytes(), "Mediateca", scope.tenantId);
    await db.insertIfAbsent(owner, MEDIA_KIND, fichaDeMedio(file, { title: nombre.replace(/\.[^.]+$/, "") }));
    return { id: file.id, nombre: file.name };
  });
}

export function crearToolset(sitio: Sitio, ia: CreaConIa | undefined, scope: Scope, owner: string, turn: { threadId: string; messageId?: string | undefined; personaId?: string | undefined }, signal: AbortSignal, did: LoHizo, coste: (c: { persona: string; model: string; usd: number }) => Promise<void>): ChatToolset | null {
  const person = professionalOf(turn.personaId ?? "agntia-laia"), { db, files } = sitio;
  if (!person || scope.actorId !== owner) return null;
  const tool = <T extends z.ZodObject>(name: string, description: string, parameters: T, run: (args: z.output<T>) => Promise<unknown>): ChatTool => ({ name, description, parameters, execute: async (raw) => {
    signal.throwIfAborted();
    const args = parameters.safeParse(raw);
    if (!args.success) return { error: `Datos no válidos: ${args.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}` };
    try { return await runInTenantScope(scope, () => run(args.data)); } catch (error) { signal.throwIfAborted(); return { error: error instanceof AppError ? error.message : "No se pudo completar." }; }
  } });
  // PERMISOS_AGENTES_V1 - guardar y abrir pasan por lo que la persona deja a cada agente. Lo adjuntado en el chat se le da en mano; lo que ya está en la mediateca lleva sus reglas.
  const { permisos } = sitio.drive, archivos = new Archivos(sitio.drive), MEDIATECA = { clave: "empresa", nombre: "la mediateca", cadena: ["empresa", "todo"] };
  const lee = async (id: string) => { const a = await archivos.abre(owner, `empresa:${id}`).catch((e) => { if (e instanceof AppError && e.status === 404) return null; throw e; }); return a ? [{ op: "leer" as const, sitio: a.sitio }] : []; };
  const guardaEn = async (donde: "drive" | "mediateca", carpeta?: string) => ({ op: "crear" as const, sitio: donde === "mediateca" ? MEDIATECA : carpeta ? (await archivos.abre(owner, carpeta)).sitio : { clave: "todo", nombre: "Mi Drive", cadena: ["todo"] } });
  const empieza = async (tipo: Creacion["tipo"], que: string, model: string, usd: number, hace: () => Promise<Uint8Array>) => {
    const suyas = (await db.list<Creacion>(owner, CREACIONES, { limit: 500 })).filter((c) => c.threadId === turn.threadId && c.messageId === turn.messageId);
    if (suyas.length >= POR_MENSAJE) return { error: `Como mucho ${POR_MENSAJE} por mensaje.` };
    // Repetir la misma petición en el mismo mensaje no la paga dos veces.
    const id = createHash("sha256").update(JSON.stringify([scope.tenantId, owner, turn.threadId, turn.messageId, tipo, que])).digest("hex").slice(0, 32);
    const nueva: Creacion = { id, threadId: turn.threadId, messageId: turn.messageId!, person, tipo, que: que.slice(0, 300), estado: "marcha", createdAt: new Date().toISOString() };
    reciboDe({ creacion: id });
    if (!await db.insertIfAbsent<Creacion>(owner, CREACIONES, nueva)) return { en_marcha: true, di: "Ya estaba pedido." };
    const acaba = (fin: Partial<Creacion>) => db.compareAndSwap<Creacion>(owner, CREACIONES, id, { estado: "marcha" }, fin);
    void runInTenantScope(scope, async () => {
      try {
        const bytes = await hace(); await coste({ persona: `agntia-${person}`, model, usd });
        const ext = tipo === "video" ? "mp4" : ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" } as Record<string, string>)[imageType(bytes) ?? ""];
        if (!ext) throw new NoSale("La IA no ha devuelto una imagen que valga.");
        const file = await files.import(owner, `${que.replace(/[\\/]/g, " ").slice(0, 70).trim()}.${ext}`, bytes, "Hecho con IA en el chat", scope.tenantId);
        await db.put(owner, MEDIA_KIND, fichaDeMedio(file, { description: `Hecho con IA (${model})`, tags: "ia" }));
        await acaba({ estado: "hecho", fileId: file.id });
        await did({ app: "Mediateca", agente: NAMES[person], id: file.id, que: `hizo ${tipo === "video" ? "un vídeo" : "una imagen"}: «${que.slice(0, 120)}»` });
      } catch (error) {
        if (!(error instanceof NoSale)) backgroundFailure("crear en el chat", error);
        await acaba({ estado: "fallo", error: error instanceof NoSale || error instanceof AppError ? error.message : "No ha podido terminar. Prueba otra vez." });
      }
    }).catch((error) => backgroundFailure("crear en el chat", error));
    return { en_marcha: true, cuesta: centimos(usd), di: `Se está haciendo y saldrá solo debajo de tu respuesta${tipo === "video" ? "; un vídeo suele tardar uno o dos minutos" : ""}. Queda también en la mediateca. No digas que ya está hecho.` };
  };
  const descripcion = z.string().trim().min(3).max(1500).describe("Lo que se tiene que ver, con detalle. En inglés sale mejor"), forma = z.enum(["1:1", "16:9", "9:16"]), archivo = z.uuid().describe("El id que viene en [Adjunto: …, id: …]");
  const g = VIDEOS_IA[0]!, tools = [
    tool("archivo_llevar", "Guarda en el Drive o en la mediateca de la persona un archivo que ha adjuntado en este chat. El original se queda.", z.object({ archivo, donde: z.enum(["drive", "mediateca"]), nombre: z.string().trim().min(1).max(120).optional(), carpeta: z.uuid().optional().describe("Carpeta del Drive, si la pide") }), async (a) => {
      await permisos.exige(owner, person, [...await lee(a.archivo), await guardaEn(a.donde, a.carpeta)]);
      const n = await lleva(sitio, scope, { archivo: a.archivo }, a.donde, a); await did({ app: a.donde === "drive" ? "Drive" : "Mediateca", agente: NAMES[person], id: n.id, que: `guardó «${n.nombre}»` });
      return { guardado: n.nombre, en: a.donde === "drive" ? "Drive" : "la mediateca" };
    }),
    ...(ia && turn.messageId ? [
      tool("crear_imagen", "Hace una imagen nueva con IA cuando la persona la pide. Cuesta unos céntimos.", z.object({ descripcion, forma: forma.default("1:1"), modelo: z.enum(IMAGENES_IA.map((m) => m.id) as [string, ...string[]]).default(IMAGENES_IA[0]!.id).describe(`Solo otro si lo pide. ${IMAGENES_IA.map((m) => `${m.id}: ${m.nombre}, ${centimos(m.precio)}`).join("; ")}`) }), async (a) => {
        await permisos.exige(owner, person, [await guardaEn("mediateca")]); const m = IMAGENES_IA.find((x) => x.id === a.modelo)!; return empieza("imagen", a.descripcion, m.modelo, m.precio, () => ia.dibuja(a));
      }),
      tool("crear_video", `Hace un vídeo corto con IA cuando la persona lo pide, de ${g.min} a ${SEGUNDOS_CHAT} segundos. Cuesta ${centimos(g.precio)} por segundo. Con foto, el vídeo empieza en ella.`, z.object({ descripcion, segundos: z.int().min(g.min).max(SEGUNDOS_CHAT).default(4), forma: forma.default("9:16"), foto: archivo.optional() }), async (a) => {
        await permisos.exige(owner, person, [...a.foto ? await lee(a.foto) : [], await guardaEn("mediateca")]);
        let foto: string | undefined;
        if (a.foto) { const b = await files.get(owner, a.foto).then(() => files.bytes(owner, a.foto!, scope.tenantId), () => { throw new AppError("Esa foto no está entre las suyas", 404); }), mime = imageType(b); if (!mime || b.length > 8 * 1024 * 1024) return { error: "Esa foto no vale para empezar un vídeo." }; foto = `data:${mime};base64,${b.toString("base64")}`; }
        return empieza("video", a.descripcion, g.modelo, g.precio * a.segundos, () => ia.filma({ ...a, modelo: g.id, foto }));
      }),
    ] : []),
  ];
  return { tools, instructions: `\nCREAR Y GUARDAR: ${ia && turn.messageId ? "si la persona te pide una imagen o un vídeo, hazlo tú (crear_imagen, crear_video): no digas que no puedes ni la mandes a otra aplicación. Solo cuando lo pide, una vez, y di lo que cuesta. Sale debajo de tu respuesta cuando está. " : ""}Si te adjunta un archivo y quiere guardarlo en su Drive o en la mediateca, llévalo (archivo_llevar).\n` };
}

/** Lo hecho en una conversación, con su enlace de ahora. */
export async function creacionesDe({ db, files }: Pick<Sitio, "db" | "files">, scope: Scope, threadId?: string, now = Date.now()): Promise<CreacionServida[]> {
  const owner = scope.actorId, suyas = (await db.list<Creacion>(owner, CREACIONES, { limit: 500 })).filter((c) => threadId === undefined || c.threadId === threadId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(-20);
  return (await Promise.all(suyas.map(async (c): Promise<CreacionServida | null> => {
    const file = c.fileId ? await files.get(owner, c.fileId).catch(() => null) : null, base = { id: c.id, messageId: c.messageId, person: c.person, tipo: c.tipo, que: c.que };
    if (c.estado === "hecho") return file && { ...base, estado: "hecho", url: files.signed(owner, file).url, nombre: file.name };
    const corta = c.estado === "marcha" && now - Date.parse(c.createdAt) > LARGO_MS;
    return { ...base, estado: corta ? "fallo" : c.estado, ...(corta ? { error: "Se cortó a medias. Pídelo otra vez." } : c.error ? { error: c.error } : {}) };
  }))).filter((c) => c !== null);
}
