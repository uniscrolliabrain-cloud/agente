// CORREO_V1 - buzones, conversaciones, borradores y envío. Todo pasa por aquí: rutas, agentes y entrada.
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { z } from "zod";
import type { EmailMessage } from "../../../../packages/integrations/src/resend.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import { backgroundFailure } from "../log.ts";
import { runInTenantScope } from "../tenant-scope.ts";
import { ZONA_CASA } from "../zona.ts";
import type { Professional } from "../engine/agents/personas/professional-brief.ts";
import { fresh, parseMail, splitOf } from "./parse.ts";
import { AGENT_LOCAL, COMPANY, KINDS, agentName, canRead, canSend, partition,
  type Author, type Box, type Draft, type MailFile, type Message, type Outgoing, type Person, type Split, type Thread, type Viewer,
  bulkSchema, editBoxSchema, editDraftSchema, folder, newBoxSchema, newDraftSchema, sendSchema, templateSchema } from "./types.ts";

export const UNDO_MS = 10_000;
const MAX_THREADS = 2000, MAX_FILE = 10 * 1024 * 1024, MAX_OUT = 20 * 1024 * 1024, STUCK_MS = 120_000, MAX_TRIES = 5;
const sha = (v: string | Uint8Array) => createHash("sha256").update(v).digest("hex");
const uuidOf = (v: string) => { const h = sha(v); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const fold = (v: string) => v.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const re = (subject: string) => (/^\s*re\s*:/i.test(subject) ? subject : `Re: ${subject}`.trim());
const display = (p: Person) => p.name || p.email;
const isPast = (at: string | null, now: number) => at !== null && Date.parse(at) <= now;

export interface MailOptions {
  db: TenantScopedStore; tenantId: string; domain: string; dataDir: string;
  /** Proveedor de salida. Sin él se puede leer y preparar, nunca enviar. */
  send?: (message: EmailMessage) => Promise<{ id: string }>;
  isOwner: (userId: string) => Promise<boolean>; isMember: (userId: string) => Promise<boolean>; nameOf: (userId: string) => Promise<string>;
  now?: () => number;
  /** CORREO_EN_EL_DIARIO_V1 - lo que acaba de pasar, ya guardado. Sin asunto, direcciones ni texto: quien puede leerlo lo abre. */
  happened?: (what: MailNews, box: Box) => Promise<void>;
}
export interface MailNews { what: "recibido" | "enviado" | "no_salio"; messageId: string; threadId: string; important: boolean }
export interface ThreadItem extends Omit<Thread, "refs" | "messages"> { box: string; aviso: "pospuesto" | "sin_respuesta" | null }

export class MailService {
  constructor(readonly options: MailOptions) {}
  /** El correo ya está guardado o fuera: si el aviso falla, no se deshace nada. */
  private async tell(boxId: string, news: MailNews) {
    const box = this.options.happened && await this.db.get<Box>(COMPANY, KINDS.box, boxId);
    if (box) await this.options.happened!(news, box).catch((error: unknown) => backgroundFailure("correo.aviso", error));
  }
  private get db() { return this.options.db; }
  private now() { return (this.options.now ?? Date.now)(); }
  private iso(at = this.now()) { return new Date(at).toISOString(); }

  async viewer(userId: string): Promise<Viewer> { return { userId, owner: await this.options.isOwner(userId) }; }
  private boxes() { return this.db.list<Box>(COMPANY, KINDS.box, { limit: 500 }); }
  async readable(who: Viewer): Promise<Box[]> { return (await this.boxes()).filter((b) => canRead(b, who)).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)); }
  /** El mismo «no existe» para un buzón inexistente y para uno ajeno. */
  async open(who: Viewer, id: string, need: "leer" | "enviar" = "leer"): Promise<Box> {
    const box = await this.db.get<Box>(COMPANY, KINDS.box, id);
    if (!box || !canRead(box, who)) throw new AppError("Ese buzón no existe o no tienes acceso", 404);
    if (need === "enviar" && !canSend(box, who)) throw new AppError(box.active ? "Solo quien dirige la empresa puede enviar en nombre de un agente" : "Este buzón está desactivado", 403);
    return box;
  }
  private owned(who: Viewer) { if (!who.owner) throw new AppError("Solo quien dirige la empresa puede gestionar los buzones", 403); }

  // ---------------------------------------------------------------- buzones
  async createBox(who: Viewer, input: z.output<typeof newBoxSchema>): Promise<Box> {
    this.owned(who);
    if ((input.kind === "agente") !== Boolean(input.agent)) throw new AppError("Elige qué agente usará esta dirección", 422);
    if (input.kind === "persona" && input.members.length !== 1) throw new AppError("Un buzón personal es de una sola persona", 422);
    await this.checkMembers(input.members);
    const id = `${input.direccion}@${this.options.domain}`, now = this.iso();
    const saved = await this.db.insertIfAbsent<Box>(COMPANY, KINDS.box, { id, name: input.name, kind: input.kind, ...(input.agent ? { agent: input.agent } : {}), members: [...new Set(input.members)], signature: "", active: true, version: 1, createdAt: now, updatedAt: now });
    if (!saved) throw new AppError("Esa dirección ya existe", 409);
    return saved;
  }
  private async checkMembers(ids: string[]) { for (const id of ids) if (!await this.options.isMember(id)) throw new AppError("Esa persona no está en tu empresa", 422); }
  async editBox(who: Viewer, id: string, input: z.output<typeof editBoxSchema>): Promise<Box> {
    const box = await this.open(who, id), { version, ...change } = input;
    // Cada persona cuida su firma y su nombre; el acceso y el alta son de quien dirige.
    if (change.members !== undefined || change.active !== undefined || box.kind !== "persona") this.owned(who);
    if (change.members) { await this.checkMembers(change.members); if (box.kind === "persona" && change.members.length !== 1) throw new AppError("Un buzón personal es de una sola persona", 422); }
    return this.must(await this.db.compareAndSwap<Box>(COMPANY, KINDS.box, id, { version }, { ...change, version: version + 1, updatedAt: this.iso() }));
  }
  /** Direcciones iniciales: la de quien dirige, una compartida y una por agente. Repetirlo no cambia lo existente. */
  async prepare(who: Viewer, mine: string): Promise<{ created: string[] }> {
    this.owned(who);
    const wanted: z.output<typeof newBoxSchema>[] = [
      { direccion: mine, name: await this.options.nameOf(who.userId), kind: "persona", members: [who.userId] },
      { direccion: "hola", name: "Hola", kind: "compartida", members: [who.userId] },
      ...(Object.entries(AGENT_LOCAL) as [Professional, string][]).map(([agent, direccion]) => ({ direccion, name: agentName(agent), kind: "agente" as const, agent, members: [] })),
    ];
    const created: string[] = [];
    for (const box of wanted) if (!await this.db.get(COMPANY, KINDS.box, `${box.direccion}@${this.options.domain}`)) created.push((await this.createBox(who, box)).id);
    return { created };
  }
  private must<T>(value: T | null): T { if (!value) throw new AppError("Esto ha cambiado en otro sitio. Vuelve a abrirlo.", 409); return value; }

  // ---------------------------------------------------------------- preferencias y plantillas
  async assistantOf(userId: string): Promise<Professional | null> { return (await this.db.get<{ id: string; assistant: Professional | null }>(COMPANY, KINDS.prefs, sha(userId)))?.assistant ?? null; }
  async setAssistant(userId: string, assistant: Professional | null) { await this.db.put(COMPANY, KINDS.prefs, { id: sha(userId), assistant }); return { assistant }; }
  async templates(who: Viewer) {
    const all = await this.db.list<{ id: string; owner: string | null; name: string; subject: string; text: string }>(COMPANY, KINDS.template, { limit: 500 });
    return all.filter((t) => t.owner === null || t.owner === who.userId).map(({ owner, ...t }) => ({ ...t, compartida: owner === null })).sort((a, b) => a.name.localeCompare(b.name, "es"));
  }
  async saveTemplate(who: Viewer, input: z.output<typeof templateSchema>) {
    const { compartida, ...value } = input, old = await this.db.get<{ owner: string | null }>(COMPANY, KINDS.template, input.id);
    if ((compartida || old?.owner === null) && !who.owner) throw new AppError("Solo quien dirige la empresa cambia las plantillas compartidas", 403);
    if (old && old.owner !== null && old.owner !== who.userId) throw new AppError("Esa plantilla no existe", 404);
    await this.db.put(COMPANY, KINDS.template, { ...value, owner: compartida ? null : who.userId });
    return input;
  }
  async removeTemplate(who: Viewer, id: string) {
    const old = await this.db.get<{ owner: string | null }>(COMPANY, KINDS.template, id);
    if (!old || (old.owner !== who.userId && !(old.owner === null && who.owner))) throw new AppError("Esa plantilla no existe", 404);
    await this.db.remove(COMPANY, KINDS.template, id);
  }

  // ---------------------------------------------------------------- lectura
  private threads(box: string) { return this.db.list<Thread>(partition(box), KINDS.thread, { limit: MAX_THREADS }); }
  private notice(t: Thread, now: number): ThreadItem["aviso"] { return isPast(t.snoozeUntil, now) ? "pospuesto" : isPast(t.followUpAt, now) ? "sin_respuesta" : null; }
  private inFolder(t: Thread, name: z.output<typeof folder>, now: number): boolean {
    const asleep = t.snoozeUntil !== null && !isPast(t.snoozeUntil, now), back = this.notice(t, now) !== null, live = t.place === "recibidos" || t.place === "archivo";
    switch (name) {
      case "recibidos": return live && !asleep && (t.place === "recibidos" || back);
      case "archivo": return t.place === "archivo" && !asleep && !back;
      case "pospuestos": return live && asleep;
      case "destacados": return live && t.starred;
      case "enviados": return t.place !== "papelera" && t.lastOutAt !== null;
      case "todo": return live;
      default: return t.place === name;
    }
  }
  private item(box: string, t: Thread, now: number): ThreadItem { const { refs: _r, messages: _m, ...rest } = t; return { ...rest, box, aviso: this.notice(t, now) }; }

  async overview(who: Viewer) {
    const now = this.now();
    const boxes = await Promise.all((await this.readable(who)).map(async (box) => {
      const [threads, drafts] = await Promise.all([this.threads(box.id), this.db.list<Draft>(partition(box.id), KINDS.draft, { limit: 500 })]);
      const inbox = threads.filter((t) => this.inFolder(t, "recibidos", now));
      const of = (...states: Draft["state"][]) => drafts.filter((d) => states.includes(d.state)).length;
      return { ...box, canSend: canSend(box, who), counts: { sinLeer: inbox.filter((t) => t.unread).length, importantes: inbox.filter((t) => t.unread && t.split === "importante").length,
        porAprobar: of("por_aprobar"), borradores: of("borrador", "error"), programados: of("programado", "enviando") } };
    }));
    return { domain: this.options.domain, owner: who.owner, canDeliver: Boolean(this.options.send), assistant: await this.assistantOf(who.userId), undoSeconds: UNDO_MS / 1000, boxes };
  }

  async list(who: Viewer, q: { box?: string; folder: z.output<typeof folder>; split?: Split; search?: string; cursor?: string; limit: number }) {
    const boxes = q.box ? [await this.open(who, q.box)] : await this.readable(who), now = this.now();
    const words = fold(q.search ?? "").split(/\s+/).filter(Boolean).slice(0, 8);
    const at = (t: ThreadItem) => (q.folder === "enviados" ? t.lastOutAt! : t.aviso === "pospuesto" ? t.snoozeUntil! : t.aviso === "sin_respuesta" ? t.followUpAt! : t.lastAt);
    const found: ThreadItem[] = [];
    for (const box of boxes) {
      const inside = (await this.threads(box.id)).filter((t) => this.inFolder(t, q.folder, now) && (!q.split || t.split === q.split));
      const texts = words.length ? new Map((await this.db.list<{ id: string; text: string }>(partition(box.id), KINDS.text, { limit: MAX_THREADS })).map((t) => [t.id, t.text])) : null;
      for (const t of inside) {
        if (texts) {
          const hay = fold([t.subject, ...t.people.flatMap((p) => [p.name, p.email])].join(" ")) + " " + (texts.get(t.id) ?? "");
          if (!words.every((w) => hay.includes(w))) continue;
        }
        found.push(this.item(box.id, t, now));
      }
    }
    const key = (t: ThreadItem) => `${at(t)}|${t.id}`;
    found.sort((a, b) => key(b).localeCompare(key(a)));
    const rest = q.cursor ? found.filter((t) => key(t) < q.cursor!) : found, items = rest.slice(0, q.limit);
    return { items, next: rest.length > items.length ? key(items.at(-1)!) : null, total: found.length };
  }
  private async threadOf(box: string, id: string): Promise<Thread> {
    const t = await this.db.get<Thread>(partition(box), KINDS.thread, id);
    if (!t) throw new AppError("Esa conversación ya no está", 404);
    return t;
  }
  async messagesOf(box: string, t: Thread): Promise<Message[]> {
    return (await Promise.all(t.messages.map((id) => this.db.get<Message>(partition(box), KINDS.message, id)))).filter((m): m is Message => m !== null);
  }
  async read(who: Viewer, boxId: string, id: string) {
    const box = await this.open(who, boxId), t = await this.threadOf(box.id, id), messages = await this.messagesOf(box.id, t);
    const drafts = (await this.db.list<Draft>(partition(box.id), KINDS.draft, { limit: 500 })).filter((d) => d.threadId === id);
    return { thread: this.item(box.id, t, this.now()), messages, drafts, reply: this.replyTo(box, messages), canSend: canSend(box, who) };
  }
  /** Destinatarios de «responder» y «responder a todos». */
  private replyTo(box: Box, messages: Message[]) {
    const last = messages.findLast((m) => m.direction === "entra") ?? messages.at(-1);
    if (!last) return { to: [] as string[], all: { to: [] as string[], cc: [] as string[] }, subject: "" };
    const to = last.direction === "entra" ? [last.from.email] : last.to.map((p) => p.email), mine = new Set([box.id, ...to]);
    const others = (list: Person[]) => list.map((p) => p.email).filter((e) => !mine.has(e) && Boolean(mine.add(e)));
    return { to, all: { to: [...to, ...(last.direction === "entra" ? others(last.to) : [])], cc: others(last.cc) }, subject: re(last.subject) };
  }

  private async change(box: string, id: string, apply: (t: Thread) => Partial<Thread>): Promise<Thread> {
    for (let i = 0; i < 8; i++) {
      const t = await this.threadOf(box, id), saved = await this.db.compareAndSwap<Thread>(partition(box), KINDS.thread, id, { version: t.version }, { ...apply(t), version: t.version + 1 });
      if (saved) return saved;
    }
    throw new AppError("La conversación está cambiando. Inténtalo otra vez.", 409);
  }
  async patch(who: Viewer, boxId: string, input: z.output<typeof bulkSchema>) {
    const box = await this.open(who, boxId), { cambio } = input, items: ThreadItem[] = [];
    for (const id of new Set(input.ids)) {
      const t = await this.change(box.id, id, (old) => ({
        // Mover una conversación da por vistos sus avisos vencidos; un recordatorio futuro sigue en pie.
        ...(cambio.place ? { snoozeUntil: null, ...(isPast(old.followUpAt, this.now()) ? { followUpAt: null } : {}) } : {}), ...cambio,
        // Posponer lo que ya estaba archivado lo devuelve a recibidos cuando toque.
        ...(cambio.snoozeUntil && old.place === "archivo" && !cambio.place ? { place: "recibidos" as const } : {}) }));
      if (cambio.split) for (const p of t.people) if (p.email !== box.id) await this.db.put(partition(box.id), KINDS.rule, { id: sha(p.email), split: cambio.split });
      items.push(this.item(box.id, t, this.now()));
    }
    return { items };
  }
  /** Borrado definitivo, solo desde la papelera. */
  async erase(who: Viewer, boxId: string, id: string) {
    const box = await this.open(who, boxId, "enviar"), part = partition(box.id), t = await this.threadOf(box.id, id);
    if (t.place !== "papelera") throw new AppError("Muévela antes a la papelera", 409);
    const files = (await this.messagesOf(box.id, t)).flatMap((m) => m.attachments);
    await this.db.transaction(async (tx) => {
      for (const m of t.messages) await tx.remove(part, KINDS.message, m);
      for (const f of files) await tx.remove(part, KINDS.file, f.id);
      await tx.remove(part, KINDS.text, id); await tx.remove(part, KINDS.thread, id);
    });
    for (const f of files) await rm(this.path(box.id, f.id), { force: true });
  }

  // ---------------------------------------------------------------- adjuntos
  private path(box: string, id: string) { return join(this.options.dataDir, "correo", this.options.tenantId, partition(box), id); }
  private async store(box: string, file: { name: string; type: string; cid?: string; bytes: Uint8Array }): Promise<MailFile> {
    const id = randomUUID(), path = this.path(box, id);
    await mkdir(join(path, ".."), { recursive: true, mode: 0o700 });
    await writeFile(`${path}.tmp`, file.bytes, { mode: 0o600, flush: true }); await rename(`${path}.tmp`, path);
    return this.db.put<MailFile>(partition(box), KINDS.file, { id, name: file.name, type: file.type, size: file.bytes.byteLength, ...(file.cid ? { cid: file.cid } : {}) });
  }
  async attach(who: Viewer, boxId: string, file: { name: string; type: string; bytes: Uint8Array }): Promise<MailFile> {
    const box = await this.open(who, boxId), name = file.name.replace(/[\x00-\x1f\x7f/\\]+/g, " ").trim().slice(0, 160);
    if (!name || !file.bytes.byteLength) throw new AppError("El archivo está vacío", 422);
    if (file.bytes.byteLength > MAX_FILE) throw new AppError("Cada archivo puede ocupar hasta 10 MB", 413);
    return this.store(box.id, { ...file, name, type: /^[\w.+-]+\/[\w.+-]+$/.test(file.type) ? file.type : "application/octet-stream" });
  }
  async file(who: Viewer, boxId: string, id: string): Promise<MailFile & { bytes: Buffer }> {
    const box = await this.open(who, boxId), meta = await this.db.get<MailFile>(partition(box.id), KINDS.file, id);
    if (!meta) throw new AppError("Ese archivo ya no está", 404);
    return { ...meta, bytes: await readFile(this.path(box.id, id)) };
  }

  // ---------------------------------------------------------------- borradores
  async drafts(who: Viewer, q: { box?: string; state?: Draft["state"] }) {
    const boxes = q.box ? [await this.open(who, q.box)] : await this.readable(who), out: (Draft & { box: string; canSend: boolean })[] = [];
    for (const box of boxes) for (const d of await this.db.list<Draft>(partition(box.id), KINDS.draft, { limit: 500 })) if (!q.state || d.state === q.state) out.push({ ...d, box: box.id, canSend: canSend(box, who) });
    return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  /** Lo que escribe un agente, o quien no puede enviar desde ese buzón, nace «por aprobar». */
  async createDraft(who: Viewer, boxId: string, input: z.input<typeof newDraftSchema>, agent?: Professional, note = ""): Promise<Draft> {
    const box = await this.open(who, boxId), data = newDraftSchema.parse(input), part = partition(box.id), now = this.iso();
    let { to, cc, subject, text, attachments } = data;
    if (data.mode !== "nuevo" && !data.threadId) throw new AppError("Falta la conversación", 422);
    if (data.threadId) {
      const messages = await this.messagesOf(box.id, await this.threadOf(box.id, data.threadId)), reply = this.replyTo(box, messages), last = messages.at(-1);
      if (data.mode === "responder") { to ??= reply.to; subject ||= reply.subject; }
      if (data.mode === "reenviar" && last) {
        subject ||= `Rv: ${last.subject}`; attachments ??= last.attachments.map((f) => f.id).slice(0, 20);
        text = `${text ?? ""}\n\n---------- Mensaje reenviado ----------\nDe: ${display(last.from)} <${last.from.email}>\nFecha: ${this.human(last.at)}\nAsunto: ${last.subject}\n\n${last.text}`.slice(0, 200_000);
      }
    }
    await this.checkFiles(part, attachments ?? []);
    if (box.signature && !data.html && !(text ?? "").includes(box.signature)) text = data.mode === "reenviar" ? `\n\n${box.signature}${text}` : `${text ?? ""}\n\n${box.signature}`;
    const author: Author = agent ? { kind: "agente", id: agent, name: agentName(agent) } : { kind: "persona", id: who.userId, name: await this.options.nameOf(who.userId) };
    const draft: Draft = { id: data.id, threadId: data.mode === "reenviar" ? null : data.threadId, mode: data.mode, to: to ?? [], cc: cc ?? [], bcc: data.bcc ?? [], subject: subject ?? "", text: text ?? "", html: data.html ?? "", attachments: attachments ?? [],
      author, state: agent || !canSend(box, who) ? "por_aprobar" : "borrador", sendAt: null, followUpDays: null, approvedBy: null, error: "", attempt: 0, sendId: null, startedAt: null, note, version: 1, createdAt: now, updatedAt: now };
    // Repetir el mismo envío (red lenta) devuelve el borrador ya guardado.
    return await this.db.insertIfAbsent(part, KINDS.draft, draft) ?? this.draftOf(box.id, data.id);
  }
  private async checkFiles(part: string, ids: string[]): Promise<MailFile[]> {
    const files = await Promise.all(ids.map((id) => this.db.get<MailFile>(part, KINDS.file, id)));
    if (files.some((f) => !f)) throw new AppError("Falta un archivo adjunto. Vuelve a subirlo.", 422);
    if (files.reduce((sum, f) => sum + f!.size, 0) > MAX_OUT) throw new AppError("Los adjuntos no pueden pasar de 20 MB en total", 413);
    return files as MailFile[];
  }
  async draftOf(box: string, id: string): Promise<Draft> {
    const d = await this.db.get<Draft>(partition(box), KINDS.draft, id);
    if (!d) throw new AppError("Ese borrador ya no está", 404);
    return d;
  }
  async editDraft(who: Viewer, boxId: string, id: string, input: z.output<typeof editDraftSchema>): Promise<Draft> {
    const box = await this.open(who, boxId), { version, ...change } = input, old = await this.draftOf(box.id, id);
    if (old.state === "programado" || old.state === "enviando") throw new AppError("Ya está saliendo. Deshaz el envío para cambiarlo.", 409);
    if (change.attachments) await this.checkFiles(partition(box.id), change.attachments);
    return this.must(await this.db.compareAndSwap<Draft>(partition(box.id), KINDS.draft, id, { version, state: old.state }, { ...change, state: this.resting(old), error: "", version: version + 1, updatedAt: this.iso() }));
  }
  private resting(d: Draft): Draft["state"] { return d.author.kind === "agente" ? "por_aprobar" : d.state === "por_aprobar" ? "por_aprobar" : "borrador"; }
  async discard(who: Viewer, boxId: string, id: string) {
    const box = await this.open(who, boxId), d = await this.draftOf(box.id, id);
    if (d.state === "programado" || d.state === "enviando") throw new AppError("Ya está saliendo. Deshaz el envío para descartarlo.", 409);
    await this.db.remove(partition(box.id), KINDS.draft, id);
  }

  // ---------------------------------------------------------------- envío
  /** Una persona con permiso aprueba exactamente la versión que ha visto. Sale tras el margen de deshacer. */
  async send(who: Viewer, boxId: string, id: string, input: z.output<typeof sendSchema>): Promise<Draft> {
    const box = await this.open(who, boxId, "enviar"), d = await this.draftOf(box.id, id), now = this.now();
    if (!this.options.send) throw new AppError("El envío de correo aún no está activado", 503);
    if (d.state === "programado" || d.state === "enviando") return d;
    if (!d.to.length) throw new AppError("Escribe a quién va dirigido", 422);
    if (d.to.length + d.cc.length + d.bcc.length > 50) throw new AppError("Un correo admite hasta 50 destinatarios", 422);
    if (!d.subject.trim()) throw new AppError("Escribe el asunto", 422);
    if (!d.text.trim() && !d.html.trim()) throw new AppError("El correo está vacío", 422);
    await this.checkFiles(partition(box.id), d.attachments);
    const sendAt = Math.max(now + UNDO_MS, input.cuando ? Date.parse(input.cuando) : 0);
    if (sendAt > now + 366 * 86_400_000) throw new AppError("Elige una fecha dentro del próximo año", 422);
    return this.db.transaction(async (tx) => {
      const saved = this.must(await tx.compareAndSwap<Draft>(partition(box.id), KINDS.draft, id, { version: input.version, state: d.state }, { state: "programado", sendAt: this.iso(sendAt), followUpDays: input.avisarSiNoContestanEnDias ?? null,
        approvedBy: { id: who.userId, at: this.iso() }, sendId: randomUUID(), attempt: 0, error: "", startedAt: null, version: input.version + 1, updatedAt: this.iso() }));
      await tx.put<Outgoing>(COMPANY, KINDS.outbox, { id, box: box.id, sendAt: saved.sendAt! });
      return saved;
    });
  }
  async undo(who: Viewer, boxId: string, id: string): Promise<Draft> {
    const box = await this.open(who, boxId, "enviar"), d = await this.draftOf(box.id, id);
    if (d.state !== "programado") throw new AppError(d.state === "enviando" ? "Ya ha salido: no se puede deshacer" : "Este correo no estaba saliendo", 409);
    const saved = await this.db.compareAndSwap<Draft>(partition(box.id), KINDS.draft, id, { version: d.version, state: "programado" }, { state: this.resting({ ...d, state: "borrador" }), sendAt: null, approvedBy: null, sendId: null, version: d.version + 1, updatedAt: this.iso() });
    if (!saved) throw new AppError("Ya ha salido: no se puede deshacer", 409);
    await this.db.remove(COMPANY, KINDS.outbox, id);
    return saved;
  }

  private ticking = false;
  /** Saca lo que ya toca. Solo contiene correos aprobados por una persona; no llama a ningún modelo. */
  async tick(): Promise<number> {
    if (this.ticking || !this.options.send) return 0;
    this.ticking = true;
    try {
      return await runInTenantScope({ tenantId: this.options.tenantId, actorId: "correo" }, async () => {
        const due = (await this.db.list<Outgoing>(COMPANY, KINDS.outbox, { limit: 500 })).filter((o) => isPast(o.sendAt, this.now())).sort((a, b) => a.sendAt.localeCompare(b.sendAt));
        let sent = 0;
        for (const o of due) try { if (await this.dispatch(o)) sent++; } catch (error) { backgroundFailure("correo", error); }
        return sent;
      });
    } finally { this.ticking = false; }
  }
  private async dispatch(o: Outgoing): Promise<boolean> {
    const part = partition(o.box), d = await this.db.get<Draft>(part, KINDS.draft, o.id), now = this.now();
    if (!d || (d.state !== "programado" && d.state !== "enviando")) { await this.db.remove(COMPANY, KINDS.outbox, o.id); return false; }
    if (d.state === "enviando" && now - Date.parse(d.startedAt!) < STUCK_MS) return false;
    const box = await this.db.get<Box>(COMPANY, KINDS.box, o.box);
    const fail = async (error: string, version: number) => {
      await this.db.compareAndSwap(part, KINDS.draft, d.id, { version }, { state: "error", error, sendAt: null, version: version + 1, updatedAt: this.iso() });
      await this.db.remove(COMPANY, KINDS.outbox, o.id); await this.tell(o.box, { what: "no_salio", messageId: d.id, threadId: d.threadId ?? d.id, important: true }); return false;
    };
    // Quien aprobó tiene que seguir teniendo permiso cuando sale.
    if (d.state === "programado" && (!box || !d.approvedBy || !await this.options.isMember(d.approvedBy.id) || !canSend(box, await this.viewer(d.approvedBy.id)))) return fail("Quien lo aprobó ya no puede enviar desde este buzón", d.version);
    const taken = await this.db.compareAndSwap<Draft>(part, KINDS.draft, d.id, { version: d.version, state: d.state }, { state: "enviando", startedAt: this.iso(), attempt: d.attempt + 1, version: d.version + 1 });
    if (!taken) return false;
    const threadId = taken.threadId ?? taken.id;
    let receipt: { id: string }, files: MailFile[];
    try {
      files = await this.checkFiles(part, taken.attachments);
      const thread = await this.db.get<Thread>(part, KINDS.thread, threadId), before = thread ? await this.messagesOf(o.box, thread) : [], last = before.at(-1), token = `<hilo.${threadId}@${this.options.domain}>`;
      const answered = before.findLast((m) => m.direction === "entra" && m.messageId)?.messageId;
      const quoted = taken.mode === "responder" && last ? `\n\nEl ${this.human(last.at)}, ${display(last.from)} escribió:\n${last.text.slice(0, 20_000).split("\n").map((l) => `> ${l}`).join("\n")}` : "";
      receipt = await this.options.send!({
        from: `"${(box?.name ?? "").replace(/["\\<>\r\n]/g, "")}" <${o.box}>`, to: taken.to, cc: taken.cc, bcc: taken.bcc, subject: taken.subject, text: (taken.text || "Este correo se ve en formato HTML.") + quoted, ...(taken.html ? { html: taken.html } : {}),
        // La marca del hilo vuelve en la respuesta y la coloca en su conversación.
        headers: { ...(answered ? { "In-Reply-To": answered } : {}), References: [...(thread?.refs ?? []).filter((r) => r !== token).slice(-10), token].join(" ") },
        attachments: await Promise.all(files.map(async (f) => ({ filename: f.name, contentType: f.type, content: (await readFile(this.path(o.box, f.id))).toString("base64") }))),
        idempotencyKey: `correo/${taken.sendId}`,
      });
    } catch (error) {
      const status = error instanceof AppError ? error.status : 0;
      if (status === 429) return fail("Has llegado al límite de envíos de hoy. Envíalo mañana.", taken.version);
      if (status >= 400 && status < 500) return fail((error as Error).message, taken.version);
      // No se sabe si salió: se repite con la misma clave y el proveedor no lo duplica.
      if (taken.attempt >= MAX_TRIES) return fail("No sabemos si ha salido. Compruébalo antes de volver a enviarlo.", taken.version);
      await this.db.put<Outgoing>(COMPANY, KINDS.outbox, { ...o, sendAt: this.iso(now + STUCK_MS) });
      return false;
    }
    const at = this.iso(), name = (email: string): Person => ({ name: "", email });
    const message: Message = { id: taken.sendId!, threadId, direction: "sale", from: { name: box?.name ?? "", email: o.box }, to: taken.to.map(name), cc: taken.cc.map(name), bcc: taken.bcc.map(name), subject: taken.subject, text: taken.text, html: taken.html,
      messageId: "", refs: [], at, attachments: files, author: taken.author, approvedBy: taken.approvedBy!, delivery: { providerId: receipt.id, state: "aceptado" } };
    await this.db.transaction(async (tx) => {
      await tx.put(part, KINDS.message, message);
      await this.place(o.box, message, { place: "archivo", split: "importante", followUpAt: taken.followUpDays ? this.iso(this.now() + taken.followUpDays * 86_400_000) : null });
      for (const email of [...taken.to, ...taken.cc]) await tx.insertIfAbsent(part, KINDS.rule, { id: sha(email), split: "importante" as Split });
      await tx.remove(part, KINDS.draft, taken.id); await tx.remove(COMPANY, KINDS.outbox, o.id);
    });
    await this.tell(o.box, { what: "enviado", messageId: message.id, threadId, important: false });
    return true;
  }
  private human(at: string) { return new Date(at).toLocaleString("es-ES", { timeZone: ZONA_CASA, dateStyle: "long", timeStyle: "short" }); }

  /** Pone un mensaje en su conversación, o la crea. */
  private async place(box: string, m: Message, fresh_: { place: Thread["place"]; split: Split; followUpAt: string | null }) {
    const part = partition(box), incoming = m.direction === "entra", snippet = fresh(m.text).replace(/\s+/g, " ").slice(0, 200);
    const people = [...(incoming ? [m.from] : []), ...m.to, ...m.cc].filter((p) => p.email !== box);
    const merge = (old: Person[]) => { const all = [...old]; for (const p of people) { const same = all.find((x) => x.email === p.email); if (!same) all.push(p); else if (!same.name) same.name = p.name; } return all.slice(0, 30); };
    const created = await this.db.insertIfAbsent<Thread>(part, KINDS.thread, { id: m.threadId, subject: m.subject || "(sin asunto)", people: merge([]), snippet, count: 1, attachments: m.attachments.filter((f) => !f.cid).length, lastAt: m.at, lastInAt: incoming ? m.at : null, lastOutAt: incoming ? null : m.at,
      unread: incoming, starred: false, place: fresh_.place, split: fresh_.split, snoozeUntil: null, followUpAt: fresh_.followUpAt, refs: m.messageId ? [m.messageId] : [], messages: [m.id], version: 1, createdAt: this.iso() });
    if (!created) await this.change(box, m.threadId, (t) => t.messages.includes(m.id) ? {} : ({ people: merge(t.people.map((p) => ({ ...p }))), snippet, count: t.count + 1, attachments: t.attachments + m.attachments.filter((f) => !f.cid).length, lastAt: m.at > t.lastAt ? m.at : t.lastAt,
      ...(incoming ? { lastInAt: m.at, unread: true, snoozeUntil: null, followUpAt: null, ...(t.place === "spam" ? {} : { place: "recibidos" as const }) } : { lastOutAt: m.at, snoozeUntil: null, followUpAt: fresh_.followUpAt ?? (isPast(t.followUpAt, this.now()) ? null : t.followUpAt) }),
      refs: [...new Set([...t.refs, ...(m.messageId ? [m.messageId] : [])])].slice(-50), messages: [...t.messages, m.id] }));
    if (m.messageId) await this.db.put(part, KINDS.ref, { id: sha(m.messageId), threadId: m.threadId });
    const old = await this.db.get<{ text: string }>(part, KINDS.text, m.threadId);
    await this.db.put(part, KINDS.text, { id: m.threadId, text: `${fold(fresh(m.text)).replace(/\s+/g, " ").slice(0, 4000)} ${fold(m.attachments.map((f) => f.name).join(" "))} ${old?.text ?? ""}`.slice(0, 20_000) });
  }

  // ---------------------------------------------------------------- entrada
  /** Nulo si la dirección no existe: quien lo envió recibirá el aviso normal de su correo. */
  async receive(to: string, raw: Uint8Array): Promise<{ id: string; repeated: boolean } | null> {
    const id = to.trim().toLowerCase().replace(/\+[^@]*@/, "@");
    return runInTenantScope({ tenantId: this.options.tenantId, actorId: "correo" }, async () => {
      const box = await this.db.get<Box>(COMPANY, KINDS.box, id);
      if (!box?.active) return null;
      const part = partition(id), mail = await parseMail(raw), messageId = uuidOf(`${id}|${mail.messageId || sha(raw)}|${mail.from.email}`);
      if (await this.db.get(part, KINDS.message, messageId)) return { id: messageId, repeated: true };
      let threadId: string | undefined;
      for (const ref of mail.refs.toReversed()) {
        const mine = /^<hilo\.([0-9a-f-]{36})@/.exec(ref)?.[1], found = mine ?? (await this.db.get<{ threadId: string }>(part, KINDS.ref, sha(ref)))?.threadId;
        if (found && await this.db.get(part, KINDS.thread, found)) { threadId = found; break; }
      }
      const known = (await this.db.get<{ split: Split }>(part, KINDS.rule, sha(mail.from.email)))?.split, attachments: MailFile[] = [];
      for (const f of mail.files) attachments.push(await this.store(id, f));
      const { files: _f, bulk: _b, suspicious, unsubscribe, ...rest } = mail;
      let news = false; const split = splitOf(mail, known);
      await this.db.transaction(async (tx) => {
        const saved = await tx.insertIfAbsent<Message>(part, KINDS.message, { ...rest, id: messageId, threadId: threadId ?? messageId, direction: "entra", bcc: [], attachments, ...(unsubscribe ? { unsubscribe } : {}) });
        if (saved) await this.place(id, saved, { place: suspicious ? "spam" : "recibidos", split, followUpAt: null });
        news = Boolean(saved) && !suspicious;
      });
      if (news) await this.tell(id, { what: "recibido", messageId, threadId: threadId ?? messageId, important: split === "importante" });
      return { id: messageId, repeated: false };
    });
  }
}
