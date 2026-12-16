// WORKSPACE_FILES_TENANT_V2 - todos los this.files.import pasan tenantId.
import { createHash, randomUUID } from "node:crypto";
import type {
  ActionProposal,
  ActivityEntry,
  Artifact,
  BrowserSession,
  CalendarEvent,
  EventDraft,
  Mail,
  ProposalInput,
  Workspace,
} from "../../../packages/domain/src/index.ts";
import { type DriveFile, GoogleClient } from "../../../packages/integrations/src/google.ts";
import { createSamplePdf } from "../../../packages/integrations/src/pdf.ts";
import type { ActionService } from "./actions.ts";
import { agentConfigured } from "./agent.ts";
import type { Config } from "./config.ts";
import type { Store } from "./db.ts";
import { AppError } from "./errors.ts";
import { logWarn } from "./log.ts";
import type { Files } from "./files.ts";
import type { GoogleAuth } from "./google-auth.ts";
import type { RagService } from "./engine/rag.ts";

import type { WorkspaceExecutionEffect } from "../../../packages/domain/src/execution-context.ts";
export type WorkspaceEffect = WorkspaceExecutionEffect;

// GMAIL_REPLY_GUARD_V1 (campana 15) - direcciones canonicas de una cabecera.
// El texto del correo es dato, no instruccion: solo se responde a quien ya
// participa en el hilo revisado.
function addressesIn(value: string | undefined): string[] {
  return (value ?? "").toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) ?? [];
}

// CALENDAR_SLOT_API_V1 (campana 16) - la zona declarada debe ser IANA: un
// nombre suelto produciria horas equivocadas en el siguiente cambio de hora.
function ianaZone(value: string): string {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    throw new AppError("Use a valid IANA time zone for the calendar", 422);
  }
}

// CALENDAR_LOCAL_TIME_V1 - instante -> hora local con offset explicito, para
// que dos huecos a los lados de un cambio de hora no compartan offset.
function zonedIso(instant: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "longOffset",
  }).formatToParts(new Date(instant));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const name = get("timeZoneName");
  const offset = name === "GMT" ? "+00:00" : /^GMT([+-]\d{2}:\d{2})$/.exec(name)?.[1];
  if (!offset) throw new AppError("The calendar time zone has no usable offset", 422);
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}:${get("second")}${offset}`;
}

export class WorkspaceService {
  private seeding = new Map<string, Promise<void>>();
  private calendarLocks = new Map<string, Promise<void>>();
  constructor(
    // WORKSPACE_TENANT_STORE_V1 — acepta Store o TenantScopedStore.
    // Ver: docs/audits/07-aislamiento-multi-tenant/miniaudit.md.
    private readonly db: Store | import("./db-tenant.ts").TenantScopedStore,
    private readonly config: Config,
    private readonly files: Files,
    private readonly googleAuth: GoogleAuth,
    private readonly rag: RagService,
  ) {}

  /**
   * CALENDAR_WRITE_LOCK_V1 (campana 16) - la revalidacion y la escritura de un
   * calendario propio no se solapan: dos aprobaciones simultaneas del mismo
   * hueco no pueden crear dos eventos.
   */
  private async serialized<T>(key: string, work: () => Promise<T>): Promise<T> {
    const previous = this.calendarLocks.get(key);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    this.calendarLocks.set(key, gate);
    await previous;
    try {
      return await work();
    } finally {
      release();
      if (this.calendarLocks.get(key) === gate) this.calendarLocks.delete(key);
    }
  }

  google(owner: string, connectionId?: string) {
    return new GoogleClient({
      getAccessToken: () => this.googleAuth.accessToken(owner, connectionId),
    });
  }
  async connection(owner: string) {
    if (this.config.mode === "sample") {
      const value = await this.db.get<{ enabled: boolean; connectionId?: string }>(
        owner,
        "settings",
        "google",
      );
      return value?.enabled === false
        ? null
        : { id: value?.connectionId ?? "sample-google", account: "alex@example.com" };
    }
    // AG7_CONNECTION_GENERATION_V1: the CAS generation lives in the credential
    // record, not in the decrypted OAuth token payload.
    const connection = await this.googleAuth.connection(owner);
    return connection
      ? {
          id: connection.id,
          account: connection.account,
          ...(connection.generation ? { generation: connection.generation } : {}),
        }
      : null;
  }
  async reviewConnection(owner: string, capabilityId: string) {
    if (capabilityId !== "send_email" && capabilityId !== "create_calendar_event") return null;
    const connection = await this.connection(owner);
    if (!connection?.id || !connection.account || !("generation" in connection) || !connection.generation) return null;
    return { provider: "google", account: connection.account, connectionId: connection.id,
      connectionGeneration: connection.generation };
  }
  async connected(owner: string) {
    return this.config.mode === "sample"
      ? (await this.db.get<{ enabled: boolean }>(owner, "settings", "google"))?.enabled !== false
      : Boolean(await this.googleAuth.tokens(owner));
  }
  async calendars(owner: string) {
    const connection = await this.connection(owner);
    if (!connection) return [];
    if (this.config.mode === "sample")
      return [
        {
          id: "primary",
          name: "Personal",
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          accessRole: "owner",
        },
      ];
    return this.google(owner, connection.id).listCalendars();
  }
  async events(
    owner: string,
    options: { calendarId?: string; timeMin?: string; timeMax?: string } = {},
  ) {
    const connection = await this.connection(owner);
    if (!connection) return [];
    if (this.config.mode === "live") return this.google(owner, connection.id).listEvents(options);
    return (await this.db.list<CalendarEvent>(owner, "events"))
      .filter(
        (event) =>
          event.calendarId === (options.calendarId ?? "primary") &&
          (!options.timeMax || Date.parse(event.start) < Date.parse(options.timeMax)) &&
          (!options.timeMin || Date.parse(event.end) > Date.parse(options.timeMin)),
      )
      .sort((a, b) => a.start.localeCompare(b.start));
  }

  /**
   * CALENDAR_AUTHORIZED_V1 (campana 16) - solo se escribe en un calendario que
   * la conexion lista y con permiso de escritura; el id que proponga el modelo
   * nunca basta.
   */
  private async writableCalendar(
    owner: string,
    connectionId: string | undefined,
    calendarId: string,
  ): Promise<{ id: string; timeZone: string }> {
    if (this.config.mode === "sample") {
      if (calendarId !== "primary")
        throw new AppError("Choose a calendar you can write to", 409);
      return { id: "primary", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone };
    }
    const calendars = await this.google(owner, connectionId).listCalendars();
    const calendar = calendars.find((entry) => entry.id === calendarId);
    if (!calendar) throw new AppError("Choose a calendar you can write to", 409);
    if (calendar.accessRole === "reader" || calendar.accessRole === "freeBusyReader")
      throw new AppError("That calendar is read-only; choose one you can write to", 409);
    return { id: calendar.id, timeZone: ianaZone(calendar.timeZone) };
  }

  /**
   * CALENDAR_CONFLICT_V1 (campana 16) - un hueco solo vale si sigue libre en
   * este momento: se consulta al preparar y otra vez, ya serializado, justo
   * antes de escribir.
   */
  private async busyEvent(owner: string, data: EventDraft): Promise<CalendarEvent | null> {
    const events = await this.events(owner, {
      calendarId: data.calendarId,
      timeMin: data.allDay ? `${data.start}T00:00:00Z` : data.start,
      timeMax: data.allDay ? `${data.end}T23:59:59Z` : data.end,
    });
    const from = data.allDay ? Date.parse(`${data.start}T00:00:00Z`) : Date.parse(data.start);
    const to = data.allDay ? Date.parse(`${data.end}T00:00:00Z`) : Date.parse(data.end);
    return (
      events.find((event) => {
        if (data.allDay) {
          const day = event.start.slice(0, 10);
          return day >= data.start && day < data.end;
        }
        return Date.parse(event.start) < to && Date.parse(event.end) > from;
      }) ?? null
    );
  }

  /**
   * CALENDAR_AVAILABILITY_V1 (campana 16) - huecos reales de al menos la
   * duracion pedida dentro de una ventana acotada, en la zona del calendario y
   * con el offset que corresponde a cada lado de un cambio de hora.
   */
  async availability(
    owner: string,
    options: {
      calendarId?: string;
      timeMin: string;
      timeMax: string;
      durationMinutes?: number;
    },
  ) {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    const calendar = await this.writableCalendar(
      owner,
      connection.id,
      options.calendarId ?? "primary",
    );
    const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
    if (!timestamp.test(options.timeMin) || !timestamp.test(options.timeMax))
      throw new AppError("Use a date-time with an explicit offset", 422);
    const from = Date.parse(options.timeMin);
    const to = Date.parse(options.timeMax);
    if (!(to > from) || to - from > 31 * 24 * 60 * 60 * 1000)
      throw new AppError("Choose a window between one moment and 31 days", 422);
    const durationMinutes = options.durationMinutes ?? 30;
    if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 480)
      throw new AppError("Choose a duration between 5 and 480 minutes", 422);
    const events = await this.events(owner, {
      calendarId: calendar.id,
      timeMin: options.timeMin,
      timeMax: options.timeMax,
    });
    const busy = events
      .map((event) => [Date.parse(event.start), Date.parse(event.end)] as const)
      .filter(([start, end]) => Number.isFinite(start) && Number.isFinite(end));
    const step = 15 * 60 * 1000;
    const length = durationMinutes * 60 * 1000;
    const slots: { start: string; end: string }[] = [];
    const limit = Math.ceil(from / step) * step;
    for (let start = limit; start + length <= to && slots.length < 20; start += step) {
      const end = start + length;
      if (busy.some(([busyStart, busyEnd]) => busyStart < end && busyEnd > start)) continue;
      slots.push({
        start: zonedIso(start, calendar.timeZone),
        end: zonedIso(end, calendar.timeZone),
      });
    }
    return {
      calendarId: calendar.id,
      timeZone: calendar.timeZone,
      timeMin: zonedIso(from, calendar.timeZone),
      timeMax: zonedIso(to, calendar.timeZone),
      durationMinutes,
      slots,
    };
  }

  private async cacheMail(owner: string, mail: Mail[], connectionId: string) {
    const imports = await this.db.list<{ id: string; artifactId: string; connectionId?: string }>(
      owner,
      "imports",
    );
    const result = mail.map((message) => ({
      ...message,
      attachments: message.attachments.map(
        (ref) =>
          imports.find((i) => i.id === ref && i.connectionId === connectionId)?.artifactId ?? ref,
      ),
    }));
    for (const message of result) await this.db.put(owner, "mail", { ...message, connectionId });
    return result;
  }
  async thread(owner: string, id: string) {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    const mail =
      this.config.mode === "sample"
        ? (await this.db.list<Mail>(owner, "mail")).filter((m) => m.threadId === id)
        : await this.cacheMail(
            owner,
            await this.google(owner, connection.id).getThread(id),
            connection.id,
          );
    if (!mail.length) throw new AppError("Mail thread not found", 404);
    return mail.sort((a, b) => a.date.localeCompare(b.date));
  }
  async searchMail(owner: string, query: string) {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    if (this.config.mode === "live")
      return this.cacheMail(
        owner,
        await this.google(owner, connection.id).listMail(query || "in:inbox"),
        connection.id,
      );
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return (await this.db.list<Mail>(owner, "mail"))
      .filter(
        (message) =>
          !/^Sent\b/i.test(message.label) &&
          words.every((word) =>
            `${message.sender} ${message.from} ${message.subject} ${message.body}`
              .toLowerCase()
              .includes(word),
          ),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  async ensureSample(owner: string, actions: ActionService) {
    if (this.config.mode !== "sample") return;
    const active = this.seeding.get(owner);
    if (active) return active;
    const task = this.seed(owner, actions).finally(() => this.seeding.delete(owner));
    this.seeding.set(owner, task);
    await task;
  }
  private async seed(owner: string, actions: ActionService) {
    if (await this.db.get(owner, "settings", "seeded")) return;
    const file = await this.files.import(
      owner,
      "Field trip permission slip.pdf",
      await createSamplePdf(),
      "Gmail · Lincoln Middle School",
      "default", // FALLBACK_TENANT_V1
    );
    const now = new Date();
    const at = (h: number, m = 0) => {
      const d = new Date(now);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };
    const mails: Mail[] = [
      {
        id: "mail-fieldtrip",
        threadId: "trip-thread",
        sender: "Lincoln Middle School",
        from: "office@lincoln.example",
        to: ["alex@example.com"],
        subject: "A little reminder: permission slips are due Friday",
        body: "Hi Alex,\n\nOur class is heading to the aquarium this Friday. Please complete the attached permission slip and send it back when you have a moment.\n\nWe’ll leave school at 8:15 AM and return by 4:30 PM. Please pack lunch and a water bottle.\n\nThank you!\nMs. Rivera\n\nThis message is included with your local workspace.",
        date: at(8, 42),
        unread: true,
        label: "School",
        attachments: [file.id],
      },
      {
        id: "mail-design",
        threadId: "design-thread",
        sender: "Jamie Chen",
        from: "jamie@example.com",
        to: ["alex@example.com"],
        subject: "Coffee and a catch-up?",
        body: "Hey Alex,\n\nWould love to catch up this week. I’m free Thursday afternoon. How does 3 PM at Bluebird Coffee sound?\n\nJamie\n\nThis invitation is part of your local workspace.",
        date: at(8, 15),
        unread: true,
        label: "Personal",
        attachments: [],
      },
      {
        id: "mail-stay",
        threadId: "stay-thread",
        sender: "The Seabird",
        from: "stay@seabird.example",
        to: ["alex@example.com"],
        subject: "Your weekend, all sorted",
        body: "Your reservation is confirmed.\n\nCheck-in: Friday, 3 PM\nCheck-out: Sunday, 11 AM\n\nThis fictional reservation demonstrates how Laia can organize travel details.",
        date: at(7, 30),
        unread: false,
        label: "Travel",
        attachments: [],
      },
      {
        id: "mail-studio",
        threadId: "studio-thread",
        sender: "Studio North",
        from: "hello@studionorth.example",
        to: ["alex@example.com"],
        subject: "Notes from our last conversation",
        body: "Thanks for a thoughtful conversation yesterday. Let’s use our next session to review the prototype and pick the three flows for testing.\n\nThis project is part of your local workspace.",
        date: new Date(now.getTime() - 86400000).toISOString(),
        unread: false,
        label: "Work",
        attachments: [],
      },
    ];
    for (const mail of mails) await this.db.put(owner, "mail", mail);
    const base = {
      calendarId: "primary",
      allDay: false,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      description: "A little time to catch up",
      attendees: [],
    };
    for (const event of [
      {
        ...base,
        id: "event-standup",
        title: "A slow start · morning walk",
        start: at(9),
        end: at(9, 30),
        location: "Neighborhood",
      },
      {
        ...base,
        id: "event-review",
        title: "Design catch-up",
        start: at(11),
        end: at(11, 45),
        location: "Studio North",
      },
      {
        ...base,
        id: "event-lunch",
        title: "Lunch with Maya",
        start: at(13),
        end: at(14),
        location: "Little Saint",
      },
    ])
      await this.db.put(owner, "events", event);
    await actions.propose(owner, {
      kind: "calendar.create",
      data: {
        ...base,
        title: "Coffee with Jamie",
        start: at(15),
        end: at(16),
        location: "Bluebird Coffee",
        description: "Catch up over coffee",
        attendees: ["jamie@example.com"],
      },
    });
    await this.db.put(owner, "settings", { id: "google", enabled: true });
    await this.db.put(owner, "settings", { id: "seeded", value: true });
  }
  async snapshot(owner: string, query?: string): Promise<Workspace> {
    let mail: Mail[], events: CalendarEvent[];
    const connected = await this.connected(owner);
    if (this.config.mode === "live" && connected) {
      const connection = await this.connection(owner);
      if (!connection) throw new AppError("Google is disconnected", 409);
      const google = this.google(owner, connection.id);
      [mail, events] = await Promise.all([google.listMail(query), google.listEvents()]);
      mail = await this.cacheMail(owner, mail, connection.id);
      for (const event of events) await this.db.put(owner, "events", event);
    } else if (this.config.mode === "sample" && connected) {
      mail = await this.db.list<Mail>(owner, "mail");
      events = await this.db.list<CalendarEvent>(owner, "events");
      if (query)
        mail = mail.filter((m) =>
          `${m.sender} ${m.subject} ${m.body}`.toLowerCase().includes(query.toLowerCase()),
        );
    } else {
      mail = [];
      events = [];
    }
    const tokens = this.config.mode === "live" ? await this.googleAuth.tokens(owner) : null;
    return {
      mode: this.config.mode,
      profile: {
        name: this.config.mode === "sample" ? "Alex" : "You",
        email: tokens?.account ?? (this.config.mode === "sample" ? "alex@example.com" : ""),
      },
      mail: mail.sort((a, b) => b.date.localeCompare(a.date)),
      events: events.sort((a, b) => a.start.localeCompare(b.start)),
      files: await this.files.list(owner),
      browsers: await this.db.list<BrowserSession>(owner, "browsers"),
      actions: await this.db.list<ActionProposal>(owner, "actions"),
      activity: await this.db.list<ActivityEntry>(owner, "activity"),
      connections: [
        {
          id: "google",
          name: "Google",
          status: connected
            ? this.config.mode === "sample"
              ? "sample"
              : "connected"
            : "disconnected",
          account:
            tokens?.account ?? (this.config.mode === "sample" ? "alex@example.com" : undefined),
          capabilities:
            this.config.mode === "sample" ? ["Gmail", "Calendar"] : (tokens?.scopes ?? []),
        },
        {
          id: "browser",
          name: "Browser",
          status: this.config.workerUrl && this.config.workerToken ? "connected" : "unconfigured",
          capabilities: ["Persistent sessions", "PDF downloads"],
        },
        {
          id: "openbot",
          name: "OpenBot",
          // El adaptador existe (packages/backends/src/openbot.ts) pero este build no lo
          // cablea: se anuncia como no disponible en vez de fingir un runtime.
          status: "unavailable",
          capabilities: ["Adaptador OpenBot en packages/backends, no habilitado en este build"],
        },
      ],
      runtime: {
        provider: this.config.agentBackend === "sample" ? "sample" : "model",
        configured: agentConfigured(this.config),
        // Siempre false: no hay runtime OpenBot cableado. El campo sigue por compatibilidad
        // con clientes que ya lo leen.
        openbotConfigured: false,
        richThreads: false,
      },
    };
  }
  /** The owner's Drive files: local artifacts in sample mode, live Google Drive otherwise. */
  async driveFiles(owner: string, query?: string): Promise<DriveFile[]> {
    // DRIVE_REVOKE_CLEANUP_V1 (campana 12) - listar tambien reconcilia: una
    // conexion revocada deja de aportar documentos al indice.
    await this.reconcileDriveSources(owner);
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    if (this.config.mode === "sample") {
      const needle = query?.trim().toLowerCase();
      const files = await this.db.list<Artifact>(owner, "files");
      return files
        .filter((file) => !needle || file.name.toLowerCase().includes(needle))
        .slice(0, 50)
        .map((file) => ({
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          size: file.size,
          modifiedTime: file.createdAt,
        }));
    }
    return this.google(owner, connection.id).listDriveFiles(query);
  }
  /** Bounded text for one Drive file. Sample files report a note instead of content. */
  async readDriveFile(
    owner: string,
    fileId: string,
  ): Promise<{ file: DriveFile; text?: string; note?: string }> {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    if (this.config.mode === "sample") {
      const file = await this.files.get(owner, fileId);
      return {
        file: {
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          size: file.size,
          modifiedTime: file.createdAt,
        },
        note: "Sample workspace files have no readable text. Connect Google in live mode to read Drive files.",
      };
    }
    // DRIVE_READ_NOT_INDEX_V1 (campana 12) - leer no indexa. Antes solo se
    // autoingeria el texto de mas de 20000 caracteres, en segundo plano: un
    // documento corto nunca entraba al indice y un fallo era invisible.
    return this.google(owner, connection.id).readDriveFile(fileId);
  }

  /**
   * DRIVE_SELECT_TO_INDEX_V1 (campana 12) - indexar es una seleccion explicita:
   * se relee de Drive y se registran fuente, conexion, revision y estado.
   */
  async indexDriveFile(owner: string, fileId: string, options: { force?: boolean } = {}) {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    const base = {
      sourceId: `drive:${fileId}`,
      sourceName: fileId,
      kind: "drive" as const,
      connectionId: connection.id,
    };
    let read: Awaited<ReturnType<GoogleClient["readDriveFile"]>>;
    try {
      read = await this.google(owner, connection.id).readDriveFile(fileId);
    } catch (error) {
      // RAG_INDEX_FAILURE_V1 - el intento fallido queda visible y la fuente deja
      // de citarse hasta que un reintento la vuelva a indexar.
      await this.rag.recordSourceFailure(
        owner,
        base,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
    const text = read.text?.trim();
    if (!text) throw new AppError(read.note ?? "This Drive file has no readable text", 422);
    const revision = read.file.modifiedTime ?? read.file.createdTime ?? this.driveRevision(text);
    const previous = await this.rag.source(owner, base.sourceId);
    // Reindexar la misma revision no gasta embeddings ni invalida citas vivas.
    if (!options.force && previous?.status === "indexed" && previous.revision === revision)
      return { ...previous, unchanged: true };
    const record = await this.rag.ingestSource(
      owner,
      { ...base, sourceName: read.file.name, revision },
      text,
    );
    return { ...record, unchanged: false };
  }

  /** Revision de respaldo cuando Drive no informa modifiedTime. */
  private driveRevision(text: string) {
    return `sha256:${createHash("sha256").update(text).digest("hex").slice(0, 32)}`;
  }

  /** Fuentes de Drive indexadas, con revision y estado de la ultima ingesta. */
  async driveSources(owner: string) {
    await this.reconcileDriveSources(owner);
    return (await this.rag.sources(owner)).filter((source) => source.kind === "drive");
  }

  /**
   * DRIVE_REVOKE_CLEANUP_V1 (campana 12) - si la conexion cambio o se revoco,
   * los chunks de sus documentos se retiran: sin acceso no se puede citar.
   */
  async reconcileDriveSources(owner: string) {
    const current = (await this.connection(owner))?.id ?? null;
    const removed: string[] = [];
    for (const source of (await this.rag.sources(owner)).filter((item) => item.kind === "drive")) {
      if (source.connectionId !== current) {
        await this.rag.removeSource(owner, source.sourceId);
        removed.push(source.sourceId);
      }
    }
    return removed;
  }

  /** Retirar un documento del indice borra sus chunks y su registro. */
  async forgetDriveSource(owner: string, fileId: string) {
    await this.rag.removeSource(owner, `drive:${fileId}`);
  }
  async prepare(owner: string, input: ProposalInput, connectionId?: string) {
    if (input.kind === "email.send") {
      for (const id of input.data.attachmentIds) await this.files.get(owner, id);
      const draft = input.data;
      // GMAIL_REPLY_GUARD_V1 - una respuesta nace de un hilo ya leido: el
      // destinatario se valida contra sus participantes y el asunto se deriva
      // del mensaje origen, de modo que una instruccion incrustada en el correo
      // no puede redirigir el envio ni cambiar lo que el usuario revisa.
      if (draft.threadId || draft.replyToMessageId) {
        if (!draft.threadId || !draft.replyToMessageId)
          throw new AppError("A reply needs both threadId and replyToMessageId", 409);
        const messages = await this.thread(owner, draft.threadId);
        const source = messages.find((message) => message.id === draft.replyToMessageId);
        if (!source)
          throw new AppError("The source message is not in the reviewed thread", 409);
        const participants = new Set(
          messages.flatMap((message) => [
            ...addressesIn(message.from),
            ...addressesIn(message.sender),
            ...message.to.flatMap((address) => addressesIn(address)),
          ]),
        );
        for (const recipient of [...draft.to, ...draft.cc, ...draft.bcc])
          if (!participants.has(addressesIn(recipient)[0] ?? ""))
            throw new AppError(
              "A reply can only go to participants of the reviewed thread",
              409,
            );
        const subject = /^re:\s*/i.test(draft.subject)
          ? draft.subject
          : `Re: ${source.subject}`;
        return { input: { kind: "email.send", data: { ...draft, subject } } as ProposalInput };
      }
      return { input };
    }
    if (input.kind === "drive.trash" || input.kind === "drive.rename") {
      if (this.config.mode === "sample")
        throw new AppError(
          "Google Drive actions require live mode with a connected Google account",
          409,
        );
      const file = await this.google(owner, connectionId).getDriveFile(input.data.fileId);
      if (input.kind === "drive.trash") {
        // Trash shows the file's current name from Drive so the review is accurate.
        return {
          input: {
            kind: "drive.trash",
            data: { fileId: input.data.fileId, name: file.name },
          } as const,
        };
      }
      // Rename must keep the *requested* name; refreshing it from Drive would silently
      // discard the user's intent and execute a no-op.
      return {
        input: {
          kind: "drive.rename",
          data: { fileId: input.data.fileId, name: input.data.name },
        } as const,
      };
    }
    if (input.kind === "calendar.create") {
      const calendar = await this.writableCalendar(owner, connectionId, input.data.calendarId);
      ianaZone(input.data.timeZone);
      const busy = await this.busyEvent(owner, { ...input.data, calendarId: calendar.id });
      if (busy) throw new AppError(`That slot is already busy: ${busy.title}`, 409);
      return {
        input: {
          kind: "calendar.create",
          data: { ...input.data, calendarId: calendar.id },
        } as ProposalInput,
      };
    }
    if (this.config.mode === "sample") return { input };
    const reviewed = await this.google(owner, connectionId).reviewEvent(
      input.data.calendarId,
      input.data.eventId,
    );
    return {
      input:
        input.kind === "calendar.delete"
          ? { ...input, data: { ...input.data, title: reviewed.event.title } }
          : input,
      target: reviewed.event,
      targetVersion: reviewed.version,
    };
  }
  async execute(
    owner: string,
    input: ProposalInput,
    connectionId?: string,
    targetVersion?: string,
  ): Promise<string> {
    const effect = await this.executeEffect(owner, input, connectionId, targetVersion);
    return effect.summary;
  }

  async executeEffect(
    owner: string,
    input: ProposalInput,
    connectionId?: string,
    targetVersion?: string,
  ): Promise<WorkspaceEffect> {
    if (this.config.mode === "sample") {
      if (input.kind === "drive.trash" || input.kind === "drive.rename")
        throw new AppError(
          "Google Drive actions require live mode with a connected Google account",
          409,
        );
      if (input.kind === "email.send") {
        const id = randomUUID();
        await this.db.put(owner, "mail", {
          id,
          threadId: input.data.threadId ?? id,
          sender: "You",
          from: "alex@example.com",
          to: input.data.to,
          subject: input.data.subject,
          body: input.data.body,
          date: new Date().toISOString(),
          unread: false,
          label: "Sent · local",
          attachments: input.data.attachmentIds,
        });
        return { mode: "sample", state: "simulated", summary: `Saved to local sent mail · ${id}` };
      }
      if (input.kind === "calendar.delete") {
        await this.db.remove(owner, "events", input.data.eventId);
        return { mode: "sample", state: "simulated", summary: "Removed from local calendar" };
      }
      const id = input.kind === "calendar.update" ? input.data.eventId : randomUUID();
      await this.db.put(owner, "events", { ...input.data, id });
      return { mode: "sample", state: "simulated", summary: `Saved to local calendar · ${id}` };
    }
    const tokens = await this.googleAuth.tokens(owner);
    if (!tokens) throw new AppError("Google is disconnected", 409);
    const capability =
      input.kind === "email.send"
        ? "gmail.send"
        : input.kind.startsWith("drive.")
          ? "drive"
          : "calendar.events";
    if (!tokens.scopes.includes(`https://www.googleapis.com/auth/${capability}`))
      throw new AppError("Enable Google write access in Connections before approving", 403);
    if (tokens.connectionId !== connectionId)
      throw new AppError("Google account or connection changed. Prepare a new action.", 409);
    const google = this.google(owner, connectionId);
    // PROVIDER_OUTCOME_V1 (campana 14) - un 5xx o un timeout no confirman ni
    // niegan la escritura: se marca ambigua para conciliar, nunca para reintentar
    // en silencio. Un 4xx es un rechazo definitivo y se propaga tal cual.
    const providerWrite = async <T>(call: () => Promise<T>): Promise<T> => {
      try {
        return await call();
      } catch (error) {
        const markedUnknown =
          (error as { outcomeUnknown?: boolean; code?: string })?.outcomeUnknown === true ||
          (error as { code?: string })?.code === "outcome_unknown";
        const transient = [408, 429].includes((error as { status?: number })?.status ?? 0);
        if (markedUnknown) throw error;
        if (!transient && error instanceof AppError && error.status < 500) throw error;
        const status = (error as { status?: number })?.status;
        if (!transient && typeof status === "number" && status >= 400 && status < 500) throw error;
        throw Object.assign(
          new AppError(
            "The provider did not confirm the write; its outcome is uncertain. Check it there before retrying.",
            502,
          ),
          { outcomeUnknown: true, code: "outcome_unknown" },
        );
      }
    };
    if ((input.kind === "calendar.update" || input.kind === "calendar.delete") && !targetVersion)
      throw new AppError(
        "This calendar review predates target-version checks. Prepare a new review.",
        409,
      );
    if (input.kind === "email.send") {
      const attachments = await Promise.all(
        input.data.attachmentIds.map(async (id) => {
          const file = await this.files.get(owner, id);
          return {
            name: file.name,
            mimeType: file.mimeType,
            bytes: await this.files.bytes(owner, id),
          };
        }),
      );
      const receipt = await providerWrite(() => google.sendEmail(input.data, attachments));
      // GMAIL_SEND_RECEIPT_V1 - el recibo conserva el hilo real que devuelve el
      // proveedor, no solo el id: es lo que Laia relee como evidencia.
      const sentThread = receipt.threadId ?? input.data.threadId;
      return {
        mode: "live",
        state: "accepted",
        evidence: {
          family: "gmail",
          messageId: receipt.id,
          ...(receipt.threadId ? { threadId: receipt.threadId } : {}),
        },
        summary: `Gmail sent message · ${receipt.id}${sentThread ? ` · thread ${sentThread}` : ""}`,
      };
    }
    if (input.kind === "drive.trash") {
      await providerWrite(() => google.trashDriveFile(input.data.fileId));
      return {
        mode: "live",
        state: "accepted",
        evidence: { family: "drive", fileId: input.data.fileId, operation: "trash" },
        summary: `Moved Google Drive file to trash · ${input.data.name}`,
      };
    }
    if (input.kind === "drive.rename") {
      const file = await providerWrite(() =>
        google.renameDriveFile(input.data.fileId, input.data.name),
      );
      return {
        mode: "live",
        state: "accepted",
        evidence: { family: "drive", fileId: file.id, operation: "rename" },
        summary: `Renamed Google Drive file · ${file.name}`,
      };
    }
    if (input.kind === "calendar.create") {
      const calendar = await this.writableCalendar(owner, connectionId, input.data.calendarId);
      const event = await this.serialized(`calendar:${owner}:${calendar.id}`, async () => {
        // CALENDAR_REVALIDATE_V1 - entre la revision y la aprobacion el hueco
        // pudo ocuparse: se comprueba dentro del turno serializado.
        const busy = await this.busyEvent(owner, { ...input.data, calendarId: calendar.id });
        if (busy)
          throw Object.assign(
            new AppError(`That slot was taken before writing: ${busy.title}`, 409),
            { outcome: "rejected_before_dispatch" },
          );
        const created = await providerWrite(() =>
          google.createEvent({ ...input.data, calendarId: calendar.id }),
        );
        // CALENDAR_EVENT_LINK_V1 - el evento y su enlace quedan persistidos; el
        // recibo puede releerse con eventReceipt si el proveedor no responde.
        await this.db.put(owner, "events", created).catch(() => {
          logWarn("workspace.cache_degraded", { provider: "google", operation: "calendar.create" });
        });
        return created;
      });
      return {
        mode: "live",
        state: "accepted",
        evidence: {
          family: "calendar",
          calendarId: calendar.id,
          eventId: event.id,
          operation: "create",
        },
        summary: `Google Calendar event · ${event.id}${event.link ? ` · ${event.link}` : ""}`,
      };
    }
    if (input.kind === "calendar.delete") {
      await providerWrite(() =>
        google.deleteEvent(input.data.calendarId, input.data.eventId, targetVersion),
      );
      await this.db.remove(owner, "events", input.data.eventId).catch(() => {
        logWarn("workspace.cache_degraded", { provider: "google", operation: "calendar.delete" });
      });
      return {
        mode: "live",
        state: "accepted",
        evidence: {
          family: "calendar",
          calendarId: input.data.calendarId,
          eventId: input.data.eventId,
          operation: "delete",
        },
        summary: `Deleted Google Calendar event · ${input.data.eventId}`,
      };
    }
    const event = await providerWrite(() =>
      google.updateEvent(input.data.eventId, input.data, targetVersion),
    );
    await this.db.put(owner, "events", event).catch(() => {
      logWarn("workspace.cache_degraded", { provider: "google", operation: "calendar.update" });
    });
    return {
      mode: "live",
      state: "accepted",
      evidence: {
        family: "calendar",
        calendarId: event.calendarId ?? input.data.calendarId ?? "primary",
        eventId: event.id,
        operation: "update",
      },
      summary: `Google Calendar event · ${event.id}`,
    };
  }
  /** GMAIL_RECEIPT_EVIDENCE_V1 (campana 15) - evidencia minima del envio real. */
  async emailReceipt(owner: string, messageId: string, expectedConnectionId?: string) {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    if (expectedConnectionId && connection.id !== expectedConnectionId)
      throw new AppError("Google connection changed before receipt verification", 409);
    return this.google(owner, connection.id).messageReceipt(messageId);
  }
  /** CALENDAR_EVENT_RECEIPT_V1 (campana 16) - evidencia minima del evento real. */
  async eventReceipt(owner: string, calendarId: string, eventId: string, expectedConnectionId?: string) {
    if (this.config.mode === "sample")
      throw new AppError(
        "Calendar evidence requires live mode with a connected Google account",
        409,
      );
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    if (expectedConnectionId && connection.id !== expectedConnectionId)
      throw new AppError("Google connection changed before receipt verification", 409);
    return this.google(owner, connection.id).eventReceipt(calendarId, eventId);
  }
  async importAttachment(owner: string, reference: string): Promise<Artifact> {
    const connection = await this.connection(owner);
    if (!connection) throw new AppError("Google is disconnected", 409);
    const cached = await this.db.get<{ artifactId: string; connectionId?: string }>(
      owner,
      "imports",
      reference,
    );
    if (cached && cached.connectionId === connection.id)
      return this.files.signed(owner, await this.files.get(owner, cached.artifactId));
    // SAFE_ATTACHMENT_REF — el filename puede contener ":" porque encodeURIComponent no lo
// escapa. Partimos por los dos primeros ":" y dejamos el resto intacto.
const firstColon = reference.indexOf(":");
const secondColon = reference.indexOf(":", firstColon + 1);
if (firstColon < 0 || secondColon < 0) throw new AppError("Attachment reference is invalid");
const messageId = reference.slice(0, firstColon);
const attachmentId = reference.slice(firstColon + 1, secondColon);
const filename = reference.slice(secondColon + 1);
    if (!messageId || !attachmentId || !filename)
      throw new AppError("Attachment reference is invalid");
    const message = await this.db.get<Mail & { connectionId?: string }>(owner, "mail", messageId);
    if (!message?.attachments.includes(reference) || message.connectionId !== connection.id)
      throw new AppError("Attachment not found. Refresh the current account's inbox.", 404);
    const file = await this.files.import(
      owner,
      decodeURIComponent(filename),
      await this.google(owner, connection.id).getAttachment(messageId, attachmentId),
      `Gmail · ${message.subject}`,
      "default", // FALLBACK_TENANT_V1
    );
    await this.db.put(owner, "imports", {
      id: reference,
      artifactId: file.id,
      connectionId: connection.id,
    });
    return file;
  }
}