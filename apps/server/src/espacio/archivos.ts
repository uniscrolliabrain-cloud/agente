// ARCHIVOS_V1 - junta lo de Drive, lo que comparten con la persona y lo de Conocimiento, para abrirlo todo por el mismo sitio.
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { readableText } from "../file-text.ts";
import type { MediaItem } from "../media-routes.ts";
import type { RagChunk, RagSourceRecord } from "../engine/rag.ts";
import type { Artifact } from "../../../../packages/domain/src/index.ts";
import type { Clave } from "../../../../packages/domain/src/permisos-agentes.ts";
import { toMarkdown } from "./documento.ts";
import { Drive, fold, type Access, type DriveNode } from "./drive.ts";
import { cadenaEmpresa, cadenaEn, MEDIA, type Sitio } from "./permisos.ts";

export interface Archivo { clave: Clave; id: string; nombre: string; tipo: string; at: string; origen: "drive" | "compartido" | "conocimiento"; mio: boolean; carpeta: boolean; sitio: Sitio; access?: Access; item?: MediaItem }
/** Los archivos de Conocimiento. Sin él, los agentes solo tienen Drive. */
export interface Conocimiento { files: { get(owner: string, id: string): Promise<Artifact>; bytes(owner: string, id: string): Promise<Uint8Array> } }
const tipo = (n: DriveNode) => n.kind === "archivo" ? /\.([a-z0-9]+)$/i.exec(n.name)?.[1]?.toLowerCase() ?? "archivo" : n.kind;
const gone = () => new AppError("Ese archivo no existe o no tienes acceso", 404);

export class Archivos {
  constructor(readonly drive: Drive, private readonly conocimiento?: Conocimiento) {}
  private get db(): Store | TenantScopedStore { return this.drive.options.db; }
  private deDrive(a: Access, padre: (id: string) => string | null | undefined): Archivo {
    const clave = `drive:${a.node.id}`, suya = cadenaEn(a.node.id, padre);
    return { clave, id: a.node.id, nombre: a.node.name, tipo: tipo(a.node), at: a.node.updatedAt, origen: a.mio ? "drive" : "compartido", mio: a.mio, carpeta: a.node.kind === "carpeta", access: a,
      sitio: { clave, nombre: a.node.name, ...(a.mio ? { cadena: suya } : { cadena: [clave, "todo"], dueno: { owner: a.owner, cadena: suya } }) } };
  }
  private deConocimiento(item: MediaItem): Archivo {
    const clave = `empresa:${item.id}`;
    return { clave, id: clave, nombre: item.title, tipo: item.collection, at: item.updatedAt, origen: "conocimiento", mio: true, carpeta: false, item, sitio: { clave, nombre: item.title, cadena: cadenaEmpresa(item.id, item.collection) } };
  }
  private async arbol(owner: string) { const map = new Map((await this.drive.nodes(owner)).map((n) => [n.id, n])); return { map, padre: (id: string) => map.get(id)?.parent }; }
  /** Vale su identificador de Drive, propio o compartido, `drive:<id>` o `empresa:<id>`. */
  async abre(who: string, ref: string): Promise<Archivo> {
    const empresa = /^empresa:([A-Za-z0-9_-]{1,80})$/.exec(ref)?.[1];
    if (empresa) { const item = await this.db.get<MediaItem>(who, MEDIA, empresa); if (!item) throw gone(); return this.deConocimiento(item); }
    const id = ref.replace(/^drive:/, ""); if (!/^[0-9a-f-]{36}$/.test(id)) throw gone();
    const a = await this.drive.open(who, id).catch(() => null) ?? await this.drive.duenoDe(who, id); if (!a) throw gone();
    const { map, padre } = await this.arbol(a.owner); if (Drive.trashed(a.node, map)) throw new AppError("Ese archivo está en la papelera", 409);
    return this.deDrive(a, padre);
  }
  /** Todo lo que esta persona puede abrir, lo último primero. De una carpeta compartida sale la carpeta; se entra en ella para ver lo de dentro. */
  async todos(who: string): Promise<Archivo[]> {
    const { map, padre } = await this.arbol(who), out: Archivo[] = [...map.values()].filter((n) => !Drive.trashed(n, map)).map((node) => this.deDrive({ owner: who, node, mio: true, editar: true }, padre));
    for (const s of (await this.drive.list(who, { carpeta: null, vista: "compartidos" })).items) if ("de" in s && s.de) { const a = await this.drive.open(who, s.id, s.de).catch(() => null); if (a) out.push(this.deDrive(a, (await this.arbol(s.de)).padre)); }
    if (this.conocimiento) out.push(...(await this.db.list<MediaItem>(who, MEDIA, { limit: 5000 })).map((i) => this.deConocimiento(i)));
    return out.sort((a, b) => b.at.localeCompare(a.at));
  }
  async dentro(who: string, carpeta: Archivo): Promise<Archivo[]> {
    const a = carpeta.access; if (!a || !carpeta.carpeta) throw new AppError("Eso no es una carpeta", 422);
    const { map, padre } = await this.arbol(a.owner);
    return [...map.values()].filter((n) => n.parent === a.node.id && !n.trashedAt).map((node) => this.deDrive({ owner: a.owner, node, mio: a.mio, editar: a.editar || node.share.editar }, padre));
  }
  /** Todo lo que cuelga de una carpeta propia. */
  async debajo(who: string, id: string): Promise<Archivo[]> {
    const { map, padre } = await this.arbol(who), bajo = (n: DriveNode) => cadenaEn(n.parent, padre).includes(`drive:${id}`);
    return [...map.values()].filter((n) => bajo(n) && !Drive.trashed(n, map)).map((node) => this.deDrive({ owner: who, node, mio: true, editar: true }, padre));
  }
  /** Los que tienen esas palabras por dentro (solo lo propio de Drive). */
  async conTexto(who: string, texto: string): Promise<Set<string>> { return new Set((await this.drive.list(who, { carpeta: null, vista: "recientes", buscar: texto })).items.map((n) => n.id)); }
  /** Lo que pone dentro. De un vídeo o un audio, lo que ya se haya escuchado de él. */
  async texto(who: string, a: Archivo): Promise<string | null> {
    if (a.access) return this.drive.text(a.access, toMarkdown);
    if (!a.item || !this.conocimiento) return null;
    const file = await this.conocimiento.files.get(who, a.item.fileId), leido = await this.conocimiento.files.bytes(who, a.item.fileId).then((b) => b.length <= 25 * 1024 * 1024 ? readableText(file.mimeType, b) : null, () => null);
    if (leido) return leido;
    const fuente = await this.db.get<RagSourceRecord>(who, "rag-sources", a.item.fileId); if (!fuente || fuente.status === "failed") return null;
    const trozos: string[] = [];
    for (let i = 0; i < Math.min(fuente.chunks, 60); i++) { const t = await this.db.get<RagChunk>(who, "rag-chunks", `${fuente.id}-${i}`); if (t && t.generation === fuente.generation) trozos.push(t.text); }
    return trozos.join("\n\n") || null;
  }
}
export const contiene = (texto: string, palabras: string) => { const t = fold(texto); return fold(palabras).split(/\s+/).filter(Boolean).slice(0, 8).every((w) => t.includes(w)); };
