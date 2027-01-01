// DRIVE_V1 - los archivos de cada persona: carpetas, documentos, papelera y compartir, con 5 GB por cuenta.
//
// Cada persona tiene su propia partición: nada se ve hasta que se comparte. Los bytes viven en el disco privado de la
// empresa y nunca se sirven con un nombre ni un tipo que el navegador pueda ejecutar.
import { randomUUID } from "node:crypto";
import { createReadStream, openAsBlob } from "node:fs";
import { appendFile, mkdir, open, readFile, rename, rm, stat, statfs, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { readableText } from "../file-text.ts";
import { backgroundFailure } from "../log.ts";
import type { RagService } from "../engine/rag.ts";
import { textoDeTarjetas } from "../../../../packages/domain/src/ficha-archivo.ts";
import { enMemoria } from "../../../../packages/domain/src/permisos-agentes.ts";
import { blocksOf, docSchema, plainText, toMarkdown, type Doc } from "./documento.ts";
import { FichasArchivo } from "./ficha-archivo.ts";
import { cadenaEn, NODES, partition, Permisos } from "./permisos.ts";

export { partition };

export const QUOTA = 5 * 1024 ** 3, MAX_FILE = 2 * 1024 ** 3, CHUNK = 8 * 1024 * 1024, MAX_NODES = 20_000, KEEP_FREE = 10 * 1024 ** 3;
const DOCS = "drive-docs", VERSIONS = "drive-doc-versions", TEXTS = "drive-texts", UPLOADS = "drive-uploads", SHARES = "drive-shares", COMPANY = "drive";
const MINI = 200 * 1024;
const TEXT_LIMIT = 30_000, READABLE = 25 * 1024 * 1024, KEEP_VERSIONS = 20;

export type NodeKind = "carpeta" | "archivo" | "documento";
export interface Share { quien: "nadie" | "empresa" | "personas"; personas: string[]; editar: boolean }
export interface DriveNode {
  id: string; kind: NodeKind; name: string; parent: string | null; mime: string; size: number; starred: boolean; trashedAt: string | null; share: Share;
  /** Nombre del archivo en disco. Cambia con cada versión de sus bytes. */ blob?: string;
  /** DRIVE_MINIATURAS_V1 - el `blob` del que hay una foto pequeña guardada. Si no es el de ahora, no vale. */ mini?: string;
  version: number; createdAt: string; updatedAt: string;
}
interface SharedRow { id: string; owner: string; share: Share }
interface Upload { id: string; name: string; parent: string | null; size: number; replaces: string | null; createdAt: string }
export interface DocRecord { id: string; doc: Doc; comments: Comment[]; version: number; author: string }
export interface Comment { id: string; who: string; name: string; quote: string; text: string; at: string; done: boolean }
export interface Version { id: string; docId: string; at: string; author: string; doc: Doc }

export const nodeName = z.string().trim().min(1, "Ponle un nombre").max(160).refine((v) => !/[\\/\u0000-\u001f\u007f]/.test(v), "El nombre no puede llevar barras");
export const shareSchema = z.strictObject({ quien: z.enum(["nadie", "empresa", "personas"]), personas: z.array(z.string().min(1).max(200)).max(50).default([]), editar: z.boolean().default(false) });
const NOBODY: Share = { quien: "nadie", personas: [], editar: false };

const TYPES: Record<string, string> = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", heic: "image/heic", mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg", txt: "text/plain", md: "text/plain", csv: "text/csv", json: "application/json",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", zip: "application/zip" };
/** Por la extensión, nunca por lo que diga el navegador. Lo desconocido solo se descarga. */
export const typeOf = (name: string) => TYPES[/\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? ""] ?? "application/octet-stream";
export const INLINE = /^(?:application\/pdf|image\/(?:png|jpeg|gif|webp|avif)|video\/(?:mp4|webm|quicktime)|audio\/(?:mpeg|mp4|wav|ogg)|text\/plain)$/;
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export interface DriveOptions { db: Store | TenantScopedStore; dataDir: string; tenantId: () => string; now?: () => number; quota?: number; /** Respaldo mínimo de disco; las pruebas lo ponen a cero. */ keepFree?: number; isMember: (userId: string) => Promise<boolean>;
  /** DAMASK_DRIVE_V2 - lo que Drive le pregunta a quien guarda las versiones. Sin él, Drive funciona igual. */
  versiones?: DriveVersiones;
  /** DRIVE_EN_LA_MEMORIA_V1 - el buscador de documentos de siempre. Sin él, Drive funciona igual y los agentes no leen lo guardado aquí. */
  documentos?: Pick<RagService, "source" | "sources" | "ingestSource" | "recordSourceFailure" | "removeSource">;
  /** JUEGO_V1 - las personas menores que esa persona tiene a su cargo. Sin él, nadie ve lo de nadie. */
  aCargoDe?: (userId: string) => Promise<string[]> }
export interface DriveVersiones {
  /** Antes de aceptar bytes nuevos para un archivo: lanza si con versiones no caben. */
  admite(owner: string, id: string, size: number): Promise<void>;
  /** Los bytes ya han cambiado. `true`: los de antes todavía no están a salvo y no se borran. `apunta: false` si se ha vuelto a una versión ya guardada. */
  cambiado(owner: string, node: DriveNode, antes: DriveNode, apunta: boolean): Promise<boolean>;
  /** El archivo se borra para siempre: sus versiones también. */
  borrado(owner: string, id: string): Promise<void>;
}
const SOURCE = "propio:";
/** Quién pide y de quién es lo que se abre: `mio` permite borrar y compartir. */
export interface Access { owner: string; node: DriveNode; mio: boolean; editar: boolean }

export class Drive {
  private readonly turns = new Map<string, Promise<unknown>>();
  /** PERMISOS_AGENTES_V1 - van con Drive para que nadie pueda usarlo sin ellos. */ readonly permisos: Permisos;
  readonly fichas: FichasArchivo;
  constructor(readonly options: DriveOptions) { this.permisos = new Permisos(options.db, options.now); this.fichas = new FichasArchivo(options.db, options.now); }
  private get db() { return this.options.db; }
  private iso() { return new Date((this.options.now ?? Date.now)()).toISOString(); }
  /** Un cambio detrás de otro por persona: el espacio y las carpetas se comprueban sin carreras. */
  private turn<T>(owner: string, work: () => Promise<T>): Promise<T> {
    const key = `${this.options.tenantId()}|${owner}`, run = (this.turns.get(key) ?? Promise.resolve()).then(work, work), rest = run.catch(() => undefined);
    this.turns.set(key, rest); void rest.then(() => { if (this.turns.get(key) === rest) this.turns.delete(key); });
    return run;
  }
  private dir(owner: string) {
    const tenant = this.options.tenantId();
    if (!/^[a-z0-9-]{1,64}$/i.test(tenant)) throw new AppError("Empresa no válida", 403);
    return join(this.options.dataDir, "tenants", tenant, "drive", partition(owner));
  }
  private path(owner: string, blob: string) { if (!/^[a-f0-9-]{36}$/.test(blob)) throw new AppError("Archivo no válido", 422); return join(this.dir(owner), blob); }

  // ---------------------------------------------------------------- leer
  nodes(owner: string) { return this.db.list<DriveNode>(partition(owner), NODES, { limit: MAX_NODES }); }
  private uploads(owner: string) { return this.db.list<Upload>(partition(owner), UPLOADS, { limit: 500 }); }
  async usage(owner: string) { const used = (await this.nodes(owner)).reduce((n, x) => n + x.size, 0); return { usado: used, total: this.options.quota ?? QUOTA }; }
  /** Papelera: un elemento está dentro si lo está él o cualquiera de sus carpetas. */
  static trashed(node: DriveNode, all: Map<string, DriveNode>): boolean { let at: DriveNode | undefined = node; for (let i = 0; at && i < 60; i++) { if (at.trashedAt) return true; at = at.parent ? all.get(at.parent) : undefined; } return false; }
  async open(who: string, id: string, owner = who, need: "leer" | "editar" | "mio" = "leer"): Promise<Access> {
    const gone = () => new AppError("Ese archivo no existe o no tienes acceso", 404);
    const node = await this.db.get<DriveNode>(partition(owner), NODES, id);
    if (!node) throw gone();
    if (owner === who) return { owner, node, mio: true, editar: true };
    // De otra persona: vale lo compartido en el propio archivo o en una carpeta que lo contenga, y nada de la papelera.
    let at: DriveNode | null = node, view = false, edit = false;
    for (let i = 0; at && i < 60; i++) {
      if (at.trashedAt) throw gone();
      if (at.share.quien === "empresa" || (at.share.quien === "personas" && at.share.personas.includes(who))) { view = true; edit ||= at.share.editar; }
      at = at.parent ? await this.db.get<DriveNode>(partition(owner), NODES, at.parent) : null;
    }
    if (!view && !await this.cuida(who, owner)) throw gone();
    if (need === "mio") throw new AppError("Solo puede hacerlo la persona dueña del archivo", 403);
    if (need === "editar" && !edit) throw new AppError("Puedes verlo, pero no cambiarlo", 403);
    return { owner, node, mio: false, editar: edit };
  }
  async list(who: string, q: { carpeta: string | null; vista: "carpeta" | "recientes" | "destacados" | "papelera" | "compartidos" | "documentos" | "pdf"; buscar?: string; de?: string }) {
    if (q.vista === "compartidos" && !q.buscar) return { camino: [], items: await this.sharedWith(who) };
    const owner = q.de ?? who;
    let editar = owner === who;
    if (owner !== who) { if (!q.carpeta) throw new AppError("Falta la carpeta", 422); editar = (await this.open(who, q.carpeta, owner)).editar; }
    const all = await this.nodes(owner), map = new Map(all.map((n) => [n.id, n])), live = (n: DriveNode) => !Drive.trashed(n, map);
    let items: DriveNode[];
    if (q.buscar && owner === who) {
      const words = fold(q.buscar).split(/\s+/).filter(Boolean).slice(0, 8), inside = await this.inside(owner, words);
      items = all.filter((n) => live(n) && words.every((w, i) => fold(n.name).includes(w) || inside.get(n.id)?.[i]))
        .sort((a, b) => Number(words.every((w) => fold(b.name).includes(w))) - Number(words.every((w) => fold(a.name).includes(w))) || b.updatedAt.localeCompare(a.updatedAt)).slice(0, 100);
    } else if (q.vista === "papelera") items = all.filter((n) => n.trashedAt).sort((a, b) => b.trashedAt!.localeCompare(a.trashedAt!));
    else if (q.vista === "recientes") items = all.filter((n) => n.kind !== "carpeta" && live(n)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 50);
    // Todos los documentos o todos los PDF, estén en la carpeta que estén.
    else if (q.vista === "documentos" || q.vista === "pdf") items = all.filter((n) => (q.vista === "pdf" ? n.kind === "archivo" && n.mime === "application/pdf" : n.kind === "documento") && live(n)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    else if (q.vista === "destacados") items = all.filter((n) => n.starred && live(n));
    else { if (q.carpeta && map.get(q.carpeta)?.kind !== "carpeta") throw new AppError("Esa carpeta ya no está", 404); items = all.filter((n) => n.parent === q.carpeta && !n.trashedAt); }
    if (!q.buscar && (q.vista === "carpeta" || q.vista === "destacados")) items.sort((a, b) => Number(b.kind === "carpeta") - Number(a.kind === "carpeta") || a.name.localeCompare(b.name, "es", { numeric: true }));
    const path: { id: string; name: string }[] = [];
    for (let at = q.carpeta ? map.get(q.carpeta) : undefined, i = 0; at && i < 60; i++) { path.unshift({ id: at.id, name: at.name }); at = at.parent ? map.get(at.parent) : undefined; }
    // En lo ajeno, el camino empieza en lo que se compartió: no enseña las carpetas de arriba.
    if (owner !== who) while (path.length > 1 && !await this.open(who, path[0]!.id, owner).then(() => true, () => false)) path.shift();
    return { camino: path, items: items.map((n) => this.seen({ owner, node: n, mio: owner === who, editar: editar || n.share.editar })) };
  }
  /** Qué palabras aparecen dentro de cada archivo. Se lee por tandas para no cargar todos los textos a la vez. */
  private async inside(owner: string, words: string[]): Promise<Map<string, boolean[]>> {
    const out = new Map<string, boolean[]>();
    for (let cursor: { cursorUpdatedAt: string; cursorId: string } | undefined; ;) {
      const page = await this.db.listPaged<{ id: string; text: string }>(partition(owner), TEXTS, { limit: 200, ...cursor });
      for (const { data } of page) out.set(data.id, words.map((w) => data.text.includes(w)));
      const last = page.at(-1); if (!last || page.length < 200) return out;
      cursor = { cursorUpdatedAt: last.updatedAt, cursorId: last.data.id };
    }
  }
  /** JUEGO_V1 - quien tiene a alguien a su cargo ve lo suyo, sin poder cambiarlo. */
  private async cuida(who: string, owner: string): Promise<boolean> { return (await this.options.aCargoDe?.(who) ?? []).includes(owner); }
  private async sharedWith(who: string) {
    const out = [], suyos = await this.options.aCargoDe?.(who) ?? [];
    for (const owner of suyos) for (const node of await this.nodes(owner)) if (!node.parent && !node.trashedAt) out.push(this.seen({ owner, node, mio: false, editar: node.share.quien !== "nadie" && node.share.editar }));
    for (const row of await this.db.list<SharedRow>(COMPANY, SHARES, { limit: 5000 })) {
      if (row.owner === who || suyos.includes(row.owner) || !(row.share.quien === "empresa" || row.share.personas.includes(who))) continue;
      const found = await this.open(who, row.id, row.owner).catch(() => null);
      if (found) out.push(this.seen(found));
    }
    return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  /** Lo que sale por la red: sin rutas del disco y, si es de otra persona, sin con quién más lo comparte. */
  seen(a: Access) { const { blob, mini, share, ...rest } = a.node; return { ...rest, ...(blob && mini === blob ? { mini: true } : {}), mio: a.mio, editar: a.editar, ...(a.mio ? { share } : { de: a.owner }) }; }

  // ---------------------------------------------------------------- organizar
  private async folder(owner: string, id: string | null) { if (!id) return; const f = await this.db.get<DriveNode>(partition(owner), NODES, id), map = f && new Map((await this.nodes(owner)).map((n) => [n.id, n])); if (!f || !map || f.kind !== "carpeta" || Drive.trashed(f, map)) throw new AppError("Esa carpeta ya no está", 404); }
  private async room(owner: string, extra: number, except?: string) {
    const nodes = await this.nodes(owner), pending = (await this.uploads(owner)).filter((u) => u.id !== except);
    if (nodes.length + pending.length >= MAX_NODES) throw new AppError("Tienes demasiados archivos", 409);
    const total = this.options.quota ?? QUOTA;
    if (nodes.reduce((n, x) => n + x.size, 0) + pending.reduce((n, x) => n + x.size, 0) + extra > total) throw new AppError(`No cabe: tu espacio es de ${Math.round(total / 1024 ** 3)} GB. Vacía la papelera o borra algo.`, 413);
  }
  private blank(kind: NodeKind, name: string, parent: string | null, mime = "", size = 0): DriveNode { const now = this.iso(); return { id: randomUUID(), kind, name, parent, mime, size, starred: false, trashedAt: null, share: { ...NOBODY }, version: 1, createdAt: now, updatedAt: now }; }
  createFolder(owner: string, name: string, parent: string | null) {
    return this.turn(owner, async () => { await this.folder(owner, parent); await this.room(owner, 0); return this.db.put(partition(owner), NODES, this.blank("carpeta", nodeName.parse(name), parent)); });
  }
  private async swap(owner: string, node: DriveNode, change: Partial<DriveNode>): Promise<DriveNode> {
    const saved = await this.db.compareAndSwap<DriveNode>(partition(owner), NODES, node.id, { version: node.version }, { ...change, version: node.version + 1, updatedAt: this.iso() });
    if (!saved) throw new AppError("Ha cambiado en otro sitio. Vuelve a abrirlo.", 409);
    return saved;
  }
  patch(owner: string, id: string, change: { name?: string | undefined; parent?: string | null | undefined; starred?: boolean | undefined; papelera?: boolean | undefined }) {
    return this.turn(owner, async () => {
      const { node } = await this.open(owner, id, owner, "mio"), next: Partial<DriveNode> = {};
      if (change.name !== undefined) next.name = nodeName.parse(change.name);
      if (change.starred !== undefined) next.starred = change.starred;
      if (change.parent !== undefined && change.parent !== node.parent) {
        await this.folder(owner, change.parent);
        const map = new Map((await this.nodes(owner)).map((n) => [n.id, n]));
        for (let at = change.parent; at; at = map.get(at)?.parent ?? null) if (at === id) throw new AppError("Una carpeta no puede ir dentro de sí misma", 422);
        next.parent = change.parent;
      }
      if (change.papelera === true) next.trashedAt = node.trashedAt ?? this.iso();
      if (change.papelera === false) { next.trashedAt = null; if (node.parent && await this.folder(owner, node.parent).then(() => false, () => true)) next.parent = null; }
      const saved = await this.swap(owner, node, next);
      // A la papelera, o a una carpeta cerrada a los agentes, es ya: ni la respuesta que se está escribiendo puede seguir usándolo.
      if (change.papelera === true || next.parent !== undefined) await this.retire(owner);
      return saved;
    });
  }
  share(owner: string, id: string, share: Share) {
    return this.turn(owner, async () => {
      const { node } = await this.open(owner, id, owner, "mio");
      for (const p of share.personas) if (p === owner || !await this.options.isMember(p)) throw new AppError("Esa persona no está en tu empresa", 422);
      const clean: Share = share.quien === "nadie" || (share.quien === "personas" && !share.personas.length) ? { ...NOBODY } : { quien: share.quien, personas: share.quien === "personas" ? [...new Set(share.personas)] : [], editar: share.editar };
      const saved = await this.swap(owner, node, { share: clean });
      if (clean.quien === "nadie") await this.db.remove(COMPANY, SHARES, id); else await this.db.put<SharedRow>(COMPANY, SHARES, { id, owner, share: clean });
      return saved;
    });
  }
  /** Para siempre, y solo desde la papelera. */
  erase(owner: string, id: string) {
    return this.turn(owner, async () => {
      const { node } = await this.open(owner, id, owner, "mio");
      if (!node.trashedAt) throw new AppError("Primero muévelo a la papelera", 409);
      const all = await this.nodes(owner), doomed = [node];
      for (let i = 0; i < doomed.length; i++) doomed.push(...all.filter((n) => n.parent === doomed[i]!.id));
      for (const n of doomed.reverse()) {
        if (n.kind === "archivo") await this.options.versiones?.borrado(owner, n.id);
        await this.db.remove(COMPANY, SHARES, n.id); await this.fichas.quita(owner, `drive:${n.id}`);
        for (const v of n.kind === "documento" ? await this.versions(owner, n.id) : []) await this.db.remove(partition(owner), VERSIONS, v.id);
        for (const kind of [TEXTS, DOCS, NODES]) await this.db.remove(partition(owner), kind, n.id);
        if (n.blob) await this.quita(owner, n.blob);
      }
      await this.retire(owner);
      return { borrados: doomed.length };
    });
  }
  async emptyTrash(owner: string) { let borrados = 0; for (const n of (await this.nodes(owner)).filter((x) => x.trashedAt)) borrados += await this.erase(owner, n.id).then((r) => r.borrados, () => 0); return { borrados }; }

  // ---------------------------------------------------------------- bytes
  /** Subida por trozos: aguanta archivos grandes y cortes de cobertura. */
  startUpload(owner: string, input: { name: string; parent: string | null; size: number; replaces?: string | null }) {
    return this.turn(owner, async () => {
      if (!Number.isSafeInteger(input.size) || input.size < 1) throw new AppError("El archivo está vacío", 422);
      if (input.size > MAX_FILE) throw new AppError("Cada archivo puede ocupar hasta 2 GB", 413);
      const old = Date.parse(this.iso()) - 24 * 60 * 60 * 1000;
      for (const u of await this.uploads(owner)) if (Date.parse(u.createdAt) < old) await this.dropUpload(owner, u.id);
      if ((await this.uploads(owner)).length >= 20) throw new AppError("Hay demasiadas subidas a medias. Espera a que terminen.", 429);
      if (input.replaces) await this.options.versiones?.admite(owner, input.replaces, input.size);
      await this.folder(owner, input.parent); await this.room(owner, input.size);
      await mkdir(this.dir(owner), { recursive: true, mode: 0o700 });
      const disk = await statfs(this.dir(owner));
      if (disk.bavail * disk.bsize - input.size < (this.options.keepFree ?? KEEP_FREE)) throw new AppError("El servidor se está quedando sin sitio. Avisa a quien dirige la empresa.", 503);
      const u: Upload = { id: randomUUID(), name: nodeName.parse(input.name), parent: input.parent, size: input.size, replaces: input.replaces ?? null, createdAt: this.iso() };
      await writeFile(this.path(owner, u.id), "", { mode: 0o600, flag: "wx" });
      await this.db.put(partition(owner), UPLOADS, u);
      return { id: u.id, trozo: CHUNK };
    });
  }
  private async upload(owner: string, id: string) { const u = await this.db.get<Upload>(partition(owner), UPLOADS, id); if (!u) throw new AppError("Esa subida ya no está", 404); return u; }
  append(owner: string, id: string, from: number, bytes: Uint8Array) {
    return this.turn(`${owner}|${id}`, async () => {
      const u = await this.upload(owner, id), path = this.path(owner, id), have = (await stat(path)).size;
      // Un trozo repetido tras un corte no se escribe dos veces: se dice por dónde seguir.
      if (from !== have) return { recibido: have };
      if (bytes.length > CHUNK || have + bytes.length > u.size) throw new AppError("El trozo no cuadra con el archivo", 422);
      await appendFile(path, bytes);
      return { recibido: have + bytes.length };
    });
  }
  async dropUpload(owner: string, id: string) { await this.db.remove(partition(owner), UPLOADS, id); if (!await this.nodes(owner).then((n) => n.some((x) => x.blob === id))) await rm(this.path(owner, id), { force: true }); }
  finish(owner: string, id: string): Promise<DriveNode> {
    return this.turn(owner, async () => {
      const u = await this.upload(owner, id), path = this.path(owner, id);
      if ((await stat(path)).size !== u.size) throw new AppError("Falta parte del archivo", 409);
      const handle = await open(path, "r"); try { await handle.sync(); } finally { await handle.close(); }
      const node = await this.place(owner, u.name, u.parent, id, u.size, u.replaces);
      await this.db.remove(partition(owner), UPLOADS, id);
      return node;
    });
  }
  private async place(owner: string, name: string, parent: string | null, blob: string, size: number, replaces: string | null, aviso = true): Promise<DriveNode> {
    const mime = typeOf(name);
    let node: DriveNode;
    if (replaces) {
      const old = (await this.open(owner, replaces, owner, "mio")).node;
      if (old.kind !== "archivo") throw new AppError("Eso no es un archivo", 422);
      node = await this.swap(owner, old, { blob, size, mime });
      // Ante la duda se conserva: un archivo de más en el disco es mejor que una versión perdida.
      const guarda = this.options.versiones ? await this.options.versiones.cambiado(owner, node, old, aviso).catch((error: unknown) => { backgroundFailure("drive versions", error); return true; }) : false;
      if (old.blob && !guarda) await this.quita(owner, old.blob);
    } else { await this.folder(owner, parent).catch(() => { parent = null; }); node = await this.db.put(partition(owner), NODES, { ...this.blank("archivo", name, parent, mime, size), blob }); }
    await this.index(owner, node).catch((error: unknown) => backgroundFailure("drive text", error));
    return node;
  }
  private async index(owner: string, node: DriveNode) {
    await this.db.remove(partition(owner), TEXTS, node.id);
    if (node.size > READABLE || !node.blob) return;
    const text = await readableText(node.mime, await readFile(this.path(owner, node.blob)));
    if (text) await this.db.put(partition(owner), TEXTS, { id: node.id, text: fold(text).slice(0, TEXT_LIMIT) });
  }
  /** Guarda bytes que ya están en memoria: un PDF hecho aquí, por ejemplo. `aviso: false`: son los de una versión ya guardada y no se apunta otra. */
  save(owner: string, input: { name: string; parent: string | null; bytes: Uint8Array; replaces?: string; aviso?: boolean }): Promise<DriveNode> {
    return this.turn(owner, async () => {
      const name = nodeName.parse(input.name); await this.room(owner, input.bytes.length); await mkdir(this.dir(owner), { recursive: true, mode: 0o700 });
      const blob = randomUUID(), path = this.path(owner, blob);
      await writeFile(`${path}.tmp`, input.bytes, { mode: 0o600, flag: "wx" }); await rename(`${path}.tmp`, path);
      try { return await this.place(owner, name, input.parent, blob, input.bytes.length, input.replaces ?? null, input.aviso !== false); } catch (error) { await rm(path, { force: true }); throw error; }
    });
  }
  /** Los bytes de un archivo sin cargarlos en memoria, para mandarlos a otro sitio de la casa. */
  async blob(owner: string, blob: string, mime: string): Promise<Blob | null> { const path = this.path(owner, blob); return await stat(path).then(() => true, () => false) ? openAsBlob(path, { type: mime }) : null; }
  async quita(owner: string, blob: string) { await rm(this.path(owner, blob), { force: true }); await rm(`${this.path(owner, blob)}.mini`, { force: true }); }
  /** DRIVE_MINIATURAS_V1 - la foto pequeña de un archivo. La hace el navegador de la persona dueña; es una ayuda para mirar, nunca sustituye al original. */
  ponMini(owner: string, id: string, bytes: Uint8Array, version: number) {
    if (bytes.length > MINI || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw new AppError("Esa miniatura no es válida", 422);
    return this.turn(owner, async () => {
      const { node } = await this.open(owner, id, owner, "mio");
      if (node.kind !== "archivo" || !node.blob) throw new AppError("Eso no es un archivo", 422);
      if (node.version !== version) throw new AppError("El archivo ha cambiado", 409);
      await writeFile(`${this.path(owner, node.blob)}.mini`, bytes, { mode: 0o600 });
      // Sin tocar la fecha ni la versión: mirar no es cambiar.
      if (!await this.db.compareAndSwap<DriveNode>(partition(owner), NODES, id, { version }, { mini: node.blob })) throw new AppError("El archivo ha cambiado", 409);
    });
  }
  async mini(a: Access): Promise<Buffer | null> { return a.node.blob && a.node.mini === a.node.blob ? readFile(`${this.path(a.owner, a.node.blob)}.mini`).catch(() => null) : null; }
  async bytes(a: Access, max = 60 * 1024 * 1024): Promise<Buffer> {
    if (a.node.kind !== "archivo" || !a.node.blob) throw new AppError("Eso no es un archivo", 422);
    if (a.node.size > max) throw new AppError("El archivo es demasiado grande para esto", 413);
    return readFile(this.path(a.owner, a.node.blob));
  }
  stream(a: Access, start?: number, end?: number) {
    if (a.node.kind !== "archivo" || !a.node.blob) throw new AppError("Eso no es un archivo", 422);
    return createReadStream(this.path(a.owner, a.node.blob), start === undefined ? {} : { start, end });
  }

  // ---------------------------------------------------------------- documentos
  createDoc(owner: string, name: string, parent: string | null, doc: Doc, author: string) {
    return this.turn(owner, async () => {
      await this.folder(owner, parent); const clean = docSchema.parse(doc), size = Buffer.byteLength(JSON.stringify(clean)); await this.room(owner, size);
      const node = this.blank("documento", nodeName.parse(name), parent, "", size);
      await this.db.put<DocRecord>(partition(owner), DOCS, { id: node.id, doc: clean, comments: [], version: 1, author });
      await this.db.put(partition(owner), TEXTS, { id: node.id, text: fold(plainText(clean)).slice(0, TEXT_LIMIT) });
      return this.db.put(partition(owner), NODES, node);
    });
  }
  async doc(a: Access): Promise<DocRecord> { const d = a.node.kind === "documento" ? await this.db.get<DocRecord>(partition(a.owner), DOCS, a.node.id) : null; if (!d) throw new AppError("Ese documento ya no está", 404); return d; }
  async versions(owner: string, id: string) { return (await this.db.list<Version>(partition(owner), VERSIONS, { limit: 2000 })).filter((v) => v.docId === id).sort((a, b) => b.at.localeCompare(a.at)); }
  /** `keep`: guarda siempre lo anterior (cambios de la IA). A mano, como mucho una copia cada diez minutos. */
  saveDoc(a: Access, version: number, doc: Doc, author: string, keep = false): Promise<DocRecord> {
    return this.turn(a.owner, async () => {
      const part = partition(a.owner), old = await this.doc(a), clean = docSchema.parse(doc), size = Buffer.byteLength(JSON.stringify(clean));
      if (size > a.node.size) await this.room(a.owner, size - a.node.size);
      const saved = await this.db.compareAndSwap<DocRecord>(part, DOCS, old.id, { version }, { doc: clean, version: version + 1, author });
      if (!saved) throw new AppError("Este documento ha cambiado en otro sitio. Vuelve a abrirlo.", 409);
      const past = await this.versions(a.owner, old.id);
      if (blocksOf(old.doc).length && (keep || old.author !== author || !past[0] || Date.parse(this.iso()) - Date.parse(past[0].at) > 10 * 60 * 1000)) {
        await this.db.put<Version>(part, VERSIONS, { id: randomUUID(), docId: old.id, at: this.iso(), author: old.author, doc: old.doc });
        for (const v of past.slice(KEEP_VERSIONS - 1)) await this.db.remove(part, VERSIONS, v.id);
      }
      await this.db.put(part, TEXTS, { id: old.id, text: fold(plainText(clean)).slice(0, TEXT_LIMIT) });
      const node = await this.db.get<DriveNode>(part, NODES, old.id); if (node) await this.swap(a.owner, node, { size });
      return saved;
    });
  }
  comments(a: Access, edit: (old: Comment[]) => Comment[]): Promise<Comment[]> {
    return this.turn(a.owner, async () => {
      const comments = edit((await this.doc(a)).comments); if (comments.length > 500) throw new AppError("Hay demasiados comentarios", 409);
      const saved = await this.db.compareAndSwap<DocRecord>(partition(a.owner), DOCS, a.node.id, {}, { comments }); if (!saved) throw new AppError("Ese documento ya no está", 404);
      return saved.comments;
    });
  }
  // ---------------------------------------------------------------- memoria
  /** Lo que los agentes pueden recordar: ni lo que está en la papelera ni lo que la persona les ha cerrado. */
  private async live(owner: string) {
    const all = await this.nodes(owner), map = new Map(all.map((n) => [n.id, n])), reglas = await this.permisos.reglas(owner);
    return all.filter((n) => n.kind !== "carpeta" && !Drive.trashed(n, map) && (!reglas.length || enMemoria(reglas, cadenaEn(n.id, (id) => map.get(id)?.parent))));
  }
  /** Saca de la memoria lo que ya no debe estar. */
  async retire(owner: string): Promise<boolean> {
    const rag = this.options.documentos;
    if (!rag) return false;
    const live = new Set((await this.live(owner)).map((n) => SOURCE + n.id)), gone = (await rag.sources(owner)).filter((s) => s.id.startsWith(SOURCE) && !live.has(s.id));
    for (const source of gone) await rag.removeSource(owner, source.id);
    return gone.length > 0;
  }
  /** Lo guardado por esta persona pasa a la memoria de sus agentes, con su ficha delante, y se actualiza cuando cambia. Un archivo por llamada; false si no queda. */
  async indexPending(owner: string): Promise<boolean> {
    const rag = this.options.documentos;
    if (!rag) return false;
    if (await this.retire(owner)) return true;
    const fichas = new Map((await this.fichas.todas(owner)).map((f) => [f.id, f]));
    for (const node of await this.live(owner)) {
      const f = fichas.get(`drive:${node.id}`), revision = `${node.kind === "documento" ? (await this.db.get<DocRecord>(partition(owner), DOCS, node.id))?.version : node.blob}|${node.name}${f?.version ? `|f${f.version}` : ""}`, sourceId = SOURCE + node.id;
      if ((await rag.source(owner, sourceId))?.revision === revision) continue;
      const source = { sourceId, sourceName: node.name, kind: "upload" as const, revision }, text = await this.text({ owner, node, mio: true, editar: true }, toMarkdown).catch(() => null);
      // El nombre como título separa el archivo de su última tarjeta.
      const todo = f?.ficha ? [textoDeTarjetas(node.name, f.ficha), text?.trim() ? `# ${node.name}\n\n${text}` : ""].filter(Boolean).join("\n\n") : text;
      if (todo?.trim()) await rag.ingestSource(owner, source, todo); else await rag.recordSourceFailure(owner, source, "Sin texto legible");
      // Si la persona lo cerró mientras se leía, sale ahora mismo.
      await this.retire(owner);
      return true;
    }
    return false;
  }
  /** Cambia cuando cambia algo de lo guardado: así no se repasa todo cada vez. */
  async stamp(owner: string): Promise<string> { const all = await this.nodes(owner); return `${all.length}|${all.reduce((last, n) => (n.updatedAt > last ? n.updatedAt : last), "")}|${await this.fichas.stamp(owner)}|${await this.permisos.version(owner)}`; }
  /** Lo compartido con esta persona, y de quién es: solo así se abre algo ajeno. */
  async duenoDe(who: string, id: string): Promise<Access | null> {
    for (const owner of new Set((await this.db.list<SharedRow>(COMPANY, SHARES, { limit: 5000 })).map((r) => r.owner))) if (owner !== who) { const a = await this.open(who, id, owner).catch(() => null); if (a) return a; }
    return null;
  }
  /** Texto para la IA: el documento como Markdown o lo legible de un archivo. */
  async text(a: Access, toMarkdown: (d: Doc) => string): Promise<string | null> {
    if (a.node.kind === "documento") return toMarkdown((await this.doc(a)).doc);
    return a.node.kind === "archivo" && a.node.size <= READABLE ? readableText(a.node.mime, await this.bytes(a, READABLE)) : null;
  }
}
