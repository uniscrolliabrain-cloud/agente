// CORREO_V1 - correo de ejemplo, solo en memoria. No envía nada.
import type { AgentId, DraftState, Folder, MailBox, MailContent, MailDraft, MailMessage, MailTemplate, MailThread, ThreadChange } from "../api/correo";

type Row = MailThread & { messages: MailMessage[] };
const DOMAIN = "demo.example", ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString(), uuid = () => crypto.randomUUID();
const AGENTS: { id: AgentId; name: string; direccion: string }[] = [["laia", "Laia", "laia"], ["marcos", "Marcos", "marcos"], ["carla", "Carla", "carla"], ["ana-publicista", "Ana", "ana"], ["pedro", "Pedro", "pedro"], ["antonio", "Antonio", "antonio"], ["juan", "Juan", "juan"], ["lucas", "Gonzo", "gonzo"]].map(([id, name, direccion]) => ({ id: id as AgentId, name: name!, direccion: direccion! }));
const zero = { sinLeer: 0, importantes: 0, porAprobar: 0, borradores: 0, programados: 0 };
const box = (local: string, name: string, kind: MailBox["kind"], agent?: AgentId): MailBox => ({ id: `${local}@${DOMAIN}`, name, kind, ...(agent ? { agent } : {}), members: ["demo"], signature: kind === "persona" ? "Un saludo,\nAlex" : "", active: true, version: 1, canSend: true, counts: zero });

let state: { boxes: MailBox[]; threads: Row[]; drafts: (MailDraft & { box: string })[]; templates: MailTemplate[]; assistant: AgentId | null } | null = null;
function seed() {
  const thread = (to: string, name: string, email: string, subject: string, text: string, hours: number, extra: Partial<Row> = {}): Row => {
    const id = uuid(), at = ago(hours);
    return { id, box: `${to}@${DOMAIN}`, subject, people: [{ name, email }], snippet: text.replace(/\s+/g, " ").slice(0, 200), count: 1, attachments: 0, lastAt: at, lastInAt: at, lastOutAt: null, unread: true, starred: false, place: "recibidos", split: "importante", snoozeUntil: null, followUpAt: null, aviso: null,
      messages: [{ id: uuid(), threadId: id, direction: "entra", from: { name, email }, to: [{ name: "", email: `${to}@${DOMAIN}` }], cc: [], bcc: [], subject, text, html: "", at, attachments: [] }], ...extra };
  };
  const quote = thread("alex", "Clara Ruiz", "clara@cliente.example", "Presupuesto para la mudanza", "Hola Alex:\n\n¿Me puedes enviar el presupuesto antes del viernes? Son dos habitaciones.\n\nGracias,\nClara", 1);
  const threads = [quote,
    thread("alex", "Banco Ejemplo", "avisos@banco.example", "Tu extracto de diciembre", "Ya puedes consultar tu extracto.", 5, { split: "otros" }),
    thread("hola", "Leo Martín", "leo@taller.example", "¿Trabajáis los sábados?", "Buenas, quería saber si trabajáis los sábados por la mañana.", 3),
    thread("marcos", "Nora Gil", "nora@tienda.example", "Reunión del martes", "¿Te viene bien a las 10:00?", 26, { unread: false, starred: true }),
    thread("alex", "Iván Soto", "ivan@obra.example", "Fotos de la obra", "Te las paso mañana.", 90, { unread: false, followUpAt: ago(2), place: "archivo", aviso: "sin_respuesta" })];
  const hotel = thread("laia", "Marta · Hotel Marbella", "marta@hotelmarbella.example", "Propuesta para enero", "Hola Laia:\n\n¿Podemos cambiar las fechas? Mejor la segunda semana.\n\nGracias,\nMarta", 2);
  threads.push(hotel);
  const draft = (to: string, state_: DraftState, extra: Partial<MailDraft>): MailDraft & { box: string } => ({ id: uuid(), box: `${to}@${DOMAIN}`, canSend: true, threadId: null, mode: "nuevo", to: [], cc: [], bcc: [], subject: "", text: "", html: "", attachments: [], author: { kind: "persona", id: "demo", name: "Alex" }, state: state_, sendAt: null, approvedBy: null, error: "", note: "", version: 1, createdAt: ago(1), updatedAt: ago(1), ...extra });
  return { threads, assistant: "laia" as AgentId, boxes: [box("alex", "Alex", "persona"), box("hola", "Hola", "compartida"), ...AGENTS.map((a) => box(a.direccion, a.name, "agente", a.id))],
    drafts: [draft("laia", "por_aprobar", { to: ["marta@hotelmarbella.example"], subject: "Propuesta actualizada para enero", text: "Hola Marta:\n\nHe actualizado la propuesta con las nuevas fechas de enero y el cambio de habitaciones que me pediste.\n\nSi te encaja, la dejamos cerrada esta semana y te envío el calendario.\n\nUn saludo,\nLaia", author: { kind: "agente", id: "laia", name: "Laia" }, updatedAt: ago(0) }),
      draft("alex", "por_aprobar", { threadId: quote.id, mode: "responder", to: ["clara@cliente.example"], subject: "Re: Presupuesto para la mudanza", text: "Hola Clara:\n\nTe envío el presupuesto el jueves. ¿Hay ascensor?\n\nUn saludo,\nAlex", author: { kind: "agente", id: "laia", name: "Laia" }, note: "Pide el presupuesto antes del viernes" }),
      draft("marcos", "por_aprobar", { to: ["nora@tienda.example"], subject: "Reunión del martes", text: "Hola Nora:\n\nPerfecto, a las 10:00.\n\nMarcos", author: { kind: "agente", id: "marcos", name: "Marcos" } }), draft("alex", "borrador", { to: ["leo@taller.example"], subject: "Tarifas", text: "Hola Leo:" })],
    templates: [{ id: uuid(), name: "Gracias por escribir", subject: "", text: "Gracias por escribir. Te respondo hoy mismo.", compartida: true }] };
}

export function demoMail(method: string, url: URL, body: Record<string, unknown>): unknown {
  const s = state ??= seed(), parts = url.pathname.split("/").slice(3).map(decodeURIComponent), [a, b, c, d] = parts, q = url.searchParams, now = Date.now();
  const past = (v: string | null) => v !== null && Date.parse(v) <= now, item = ({ messages: _m, ...t }: Row): MailThread => ({ ...t, aviso: past(t.snoozeUntil) ? "pospuesto" : past(t.followUpAt) ? "sin_respuesta" : null });
  const inside = (t: Row, folder: Folder) => { const asleep = t.snoozeUntil !== null && !past(t.snoozeUntil), back = item(t).aviso !== null, live = t.place === "recibidos" || t.place === "archivo";
    return folder === "recibidos" ? live && !asleep && (t.place === "recibidos" || back) : folder === "archivo" ? t.place === "archivo" && !asleep && !back : folder === "pospuestos" ? live && asleep : folder === "destacados" ? live && t.starred : folder === "enviados" ? t.lastOutAt !== null && t.place !== "papelera" : folder === "todo" ? live : t.place === folder; };
  const find = <T extends { id: string }>(list: T[], id: string | undefined): T => { const x = list.find((i) => i.id === id); if (!x) throw new Error("Eso ya no está"); return x; };
  // Lo programado «sale» al pasar su hora, para poder probar la pantalla entera.
  for (const x of s.drafts.filter((x) => x.state === "programado" && past(x.sendAt))) {
    s.drafts = s.drafts.filter((i) => i !== x);
    const at = x.sendAt!, to = x.to.map((email) => ({ name: "", email })), sent: MailMessage = { id: uuid(), threadId: x.threadId ?? x.id, direction: "sale", from: { name: "", email: x.box }, to, cc: [], bcc: [], subject: x.subject, text: x.text, html: x.html, at, attachments: [], author: x.author, approvedBy: { id: "demo", at } }, old = s.threads.find((t) => t.id === x.threadId);
    if (old) Object.assign(old, { messages: [...old.messages, sent], count: old.count + 1, lastAt: at, lastOutAt: at, snippet: x.text.slice(0, 200) });
    else s.threads.push({ id: sent.threadId, box: x.box, subject: x.subject, people: to, snippet: x.text.slice(0, 200), count: 1, attachments: 0, lastAt: at, lastInAt: null, lastOutAt: at, unread: false, starred: false, place: "archivo", split: "importante", snoozeUntil: null, followUpAt: null, aviso: null, messages: [sent] });
  }
  if (!a) return { domain: DOMAIN, owner: true, canDeliver: true, assistant: s.assistant, undoSeconds: 10, agents: AGENTS, boxes: s.boxes.map((x) => { const inbox = s.threads.filter((t) => t.box === x.id && inside(t, "recibidos") && t.unread), of = (...st: DraftState[]) => s.drafts.filter((i) => i.box === x.id && st.includes(i.state)).length; return { ...x, counts: { sinLeer: inbox.length, importantes: inbox.filter((t) => t.split === "importante").length, porAprobar: of("por_aprobar"), borradores: of("borrador", "error"), programados: of("programado") } }; }) };
  if (a === "preparar") return { created: [] };
  if (a === "asistente") return { assistant: s.assistant = body.agente as AgentId | null };
  if (a === "buzones") { if (method === "POST") { const made = box(String(body.direccion), String(body.name), body.kind as MailBox["kind"], body.agent as AgentId | undefined); s.boxes.push(made); return made; } const x = find(s.boxes, b); return Object.assign(x, body, { version: x.version + 1 }); }
  if (a === "plantillas") { if (method === "GET") return { items: s.templates }; s.templates = s.templates.filter((t) => t.id !== b); if (method === "DELETE") return { ok: true }; const made = { ...body, id: b } as unknown as MailTemplate; s.templates.push(made); return made; }
  if (a === "hilos") { const words = (q.get("buscar") ?? "").toLowerCase().split(/\s+/).filter(Boolean), items = s.threads.filter((t) => (!q.get("buzon") || t.box === q.get("buzon")) && inside(t, (q.get("carpeta") ?? "recibidos") as Folder) && (!q.get("grupo") || t.split === q.get("grupo")) && words.every((w) => JSON.stringify(t).toLowerCase().includes(w))).sort((x, y) => y.lastAt.localeCompare(x.lastAt)).map(item); return { items, next: null, total: items.length }; }
  if (a === "borradores") return { items: s.drafts.filter((x) => (!q.get("buzon") || x.box === q.get("buzon")) && (!q.get("estado") || x.state === q.get("estado"))) };
  if (b === "hilos") {
    if (method === "PATCH") { const change = body.cambio as ThreadChange; return { items: (body.ids as string[]).map((id) => item(Object.assign(find(s.threads, id), change.place ? { snoozeUntil: null } : {}, change))) }; }
    const t = find(s.threads, c);
    if (method === "DELETE") { s.threads = s.threads.filter((x) => x !== t); return { ok: true }; }
    const to = t.people.map((x) => x.email); return { thread: item(t), messages: t.messages, drafts: s.drafts.filter((x) => x.threadId === t.id), reply: { to, all: { to, cc: [] }, subject: `Re: ${t.subject}` }, canSend: true };
  }
  const create = (extra: Partial<MailDraft>) => { const t = s.threads.find((x) => x.id === extra.threadId), made: MailDraft & { box: string } = { id: uuid(), box: a, canSend: true, threadId: null, mode: "nuevo", to: t?.people.map((x) => x.email) ?? [], cc: [], bcc: [], subject: t ? `Re: ${t.subject}` : "", text: "", html: "", attachments: [], author: { kind: "persona", id: "demo", name: "Alex" }, state: "borrador", sendAt: null, approvedBy: null, error: "", note: "", version: 1, createdAt: ago(0), updatedAt: ago(0), ...extra }; s.drafts.unshift(made); return made; };
  if (b === "ayuda") { const agente = (s.boxes.find((x) => x.id === a)?.agent ?? body.agente ?? s.assistant ?? "laia") as AgentId, name = AGENTS.find((x) => x.id === agente)!.name;
    if (body.accion === "mejorar") { const blocks = String(body.texto).trim().split(/\n{2,}/); return { agente, texto: /corto|breve/i.test(String(body.instrucciones)) && blocks.length > 3 ? [blocks[0], blocks[1], ...blocks.slice(-1)].join("\n\n") : String(body.texto).trim() }; }
    return body.accion === "resumir" ? { agente, resumen: "Resumen de ejemplo: esperan una respuesta tuya esta semana." } : { agente, borrador: create({ ...(body.threadId ? { threadId: String(body.threadId), mode: "responder" as const } : { to: (body.para as string[] | undefined) ?? [], subject: "Propuesta" }), text: "Hola:\n\nTexto de ejemplo preparado por el agente.", author: { kind: "agente", id: agente, name }, state: "por_aprobar", note: String(body.instrucciones ?? "") }) }; }
  if (!c) return create(body as Partial<MailDraft>);
  const x = find(s.drafts, c), rest: DraftState = x.author.kind === "agente" ? "por_aprobar" : "borrador";
  if (method === "DELETE") { s.drafts = s.drafts.filter((i) => i !== x); return { ok: true }; }
  const next = { version: x.version + 1, updatedAt: ago(0) };
  if (d === "enviar") return Object.assign(x, next, { state: "programado", sendAt: body.cuando ?? new Date(now + 10_000).toISOString() });
  if (d === "deshacer") return Object.assign(x, next, { state: rest, sendAt: null });
  const { version: _v, ...change } = body as { version?: number } & Partial<MailContent>;
  return Object.assign(x, change, next, { state: rest });
}
