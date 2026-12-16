import assert from "node:assert/strict";
import test from "node:test";
import { attentionSentence, greetingFor, nextTask } from "../apps/web/src/workspaces/command-center-spatial/spatial-copy.ts";

const counts = { total: 5, running: 0, waiting: 0, succeeded: 0, failed: 0, recent: [] };
const task = (id: string, status: string, updatedAt: string) => ({ id, status, updatedAt, title: id, kind: "sop", owner: "o" });

test("el saludo sigue la hora local", () => {
  assert.deepEqual([5, 6, 12, 13, 18, 20, 21].map(greetingFor), [
    "Buenas noches", "Buenos días", "Buenos días", "Buenas tardes", "Buenas tardes", "Buenas tardes", "Buenas noches",
  ]);
});

test("la frase distingue vacío, nada pendiente y pendientes", () => {
  assert.equal(attentionSentence({ tasks: { ...counts, total: 0 } }), "Todavía no hay tareas registradas.");
  assert.equal(attentionSentence({ tasks: counts }), "Nada espera tu decisión.");
  assert.equal(attentionSentence({ tasks: { ...counts, waiting: 1, running: 1 } }), "Un asunto te necesita. Hay un trabajo en marcha.");
  assert.equal(attentionSentence({ tasks: { ...counts, waiting: 2, failed: 1, running: 2 } }), "3 asuntos te necesitan. Hay 2 trabajos en marcha.");
});

test("el próximo paso prioriza aprobaciones y, a igualdad, la más antigua", () => {
  assert.equal(nextTask([]), null);
  const tasks = [
    task("fallo", "failed", "2026-12-01T00:00:00Z"),
    task("nueva", "waiting_approval", "2026-12-16T00:00:00Z"),
    task("antigua", "waiting_approval", "2026-12-10T00:00:00Z"),
  ];
  assert.equal(nextTask(tasks)?.id, "antigua");
  assert.equal(tasks[0]!.id, "fallo");
});
