// PENDING(2027-03-31) frontera standalone/openbot; el computer no implementa el puerto: ExecutionBackend.
import { z } from "zod";

export type WorkspaceMode = "sample" | "live";
export type Section =
  | "today"
  | "chat"
  | "mail"
  | "calendar"
  | "browser"
  | "files"
  | "activity"
  | "connections"
  | "ideas"
  | "goals"
  | "apps";
export interface Mail {
  id: string;
  threadId: string;
  from: string;
  sender: string;
  to: string[];
  subject: string;
  body: string;
  date: string;
  unread: boolean;
  label: string;
  attachments: string[];
}
export interface CalendarEvent {
  id: string;
  calendarId: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  timeZone: string;
  location: string;
  description: string;
  attendees: string[];
}
export interface Artifact {
  /** Digest verified at durable import publication; absent on legacy files. */
  contentSha256?: string;
  id: string;
  name: string;
  mimeType: string;
  size: number;
  pageCount: number;
  url: string;
  createdAt: string;
  source: string;
  parentId?: string;
  fields?: { name: string; value: string; type: "text" | "checkbox" | "unsupported" }[];
}
export interface BrowserSession {
  id: string;
  title: string;
  url: string;
  status: "idle" | "active" | "closed" | "error";
  updatedAt: string;
  previewUrl?: string;
  consoleUrl?: string;
}
export const emailDraftSchema = z.object({
  provider: z.enum(["google", "resend"]).optional(),
  to: z.array(z.email()).min(1).max(50),
  cc: z.array(z.email()).max(50).default([]),
  bcc: z.array(z.email()).max(50).default([]),
  subject: z
    .string()
    .trim()
    .min(1)
    .max(998)
    .refine((s) => !/[\r\n]/.test(s), "Subject must be a single line"),
  body: z.string().min(1).max(100000),
  attachmentIds: z.array(z.string()).max(10).default([]),
  threadId: z.string().optional(),
  replyToMessageId: z.string().optional(),
});
export const eventDraftSchema = z
  .object({
    calendarId: z.string().default("primary"),
    title: z.string().trim().min(1).max(500),
    start: z.string().min(1),
    end: z.string().min(1),
    allDay: z.boolean().default(false),
    timeZone: z.string().default("America/Los_Angeles"),
    location: z.string().max(2000).default(""),
    description: z.string().max(10000).default(""),
    attendees: z.array(z.email()).max(50).default([]),
  })
  .superRefine((value, ctx) => {
    if (
      !Number.isFinite(Date.parse(value.start)) ||
      !Number.isFinite(Date.parse(value.end)) ||
      Date.parse(value.end) <= Date.parse(value.start)
    ) {
      ctx.addIssue({ code: "custom", message: "End must be after a valid start", path: ["end"] });
    }
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
    const timed = /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/;
    if (
      !(value.allDay ? dateOnly : timed).test(value.start) ||
      !(value.allDay ? dateOnly : timed).test(value.end)
    ) {
      ctx.addIssue({
        code: "custom",
        message: value.allDay
          ? "All-day events need date-only values"
          : "Timed events need an explicit offset",
        path: ["start"],
      });
    }
    try {
      new Intl.DateTimeFormat("en", { timeZone: value.timeZone });
    } catch {
      ctx.addIssue({ code: "custom", message: "Invalid time zone", path: ["timeZone"] });
    }
  });
export const proposalSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("email.send"), data: emailDraftSchema }),
  z.object({ kind: z.literal("calendar.create"), data: eventDraftSchema }),
  z.object({
    kind: z.literal("calendar.update"),
    data: eventDraftSchema.and(z.object({ eventId: z.string().min(1) })),
  }),
  z.object({
    kind: z.literal("calendar.delete"),
    data: z.object({ calendarId: z.string(), eventId: z.string().min(1), title: z.string() }),
  }),
  z.object({
    kind: z.literal("drive.trash"),
    data: z.object({ fileId: z.string().min(1).max(500), name: z.string().min(1).max(400) }),
  }),
  z.object({
    kind: z.literal("drive.rename"),
    data: z.object({ fileId: z.string().min(1).max(500), name: z.string().min(1).max(400) }),
  }),
]);
export type EmailDraft = z.infer<typeof emailDraftSchema>;
export type EventDraft = z.infer<typeof eventDraftSchema>;
export type ProposalInput = z.infer<typeof proposalSchema>;
export interface ActionProposal {
  provider?: "google" | "resend";
  target?: CalendarEvent;
  targetVersion?: string;
  taskId?: string;
  account?: string;
  connectionId?: string;
  // APPROVAL_CAPABILITY_BINDING_V1 - capability que la aprobacion autoriza.
  // El binding del runner la exige; ausente deniega.
  capabilityId?: string;
  id: string;
  title: string;
  kind: ProposalInput["kind"];
  data: Record<string, unknown>;
  // C3_ACTION_SCHEDULED_V1 - estado intermedio para undo en servidor.
  status:
    | "awaiting_review"
    | "scheduled"
    | "executing"
    | "succeeded"
    | "failed"
    | "outcome_unknown"
    | "denied"
    | "cancelled"
    | "expired";
  signers?: string[];
  needed?: number;
  executeAt?: string | null;
  hash: string;
  createdAt: string;
  expiresAt: string;
  result?: string;
  effectReceipt?: import("./execution-context.ts").WorkspaceExecutionEffect;
  error?: string;
  // ACTION_PROPOSAL_ATTEMPTS_SCHEMA_V1
  attempts?: number;
}
export interface ActivityEntry {
  id: string;
  title: string;
  detail: string;
  date: string;
  status: string;
  actionId?: string;
}
export interface Connection {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "sample" | "unconfigured" | "unavailable";
  account?: string;
  capabilities: string[];
}
export interface Workspace {
  mode: WorkspaceMode;
  profile: { name: string; email: string };
  mail: Mail[];
  events: CalendarEvent[];
  files: Artifact[];
  browsers: BrowserSession[];
  actions: ActionProposal[];
  activity: ActivityEntry[];
  connections: Connection[];
  runtime: {
    provider: "sample" | "model" | "openbot";
    configured: boolean;
    openbotConfigured: boolean;
    richThreads?: boolean;
  };
}

/** Provider-independent boundary: OpenBot/AG-UI runs never dictate presentation. */
export interface ExecutionBackend {
  readonly kind: "standalone" | "openbot";
  readonly capabilities: readonly string[];
  health(): Promise<{ available: boolean; detail: string }>;
}

export type { ComputerCommand, ComputerDirectory, ComputerSnapshot } from "./computer.ts";



export * from "./sop.ts";
export * from "./errors.ts";
// EXPORT_BUSINESS_V1
export * from "./business.ts";
// EXPORT_KERNEL_V1 - contrato del kernel para el engine.
export * from "./kernel.ts";
// EXPORT_BUSINESS_OS_V1 - contratos del Business OS.
export * from "./execution-context.ts";
export * from "./goal.ts";
export * from "./outcome.ts";
export * from "./capability.ts";
export * from "./plan.ts";
export * from "./runtime.ts";
export * from "./verification.ts";
export * from "./messaging.ts";
export * from "./policy-context.ts";
// EXPORT_BUSINESS_OS_V2 - contratos de segunda capa.
export * from "./truth.ts";
export * from "./entity-resolution.ts";
export * from "./business-schema.ts";
export * from "./reaction.ts";
export * from "./learning.ts";
export * from "./workspace-spec.ts";
export * from "./live.ts";
export * from "./views.ts";

// AGENT_PERSONA_V1 - personas funcionales del sistema.
export * from "./agent-persona.ts";
// DOMAIN_INDEX_POLICY_V1 - exporta policy.ts y classification.ts (F2).
export * from "./policy.ts";
export * from "./classification.ts";
// DOMAIN_INDEX_ACTOR_V1 - exporta actor.ts y jwt.ts (F1).
export * from "./actor.ts";
export * from "./jwt.ts";
// DOMAIN_INDEX_ASSIGNMENT_V1 - exporta assignment.ts (F3.1) y flow.ts (F3.2).
export * from "./assignment.ts";
export * from "./flow.ts";
// DOMAIN_INDEX_CONFLICT_V1 - exporta conflict.ts (F4).
export * from "./conflict.ts";
// COGNITION_CARD_INDEX_V1 - tarjeta cognitiva separada de las tarjetas fijas.
export * from "./cognition-card.ts";

export * from "./semantic-lexicon.ts";
export * from "./representation-ontology.ts";
