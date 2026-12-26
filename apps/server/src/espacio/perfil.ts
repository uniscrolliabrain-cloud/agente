// PERFIL_V1 - la página de cada persona y lo que publica para su equipo. Solo se ve dentro de la empresa.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { Store } from "../db.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";

const COMPANY = "perfiles", PROFILES = "profiles", POSTS = "profile-posts", IMAGES = "profile-images";
const line = (max: number) => z.string().trim().max(max).refine((v) => !/[\r\n]/.test(v), "No admite saltos de línea");
const image = z.string().max(1_100_000, "La foto pesa demasiado").regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "La foto no es válida");
export const profileEdit = z.strictObject({ titular: line(120).optional(), sobre: z.string().trim().max(3000).optional(), telefono: line(40).optional(), ciudad: line(80).optional(), web: z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(300)]).optional(), foto: image.nullable().optional(), portada: image.nullable().optional() });
export const postInput = z.strictObject({ id: z.uuid(), texto: z.string().trim().max(5000).default(""), foto: image.optional() }).refine((p) => p.texto || p.foto, "Escribe algo o añade una foto");
export interface Profile { id: string; titular: string; sobre: string; telefono: string; ciudad: string; web: string; foto: string | null; portada: string | null }
export interface Post { id: string; author: string; texto: string; foto: string | null; at: string; likes: string[]; comments: { id: string; author: string; texto: string; at: string }[]; version: number }
interface Image { id: string; owner: string; data: string }
const EMPTY = { titular: "", sobre: "", telefono: "", ciudad: "", web: "", foto: null, portada: null };

export class Profiles {
  constructor(private readonly db: Store | TenantScopedStore, private readonly people: { owner: (id: string) => Promise<boolean> }) {}
  async get(id: string): Promise<Profile> { return { ...EMPTY, ...await this.db.get<Profile>(COMPANY, PROFILES, id), id }; }
  private async keep(owner: string, data: string): Promise<string> { const id = randomUUID(); await this.db.put<Image>(COMPANY, IMAGES, { id, owner, data }); return id; }
  private drop(id: string | null) { return id ? this.db.remove(COMPANY, IMAGES, id) : undefined; }
  async edit(me: string, raw: unknown): Promise<Profile> {
    const { foto, portada, ...text } = profileEdit.parse(raw), old = await this.get(me), next: Profile = { ...old, ...Object.fromEntries(Object.entries(text).filter(([, v]) => v !== undefined)) };
    if (foto !== undefined) next.foto = foto ? await this.keep(me, foto) : null;
    if (portada !== undefined) next.portada = portada ? await this.keep(me, portada) : null;
    await this.db.put(COMPANY, PROFILES, next);
    if (next.foto !== old.foto) await this.drop(old.foto);
    if (next.portada !== old.portada) await this.drop(old.portada);
    return next;
  }
  async image(id: string): Promise<{ type: string; bytes: Buffer }> {
    const i = await this.db.get<Image>(COMPANY, IMAGES, id), m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(i?.data ?? "");
    if (!m) throw new AppError("Esa foto ya no está", 404);
    return { type: m[1]!, bytes: Buffer.from(m[2]!, "base64") };
  }
  async posts(author?: string, before?: string): Promise<{ items: Post[]; next: string | null }> {
    const all = (await this.db.list<Post>(COMPANY, POSTS, { limit: 5000 })).filter((p) => (!author || p.author === author) && (!before || p.at < before)).sort((a, b) => b.at.localeCompare(a.at));
    return { items: all.slice(0, 20), next: all.length > 20 ? all[19]!.at : null };
  }
  async publish(me: string, raw: unknown): Promise<Post> {
    const input = postInput.parse(raw), old = await this.db.get<Post>(COMPANY, POSTS, input.id);
    if (old) { if (old.author !== me) throw new AppError("No se pudo publicar", 409); return old; }
    return this.db.put<Post>(COMPANY, POSTS, { id: input.id, author: me, texto: input.texto, foto: input.foto ? await this.keep(me, input.foto) : null, at: new Date().toISOString(), likes: [], comments: [], version: 1 });
  }
  private async change(id: string, edit: (p: Post) => Partial<Post>): Promise<Post> {
    for (let i = 0; i < 5; i++) {
      const p = await this.db.get<Post>(COMPANY, POSTS, id); if (!p) throw new AppError("Esa publicación ya no está", 404);
      const saved = await this.db.compareAndSwap<Post>(COMPANY, POSTS, id, { version: p.version }, { ...edit(p), version: p.version + 1 }); if (saved) return saved;
    }
    throw new AppError("No se pudo guardar. Prueba otra vez.", 409);
  }
  like(me: string, id: string, on: boolean) { return this.change(id, (p) => ({ likes: on ? [...new Set([...p.likes, me])] : p.likes.filter((x) => x !== me) })); }
  comment(me: string, id: string, texto: string) { return this.change(id, (p) => { if (p.comments.length >= 300) throw new AppError("Hay demasiados comentarios", 409); return { comments: [...p.comments, { id: randomUUID(), author: me, texto, at: new Date().toISOString() }] }; }); }
  async uncomment(me: string, id: string, comment: string) { const boss = await this.people.owner(me); return this.change(id, (p) => { const c = p.comments.find((x) => x.id === comment); if (c && c.author !== me && p.author !== me && !boss) throw new AppError("Ese comentario no es tuyo", 403); return { comments: p.comments.filter((x) => x.id !== comment) }; }); }
  async remove(me: string, id: string) { const p = await this.db.get<Post>(COMPANY, POSTS, id); if (!p) return; if (p.author !== me && !await this.people.owner(me)) throw new AppError("Esa publicación no es tuya", 403); await this.db.remove(COMPANY, POSTS, id); await this.drop(p.foto); }
}
