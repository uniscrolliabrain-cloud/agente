// SPRINTS_EN_GRAFO_V1 - el plan de cada profesional como grafo: qué sprint necesita qué, de quién lo
// recibe y a quién se lo pasa. Es un plan escrito antes de que ocurra: no prueba hechos, no ejecuta
// nada y no concede permisos. Se carga en la base de datos de la empresa y el worker lo deja en la ficha.
import { askedStoryDay, storyDayOn } from "./professional-days.ts";

export const SPRINTS_KIND = "professional-sprints";
export interface SprintNeed { what: string; from: string }
export interface Sprint {
  id: string; day: number; time: string; minutes: number; title: string; objective: string;
  sops: string[]; needs: SprintNeed[]; produces: string[]; handoffs: string[]; missing: string;
}
/** `start` es la jornada 1; `id`, el profesional. */
export interface SprintPlan { id: string; start: string; revision: string; importedAt: string; sprints: Sprint[] }

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const ABOUT_PLAN = /\b(sprints?|agenda|tareas?|trabaj\w*|plan|planes|jornadas?|hoy|toca|tocan|revis\w*|depend\w*|falta\w*|necesit\w*|entreg\w*|bloque\w*|grafo|prioridad\w*)\b/;
const TOMORROW = /(?<!\bla )(?<!\bpor )\bmanana\b/;

/** De la versión completa a la breve. Sin pregunta sobre el plan solo viaja en qué punto está. */
export function renderSprints(plan: Pick<SprintPlan, "start" | "sprints"> | undefined, day: string, question = ""): string[] {
  if (!plan?.sprints.length) return [];
  const said = plain(question), n = storyDayOn(plan.start, day), last = Math.max(...plan.sprints.map((s) => s.day));
  const asked = askedStoryDay(question), current = Math.max(n, 1);
  const focus = asked ?? (TOMORROW.test(said) ? n + 1 : current);
  const of = plan.sprints.filter((s) => s.day === focus);
  const moment = n === 0 ? `Aún no ha empezado: la jornada 1 es el ${plan.start}.` : n > last ? "El plan ya ha terminado." : `Hoy es la jornada ${n} de ${last}.`;
  const brief = "\nTienes un plan de sprints por jornadas, previsto y no realizado. " + moment + "\n";
  if (!of.length || !(asked || ABOUT_PLAN.test(said) || TOMORROW.test(said))) return [brief];
  const intro = "\nTu plan de sprints: lo previsto, no lo realizado. " + moment + " Si te piden revisarlo, hazlo con criterio propio: di qué depende de otra persona, " +
    "qué falta para poder empezar y qué cambiarías. Propón el cambio; lo decide el fundador, y la agenda manda sobre las horas. " +
    "No des por recibido lo que esperas de otros ni por hecho lo que entregas. ";
  const row = (s: Sprint, full: boolean) => ({ sprint: s.id, hora: s.time, titulo: s.title, objetivo: s.objective,
    ...(s.needs.length ? { necesita: s.needs.map((x) => `${x.what} (${x.from})`) } : {}), ...(s.handoffs.length ? { pasa_a: s.handoffs } : {}),
    ...(full ? { ...(s.produces.length ? { entrega: s.produces } : {}), ...(s.sops.length ? { procedimientos: s.sops } : {}), ...(s.missing ? { falta: s.missing } : {}) } : {}) });
  const text = (full: boolean) => intro + JSON.stringify({ jornada: focus, sprints: of.map((s) => row(s, full)) }) + "\n";
  return [text(true), text(false), intro + JSON.stringify({ jornada: focus, sprints: of.map((s) => `${s.time} ${s.title}`) }) + "\n", brief];
}
