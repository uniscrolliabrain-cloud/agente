// AGENDA_V1 - fechas locales, repeticiones y resumen de la semana. Sin efectos.
import type { AgendaDraft, AgendaItem, AgendaRoutine, PersonId, Priority } from "../../api/agenda";
import { local, txt } from "../../i18n";

export interface Person { id: PersonId; name: string; area: string; photo?: string; tone: string }
export const PEOPLE: readonly Person[] = [
  { id: "laia", name: "LAIA", area: txt("Coordinación"), photo: "laia", tone: "#8b54c9" },
  { id: "marcos", name: "Marcos", area: txt("Ventas"), photo: "marcos", tone: "#3d9488" },
  { id: "carla", name: "Carla", area: txt("Redes y comunidad"), tone: "#cc6f9c" },
  { id: "ana-publicista", name: "Ana", area: txt("Publicidad y marketing"), photo: "ana", tone: "#b0506f" },
  { id: "pedro", name: "Pedro", area: txt("Tecnología"), photo: "pedro", tone: "#5574c8" },
  { id: "antonio", name: "Antonio", area: txt("Finanzas"), tone: "#b58a35" },
  { id: "juan", name: "Juan", area: txt("Gestoría"), photo: "juan", tone: "#c4764c" },
  { id: "lucas", name: "Gonzo", area: txt("Videojuegos"), tone: "#5f9e3f" },
];
/** Quien dirige la empresa. La foto llega con su agenda. */
export const ME: Person = { id: "yo", name: txt("Tú"), area: txt("Tus ideas y tus tareas"), tone: "#8b54c9" };
export const setMyPhoto = (photo?: string) => { ME.photo = photo; };
export const personOf = (id: PersonId): Person => id === "yo" ? ME : PEOPLE.find((p) => p.id === id) ?? PEOPLE[0]!;
/** El mismo profesional tiene identidad publicada («agntia-marcos») y nombre de trabajo («marcos»). */
export const professionalOf = (identity: string): Person | undefined =>
  PEOPLE.find((p) => identity === p.id || identity === (p.id === "juan" ? "agntia-juan-gestoria" : `agntia-${p.id}`));

const pad = (n: number) => String(n).padStart(2, "0");
export const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Mediodía local: sumar días nunca cae en el salto de hora. */
export const dateOf = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y!, m! - 1, d!, 12); };
export const addDays = (key: string, n: number) => { const d = dateOf(key); d.setDate(d.getDate() + n); return keyOf(d); };
export const mondayOf = (key: string) => addDays(key, -((dateOf(key).getDay() + 6) % 7));
export const weekFrom = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));
export const label = (key: string, options: Intl.DateTimeFormatOptions) => dateOf(key).toLocaleDateString(local(), options);

export function weekLabel(monday: string): string {
  const end = addDays(monday, 6);
  const month = (k: string) => label(k, { month: "long" });
  const day = (k: string) => dateOf(k).getDate();
  return month(monday) === month(end)
    ? txt("Del {inicio} al {fin} de {mes}", { inicio: day(monday), fin: day(end), mes: month(end) })
    : txt("Del {inicio} de {mesInicio} al {fin} de {mesFin}", { inicio: day(monday), mesInicio: month(monday), fin: day(end), mesFin: month(end) });
}
export function span(minutes: number): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return h ? (m ? txt("{h} h {m}", { h, m }) : txt("{h} h", { h })) : txt("{m} min", { m });
}

export interface Entry {
  key: string; person: PersonId; title: string; date: string; time: string; minutes: number;
  category: string; priority: Priority; done: boolean; late: boolean; notes?: string; item?: AgendaItem;
}

export function occursOn(item: Pick<AgendaDraft, "date" | "repeat">, day: string): boolean {
  if (item.repeat === "no") return item.date === day;
  if (day < item.date) return false;
  const weekday = dateOf(day).getDay();
  return item.repeat === "laborables" ? weekday >= 1 && weekday <= 5 : weekday === dateOf(item.date).getDay();
}

const byTime = (a: Entry, b: Entry) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.title.localeCompare(b.title, "es");

/** Todo lo previsto en esos días, más lo que quedó sin hacer de antes (`late`). */
export function entriesFor(items: readonly AgendaItem[], routines: readonly AgendaRoutine[], days: readonly string[], person: PersonId | null): Entry[] {
  const out: Entry[] = [];
  const from = (i: AgendaItem, date: string, late: boolean): Entry => ({
    key: `${i.id}:${date}`, person: i.person, title: i.title, date, time: i.time, minutes: i.minutes,
    category: i.category, priority: i.priority, done: i.done.includes(date), late, notes: i.notes || i.about, item: i,
  });
  for (const i of items) {
    if (person && i.person !== person) continue;
    for (const d of days) if (occursOn(i, d)) out.push(from(i, d, false));
    if (i.repeat === "no" && i.date && i.date < days[0]! && !i.done.includes(i.date)) out.push(from(i, i.date, true));
  }
  for (const r of routines) {
    if (person && r.person !== person) continue;
    const at = new Date(r.at), date = keyOf(at);
    if (days.includes(date)) out.push({ key: r.id, person: r.person, title: r.title, date, time: `${pad(at.getHours())}:${pad(at.getMinutes())}`, minutes: 0, category: txt("Rutina automática"), priority: "media", done: false, late: false });
  }
  return out.sort(byTime);
}

export const COLUMNS = [[ "alta", txt("Lo primero") ], [ "media", txt("Después") ], [ "baja", txt("Más adelante") ], [ "hecho", txt("Hecho") ]] as const;
export type ColumnId = (typeof COLUMNS)[number][0];
/** El tablero propio: la prioridad es la columna. Lo que se repite vive en la semana. */
export function boardOf(items: readonly AgendaItem[]): Record<ColumnId, Entry[]> {
  const out: Record<ColumnId, Entry[]> = { alta: [], media: [], baja: [], hecho: [] };
  for (const i of [...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    if (i.person !== "yo" || i.repeat !== "no") continue;
    const done = i.done.includes(i.date);
    out[done ? "hecho" : i.priority].push({ key: `${i.id}:${i.date}`, person: i.person, title: i.title, date: i.date, time: i.date && i.time, minutes: i.date ? i.minutes : 0, category: i.category, priority: i.priority, done, late: false, notes: i.notes, item: i });
  }
  return out;
}

export function progress(entries: readonly Entry[]) {
  const own = entries.filter((e) => e.item && !e.late);
  return { total: own.length, done: own.filter((e) => e.done).length, minutes: own.reduce((n, e) => n + e.minutes, 0) };
}

type Slot = [weekday: number, time: string, minutes: number, title: string, category: string, priority?: Priority, repeat?: "laborables"];
/** Semana tipo de partida, según las responsabilidades de cada perfil. Solo se crea si la persona lo pide. */
export const ROTA: Record<PersonId, Slot[]> = {
  laia: [[0, "09:00", 30, txt("Briefing del día"), txt("Dirección"), "media", "laborables"], [0, "12:00", 30, txt("Decisiones para tu OK"), txt("Dirección"), "alta", "laborables"], [2, "16:00", 45, txt("Repaso de oportunidades"), txt("Seguimiento")], [4, "17:00", 45, txt("Cierre de semana"), txt("Dirección"), "alta"]],
  marcos: [[0, "10:00", 90, txt("Buscar oportunidades"), txt("Captación")], [1, "10:00", 120, txt("Preparar auditorías"), txt("Auditorías"), "alta"], [2, "10:00", 60, txt("Primeros contactos para tu OK"), txt("Captación"), "alta"], [3, "10:00", 60, txt("Seguimiento de propuestas"), txt("Propuestas")], [4, "12:00", 45, txt("Repaso de cartera"), txt("Cartera")]],
  carla: [[0, "11:00", 60, txt("Calendario editorial"), txt("Contenidos"), "alta"], [1, "11:00", 90, txt("Preparar publicaciones"), txt("Contenidos")], [0, "13:00", 30, txt("Conversar con la comunidad"), txt("Comunidad"), "media", "laborables"], [4, "11:00", 45, txt("Qué ha funcionado"), txt("Resultados")]],
  "ana-publicista": [[0, "12:00", 60, txt("Estrategia de campaña"), txt("Campañas"), "alta"], [1, "12:30", 45, txt("Revisar la oferta con Marcos"), txt("Ofertas")], [3, "11:30", 120, txt("Piezas creativas"), txt("Creatividad")], [4, "13:00", 45, txt("Resultados de campaña"), txt("Resultados")]],
  pedro: [[0, "09:30", 120, txt("Implementaciones en curso"), txt("Proyectos"), "alta"], [2, "11:30", 90, txt("Pruebas de principio a fin"), txt("Calidad")], [3, "09:30", 60, txt("Accesos y seguridad"), txt("Seguridad")], [4, "10:00", 60, txt("Manual para el cliente"), txt("Entrega")]],
  antonio: [[1, "09:00", 45, txt("Cobros pendientes"), txt("Cobros"), "alta"], [2, "09:30", 60, txt("Precio y margen"), txt("Rentabilidad")], [4, "09:30", 45, txt("Tesorería de la semana"), txt("Tesorería")]],
  juan: [[0, "10:30", 60, txt("Contratos y alcances"), txt("Contratos")], [2, "13:00", 45, txt("Consentimientos y bajas"), txt("Cumplimiento"), "alta"], [3, "12:30", 45, txt("Archivo de documentos"), txt("Archivo")], [4, "12:30", 60, txt("Facturas con Antonio"), txt("Facturación")]],
  lucas: [[4, "17:00", 60, txt("Tarde de ideas y juego"), txt("Videojuegos"), "alta"]],
  yo: [],
};
export const rotaFor = (person: PersonId, monday: string): Omit<AgendaDraft, "id">[] => ROTA[person].map(([weekday, time, minutes, title, category, priority = "media", repeat = undefined]) =>
  ({ person, title, date: addDays(monday, weekday), time, minutes, category, priority, repeat: repeat ?? "semanal" }));
