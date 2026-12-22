// AGENDA_V1 - agenda de ejemplo, solo en memoria y siempre en la semana actual.
import type { AgendaItem, AgendaWeek, PersonId } from "../api/agenda";
import { PEOPLE, addDays, keyOf, mondayOf, rotaFor, occursOn } from "../workspaces/agenda-v1/model";

let items: AgendaItem[] | null = null;
const now = () => new Date().toISOString();
function seed(): AgendaItem[] {
  const today = keyOf(new Date()), monday = mondayOf(today);
  return PEOPLE.flatMap((p) => rotaFor(p.id, monday)).map((d, i) => {
    const done: string[] = [];
    for (let day = monday; day < today; day = addDays(day, 1)) if (occursOn(d, day)) done.push(day);
    if (d.date === today && d.time < "10:00") done.push(today);
    return { ...d, id: `demo-agenda-${i}`, done, version: 1, createdAt: now(), updatedAt: now() };
  });
}

export function demoAgenda(method: string, path: string, body: Record<string, unknown>): unknown {
  items ??= seed();
  const [, , , id, action] = path.split("/");
  if (!id) {
    if (method === "POST") {
      const item = { ...body, done: [], version: 1, createdAt: now(), updatedAt: now() } as unknown as AgendaItem;
      items = [...items, item];
      return item;
    }
    return { items, routines: [], available: ["laia" satisfies PersonId] } satisfies AgendaWeek;
  }
  if (method === "DELETE") { items = items.filter((i) => i.id !== id); return { ok: true }; }
  const item = items.find((i) => i.id === id);
  if (!item) throw new Error("Esa tarea ya no está en la agenda");
  const { version: _v, date, done, ...patch } = body;
  const next: AgendaItem = action === "hecha"
    ? { ...item, done: done ? [...item.done, String(date)] : item.done.filter((d) => d !== date), version: item.version + 1 }
    : { ...item, ...patch, ...(date ? { date: String(date) } : {}), version: item.version + 1 };
  items = items.map((i) => (i.id === id ? next : i));
  return next;
}
