// COMMAND_CENTER_LABELS_V1 - etiquetas y filtros del centro de mando.
import { local, txt } from "../../i18n";
import type { CompanyRole } from "../../api/company";

export type CommandFilter = "todo" | "aprobaciones" | "en-marcha" | "agentes" | "equipo";

export const ROLE_LABEL: Record<CompanyRole, string> = {
  owner: txt("Owner"),
  admin: txt("Admin"),
  member: txt("Miembro"),
};

/** HECHO_ES_HECHO_V1 - `state` dice si algún paso se quedó sin hacer. */
export function statusLabel(status: string, state?: Record<string, unknown>): string {
  const kind = (state?.sopOutcome as { kind?: unknown } | undefined)?.kind;
  if (status === "succeeded" && kind === "partial") return txt("Hecha a medias");
  if (status === "succeeded" && kind === "no_op") return txt("Sin hacer");
  if (status === "running") return txt("En curso");
  if (status === "waiting_approval") return txt("Tu OK");
  if (status === "waiting_input") return txt("Falta dato");
  if (status === "queued") return txt("En cola");
  if (status === "scheduled") return txt("Programada");
  if (status === "paused") return txt("En pausa");
  if (status === "succeeded") return txt("Hecha");
  if (status === "failed") return txt("Error");
  if (status === "outcome_unknown") return txt("Resultado incierto");
  if (status === "cancelled") return txt("Cancelada");
  return txt("Estado no reconocido");
}

export function statusTone(status: string): "live" | "waiting" | "failed" | "done" | "idle" {
  if (status === "running") return "live";
  if (status === "waiting_approval" || status === "waiting_input" || status === "outcome_unknown") return "waiting";
  if (status === "failed") return "failed";
  if (status === "succeeded") return "done";
  return "idle";
}

export function humanKind(kind: string): string {
  if (kind === "sop") return txt("Proceso");
  if (kind === "document") return txt("Documento");
  if (kind === "monitor") return txt("Vigilancia");
  if (kind === "finance") return txt("Finanzas");
  if (kind === "plan") return txt("Plan");
  return txt("Tarea");
}

export function isWaiting(status: string): boolean {
  return status === "waiting_approval" || status === "waiting_input";
}

/** Una tarea requiere al owner tanto si espera una decision como si fallo. */
export function isAttention(status: string): boolean {
  return isWaiting(status) || status === "failed" || status === "outcome_unknown";
}

export function todayLabel(): string {
  const raw = new Intl.DateTimeFormat(local(), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
