// DAMASK_DRIVE_V2 - cómo habla Drive con Damask: dar de alta, guardar una versión, bajarla, su miniatura y borrar.
//
// Va aparte del paquete C8 porque borrar y mover archivos de hasta 100 MB no son herramientas para un agente: solo las
// usa Drive, después de comprobar los permisos de la persona. Usa el mismo vínculo por empresa y los mismos códigos de error.
import { normalizePorts, type DamaskHostPorts } from "../engine/capabilities/damask-package.ts";

/** Lo que Damask admite por archivo; por encima corta la conexión sin explicar nada. */
export const DAMASK_MAX_BYTES = 100 * 1024 * 1024;
const MAX_MINI = 8 * 1024 * 1024, ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const ruta = (id: string) => { if (!ID.test(id)) throw Error("DAMASK_INVALID_INPUT"); return encodeURIComponent(id); };
type Raw = Record<string, unknown>;
const objeto = (v: unknown): v is Raw => v !== null && typeof v === "object" && !Array.isArray(v);
const idDe = (v: unknown): string => { if (!objeto(v) || typeof v.id !== "string" || !ID.test(v.id)) throw Error("DAMASK_RESPONSE_INVALID"); return v.id; };

export class DamaskCliente {
  private readonly puerto: ReturnType<typeof normalizePorts>;
  constructor(ports: DamaskHostPorts) { this.puerto = normalizePorts(ports); }

  /** Una sesión por trabajo: comprueba una vez que la llave es de ese espacio y de ese usuario. */
  async abre(tenantId: string, escribe: boolean) {
    const { origin, bindings, fetchImpl } = this.puerto, vinculo = bindings.get(tenantId);
    if (!vinculo) throw Error("DAMASK_WORKSPACE_BINDING_REQUIRED");
    if (escribe && vinculo.role !== "editor") throw Error("DAMASK_WRITE_ROLE_REQUIRED");
    const pide = async (path: string, init: RequestInit = {}, ms = 20_000): Promise<Response> => {
      const r = await fetchImpl(new URL(path, origin), { ...init, redirect: "error", signal: AbortSignal.timeout(ms), headers: { Authorization: `Bearer ${vinculo.token}`, ...(init.headers ?? {}) } });
      if (!r.ok) { await r.body?.cancel().catch(() => undefined); throw Error(`DAMASK_HTTP_${r.status}`); }
      return r;
    };
    const json = async (r: Response): Promise<unknown> => { try { return await r.json(); } catch { throw Error("DAMASK_RESPONSE_INVALID"); } };
    const me = await json(await pide("/api/v1/workspace/me"));
    if (!objeto(me) || !objeto(me.workspace) || me.workspace.id !== vinculo.workspaceId || !objeto(me.user) || me.user.id !== vinculo.serviceUserId) throw Error("DAMASK_CREDENTIAL_SCOPE_DENIED");
    const suyo = (v: unknown): Raw => { if (!objeto(v) || (v.workspace_id !== undefined && v.workspace_id !== vinculo.workspaceId)) throw Error("DAMASK_RESPONSE_SCOPE_DENIED"); idDe(v); return v; };
    const formulario = (nombre: string, bytes: Blob, comentario: string) => { const f = new FormData(); f.append("file", bytes, nombre); f.append("comment", comentario.slice(0, 500)); return f; };
    /** Entero en memoria, sin pasar del tope aunque el servidor diga otra cosa. */
    const lee = async (r: Response, max: number) => { if (Number(r.headers.get("content-length") ?? 0) > max) { await r.body?.cancel(); throw Error("DAMASK_INPUT_TOO_LARGE"); } const b = Buffer.from(await r.arrayBuffer()); if (!b.length || b.length > max) throw Error("DAMASK_RESPONSE_INVALID"); return b; };
    const LARGO = 10 * 60_000;
    return {
      /** El archivo que ya se dio de alta con ese nombre exacto: evita darlo de alta dos veces si se cortó la respuesta. */
      async busca(nombre: string): Promise<string | null> {
        const r = await json(await pide(`/api/v1/assets?${new URLSearchParams({ q: nombre.replace(/\.[^.]*$/, ""), limit: "50" })}`));
        if (!objeto(r) || !Array.isArray(r.assets)) throw Error("DAMASK_RESPONSE_INVALID");
        const v = r.assets.find((a) => objeto(a) && a.original_filename === nombre); return v ? idDe(suyo(v)) : null;
      },
      async alta(nombre: string, bytes: Blob, comentario: string): Promise<string> { const r = await json(await pide("/api/v1/assets", { method: "POST", body: formulario(nombre, bytes, comentario) }, LARGO)); return idDe(suyo(objeto(r) && r.asset !== undefined ? r.asset : r)); },
      /** El id de la versión nueva, o `null` si esos bytes ya eran los últimos que tenía. */
      async version(activo: string, nombre: string, bytes: Blob, comentario: string): Promise<string | null> {
        try { const r = await json(await pide(`/api/v1/assets/${ruta(activo)}/versions`, { method: "POST", body: formulario(nombre, bytes, comentario) }, LARGO)); return idDe(objeto(r) ? r.version : null); }
        catch (error) { if ((error as Error).message === "DAMASK_HTTP_409") return null; throw error; }
      },
      async baja(activo: string, version: string): Promise<Buffer> { return lee(await pide(`/api/v1/assets/${ruta(activo)}/versions/${ruta(version)}/file`, {}, LARGO), DAMASK_MAX_BYTES); },
      /** `null` si todavía no está hecha. La de un vídeo es un vídeo corto. */
      async miniatura(activo: string, version?: string): Promise<{ tipo: string; bytes: Buffer } | null> {
        const r = await pide(`/api/v1/assets/${ruta(activo)}${version ? `/versions/${ruta(version)}` : ""}/thumb`).catch((e: Error) => { if (e.message === "DAMASK_HTTP_404") return null; throw e; });
        if (!r) return null;
        const tipo = (r.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
        if (!/^(?:image\/(?:jpeg|png|webp)|video\/mp4)$/.test(tipo)) { await r.body?.cancel(); return null; }
        return { tipo, bytes: await lee(r, MAX_MINI) };
      },
      async restaura(activo: string, version: string): Promise<void> { await pide(`/api/v1/assets/${ruta(activo)}/versions/${ruta(version)}/restore`, { method: "POST" }).then((r) => r.body?.cancel(), (e: Error) => { if (e.message !== "DAMASK_HTTP_409") throw e; }); },
      /** Para siempre, con todas sus versiones. Si ya no está, vale. */
      async borra(activo: string): Promise<void> { await pide(`/api/v1/assets/${ruta(activo)}`, { method: "DELETE" }).then((r) => r.body?.cancel(), (e: Error) => { if (e.message !== "DAMASK_HTTP_404") throw e; }); },
    };
  }
}
export type SesionDamask = Awaited<ReturnType<DamaskCliente["abre"]>>;
