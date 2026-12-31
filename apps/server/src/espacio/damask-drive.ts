// DAMASK_DRIVE_V2 - une Drive con Damask: solo los archivos elegidos guardan
// versiones en Damask. Drive manda: permisos y bytes siguen en Drive; Damask va detrás.
//
// Nada se pierde si Damask falla: lo que aún no tiene se apunta en una cola y Drive no borra esos bytes hasta que
// Damask contesta que los ha guardado. La cola se reintenta sola al abrir Drive, al ver las versiones y al cambiar el archivo.
import { createHash, randomUUID } from "node:crypto";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import type { CapabilityExecutor } from "../../../../packages/domain/src/capability-package.ts";
import { createDamaskCapabilityPackage, resolveDamaskHostPortsFromEnv, type DamaskHostPorts } from "../engine/capabilities/damask-package.ts";
import { DAMASK_MAX_BYTES, DamaskCliente, type SesionDamask } from "./damask-cliente.ts";
import { partition, type Access, type Drive, type DriveNode, type DriveVersiones } from "./drive.ts";

export const DAMASK_DRIVE_LINKS = "drive-damask", DAMASK_DRIVE_BORRAR = "drive-damask-borrar";
export const DAMASK_DRIVE_MAX_BYTES = DAMASK_MAX_BYTES;

/** Unos bytes de Drive que Damask todavía no tiene. */
export interface Pendiente { blob: string; mime: string; size: number; numero: number }
export interface Huella { version: string; blobs: string[] }
export interface DamaskDriveLink {
  id: string;
  assetId: string;
  activadoEn: string;
  ultimaVersionEn?: string;
  /** `false`: la persona ha dejado de guardar versiones, pero lo guardado sigue ahí. Sin el campo, encendido. */
  activo?: boolean;
  /** Los últimos bytes de Drive que Damask ha confirmado. Los enlaces antiguos no lo llevan: se comprueba al primer cambio. */
  guardado?: string;
  pendientes?: Pendiente[];
  /** Huella sha256 de los bytes → su versión en Damask y los nombres que esos bytes han tenido en el disco de Drive. Es lo que puede citar una rama. */
  huellas?: Record<string, Huella>;
  fallo?: { en: string; veces: number };
}
interface PorBorrar { id: string; desde: string }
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

const encendido = (l: DamaskDriveLink | null | undefined): l is DamaskDriveLink => Boolean(l && l.activo !== false);
const conHuella = (l: DamaskDriveLink, huella: string, version: string, blob: string): Record<string, Huella> => ({ ...l.huellas, [huella]: { version, blobs: [...new Set([...(l.huellas?.[huella]?.blobs ?? []), blob])] } });
const GRANDE = "Con versiones guardadas, un archivo puede pesar hasta 100 MB";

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
  if (code === "DAMASK_INPUT_TOO_LARGE") return new AppError(GRANDE, 413);
  if (code === "DAMASK_SCAN_READER_REQUIRED") return new AppError("Leer escaneos no está encendido en este servidor", 503);
  if (code === "DAMASK_UNSUPPORTED_SCAN") return new AppError("Ese archivo no es una imagen ni un PDF", 422);
  if (code === "DAMASK_SCAN_READ_FAILED") return new AppError("No se ha podido leer el escaneo ahora mismo", 502);
  return new AppError("Damask no está disponible ahora mismo", 502);
}

export class DamaskDrive implements DriveVersiones {
  private cached: { ports: DamaskHostPorts; executors: Readonly<Record<string, CapabilityExecutor>> } | null = null;
  private readonly turnos = new Map<string, Promise<unknown>>();
  private readonly repasado = new Map<string, number>();
  constructor(readonly options: DamaskDriveOptions) {}

  /** Sin Damask configurado en el host, las rutas lo dicen y no hacen red. */
  private puertos(): DamaskHostPorts {
    if (this.options.ports) return this.options.ports;
    let ports: DamaskHostPorts | undefined;
    try { ports = resolveDamaskHostPortsFromEnv(this.options.env ?? process.env); } catch { throw new AppError("La configuración de Damask no es válida", 503); }
    if (!ports) throw new AppError("Damask no está encendido en este servidor", 503);
    return ports;
  }
  private executors(): Readonly<Record<string, CapabilityExecutor>> {
    const ports = this.puertos();
    if (!this.options.ports) return createDamaskCapabilityPackage(ports).executors;
    if (this.cached?.ports !== ports) this.cached = { ports, executors: createDamaskCapabilityPackage(ports).executors };
    return this.cached.executors;
  }
  private async sesion(tenantId: string): Promise<SesionDamask> { const ports = this.puertos(); try { return await new DamaskCliente(ports).abre(tenantId, true); } catch (error) { throw damaskAppError(error); } }

  private async run<T>(capability: string, tenantId: string, actorId: string, input: unknown, signal?: AbortSignal): Promise<T> {
    const executors = this.executors();
    const exec = executors[capability];
    if (!exec) throw new AppError("Damask no tiene esa capacidad", 503);
    try {
      const result = await exec(input, { tenantId, actorId, idempotencyKey: randomUUID(), signal: signal ?? new AbortController().signal } as never);
      return result.output as T;
    } catch (error) { throw damaskAppError(error); }
  }

  /** Uno detrás de otro por clave. `ficha:` es corto y solo toca el enlace; `red:` habla con Damask. */
  private turno<T>(clave: string, work: () => Promise<T>): Promise<T> {
    const run = (this.turnos.get(clave) ?? Promise.resolve()).then(work, work), rest = run.catch(() => undefined);
    this.turnos.set(clave, rest); void rest.then(() => { if (this.turnos.get(clave) === rest) this.turnos.delete(clave); });
    return run;
  }
  private link(owner: string, nodeId: string) { return this.options.db.get<DamaskDriveLink>(partition(owner), DAMASK_DRIVE_LINKS, nodeId); }
  private nodo(owner: string, nodeId: string) { return this.options.drive.open(owner, nodeId).then((a) => a.node, () => null); }
  private cambia(tenantId: string, owner: string, nodeId: string, fn: (l: DamaskDriveLink) => DamaskDriveLink | Promise<DamaskDriveLink>): Promise<DamaskDriveLink | null> {
    return this.turno(`ficha:${tenantId}|${owner}|${nodeId}`, async () => { const l = await this.link(owner, nodeId); return l ? this.options.db.put(partition(owner), DAMASK_DRIVE_LINKS, await fn(l)) : null; });
  }
  /** El nombre en Damask es el identificador: no enseña títulos y permite encontrarlo si un alta se quedó a medias. */
  private nombre(node: Pick<DriveNode, "id" | "name">) { const fin = /\.[a-z0-9]{1,10}$/i.exec(node.name)?.[0].toLowerCase() ?? ""; return `${node.id}${fin}`; }
  /** Añade los bytes de ese archivo a la cola si Damask no los tiene. */
  private conCola(l: DamaskDriveLink, node: DriveNode): DamaskDriveLink {
    const cola = l.pendientes ?? [];
    if (!node.blob || node.size > DAMASK_MAX_BYTES || l.guardado === node.blob || cola.some((p) => p.blob === node.blob)) return l;
    return { ...l, pendientes: [...cola, { blob: node.blob, mime: node.mime, size: node.size, numero: node.version }] };
  }

  // ---------------------------------------------------------------- lo que pregunta Drive
  async admite(owner: string, id: string, size: number) { if (size > DAMASK_MAX_BYTES && encendido(await this.link(owner, id))) throw new AppError(`${GRANDE}. Deja de guardar sus versiones o súbelo como archivo nuevo.`, 413); }
  async cambiado(owner: string, node: DriveNode, antes: DriveNode, apunta: boolean): Promise<boolean> {
    const tenantId = this.options.drive.options.tenantId();
    const l = await this.cambia(tenantId, owner, node.id, (x) => !encendido(x) ? x : apunta ? this.conCola(this.conCola(x, antes), node) : this.conCola(x, antes));
    if (apunta && encendido(l)) void this.vacia(tenantId, owner, node.id).catch((error: unknown) => backgroundFailure("damask drive", error));
    // Aunque ya no se guarden versiones, lo que quedó en la cola sigue esperando.
    return Boolean(l?.pendientes?.some((p) => p.blob === antes.blob));
  }
  async borrado(owner: string, id: string) {
    const tenantId = this.options.drive.options.tenantId();
    const l = await this.turno(`ficha:${tenantId}|${owner}|${id}`, async () => {
      const l = await this.link(owner, id); if (!l) return null;
      // Primero queda apuntado: si Damask no contesta ahora, se borra después.
      await this.options.db.put<PorBorrar>(partition(owner), DAMASK_DRIVE_BORRAR, { id: l.assetId, desde: new Date().toISOString() });
      await this.options.db.remove(partition(owner), DAMASK_DRIVE_LINKS, id);
      for (const p of l.pendientes ?? []) await this.options.drive.quita(owner, p.blob);
      return l;
    });
    if (l) void this.limpia(tenantId, owner).catch((error: unknown) => backgroundFailure("damask drive", error));
  }

  // ---------------------------------------------------------------- mandar y borrar en Damask
  /** Manda la cola en orden. Lanza si Damask falla: la cola se queda como estaba. */
  private vacia(tenantId: string, owner: string, nodeId: string): Promise<void> {
    return this.turno(`red:${tenantId}|${owner}|${nodeId}`, async () => {
      let red: SesionDamask | null = null;
      for (;;) {
        const l = await this.link(owner, nodeId), p = l?.pendientes?.[0]; if (!l || !p) return;
        const node = await this.nodo(owner, nodeId); if (!node) return;
        try {
          red ??= await this.sesion(tenantId);
          const bytes = await this.options.drive.blob(owner, p.blob, p.mime), hash = createHash("sha256");
          if (!bytes) { // Ya no está en el disco: esperarlo pararía a las demás para siempre.
            backgroundFailure("damask drive", new Error(`Falta en el disco una versión de ${nodeId}`));
            await this.cambia(tenantId, owner, nodeId, (x) => ({ ...x, pendientes: (x.pendientes ?? []).filter((q) => q.blob !== p.blob) })); continue;
          }
          for await (const trozo of bytes.stream() as unknown as AsyncIterable<Uint8Array>) hash.update(trozo);
          // Si la respuesta anterior se cortó pero la guardó, Damask dice que es la misma y no la repite.
          const version = await red.version(l.assetId, this.nombre(node), bytes, `Drive · versión ${p.numero}`) ?? await this.actual(tenantId, owner, l.assetId), huella = hash.digest("hex");
          await this.cambia(tenantId, owner, nodeId, async (x) => {
            // Lo que ya no es el archivo de ahora solo seguía en el disco por si acaso.
            if ((await this.nodo(owner, nodeId))?.blob !== p.blob) await this.options.drive.quita(owner, p.blob);
            const { fallo: _fallo, ...resto } = x;
            return { ...resto, guardado: p.blob, pendientes: (x.pendientes ?? []).filter((q) => q.blob !== p.blob), ultimaVersionEn: new Date().toISOString(), ...(version ? { huellas: conHuella(x, huella, version, p.blob) } : {}) };
          });
        } catch (error) {
          await this.cambia(tenantId, owner, nodeId, (x) => ({ ...x, fallo: { en: new Date().toISOString(), veces: (x.fallo?.veces ?? 0) + 1 } }));
          throw damaskAppError(error);
        }
      }
    });
  }
  private async lista(tenantId: string, who: string, assetId: string) { return (await this.run<{ versions: DamaskDriveVersion[] }>("damask.version.list", tenantId, who, { assetId })).versions; }
  private async actual(tenantId: string, who: string, assetId: string) { return (await this.lista(tenantId, who, assetId)).find((v) => v.is_current)?.id ?? null; }
  private limpia(tenantId: string, owner: string): Promise<void> {
    return this.turno(`red:${tenantId}|${owner}|borrar`, async () => {
      const todo = await this.options.db.list<PorBorrar>(partition(owner), DAMASK_DRIVE_BORRAR, { limit: 500 }); if (!todo.length) return;
      const red = await this.sesion(tenantId);
      for (const x of todo) { await red.borra(x.id).catch((error: unknown) => { throw damaskAppError(error); }); await this.options.db.remove(partition(owner), DAMASK_DRIVE_BORRAR, x.id); }
    });
  }
  /** Termina lo que se quedó a medias. Se llama al abrir Drive: como mucho una vez por minuto y persona, y no hace esperar a nadie. */
  async repasa(owner: string): Promise<void> {
    const tenantId = this.options.drive.options.tenantId(), clave = `${tenantId}|${owner}`, ahora = Date.now();
    if (ahora - (this.repasado.get(clave) ?? 0) < 60_000) return;
    this.repasado.set(clave, ahora);
    try { this.puertos(); } catch { return; }
    await this.limpia(tenantId, owner).catch((error: unknown) => backgroundFailure("damask drive", error));
    for (const l of await this.options.db.list<DamaskDriveLink>(partition(owner), DAMASK_DRIVE_LINKS, { limit: 5000 })) {
      if (!l.pendientes?.length || (l.fallo && ahora - Date.parse(l.fallo.en) < Math.min(60, 2 ** l.fallo.veces) * 60_000)) continue;
      // Si Damask no contesta para uno, tampoco para los demás: se deja para otro rato.
      try { await this.vacia(tenantId, owner, l.id); } catch (error) { backgroundFailure("damask drive", error); return; }
    }
  }

  // ---------------------------------------------------------------- lo que pide la persona
  async estado(who: string, nodeId: string, tenantId: string) {
    const a = await this.options.drive.open(who, nodeId);
    let link = await this.link(a.owner, a.node.id);
    if (!link) return { activo: false as const, archivoId: a.node.id, archivo: a.node.name, esperando: 0, versiones: [] as DamaskDriveVersion[] };
    // Un enlace antiguo, o un corte entre cambiar el archivo y apuntarlo: se completa aquí.
    if (encendido(link)) link = await this.cambia(tenantId, a.owner, a.node.id, (x) => this.conCola(x, a.node)) ?? link;
    if (link.pendientes?.length) await this.vacia(tenantId, a.owner, a.node.id).catch(() => undefined);
    link = await this.link(a.owner, a.node.id) ?? link;
    return {
      activo: encendido(link), archivoId: a.node.id, archivo: a.node.name, activadoEn: link.activadoEn, ...(link.ultimaVersionEn ? { ultimaVersionEn: link.ultimaVersionEn } : {}),
      /** Versiones que ya están a salvo en Drive y todavía no en Damask. */ esperando: link.pendientes?.length ?? 0,
      versiones: await this.lista(tenantId, who, link.assetId).catch((error: unknown) => { if (encendido(link)) throw error; return [] as DamaskDriveVersion[]; }),
    };
  }

  /** Un archivo elegido: su contenido de ahora pasa a Damask. Si ya tuvo versiones, sigue con las que había. */
  async activar(who: string, nodeId: string, tenantId: string) {
    const a: Access = await this.options.drive.open(who, nodeId, undefined, "editar"), { owner } = a;
    if (a.node.kind !== "archivo" || !a.node.blob) throw new AppError("Solo los archivos guardan versiones", 422);
    if (a.node.size > DAMASK_MAX_BYTES) throw new AppError(GRANDE, 413);
    await this.turno(`red:${tenantId}|${owner}|${nodeId}`, async () => {
      if (await this.link(owner, nodeId)) return;
      const red = await this.sesion(tenantId), nombre = this.nombre(a.node), nodo = await this.nodo(owner, nodeId) ?? a.node;
      try {
        const bytes = await this.options.drive.blob(owner, nodo.blob!, nodo.mime); if (!bytes) throw new AppError("Ese archivo ha cambiado. Vuelve a intentarlo.", 409);
        // Un alta anterior que se cortó: se reutiliza, y la cola decide si le faltan estos bytes.
        const hecho = await red.busca(nombre), assetId = hecho ?? await red.alta(nombre, bytes, `Drive · versión ${nodo.version}`);
        await this.turno(`ficha:${tenantId}|${owner}|${nodeId}`, async () => {
          if (!await this.nodo(owner, nodeId)) { await this.options.db.put<PorBorrar>(partition(owner), DAMASK_DRIVE_BORRAR, { id: assetId, desde: new Date().toISOString() }); throw new AppError("Ese archivo ya no está", 404); }
          await this.options.db.put<DamaskDriveLink>(partition(owner), DAMASK_DRIVE_LINKS, { id: nodeId, assetId, activadoEn: new Date().toISOString(), activo: true });
        });
      } catch (error) { throw damaskAppError(error); }
    });
    // Sin `guardado`, la cola manda los bytes de ahora y Damask confirma que son los que tiene.
    const nodo = await this.nodo(owner, nodeId); if (!nodo) throw new AppError("Ese archivo ya no está", 404);
    await this.cambia(tenantId, owner, nodeId, (x) => this.conCola({ ...x, activo: true }, nodo));
    await this.vacia(tenantId, owner, nodeId);
    return this.estado(who, nodeId, tenantId);
  }

  /** Dejar de guardar versiones. Lo que ya está en Damask no se borra y vuelve a salir al encenderlo. */
  async desactivar(who: string, nodeId: string, tenantId: string) {
    const a = await this.options.drive.open(who, nodeId, undefined, "editar");
    await this.cambia(tenantId, a.owner, a.node.id, (x) => ({ ...x, activo: false }));
    return { activo: false as const, archivoId: a.node.id, archivo: a.node.name, esperando: 0, versiones: [] as DamaskDriveVersion[] };
  }

  /** Volver a una versión anterior: antes se asegura la de ahora, así que siempre se puede deshacer. */
  async restaurar(who: string, nodeId: string, versionId: string, tenantId: string) {
    const a = await this.options.drive.open(who, nodeId, undefined, "mio"), { owner } = a, node = a.node;
    if (node.kind !== "archivo") throw new AppError("Solo los archivos guardan versiones", 422);
    const link = await this.link(owner, node.id);
    if (!link) throw new AppError("Ese archivo no guarda versiones", 409);
    if (node.size > DAMASK_MAX_BYTES) throw new AppError("La versión de ahora pesa más de 100 MB y no se puede guardar. Descárgala antes de volver a otra.", 413);
    if (!(await this.lista(tenantId, who, link.assetId)).some((v) => v.id === versionId)) throw new AppError("Esa versión ya no está", 404);
    await this.cambia(tenantId, owner, node.id, (x) => this.conCola({ ...x, activo: true }, node));
    await this.vacia(tenantId, owner, node.id);
    const red = await this.sesion(tenantId), bytes = await red.baja(link.assetId, versionId).catch((error: unknown) => { throw damaskAppError(error); });
    // Se apunta aquí abajo, no como un cambio más: si no, volver atrás crearía otra versión.
    const saved = await this.options.drive.save(owner, { name: node.name, parent: node.parent, bytes: new Uint8Array(bytes), replaces: node.id, aviso: false });
    await red.restaura(link.assetId, versionId).then(() => this.cambia(tenantId, owner, node.id, (x) => ({ ...x, guardado: saved.blob!, huellas: conHuella(x, createHash("sha256").update(bytes).digest("hex"), versionId, saved.blob!) })), (error: unknown) => { throw damaskAppError(error); });
    return this.estado(who, saved.id, tenantId);
  }

  // ---------------------------------------------------------------- para las ramas
  /** Qué contenido tiene ahora ese archivo. `null`: no guarda versiones o la de ahora aún no está en Damask. */
  async huellaActual(who: string, nodeId: string, de?: string): Promise<{ huella: string; version: string } | null> {
    const a = await this.options.drive.open(who, nodeId, de), l = await this.link(a.owner, nodeId), blob = a.node.blob;
    const x = blob && Object.entries(l?.huellas ?? {}).find(([, h]) => h.blobs.includes(blob)); return x ? { huella: x[0], version: x[1].version } : null;
  }
  /** Los bytes de una versión por su huella, comprobados. `null`: de ese archivo no hay ninguna así. */
  async bytesDeHuella(who: string, nodeId: string, huella: string, tenantId: string, de?: string): Promise<Buffer | null> {
    const a = await this.options.drive.open(who, nodeId, de), l = await this.link(a.owner, nodeId), h = l && Object.hasOwn(l.huellas ?? {}, huella) ? l.huellas![huella] : undefined; if (!l || !h) return null;
    const red = await this.sesion(tenantId), bytes = await red.baja(l.assetId, h.version).catch((error: unknown) => { throw damaskAppError(error); });
    if (createHash("sha256").update(bytes).digest("hex") !== huella) throw new AppError("Esa versión no coincide con lo que se guardó", 502);
    return bytes;
  }
}
