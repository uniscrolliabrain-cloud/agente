// AGENDA_V1 - fechas locales, repeticiones y resumen de la semana. Sin efectos.
import type { AgendaDraft, AgendaItem, AgendaRoutine, PersonId, Priority } from "../../api/agenda";

export interface Person { id: PersonId; name: string; area: string; photo?: string; tone: string }
export const PEOPLE: readonly Person[] = [
  { id: "laia", name: "LAIA", area: "Coordinación", photo: "laia", tone: "#8b54c9" },
  { id: "marcos", name: "Marcos", area: "Ventas", photo: "marcos", tone: "#3d9488" },
  { id: "carla", name: "Carla", area: "Redes y comunidad", tone: "#cc6f9c" },
  { id: "ana-publicista", name: "Ana", area: "Publicidad y marketing", photo: "ana", tone: "#b0506f" },
  { id: "pedro", name: "Pedro", area: "Tecnología", photo: "pedro", tone: "#5574c8" },
  { id: "antonio", name: "Antonio", area: "Finanzas", tone: "#b58a35" },
  { id: "juan", name: "Juan", area: "Gestoría", photo: "juan", tone: "#c4764c" },
  { id: "lucas", name: "Lucas", area: "Videojuegos", tone: "#5f9e3f" },
];
/** Quien dirige la empresa. La foto llega con su agenda. */
export const ME: Person = { id: "yo", name: "Tú", area: "Tus ideas y tus tareas", tone: "#8b54c9" };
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
export const label = (key: string, options: Intl.DateTimeFormatOptions) => dateOf(key).toLocaleDateString("es-ES", options);

export function weekLabel(monday: string): string {
  const end = addDays(monday, 6);
  const month = (k: string) => label(k, { month: "long" });
  const day = (k: string) => dateOf(k).getDate();
  return month(monday) === month(end) ? `Del ${day(monday)} al ${day(end)} de ${month(end)}` : `Del ${day(monday)} de ${month(monday)} al ${day(end)} de ${month(end)}`;
}
export function span(minutes: number): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return h ? (m ? `${h} h ${m}` : `${h} h`) : `${m} min`;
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
    if (days.includes(date)) out.push({ key: r.id, person: r.person, title: r.title, date, time: `${pad(at.getHours())}:${pad(at.getMinutes())}`, minutes: 0, category: "Rutina automática", priority: "media", done: false, late: false });
  }
  return out.sort(byTime);
}

export const COLUMNS = [["alta", "Lo primero"], ["media", "Después"], ["baja", "Más adelante"], ["hecho", "Hecho"]] as const;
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
  laia: [[0, "09:00", 30, "Briefing del día", "Dirección", "media", "laborables"], [0, "12:00", 30, "Decisiones para tu OK", "Dirección", "alta", "laborables"], [2, "16:00", 45, "Repaso de oportunidades", "Seguimiento"], [4, "17:00", 45, "Cierre de semana", "Dirección", "alta"]],
  marcos: [[0, "10:00", 90, "Buscar oportunidades", "Captación"], [1, "10:00", 120, "Preparar auditorías", "Auditorías", "alta"], [2, "10:00", 60, "Primeros contactos para tu OK", "Captación", "alta"], [3, "10:00", 60, "Seguimiento de propuestas", "Propuestas"], [4, "12:00", 45, "Repaso de cartera", "Cartera"]],
  carla: [[0, "11:00", 60, "Calendario editorial", "Contenidos", "alta"], [1, "11:00", 90, "Preparar publicaciones", "Contenidos"], [0, "13:00", 30, "Conversar con la comunidad", "Comunidad", "media", "laborables"], [4, "11:00", 45, "Qué ha funcionado", "Resultados"]],
  "ana-publicista": [[0, "12:00", 60, "Estrategia de campaña", "Campañas", "alta"], [1, "12:30", 45, "Revisar la oferta con Marcos", "Ofertas"], [3, "11:30", 120, "Piezas creativas", "Creatividad"], [4, "13:00", 45, "Resultados de campaña", "Resultados"]],
  pedro: [[0, "09:30", 120, "Implementaciones en curso", "Proyectos", "alta"], [2, "11:30", 90, "Pruebas de principio a fin", "Calidad"], [3, "09:30", 60, "Accesos y seguridad", "Seguridad"], [4, "10:00", 60, "Manual para el cliente", "Entrega"]],
  antonio: [[1, "09:00", 45, "Cobros pendientes", "Cobros", "alta"], [2, "09:30", 60, "Precio y margen", "Rentabilidad"], [4, "09:30", 45, "Tesorería de la semana", "Tesorería"]],
  juan: [[0, "10:30", 60, "Contratos y alcances", "Contratos"], [2, "13:00", 45, "Consentimientos y bajas", "Cumplimiento", "alta"], [3, "12:30", 45, "Archivo de documentos", "Archivo"], [4, "12:30", 60, "Facturas con Antonio", "Facturación"]],
  lucas: [[4, "17:00", 60, "Tarde de ideas y juego", "Videojuegos", "alta"]],
  yo: [],
};
export const rotaFor = (person: PersonId, monday: string): Omit<AgendaDraft, "id">[] => ROTA[person].map(([weekday, time, minutes, title, category, priority = "media", repeat = undefined]) =>
  ({ person, title, date: addDays(monday, weekday), time, minutes, category, priority, repeat: repeat ?? "semanal" }));
