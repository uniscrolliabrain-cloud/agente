// CODE_WORK_UI_V1 - logica pura de la vista de trabajos de codigo (testeable sin DOM).
// Tipo estructural minimo: el modelo no depende del cliente HTTP (se testea en Node).
import { txt } from "../../i18n/index.ts";
export interface CodeWorkLike { status: string; updatedAt: string; approval?: unknown }
type CodeWorkItem = CodeWorkLike;

const LABELS: Record<string, string> = {
  queued: txt("En cola"),
  running: txt("Trabajando"),
  scheduled: txt("Trabajando"),
  waiting_input: txt("Necesita tu decisión"),
  waiting_approval: txt("Esperando aprobación"),
  paused: txt("En pausa"),
  succeeded: txt("Terminado · sin revisar"),
  failed: txt("Falló"),
  cancelled: txt("Cancelado"),
};

export function statusLabel(status: string): string {
  return LABELS[status] ?? status;
}

export function isActive(item: CodeWorkItem): boolean {
  return !["succeeded", "failed", "cancelled"].includes(item.status);
}

export function needsDecision(item: CodeWorkItem): boolean {
  return item.status === "waiting_input" && Boolean(item.approval);
}

/** Con trabajo vivo se consulta a menudo; sin el, poco. */
export function pollInterval(items: CodeWorkItem[]): number {
  if (items.some(needsDecision)) return 5_000;
  return items.some(isActive) ? 10_000 : 60_000;
}

/** Tono visual de la tarjeta. */
export function tone(item: CodeWorkItem): "attention" | "active" | "done" | "error" {
  if (needsDecision(item)) return "attention";
  if (item.status === "failed" || item.status === "cancelled") return "error";
  return isActive(item) ? "active" : "done";
}

/** Orden: primero lo que te necesita, luego lo activo, luego lo terminado. */
export function ordered<T extends CodeWorkItem>(items: T[]): T[] {
  const rank = (item: T) => (needsDecision(item) ? 0 : isActive(item) ? 1 : 2);
  return [...items].sort((a, b) => rank(a) - rank(b) || b.updatedAt.localeCompare(a.updatedAt));
}
