// DAMASK_DRIVE_V1 - une Drive con Damask: solo los archivos elegidos guardan
// versiones en Damask. Drive manda: permisos y bytes siguen en Drive; Damask va detrás.
import { randomUUID } from "node:crypto";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import type { CapabilityExecutor } from "../../../../packages/domain/src/capability-package.ts";
import { createDamaskCapabilityPackage, resolveDamaskHostPortsFromEnv, type DamaskHostPorts } from "../engine/capabilities/damask-package.ts";
import { partition, type Access, type Drive, type DriveNode } from "./drive.ts";

export const DAMASK_DRIVE_LINKS = "drive-damask";
export const DAMASK_DRIVE_MAX_BYTES = 8 * 1024 * 1024;

export interface DamaskDriveLink {
  id: string;
  assetId: string;
  activadoEn: string;
  ultimaVersionEn?: string;
}
export interface DamaskDriveVersion {
  id: string; version_num: number; mime_type: string; size: number; comment?: string;
  created_at: string; is_current: boolean; thumbnail_available: boolean;
}
export interface DamaskDriveOptions {
  db: Store | TenantScopedStore;
  drive: Drive;
  /** Puertos confiables inyectados; sin ellos se leen del entorno del host. */
  ports?: DamaskHostPorts;
  env?: Record<string, string | undefined>;
}

/** Traduce los codigos de Damask a respuestas para la persona, sin token ni detalle interno. */
function damaskAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  const code = error instanceof Error ? error.message : "";
  const http = /^DAMASK_HTTP_(\d{3})$/.exec(code);
  if (http) {
    const status = Number(http[1]);
    if (status === 404) return new AppError("Damask no encuentra ese archivo o esa versión", 404);
    if (status === 409) return new AppError("Damask ya tiene esa versión o está cambiando", 409);
    if (status === 413) return new AppError("El archivo no cabe en Damask", 413);
    if (status === 403) return new AppError("Damask no permite esta acción a esta empresa", 403);
    return new AppError("Damask no está disponible ahora mismo", 502);
  }
  if (code === "DAMASK_WRITE_ROLE_REQUIRED") return new AppError("Damask está vinculado en solo lectura para esta empresa", 403);
  if (code === "DAMASK_WORKSPACE_BINDING_REQUIRED" || code === "DAMASK_TRUSTED_HOST_PORTS_REQUIRED")
    return new AppError("Damask no está disponible para esta empresa", 503);
  if (code === "DAMASK_INPUT_TOO_LARGE") return new AppError("El archivo es demasiado grande para Damask", 413);
  if (code === "DAMASK_SCAN_READER_REQUIRED") return new AppError("Leer escaneos no está encendido en este servidor", 503);
  if (code === "DAMASK_UNSUPPORTED_SCAN") return new AppError("Ese archivo no es una imagen ni un PDF", 422);
  if (code === "DAMASK_SCAN_READ_FAILED") return new AppError("No se ha podido leer el escaneo ahora mismo", 502);
  return new AppError("Damask no está disponible ahora mismo", 502);
}

export class DamaskDrive {
  private cached: { ports: DamaskHostPorts; executors: Readonly<Record<string, CapabilityExecutor>> } | null = null;
  constructor(readonly options: DamaskDriveOptions) {}

  /** Sin Damask configurado en el host, las rutas lo dicen y no hacen red. */
  private executors(): Readonly<Record<string, CapabilityExecutor>> {
    let ports = this.options.ports;
    if (!ports) {
      try { ports = resolveDamaskHostPortsFromEnv(this.options.env ?? process.env); }
      catch { throw new AppError("La configuración de Damask no es válida", 503); }
    }
    if (!ports) throw new AppError("Damask no está encendido en este servidor", 503);
    if (!this.options.ports) return createDamaskCapabilityPackage(ports).executors;
    if (!this.cached || this.cached.ports !== ports) this.cached = { ports, executors: createDamaskCapabilityPackage(ports).executors };
    return this.cached.executors;
  }

  private async run<T>(capability: string, tenantId: string, actorId: string, input: unknown, signal?: AbortSignal): Promise<T> {
    const executors = this.executors();
    const exec = executors[capability];
    if (!exec) throw new AppError("Damask no tiene esa capacidad", 503);
    try {
      const result = await exec(input, { tenantId, actorId, idempotencyKey: randomUUID(), signal: signal ?? new AbortController().signal } as never);
      return result.output as T;
    } catch (error) { throw damaskAppError(error); }
  }

  private link(owner: string, nodeId: string) {
    return this.options.db.get<DamaskDriveLink>(partition(owner), DAMASK_DRIVE_LINKS, nodeId);
  }

  async estado(who: string, nodeId: string, tenantId: string) {
    const a = await this.options.drive.open(who, nodeId);
    const link = await this.link(a.owner, a.node.id);
    if (!link) return { activo: false as const, archivoId: a.node.id, archivo: a.node.name, versiones: [] as DamaskDriveVersion[] };
    const lista = await this.run<{ asset_id: string; versions: DamaskDriveVersion[] }>("damask.version.list", tenantId, who, { assetId: link.assetId });
    return {
      activo: true as const, archivoId: a.node.id, archivo: a.node.name, assetId: link.assetId,
      activadoEn: link.activadoEn, ...(link.ultimaVersionEn ? { ultimaVersionEn: link.ultimaVersionEn } : {}),
      versiones: lista.versions,
    };
  }

  /** Alta de un archivo elegido: su contenido actual pasa a Damask como primera version. */
  async activar(who: string, nodeId: string, tenantId: string) {
    const a: Access = await this.options.drive.open(who, nodeId, undefined, "editar");
    const node = a.node;
    if (node.kind !== "archivo") throw new AppError("Solo los archivos guardan versiones", 422);
    if (await this.link(a.owner, node.id)) return this.estado(who, node.id, tenantId);
    if (node.size > DAMASK_DRIVE_MAX_BYTES) throw new AppError("Por ahora solo los archivos de hasta 8 MB guardan versiones en Damask", 413);
    const bytes = await this.options.drive.bytes(a, DAMASK_DRIVE_MAX_BYTES);
    const created = await this.run<{ asset: { id: string } }>("damask.asset.create", tenantId, who, {
      filename: node.name, mimeType: node.mime, content_base64: bytes.toString("base64"), comment: `Drive · ${node.name}`.slice(0, 500),
    });
    const link: DamaskDriveLink = { id: node.id, assetId: created.asset.id, activadoEn: new Date().toISOString() };
    await this.options.db.put(partition(a.owner), DAMASK_DRIVE_LINKS, link);
    return this.estado(who, node.id, tenantId);
  }

  /** Dejar de guardar versiones. Lo que ya está en Damask no se borra. */
  async desactivar(who: string, nodeId: string) {
    const a = await this.options.drive.open(who, nodeId, undefined, "editar");
    await this.options.db.remove(partition(a.owner), DAMASK_DRIVE_LINKS, a.node.id);
    return { activo: false as const, archivoId: a.node.id, archivo: a.node.name, versiones: [] as DamaskDriveVersion[] };
  }

  /** Aviso de Drive: los bytes de un archivo elegido cambiaron; se guarda una version nueva en Damask. */
  async archivoCambiado(owner: string, node: DriveNode, motivo: "alta" | "reemplazo", tenantId: string): Promise<void> {
    if (motivo !== "reemplazo" || node.kind !== "archivo" || !node.blob) return;
    const link = await this.link(owner, node.id);
    if (!link) return;
    if (node.size > DAMASK_DRIVE_MAX_BYTES) return;
    const bytes = await this.options.drive.bytes({ owner, node, mio: true, editar: true }, DAMASK_DRIVE_MAX_BYTES);
    await this.run("damask.version.upload", tenantId, owner, {
      assetId: link.assetId, filename: node.name, mimeType: node.mime,
      content_base64: bytes.toString("base64"), comment: `Drive · versión ${node.version}`.slice(0, 500),
    });
    const saved: DamaskDriveLink = { ...link, ultimaVersionEn: new Date().toISOString() };
    await this.options.db.put(partition(owner), DAMASK_DRIVE_LINKS, saved);
  }

  /** Restaurar una version anterior: Damask la marca como actual y Drive pasa a tener sus bytes. */
  async restaurar(who: string, nodeId: string, versionId: string, tenantId: string) {
    const a = await this.options.drive.open(who, nodeId, undefined, "mio");
    const node = a.node;
    if (node.kind !== "archivo") throw new AppError("Solo los archivos guardan versiones", 422);
    const link = await this.link(a.owner, node.id);
    if (!link) throw new AppError("Ese archivo no guarda versiones en Damask", 409);
    const file = await this.run<{ base64: string }>("damask.version.file", tenantId, who, { assetId: link.assetId, versionId });
    const bytes = Buffer.from(file.base64, "base64");
    if (!bytes.length || bytes.length > DAMASK_DRIVE_MAX_BYTES) throw new AppError("Esa versión es demasiado grande para Drive", 413);
    // Se guarda en Drive sin avisar a Damask: si no, se crearia otra version por el propio restaurado.
    const saved = await this.options.drive.save(a.owner, { name: node.name, parent: node.parent, bytes: new Uint8Array(bytes), replaces: node.id, aviso: false });
    await this.run("damask.version.restore", tenantId, who, { assetId: link.assetId, versionId });
    return this.estado(who, saved.id, tenantId);
  }
}
