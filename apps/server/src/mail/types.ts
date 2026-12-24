// CORREO_V1 - buzones de la empresa con dominio propio. Formas guardadas y reglas de acceso.
// Regla central: un agente solo puede dejar borradores «por aprobar». Enviar exige una persona con permiso sobre ese buzón.
import { createHash } from "node:crypto";
import { z } from "zod";
import { NAMES, PROFESSIONALS, type Professional } from "../engine/agents/personas/professional-brief.ts";

export const KINDS = { box: "mail-boxes", thread: "mail-threads", message: "mail-messages", draft: "mail-drafts", file: "mail-files", text: "mail-texts",
  outbox: "mail-outbox", prefs: "mail-prefs", rule: "mail-senders", ref: "mail-refs", template: "mail-templates" } as const;
/** Partición común de la empresa y una por buzón: leer un buzón nunca recorre otro. */
export const COMPANY = "correo";
export const partition = (box: string) => `correo-${createHash("sha256").update(box).digest("hex").slice(0, 32)}`;

export const address = z.string().trim().toLowerCase().max(254).regex(/^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/, "Escribe una dirección válida");
export const localPart = z.string().trim().toLowerCase().regex(/^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?$/, "Usa letras sin acentos, números, puntos o guiones");
export const professional = z.enum(PROFESSIONALS);
const line = (max: number) => z.string().trim().max(max).refine((v) => !/[\r\n]/.test(v), "No admite saltos de línea");

export interface Person { name: string; email: string }
export type BoxKind = "persona" | "agente" | "compartida";
export interface Box {
  id: string; name: string; kind: BoxKind;
  /** Agente al que pertenece la dirección. */
  agent?: Professional;
  /** Personas con acceso. En un buzón de agente pueden leer y preparar, no enviar. */
  members: string[];
  signature: string; active: boolean; version: number; createdAt: string; updatedAt: string;
}
export type Place = "recibidos" | "archivo" | "papelera" | "spam";
export type Split = "importante" | "otros";
export interface Thread {
  id: string; subject: string; people: Person[]; snippet: string; count: number; attachments: number; lastAt: string; lastInAt: string | null; lastOutAt: string | null;
  unread: boolean; starred: boolean; place: Place; split: Split; snoozeUntil: string | null; followUpAt: string | null;
  /** Identificadores de mensaje del hilo, para reconocer las respuestas. */
  refs: string[]; messages: string[]; version: number; createdAt: string;
}
export interface MailFile { id: string; name: string; type: string; size: number; cid?: string }
export interface Author { kind: "persona" | "agente"; id: string; name: string }
export interface Message {
  id: string; threadId: string; direction: "entra" | "sale"; from: Person; to: Person[]; cc: Person[]; bcc: Person[]; subject: string; text: string; html: string;
  messageId: string; refs: string[]; at: string; attachments: MailFile[]; author?: Author; approvedBy?: { id: string; at: string }; unsubscribe?: string;
  /** Lo que sabemos del envío. */ delivery?: { providerId: string; state: "aceptado" };
}
export type DraftState = "borrador" | "por_aprobar" | "programado" | "enviando" | "error";
export interface Draft {
  id: string; threadId: string | null; mode: "nuevo" | "responder" | "reenviar"; to: string[]; cc: string[]; bcc: string[]; subject: string; text: string; html: string;
  attachments: string[]; author: Author; state: DraftState; sendAt: string | null; followUpDays: number | null; approvedBy: { id: string; at: string } | null;
  error: string; attempt: number; sendId: string | null; startedAt: string | null; note: string; version: number; createdAt: string; updatedAt: string;
}
export interface Outgoing { id: string; box: string; sendAt: string }

const recipients = z.array(address).max(50);
const draftFields = {
  to: recipients, cc: recipients, bcc: recipients, subject: line(300), text: z.string().max(200_000), html: z.string().max(400_000), attachments: z.array(z.uuid()).max(20),
};
export const newDraftSchema = z.strictObject({ id: z.uuid(), threadId: z.uuid().nullable().default(null), mode: z.enum(["nuevo", "responder", "reenviar"]).default("nuevo"), ...z.object(draftFields).partial().shape });
export const editDraftSchema = z.strictObject({ version: z.number().int().positive(), ...z.object(draftFields).partial().shape });
export const sendSchema = z.strictObject({ version: z.number().int().positive(), cuando: z.iso.datetime({ offset: true }).optional(), avisarSiNoContestanEnDias: z.number().int().min(1).max(60).optional() });
export const newBoxSchema = z.strictObject({ direccion: localPart, name: line(80).min(1), kind: z.enum(["persona", "agente", "compartida"]), agent: professional.optional(), members: z.array(z.string().min(1).max(200)).max(50).default([]) });
export const editBoxSchema = z.strictObject({ version: z.number().int().positive(), name: line(80).min(1).optional(), members: z.array(z.string().min(1).max(200)).max(50).optional(), signature: z.string().max(4000).optional(), active: z.boolean().optional() });
export const threadPatch = z.strictObject({ unread: z.boolean(), starred: z.boolean(), place: z.enum(["recibidos", "archivo", "papelera", "spam"]), split: z.enum(["importante", "otros"]), snoozeUntil: z.iso.datetime({ offset: true }).nullable(), followUpAt: z.iso.datetime({ offset: true }).nullable() }).partial();
export const bulkSchema = z.strictObject({ ids: z.array(z.uuid()).min(1).max(200), cambio: threadPatch });
export const folder = z.enum(["recibidos", "destacados", "pospuestos", "enviados", "archivo", "papelera", "spam", "todo"]);
export const templateSchema = z.strictObject({ id: z.uuid(), name: line(80).min(1), subject: line(300).default(""), text: z.string().max(20_000), compartida: z.boolean().default(false) });

/** Direcciones de los agentes: la de Ana y la de Gonzo no coinciden con su identificador interno. */
export const AGENT_LOCAL: Record<Professional, string> = { laia: "laia", marcos: "marcos", carla: "carla", "ana-publicista": "ana", pedro: "pedro", antonio: "antonio", juan: "juan", lucas: "gonzo" };
export const agentName = (id: Professional) => NAMES[id];

export interface Viewer { userId: string; owner: boolean }
/** Leer: miembros. Quien dirige ve los de agentes y compartidos, pero no el buzón personal de otra persona. */
export const canRead = (box: Box, who: Viewer) => box.members.includes(who.userId) || (who.owner && box.kind !== "persona");
/** Enviar: en nombre de un agente, solo quien dirige la empresa. */
export const canSend = (box: Box, who: Viewer) => box.active && (box.kind === "agente" ? who.owner : canRead(box, who));
