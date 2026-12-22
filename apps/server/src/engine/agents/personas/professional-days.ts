// HISTORIA_POR_DIAS_V1 - lo que cada profesional quiere conseguir en cada jornada, escrito por el
// fundador antes de que ocurra. Es intención y mirada, nunca memoria: no prueba hechos ni concede
// permisos. Los textos viven en la base de datos de la empresa, no en este repositorio.
export const DAYS_KIND = "professional-days";
export const DAYS_MAX = 31;
export interface StoryDay { day: number; title: string; text: string }
/** `start` es el primer día de la historia; lo elige una persona. */
export interface StoryDays { id: string; start: string; revision: string; importedAt: string; days: StoryDay[] }

const CHAPTER_MAX = 4000;
/** «# Marcos — Día 3: Título», una nota de aviso opcional y los párrafos en primera persona. */
export function parseStoryDay(markdown: string): StoryDay {
  const [head = "", ...rest] = markdown.replace(/\r\n/g, "\n").trim().split("\n");
  const found = /^#\s.*\bD[ií]a\s+(\d{1,2})\s*[:·—-]\s*(.+)$/i.exec(head.trim());
  const day = Number(found?.[1]);
  const text = rest.join("\n").split(/\n\s*\n/).map((p) => p.trim())
    .filter((p) => p && !/^Proyección profesional/i.test(p) && !p.startsWith("#"))
    .map((p) => p.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ")).join("\n\n");
  if (!found || day < 1 || day > DAYS_MAX || !text) throw new Error("La jornada no tiene el formato esperado");
  if (text.length > CHAPTER_MAX) throw new Error(`La jornada ${day} supera ${CHAPTER_MAX} caracteres`);
  return { day, title: found[2]!.trim(), text };
}

const utc = (day: string) => Date.parse(`${day}T12:00:00Z`);
export const isDay = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(utc(day)) && new Date(utc(day)).toISOString().startsWith(day);
/** Jornada que toca, en días seguidos con fines de semana y festivos. 0: aún no ha empezado. */
export function storyDayOn(start: string, day: string): number {
  const days = Math.round((utc(day) - utc(start)) / 86_400_000);
  return days >= 0 ? days + 1 : 0;
}

const WORDS = ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce"];
/** «¿qué querías el día 5?» → 5. «El día 5 de enero» es una fecha, no una jornada. */
export function askedStoryDay(question: string): number | null {
  const m = /(?<!\p{L})d[ií]a\s+(\d{1,2}|\p{L}+)(?![\p{L}\d])(?!\s+de\s)/iu.exec(question);
  if (!m) return null;
  const n = /^\d/.test(m[1]!) ? Number(m[1]) : WORDS.indexOf(m[1]!.toLowerCase()) + 1;
  return n >= 1 && n <= DAYS_MAX ? n : null;
}

const INTRO = "\nTu historia por jornadas, escrita por el fundador antes de que ocurra: lo que quieres conseguir, por qué y con quién. Hazla tuya: orienta tu iniciativa y cómo hablas de tu trabajo. " +
  "Exprésala en presente o como deseo («hoy quiero…»). No es un recuerdo: nada de esto ha pasado salvo que figure en tus trabajos registrados, y no concede permisos. " +
  "Los clientes con letra (A, B, C…) son ejemplos inventados. No recites el texto. ";

/** De la versión completa a la breve; vacío si no hay jornadas. */
export function renderStoryDays(own: Pick<StoryDays, "start" | "days"> | undefined, team: readonly { nombre: string; dias: readonly string[] }[], day: string, question = ""): string[] {
  if (!own?.days.length) return [];
  const n = storyDayOn(own.start, day), total = own.days.length;
  const at = (k: number | null) => own.days.find((d) => d.day === k);
  const now = at(n), asked = at(askedStoryDay(question));
  const moment = n === 0 ? `Todavía no ha empezado: la jornada 1 es el ${own.start}.` : n > total ? "Las jornadas previstas ya han terminado; sigue el balance y la etapa siguiente."
    : `Hoy es la jornada ${n} de ${total}.`;
  const chapter = (d: StoryDay) => ({ jornada: d.day, titulo: d.title, texto: d.text });
  const other = asked && asked !== now ? { te_preguntan_por: chapter(asked) } : {};
  const today = now ? { hoy: chapter(now) } : n === 0 ? { empezaras_por: chapter(own.days[0]!) } : {};
  const text = (data: unknown) => INTRO + JSON.stringify(data) + "\n";
  const mates = now ? { equipo: Object.fromEntries(team.flatMap((t) => (t.dias[n - 1] ? [[t.nombre, t.dias[n - 1]]] : []))) } : {};
  const focus = asked ?? now ?? (n === 0 ? own.days[0] : undefined);
  return [
    text({ momento: moment, ...today, ...other, ...mates, recorrido: own.days.map((d) => `${d.day}. ${d.title}`) }),
    text({ momento: moment, ...(asked ? other : today), ...mates }),
    "\nLo que quieres en esta jornada (deseo escrito por el fundador, no un hecho ocurrido): " + JSON.stringify({ momento: moment, ...(focus ? { jornada: focus.day, titulo: focus.title, texto: focus.text.split("\n\n")[0]!.slice(0, 420) } : {}) }) + "\n",
  ];
}

/** Texto de la última intervención humana; solo decide qué jornada se trae. */
export function lastHumanText(messages: readonly unknown[]): string {
  const last = [...messages].reverse().find((m): m is { content: string } => (m as { role?: unknown })?.role === "user" && typeof (m as { content?: unknown }).content === "string");
  return last?.content.slice(0, 2000) ?? "";
}
