// MISIONES_V1 - misiones, escapes y búsquedas del tesoro del gran mundo. Solo reglas: sin motor ni red.
import { txt } from "../../../i18n";
import type { WorldQuest, WorldQuestStep } from "../../../../../../packages/domain/src/world-doc";
import { dockOf, islandLanding, pathsOf, SPAWN, ZONES } from "./worldgen";

export type { WorldQuest, WorldQuestStep };
export interface QuestProgress { active: string | null; step: number; done: string[] }
export const emptyProgress = (done: readonly string[] = []): QuestProgress => ({ active: null, step: 0, done: [...done] });
export type QuestEvent =
  | { type: "move"; x: number; z: number } | { type: "pick"; kind: string } | { type: "bounce" }
  | { type: "talk"; target: string } | { type: "answer"; text: string };
export interface Advance { progress: QuestProgress; changed: boolean; completed: WorldQuest | null; message?: string }

/** La código y las respuestas no distinguen mayúsculas, tildes ni espacios de más. */
export function normalizeAnswer(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim();
}

/** Las tres misiones de siempre: el tesoro del lago, escapar del bosque mágico y el farolero del muelle. */
export function questsForWorld(seed: number): WorldQuest[] {
  const dock = dockOf(seed), land = islandLanding(seed), paths = pathsOf(seed);
  const end = (i: number) => paths[i]!.tiles.at(-1) ?? { x: land.x + 20 * (i + 1), z: land.z };
  const clave = String(paths.length * ZONES.length);
  const a = end(0), b = end(1);
  return [
    {
      id: "tesoro-lago", title: txt("El tesoro del lago"), kind: "tesoro", intro: txt("Una leyenda dice que en la isla del lago hay un cofre dorado. Sigue las pistas y ábrelo."),
      steps: [
        { id: "llegar", kind: "lugar", x: land.x, z: land.z, radius: 26, text: txt("Cruza el lago en barco y baja en la orilla oeste de la isla") },
        { id: "concha", kind: "objeto", target: "concha", text: txt("Coge una concha de la playa") },
        { id: "camino", kind: "lugar", x: a.x, z: a.z, radius: 20, text: txt("Sigue un camino de color hasta el corazón del bosque mágico") },
        { id: "cofre", kind: "codigo", answer: clave, prompt: txt("El cofre pide una clave: multiplica los caminos de colores ({length}) por las zonas del bosque mágico ({lengthb}).", { length: paths.length, lengthb: ZONES.length }), text: txt("Abre el cofre del tesoro con la clave") },
      ],
      reward: txt("El cofre dorado del lago"),
    },
    {
      id: "escape-bosque", title: txt("Escapa del bosque mágico"), kind: "escape", intro: txt("El bosque te ha atrapado. Para salir tienes que recorrer sus tres caminos, saltar en una seta y resolver su adivinanza."),
      steps: [
        { id: "isla", kind: "lugar", x: land.x, z: land.z, radius: 26, text: txt("Llega a la isla del lago") },
        { id: "camino-a", kind: "lugar", x: a.x, z: a.z, radius: 18, text: txt("Pisa el final del camino cian") },
        { id: "camino-b", kind: "lugar", x: b.x, z: b.z, radius: 18, text: txt("Pisa el final del camino rosa") },
        { id: "rebote", kind: "objeto", target: "rebote", text: txt("Cae encima de una seta que rebota") },
        { id: "guardian", kind: "pregunta", answer: txt("setas"), prompt: txt("¿En qué zona del bosque hay setas que te lanzan hacia arriba?"), text: txt("Contesta la adivinanza del guardián") },
      ],
      reward: txt("La salida secreta del bosque"),
    },
    {
      id: "faro-muelle", title: txt("El farolero del muelle"), kind: "mision", intro: txt("Nico cuida los faroles del muelle. Llévale una flor del prado y te enseñará a cruzar el lago."),
      steps: [
        { id: "saludo", kind: "hablar", target: "nico", text: txt("Habla con Nico, el farolero del muelle") },
        { id: "flor", kind: "objeto", target: "flor", text: txt("Coge una flor del prado") },
        { id: "vuelta", kind: "lugar", x: dock.box.x, z: dock.box.z, radius: 14, text: txt("Vuelve al muelle") },
        { id: "gracias", kind: "hablar", target: "nico", text: txt("Cuéntaselo a Nico") },
      ],
      reward: txt("Un farol encantado"),
    },
  ];
}

/** Las de siempre más las que ha puesto la familia, sin repetir id. */
export function allQuests(seed: number, custom: readonly WorldQuest[] = []): WorldQuest[] {
  const map = new Map<string, WorldQuest>();
  for (const q of questsForWorld(seed)) map.set(q.id, q);
  for (const q of custom) map.set(q.id, q);
  return [...map.values()];
}

/** Una misión hecha desde el panel de construir: llegar al sitio marcado y, si quieres, abrir un cofre con clave. */
export function customQuest(input: { id: string; title: string; kind: WorldQuest["kind"]; at: { x: number; z: number }; back?: { x: number; z: number }; answer?: string; intro?: string }): WorldQuest {
  const steps: WorldQuestStep[] = [{ id: "lugar", kind: "lugar", x: Math.round(input.at.x), z: Math.round(input.at.z), radius: 14, text: txt("Llega al sitio marcado") }];
  if (input.answer?.trim()) steps.push({ id: "cofre", kind: "codigo", answer: input.answer.trim().slice(0, 60), prompt: txt("Di la clave para abrir lo que has escondido"), text: txt("Abre el cofre escondido") });
  if (input.back) steps.push({ id: "vuelta", kind: "lugar", x: Math.round(input.back.x), z: Math.round(input.back.z), radius: 14, text: txt("Vuelve al punto de partida") });
  return { id: input.id.slice(0, 40), title: (input.title.trim() || "Mi búsqueda del tesoro").slice(0, 80), kind: input.kind, intro: (input.intro ?? "Una misión puesta para jugar en familia.").slice(0, 400), steps, reward: txt("¡Lo has conseguido!") };
}

export const currentStep = (progress: QuestProgress, quests: readonly WorldQuest[]): { quest: WorldQuest; step: WorldQuestStep; index: number } | null => {
  if (!progress.active) return null;
  const quest = quests.find((q) => q.id === progress.active); if (!quest) return null;
  const step = quest.steps[progress.step]; return step ? { quest, step, index: progress.step } : null;
};

export function startQuest(progress: QuestProgress, quests: readonly WorldQuest[], id: string): QuestProgress {
  const quest = quests.find((q) => q.id === id);
  if (!quest || progress.done.includes(id)) return progress;
  return { ...progress, active: id, step: 0 };
}
export function stopQuest(progress: QuestProgress): QuestProgress { return progress.active ? { ...progress, active: null, step: 0 } : progress; }

function stepMatches(step: WorldQuestStep, event: QuestEvent): boolean {
  if (step.kind === "lugar") return event.type === "move" && step.x !== undefined && step.z !== undefined && Math.hypot(event.x - step.x, event.z - step.z) <= (step.radius ?? 12);
  if (step.kind === "objeto") {
    const target = normalizeAnswer(step.target ?? "");
    if (target === "rebote") return event.type === "bounce";
    return event.type === "pick" && normalizeAnswer(event.kind) === target;
  }
  if (step.kind === "hablar") return event.type === "talk" && normalizeAnswer(event.target) === normalizeAnswer(step.target ?? "");
  if (step.kind === "codigo" || step.kind === "pregunta") return event.type === "answer" && normalizeAnswer(event.text) === normalizeAnswer(step.answer ?? "");
  return false;
}

/** Un evento del mundo (moverse, coger algo, hablar, contestar) puede avanzar la misión activa. */
export function advance(progress: QuestProgress, quests: readonly WorldQuest[], event: QuestEvent): Advance {
  const current = currentStep(progress, quests);
  if (!current) return { progress, changed: false, completed: null };
  const { quest, step, index } = current;
  if (!stepMatches(step, event)) return { progress, changed: false, completed: null };
  const next = index + 1;
  if (next >= quest.steps.length) {
    return { progress: { active: null, step: 0, done: [...new Set([...progress.done, quest.id])] }, changed: true, completed: quest, message: `¡${quest.title} completada! ${quest.reward ?? ""}`.trim() };
  }
  return { progress: { ...progress, step: next }, changed: true, completed: null, message: txt("Siguiente paso: {text}", { text: quest.steps[next]!.text }) };
}

/** El jugador empieza cerca de su casa y el muelle queda a un paseo; esa distancia sirve para el faro. */
export const distanceToDock = (seed: number, x: number, z: number) => Math.round(Math.hypot(x - dockOf(seed).x, z - dockOf(seed).z));
export const spawn = SPAWN;
