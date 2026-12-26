// ESPACIO_V1 - Drive, muro y cuenta de ejemplo, solo en memoria. En una empresa real no aparecen.
import type { DocOpen, DriveItem, Profile, WallPost } from "../api/espacio";

const uuid = () => crypto.randomUUID(), now = () => new Date().toISOString(), GB = 1024 ** 3;
const item = (kind: DriveItem["kind"], name: string, more: Partial<DriveItem> = {}): DriveItem => ({ id: uuid(), kind, name, parent: null, mime: "", size: 0, starred: false, trashedAt: null, createdAt: now(), updatedAt: now(), mio: true, editar: true, share: { quien: "nadie", personas: [], editar: false }, ...more });
const text = (t: string) => ({ type: "paragraph", content: [{ type: "text", text: t }] });
type Saved = Pick<DocOpen, "doc" | "versionDoc" | "comentarios" | "autor">;
let nodes: DriveItem[] | null = null, posts: WallPost[] = [], docs = new Map<string, Saved>();
const me = { id: "demo-yo", nombre: "Persona de ejemplo", titular: "Dirección", foto: null };
let profile: Profile = { ...me, sobre: "Este perfil es de ejemplo.", telefono: "", ciudad: "Madrid", web: "", portada: null, direccion: "ejemplo@agntia-demo.example", mio: true };
function seed(): DriveItem[] {
  const folder = item("carpeta", "Clientes"), doc = item("documento", "Propuesta para Clínica Ruiz", { parent: folder.id, starred: true });
  docs = new Map([[doc.id, { doc: { type: "doc", content: [{ type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Propuesta" }] }, text("Una web nueva y dos campañas al mes.")] }, versionDoc: 1, comentarios: [], autor: me.nombre }]]);
  posts = [{ id: uuid(), autor: { id: "demo-eva", nombre: "Eva de ejemplo", titular: "Diseño", foto: null }, texto: "Ya está lista la web de la clínica.", foto: null, at: now(), gusta: 2, meGusta: false, mio: false, comentarios: [] }];
  return [folder, doc, item("archivo", "Factura marzo.pdf", { mime: "application/pdf", size: 84_000 }), item("archivo", "Logo.png", { mime: "image/png", size: 320_000 })];
}
const no = (what: string): never => { throw new Error(`En la demo no se puede ${what}. En tu cuenta sí.`); };
export function demoSpace(method: string, url: URL, body: Record<string, unknown>): unknown {
  nodes ??= seed();
  const all = nodes, parts = url.pathname.split("/").slice(2), [area, id = "", rest = ""] = parts, q = url.searchParams;
  if (area === "cuenta") return method === "GET" && !id ? { dominio: "agntia-demo.example", direccion: profile.direccion, nombre: me.nombre, lista: true, reciente: true, sesiones: 1, dirige: false } : no("cambiar la cuenta");
  if (area === "perfil") {
    if (!id) { if (method === "PATCH") profile = { ...profile, ...body }; return profile; }
    if (id === "personas") return { yo: me.id, items: [me, ...new Map(posts.map((p) => [p.autor.id, p.autor])).values()].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i) };
    if (id !== "muro") return id === me.id ? profile : { ...profile, ...posts.find((p) => p.autor.id === id)?.autor, sobre: "", direccion: null, mio: false };
    if (!rest) { if (method === "GET") return { items: posts.filter((p) => !q.get("de") || p.autor.id === q.get("de")), siguiente: null }; const p: WallPost = { id: String(body.id), autor: me, texto: String(body.texto ?? ""), foto: typeof body.foto === "string" ? body.foto : null, at: now(), gusta: 0, meGusta: false, mio: true, comentarios: [] }; posts = [p, ...posts]; return p; }
    if (rest === "pedir") return no("usar la IA aquí");
    const p = posts.find((x) => x.id === rest); if (!p) throw new Error("Esa publicación ya no está");
    if (method === "DELETE" && parts.length === 3) { posts = posts.filter((x) => x !== p); return { ok: true }; }
    if (method === "PUT") { const on = body.gusta === true; if (on !== p.meGusta) { p.gusta += on ? 1 : -1; p.meGusta = on; } } else if (method === "POST") p.comentarios.push({ id: uuid(), autor: me, texto: String(body.texto), at: now(), mio: true }); else p.comentarios = p.comentarios.filter((c) => c.id !== parts[4]);
    return p;
  }
  const hidden = (n: DriveItem): boolean => Boolean(n.trashedAt) || Boolean(n.parent && all.some((x) => x.id === n.parent && hidden(x))), add = (n: DriveItem) => { nodes = [...all, n]; return n; }, parent = typeof body.carpeta === "string" ? body.carpeta : null;
  if (!id) {
    const view = q.get("vista") ?? "carpeta", at = q.get("carpeta"), find = q.get("buscar")?.toLowerCase(), path: { id: string; name: string }[] = [];
    for (let f = all.find((n) => n.id === at); f; f = all.find((n) => n.id === f!.parent)) path.unshift({ id: f.id, name: f.name });
    const items = find ? all.filter((n) => !hidden(n) && n.name.toLowerCase().includes(find)) : view === "papelera" ? all.filter((n) => n.trashedAt) : view === "compartidos" ? [] : view === "recientes" ? all.filter((n) => n.kind !== "carpeta" && !hidden(n)) : view === "documentos" ? all.filter((n) => n.kind === "documento" && !hidden(n)) : view === "pdf" ? all.filter((n) => n.mime === "application/pdf" && !hidden(n)) : view === "destacados" ? all.filter((n) => n.starred && !hidden(n)) : all.filter((n) => n.parent === at && !n.trashedAt);
    return { camino: find ? [] : path, items, espacio: { usado: all.reduce((s, n) => s + n.size, 0), total: 5 * GB } };
  }
  if (id === "carpetas") return add(item("carpeta", String(body.nombre), { parent }));
  if (id === "documentos") { const n = add(item("documento", String(body.nombre), { parent })); docs.set(n.id, { doc: { type: "doc", content: [{ type: "paragraph" }] }, versionDoc: 1, comentarios: [], autor: me.nombre }); return n; }
  if (id === "deshacer") { for (const p of body.pasos as { id: string; cambio: Partial<DriveItem> & { papelera?: boolean } }[]) { const n = all.find((x) => x.id === p.id); if (n) { const { papelera, ...c } = p.cambio; Object.assign(n, c, papelera === undefined ? {} : { trashedAt: papelera ? now() : null }); } } return { ok: true, fallos: 0 }; }
  if (id === "papelera") { const gone = all.filter((n) => hidden(n)); nodes = all.filter((n) => !gone.includes(n)); return { borrados: gone.length }; }
  if (id === "subidas") return no("subir archivos");
  if (id === "pedir" || id === "ordenar") return no("usar la IA aquí");
  if (id === "pdf") return no("unir PDF");
  const n = all.find((x) => x.id === id); if (!n) throw new Error("Este archivo ya no está");
  if (rest === "documento" && !parts[3]) { const d = docs.get(id)!; if (method === "PUT") { d.doc = body.doc as Saved["doc"]; d.versionDoc++; n.updatedAt = now(); return { versionDoc: d.versionDoc }; } return { ...n, ...d }; }
  if (rest === "documento" && parts[3] === "version") { const d = docs.get(id)!; return { versionDoc: d.versionDoc, autor: d.autor, comentarios: d.comentarios }; }
  if (rest === "documento" && parts[3] === "versiones") return { items: [] };
  if (rest === "documento" && parts[3] === "comentarios") { const d = docs.get(id)!; d.comentarios = method === "POST" ? [...d.comentarios, { id: uuid(), who: me.id, name: me.nombre, quote: String(body.cita ?? ""), text: String(body.texto), at: now(), done: false }] : d.comentarios.map((c) => c.id === parts[4] ? { ...c, done: body.hecho === true } : c); return { comentarios: d.comentarios }; }
  if (rest === "compartir") { n.share = body as unknown as NonNullable<DriveItem["share"]>; return n; }
  if (rest) return no("hacer esto");
  if (method === "DELETE") { nodes = all.filter((x) => x !== n); return { borrados: 1 }; }
  if (method === "PATCH") Object.assign(n, body.nombre === undefined ? {} : { name: body.nombre }, body.carpeta === undefined ? {} : { parent: body.carpeta }, body.destacado === undefined ? {} : { starred: body.destacado }, body.papelera === undefined ? {} : { trashedAt: body.papelera ? now() : null });
  return n;
}
