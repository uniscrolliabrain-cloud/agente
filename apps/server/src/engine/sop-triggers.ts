import type { SOP } from "../../../../packages/domain/src/sop.ts";
import type { TenantScopedStore } from "../db-tenant.ts";
import { AppError } from "../errors.ts";
import {
  LeadsService,
  detectFollowUpReply,
  looksLikeOptOut,
  type InboundFollowUpMessage,
} from "./leads.ts";
import type { GoogleMapsClient } from "../../../../packages/integrations/src/google-maps.ts";
import { currentTenantScope } from "../tenant-scope.ts";
import { backgroundFailure } from "../log.ts";
import { enSuHora, zonaDe } from "../zona.ts";
import type { AgentService } from "./service.ts";

interface TriggerState {
  id: string;
  lastFiredAt?: string;
  seenMessageIds?: string[];
}

/**
 * Parses the SOP.trigger.value for cron-style SOPs. Supported forms:
 *   - every:Nm          every N minutes (1-59)
 *   - every:Nh          every N hours (1-23)
 *   - daily:HH:MM       once per day at HH:MM, by the clock of `zone`
 *   - weekly:DOW:HH:MM  once per week (mon|tue|wed|thu|fri|sat|sun) at HH:MM, same clock
 *
 * Anything else is rejected at parse time so a typo cannot silently never fire.
 */
export function parseCron(value: string, zone = "UTC"): (now: Date) => boolean {
  const matches = parseWall(value);
  return (now) => matches(enSuHora(now, zone));
}
/** CRON_PUNTUAL_V1 - lo que se acepta de tarde: un reinicio o una pasada lenta no se salta el día. */
const LATE_MINUTES = 60;
/** El último minuto en que tocaba, dentro del margen, o nulo. */
export function lastDue(value: string, now: Date, zone = "UTC"): string | null {
  const matches = parseCron(value, zone), minute = Math.floor(now.getTime() / 60_000);
  for (let back = 0; back < LATE_MINUTES; back++) {
    const at = new Date((minute - back) * 60_000);
    if (matches(at)) return at.toISOString().slice(0, 16);
  }
  return null;
}
function parseWall(value: string): (now: Date) => boolean {
  const trimmed = value.trim();
  const everyMin = /^every:(\d{1,2})m$/.exec(trimmed);
  if (everyMin) {
    const n = Number(everyMin[1]);
    if (n < 1 || n > 59) throw new AppError("Cron 'every:Nm' requires N between 1 and 59", 422);
    // El mantenimiento corre cada 60 s, asi que solo se evalua el minuto UTC actual. El
    // filtro `getUTCSeconds() < 30` que habia aqui moria: si la fase del interval caia en
    // >= 30 s la comprobacion nunca pasaba y el SOP programado no disparaba nunca. La
    // deduplicacion por minuto la da el bucket de sop-trigger-state y la idempotencyKey
    // `sop-cron:<id>:<bucket>`.
    return (now) => now.getUTCMinutes() % n === 0;
  }
  const everyHour = /^every:(\d{1,2})h$/.exec(trimmed);
  if (everyHour) {
    const n = Number(everyHour[1]);
    if (n < 1 || n > 23) throw new AppError("Cron 'every:Nh' requires N between 1 and 23", 422);
    return (now) => now.getUTCHours() % n === 0 && now.getUTCMinutes() === 0;
  }
  const daily = /^daily:(\d{2}):(\d{2})$/.exec(trimmed);
  if (daily) {
    const h = Number(daily[1]);
    const m = Number(daily[2]);
    if (h > 23 || m > 59) throw new AppError("Cron 'daily:HH:MM' requires valid time", 422);
    return (now) => now.getUTCHours() === h && now.getUTCMinutes() === m;
  }
  const weekly = /^weekly:(mon|tue|wed|thu|fri|sat|sun):(\d{2}):(\d{2})$/.exec(trimmed);
  if (weekly) {
    const days: Record<string, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
    const dow = days[weekly[1]];
    const h = Number(weekly[2]);
    const m = Number(weekly[3]);
    if (h > 23 || m > 59) throw new AppError("Cron 'weekly:DAY:HH:MM' requires valid time", 422);
    return (now) => now.getUTCDay() === dow && now.getUTCHours() === h && now.getUTCMinutes() === m;
  }
  // SOP_CRON_MONTHLY_V1 - `monthly:DD:HH:MM`. El SOP de conciliacion de la
  // agencia ya usaba este formato y el parser lo rechazaba en cada tick de
  // mantenimiento ("Unsupported cron value…"): el cierre mensual no se habria
  // ejecutado nunca, sin mas sintoma que un error en el log del worker. Se
  // limita el dia a 1-28 para que exista en todos los meses.
  const monthly = /^monthly:(\d{1,2}):(\d{2}):(\d{2})$/.exec(trimmed);
  if (monthly) {
    const day = Number(monthly[1]);
    const h = Number(monthly[2]);
    const m = Number(monthly[3]);
    if (day < 1 || day > 28) {
      throw new AppError("Cron 'monthly:DD:HH:MM' requires DD between 1 and 28", 422);
    }
    if (h > 23 || m > 59) throw new AppError("Cron 'monthly:DD:HH:MM' requires valid time", 422);
    return (now) =>
      now.getUTCDate() === day && now.getUTCHours() === h && now.getUTCMinutes() === m;
  }
  throw new AppError(
    `Unsupported cron value "${value}". Use every:Nm, every:Nh, daily:HH:MM, weekly:day:HH:MM or monthly:DD:HH:MM`,
    422,
  );
}

// SOP_TRIGGER_VALIDATION_V1 (core-05 PS-05, S27/S31) - un disparador se valida
// al guardarlo, no en cada pasada de mantenimiento. El matcher de correo se
// ejecuta sincrono dentro del mantenimiento: se limita su longitud y se
// rechazan las construcciones con backtracking catastrofico (grupos con
// cuantificador o alternativa que a su vez se cuantifican) y las
// retroreferencias.
const EMAIL_MATCHER_MAX = 200;
export const EMAIL_HAYSTACK_MAX = 20_000;

export function compileEmailMatcher(pattern: string): RegExp {
  if (!pattern.trim()) throw new AppError("EMAIL_MATCHER_EMPTY: el disparador de correo requiere un patron", 422);
  if (pattern.length > EMAIL_MATCHER_MAX)
    throw new AppError(`EMAIL_MATCHER_TOO_LONG: maximo ${EMAIL_MATCHER_MAX} caracteres`, 422);
  if (/\\[1-9]|\\k</.test(pattern)) throw new AppError("EMAIL_MATCHER_BACKREFERENCE: no se admiten retroreferencias", 422);
  const stack: { risky: boolean }[] = [];
  let inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === "\\") { i++; continue; }
    if (inClass) { if (ch === "]") inClass = false; continue; }
    if (ch === "[") { inClass = true; continue; }
    if (ch === "(") { stack.push({ risky: false }); continue; }
    if (ch === "|" && stack.length) { stack[stack.length - 1]!.risky = true; continue; }
    if (ch === "+" || ch === "*" || ch === "{") { for (const group of stack) group.risky = true; continue; }
    if (ch === ")") {
      const group = stack.pop();
      const next = pattern[i + 1];
      if (group?.risky && (next === "+" || next === "*" || next === "{"))
        throw new AppError("EMAIL_MATCHER_NESTED_QUANTIFIER: patron con riesgo de bloqueo", 422);
    }
  }
  try {
    return new RegExp(pattern, "i");
  } catch {
    throw new AppError("EMAIL_MATCHER_INVALID: expresion regular no valida", 422);
  }
}

export function validateSopTrigger(trigger: { type: string; value: string }): void {
  if (trigger.type === "cron") {
    if (!trigger.value.trim()) throw new AppError("Cron trigger requires a value", 422);
    parseCron(trigger.value);
  } else if (trigger.type === "email_subject" || trigger.type === "email_body_match") {
    compileEmailMatcher(trigger.value);
  }
}

// El seguimiento no busca en Places: opera sobre fichas ya aceptadas.
const READ_ONLY_MAPS = {
  searchLeads: async () => {
    throw new Error("El seguimiento no busca en Places");
  },
} as unknown as GoogleMapsClient;

export class SOPTriggerEvaluator {
  constructor(private readonly service: AgentService) {}

  async evaluate(owner: string, sop: SOP, options: { sweep?: boolean } = {}): Promise<number> {
    if (!sop.active) return 0;
    // Una respuesta o una baja cierra el seguimiento antes del siguiente paso.
    // FOLLOWUP_SWEEP_ONCE_V1 (core-05 PS-06, S32) - el mantenimiento barre una
    // vez por owner y pasada (sweep: false aqui); los demas llamantes conservan
    // el barrido previo a evaluar.
    if (options.sweep !== false)
      await this.sweepFollowUps(owner).catch((error) =>
        backgroundFailure("seguimiento respuesta", error),
      );
    if (sop.trigger.type === "cron") return this.evaluateCron(owner, sop);
    if (sop.trigger.type === "email_subject") return this.evaluateEmail(owner, sop);
    if (sop.trigger.type === "email_body_match")
      return this.evaluateEmail(owner, sop, "body");
    return 0;
  }

  /**
   * Detecta respuestas del contacto en el hilo del seguimiento. Se exige la
   * identidad del remitente y una fecha posterior al envio: una palabra suelta
   * en otra conversacion no cancela nada.
   */
  async sweepFollowUps(owner: string): Promise<number> {
    const tenantId =
      currentTenantScope()?.tenantId ??
      (await this.service.tenantService?.tenantIdFor(owner).catch(() => undefined));
    if (!tenantId) return 0;
    const pipeline = new LeadsService(this.service.db as TenantScopedStore, READ_ONLY_MAPS);
    const open = (await pipeline.followUps(tenantId)).filter(
      (followUp) =>
        followUp.status === "scheduled" ||
        followUp.status === "awaiting_approval" ||
        followUp.status === "sent",
    );
    if (open.length === 0) return 0;
    const mail = await this.service.db
      .list<InboundFollowUpMessage>(owner, "mail")
      .catch(() => [] as InboundFollowUpMessage[]);
    let detected = 0;
    for (const followUp of open) {
      const reply = detectFollowUpReply(followUp, mail);
      if (!reply) continue;
      await pipeline.recordInbound(tenantId, followUp.ref, {
        messageId: reply.id,
        from: reply.from,
        at: reply.date,
        optOut: looksLikeOptOut(`${reply.subject ?? ""} ${reply.body ?? ""}`),
      });
      detected += 1;
    }
    return detected;
  }

  private async state(owner: string, sopId: string): Promise<TriggerState> {
    const existing = await this.service.db.get<TriggerState>(owner, "sop-trigger-state", sopId);
    return existing ?? { id: sopId };
  }

  private async evaluateCron(owner: string, sop: SOP): Promise<number> {
    if (!sop.trigger.value.trim()) return 0;
    const now = new Date();
    let bucket: string | null;
    try {
      bucket = lastDue(sop.trigger.value, now, await zonaDe(this.service.db, owner));
    } catch (error) {
      backgroundFailure(`sop ${sop.id} cron parse`, error);
      return 0;
    }
    // Lo que tocaba antes de guardarlo o encenderlo no se recupera.
    if (!bucket || bucket < sop.updatedAt.slice(0, 16)) return 0;
    const state = await this.state(owner, sop.id);
    if (state.lastFiredAt && state.lastFiredAt >= bucket) return 0;
    // La noche en que se atrasa el reloj, la misma hora pasa dos veces: solo cuenta la primera.
    if (state.lastFiredAt && !sop.trigger.value.trim().startsWith("every") && Date.parse(`${bucket}:00Z`) - Date.parse(`${state.lastFiredAt}:00Z`) <= 3_600_000) return 0;
    await this.service.createTask(
      owner,
      {
        kind: "sop",
        title: `${sop.name} (cron)`,
        prompt: `Scheduled trigger for ${sop.name} at ${now.toISOString()}`,
        input: { sopId: sop.id, trigger: { type: "cron", firedAt: now.toISOString() } },
      },
      `sop-cron:${sop.id}:${bucket}`,
    );
    await this.service.db.put(owner, "sop-trigger-state", { ...state, lastFiredAt: bucket });
    return 1;
  }

  private async evaluateEmail(owner: string, sop: SOP, matchField: "subject" | "body" = "subject"): Promise<number> {
    const pattern = sop.trigger.value.trim();
    if (!pattern) return 0;
    let regex: RegExp;
    try {
      regex = compileEmailMatcher(pattern);
    } catch (error) {
      backgroundFailure(`sop ${sop.id} email regex parse`, error);
      return 0;
    }
    const state = await this.state(owner, sop.id);
    const seen = new Set(state.seenMessageIds ?? []);
    let mail: { id: string; subject: string; body: string; threadId: string }[];
    try {
      const workspace = await this.service.workspace.snapshot(owner);
      mail = workspace.mail.map((m) => ({ id: m.id, subject: m.subject, body: m.body, threadId: m.threadId }));
    } catch {
      return 0;
    }
    let fired = 0;
    const newlySeen: string[] = [];
    for (const message of mail) {
      if (seen.has(message.id)) continue;
      // SEEN_ALL_MESSAGES — marcamos como vista TODA la bandeja revisada, no solo
      // las que matchean. Sin esto el inbox se recorre entero cada tick.
      seen.add(message.id);
      newlySeen.push(message.id);
      const haystack = (matchField === "body" ? message.body : message.subject).slice(0, EMAIL_HAYSTACK_MAX);
      if (!regex.test(haystack)) continue;
      await this.service.createTask(
        owner,
        {
          kind: "sop",
          title: `${sop.name}: ${message.subject.slice(0, 80)}`,
          prompt: `Triggered by email ${matchField} match: ${message.subject}`,
          input: {
            sopId: sop.id,
            messageId: message.id,
            threadId: message.threadId,
            // Procedencia real: antes el match por cuerpo se registraba como email_subject.
            trigger: { type: matchField === "body" ? "email_body_match" : "email_subject" },
          },
        },
        `sop-email:${sop.id}:${message.id}`,
      );
      fired++;
    }
    if (newlySeen.length > 0) {
      const capped = [...seen].slice(-1000);
      await this.service.db.put(owner, "sop-trigger-state", { ...state, seenMessageIds: capped });
    }
    return fired;
  }
}