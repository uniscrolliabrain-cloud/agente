// CORREO_V1 - de correo en bruto a mensaje. El contenido es siempre texto ajeno: aquí no se ejecuta ni se obedece nada.
import PostalMime from "postal-mime";
import type { Person, Split } from "./types.ts";

export interface Incoming {
  from: Person; to: Person[]; cc: Person[]; subject: string; text: string; html: string; messageId: string; refs: string[]; at: string;
  files: { name: string; type: string; cid?: string; bytes: Uint8Array }[]; bulk: boolean; suspicious: boolean; unsubscribe?: string;
}
type Mailbox = { name?: string; address?: string; group?: { name?: string; address?: string }[] };
const one = (v: string, max: number) => v.replace(/[\x00-\x1f\x7f]+/g, " ").trim().slice(0, max);
const people = (list: Mailbox[] | undefined): Person[] => (list ?? []).flatMap((m) => m.group ?? [m])
  .filter((m) => m.address && m.address.includes("@")).slice(0, 100).map((m) => ({ name: one(m.name ?? "", 120), email: one(m.address!, 254).toLowerCase() }));
const ids = (value: string | undefined) => (value ?? "").match(/<[^<>\s]{3,300}>/g) ?? [];

/** Texto legible de un HTML, para la vista previa, el buscador y los agentes. */
export function plain(html: string): string {
  return html.slice(0, 1_000_000).replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, " ").replace(/<(?:br|\/p|\/div|\/tr|\/li|\/h[1-6])\b[^>]*>/gi, "\n").replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#0?39;/g, "'").replace(/&amp;/gi, "&")
    .replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
/** Lo nuevo de una respuesta, sin el correo citado debajo. */
export function fresh(text: string): string {
  const lines = text.split("\n"), cut = lines.findIndex((l, i) => i > 0 && (/^(?:El|On|Le|Am) .{6,200}(?:escribi[óo]|wrote|a écrit|schrieb)\s*:\s*$/i.test(l.trim()) || /^-{2,}\s*(?:Mensaje original|Original Message|Forwarded message|Mensaje reenviado)/i.test(l.trim())));
  const kept = (cut > 0 ? lines.slice(0, cut) : lines).filter((l) => !/^\s*>/.test(l)).join("\n").trim();
  return kept || text.trim();
}

export async function parseMail(raw: Uint8Array): Promise<Incoming> {
  const mail = await new PostalMime({ attachmentEncoding: "arraybuffer", maxNestingDepth: 32 } as ConstructorParameters<typeof PostalMime>[0]).parse(raw);
  const header = (key: string) => mail.headers.filter((h) => h.key === key).map((h) => h.value);
  const first = (key: string) => header(key)[0] ?? "";
  const from = people(mail.from ? [mail.from as Mailbox] : [])[0] ?? { name: "", email: "desconocido@invalid" };
  const html = mail.html ?? "", text = (mail.text?.trim() || plain(html)).slice(0, 500_000);
  const parsedAt = mail.date ? Date.parse(mail.date) : NaN, now = Date.now();
  // Solo cuenta el resultado que pone Cloudflare al recibir; el que traiga el correo lo puede escribir cualquiera.
  const checked = [...header("authentication-results"), ...header("arc-authentication-results")].find((v) => /mx\.cloudflare\.net/i.test(v)) ?? "";
  const unsubscribe = /<(https:\/\/[^<>\s]{4,1000})>/i.exec(first("list-unsubscribe"))?.[1];
  return {
    from, to: people(mail.to as Mailbox[]), cc: people(mail.cc as Mailbox[]), subject: one(mail.subject ?? "", 300), text, html: html.slice(0, 2_000_000),
    messageId: ids(mail.messageId)[0] ?? "", refs: [...new Set([...ids(mail.references), ...ids(mail.inReplyTo)])].slice(-50),
    // Una fecha futura o disparatada dejaría el correo clavado arriba.
    at: new Date(Number.isFinite(parsedAt) && parsedAt <= now + 300_000 && parsedAt > now - 30 * 86_400_000 ? Math.min(parsedAt, now) : now).toISOString(),
    files: mail.attachments.slice(0, 50).map((a) => ({ name: one(a.filename ?? "", 160) || "adjunto", type: /^[\w.+-]+\/[\w.+-]+$/.test(a.mimeType) ? a.mimeType.toLowerCase() : "application/octet-stream",
      ...(a.contentId ? { cid: a.contentId.replace(/^<|>$/g, "").slice(0, 200) } : {}), bytes: typeof a.content === "string" ? Buffer.from(a.content) : new Uint8Array(a.content as ArrayBuffer) })),
    bulk: Boolean(first("list-unsubscribe") || first("list-id")) || /bulk|list|junk/i.test(first("precedence")) || /auto-(?:generated|replied)/i.test(first("auto-submitted")) || /^(?:no-?reply|noreply|do-?not-?reply|newsletter|notifications?|mailer)[@+.-]/i.test(from.email),
    suspicious: /\bdmarc=fail\b/i.test(checked), ...(unsubscribe ? { unsubscribe } : {}),
  };
}
export const splitOf = (mail: Pick<Incoming, "bulk">, known: Split | undefined): Split => known ?? (mail.bulk ? "otros" : "importante");
