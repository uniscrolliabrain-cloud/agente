// Textos del Centro de Mando espacial. Solo frases derivadas de CompanyOverview.
// Tipos estructurales mínimos: no depende del cliente HTTP (se prueba en Node).
import { txt, txtN } from "../../i18n/index.ts";
interface TaskCounts { total: number; running: number; waiting: number; failed: number }
interface TaskLike { status: string; updatedAt: string }

export function greetingFor(hour: number): string {
  if (hour >= 6 && hour < 13) return txt("Buenos días");
  if (hour >= 13 && hour < 21) return txt("Buenas tardes");
  return txt("Buenas noches");
}

export function attentionSentence({ tasks }: { tasks: TaskCounts }): string {
  if (tasks.total === 0) return txt("Todavía no hay tareas registradas.");
  const pending = tasks.waiting + tasks.failed;
  const first =
    pending === 0
      ? txt("Nada espera tu decisión.")
      : pending === 1
        ? txt("Un asunto te necesita.")
        : txtN(pending, "{n} asunto te necesita.", "{n} asuntos te necesitan.");
  const second =
    tasks.running === 0
      ? ""
      : tasks.running === 1
        ? txt(" Hay un trabajo en marcha.")
        : txtN(tasks.running, " Hay {n} trabajo en marcha.", " Hay {n} trabajos en marcha.");
  return first + second;
}

const PRIORITY = ["waiting_approval", "waiting_input", "failed", "outcome_unknown"];

/** Primero lo que solo puede decidir una persona; a igualdad, lo que más espera. */
export function nextTask<T extends TaskLike>(tasks: readonly T[]): T | null {
  const rank = (task: T) => {
    const index = PRIORITY.indexOf(task.status);
    return index < 0 ? PRIORITY.length : index;
  };
  return (
    [...tasks].sort(
      (a, b) => rank(a) - rank(b) || new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
    )[0] ?? null
  );
}
