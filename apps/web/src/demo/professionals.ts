// FICHA_PROFESIONAL_V1 - fichas de ejemplo, solo en memoria.
import type { ProfessionalFile, Story } from "../api/professionals";
import type { PersonId } from "../api/agenda";
import { ROTA } from "../workspaces/agenda-v1/model";

const stories = new Map<string, Story>();
const sample = "Ordeno la semana del equipo y cuido de que cada idea termine en algo útil.\n\nCuando algo no me consta, lo digo.";
const storyOf = (id: string): Story => stories.get(id) ?? { id, draft: id === "laia" ? sample : "", validated: "", validatedAt: null, version: id === "laia" ? 1 : 0, updatedAt: "" };

export function demoProfessional(method: string, path: string, body: Record<string, unknown>): unknown {
  const [, , , id = "", , action] = path.split("/");
  const story = storyOf(id), now = new Date().toISOString();
  if (method === "GET") return {
    person: id as PersonId, role: null, story, work: [],
    journey: { start: "2027-01-04", day: 2, resting: false, days: [
      { day: 1, title: "Escuchar antes de proponer", text: "Quiero entender qué necesita cada persona del equipo antes de ordenar nada." },
      { day: 2, title: "Poner en marcha lo que ya está claro", text: "Quiero que hoy avancen a la vez las tareas que no dependen de nadie.\n\nLo que necesite una decisión, la tendrá preparada." },
      { day: 3, title: "Contar lo aprendido", text: "Quiero separar lo que ha funcionado de lo que solo parecía buena idea." }] },
    procedures: (ROTA[id as PersonId] ?? []).slice(0, 3).map(([, , , name], i) => ({ id: `demo-${i}`, name, description: "", active: true })),
  } satisfies ProfessionalFile;
  if (body.version !== story.version) throw new Error("La historia ha cambiado en otro sitio. Vuelve a abrir la ficha.");
  const next: Story = action === "validar"
    ? { ...story, validated: story.draft, validatedAt: story.draft ? now : null, version: story.version + 1, updatedAt: now }
    : { ...story, draft: String(body.text ?? "").trim(), version: story.version + 1, updatedAt: now };
  stories.set(id, next);
  return next;
}
