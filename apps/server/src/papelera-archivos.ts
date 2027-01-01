// La papelera de la mediateca y de los archivos de la empresa: tirar, recuperar y borrar para siempre.
//
// PAPELERA_ARCHIVOS_V1 - lo tirado sale de «files», así que nadie lo encuentra: ni las pantallas, ni el chat, ni un agente.
// Lo que se leyó de él se cierra a la memoria (permisos.ts) y se abre otra vez al recuperarlo. Solo lo hace su dueño.
import { Hono } from "hono";
import { z } from "zod";
import type { Artifact } from "../../../packages/domain/src/index.ts";
import type { Store } from "./db.ts";
import type { TenantScopedStore } from "./db-tenant.ts";
import type { PolicyContext } from "./engine/authz/pdp.ts";
import type { RagService } from "./engine/rag.ts";
import { AppError } from "./errors.ts";
import { FICHAS } from "./espacio/ficha-archivo.ts";
import { partition, TIRADOS } from "./espacio/permisos.ts";
import type { Files } from "./files.ts";
import { MEDIA_KIND, type MediaItem } from "./media-routes.ts";
import { currentTenantScope } from "./tenant-scope.ts";

interface Tirado { id: string; file: Artifact; medio: MediaItem | null; at: string }
export interface PapeleraDeps {
  db: Store | TenantScopedStore;
  files: Pick<Files, "erase">;
  rag: Pick<RagService, "source" | "removeSource" | "revisaCierres">;
}
export class PapeleraArchivos {
  constructor(private readonly d: PapeleraDeps) {}
  async lista(owner: string) {
    return (await this.d.db.list<Tirado>(owner, TIRADOS, { limit: 5000 })).sort((a, b) => b.at.localeCompare(a.at))
      .map((t) => ({ id: t.id, nombre: t.medio?.title ?? t.file.name, mimeType: t.file.mimeType, size: t.file.size, at: t.at }));
  }
  async tira(owner: string, id: string): Promise<void> {
    const { db, rag } = this.d;
    await db.transaction(async () => {
      const file = await db.get<Artifact>(owner, "files", id);
      if (!file) { if (await db.get(owner, TIRADOS, id)) return; throw new AppError("Ese archivo ya no está", 404); }
      await db.put(owner, TIRADOS, { id, file, medio: await db.get<MediaItem>(owner, MEDIA_KIND, id), at: new Date().toISOString() } satisfies Tirado);
      await db.remove(owner, "files", id); await db.remove(owner, MEDIA_KIND, id);
    });
    // Lo leído antes de que hubiera registro se citaría sin él: se quita, y al recuperarlo se vuelve a leer.
    if (!await rag.source(owner, id)) await rag.removeSource(owner, id);
    await rag.revisaCierres(owner);
  }
  async recupera(owner: string, id: string): Promise<void> {
    const { db, rag } = this.d;
    await db.transaction(async () => {
      const t = await db.get<Tirado>(owner, TIRADOS, id);
      if (!t) { if (await db.get(owner, "files", id)) return; throw new AppError("Eso ya no está en la papelera", 404); }
      await db.put(owner, "files", t.file); if (t.medio) await db.put(owner, MEDIA_KIND, t.medio);
      await db.remove(owner, TIRADOS, id);
    });
    await rag.revisaCierres(owner);
  }
  private async suelta(owner: string, id: string, tenantId: string): Promise<void> {
    const { db, rag, files } = this.d;
    await rag.removeSource(owner, id); await rag.removeSource(owner, `ficha:${id}`);
    await db.remove(partition(owner), FICHAS, `empresa:${id}`);
    await files.erase(owner, id, tenantId);
    await db.remove(owner, TIRADOS, id);
  }
  /** La marca se quita al final: si algo falla a medias, sigue en la papelera y se puede repetir. */
  async borra(owner: string, id: string, tenantId: string): Promise<void> {
    if (!await this.d.db.get(owner, TIRADOS, id)) throw new AppError("Eso ya no está en la papelera", 404);
    await this.suelta(owner, id, tenantId);
  }
  /** Vacía la papelera de esta persona: borra para siempre todo lo que hay en ella. Si falla a medias, lo que queda sigue en la papelera. */
  async vacia(owner: string, tenantId: string): Promise<{ borrados: number }> {
    const tirados = await this.d.db.list<Tirado>(owner, TIRADOS, { limit: 5000 });
    let borrados = 0;
    for (const t of tirados) { if (!await this.d.db.get(owner, TIRADOS, t.id)) continue; await this.suelta(owner, t.id, tenantId); borrados++; }
    return { borrados };
  }
}

export function papeleraRoutes(papelera: PapeleraArchivos) {
  const app = new Hono<{ Variables: { owner: string; ctx?: PolicyContext } }>();
  // Solo una persona, en su empresa y con lo suyo.
  app.use("*", async (c, next) => {
    const ctx = c.get("ctx"), owner = c.get("owner"), scope = currentTenantScope();
    if (!ctx || ctx.actor.kind !== "human" || ctx.actor.id !== owner || scope?.tenantId !== ctx.tenantId || scope.actorId !== owner) throw new AppError("No puedes tocar estos archivos", 403);
    c.header("Cache-Control", "no-store"); await next();
  });
  const id = (raw: string) => z.string().uuid().parse(raw);
  app.get("/", async (c) => c.json({ items: await papelera.lista(c.get("owner")) }));
  app.put("/:id", async (c) => { await papelera.tira(c.get("owner"), id(c.req.param("id"))); return c.json({ ok: true }); });
  app.post("/:id/recuperar", async (c) => { await papelera.recupera(c.get("owner"), id(c.req.param("id"))); return c.json({ ok: true }); });
  app.delete("/", async (c) => c.json(await papelera.vacia(c.get("owner"), c.get("ctx")!.tenantId)));
  app.delete("/:id", async (c) => { await papelera.borra(c.get("owner"), id(c.req.param("id")), c.get("ctx")!.tenantId); return c.json({ ok: true }); });
  return app;
}
