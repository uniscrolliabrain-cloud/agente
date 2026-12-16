import assert from "node:assert/strict";
import { test } from "node:test";
import { CANCELLED_BY_USER, HISTORY_NOT_SAVED, describeChatError } from "../apps/web/src/lib/chat-errors.ts";
import { reconcileThreads, retryDelay } from "../apps/web/src/lib/thread-list.ts";

test("si no se guarda la respuesta, el aviso pide conservarla y nunca crear otra conversación", () => {
  const { text } = describeChatError(HISTORY_NOT_SAVED, true);
  assert.match(text, /Cópiala antes de salir/);
  assert.doesNotMatch(text, /crea una nueva/);
});

test("los demás avisos son claros y conservan el motivo", () => {
  assert.equal(describeChatError(CANCELLED_BY_USER, false).text, "Has detenido la respuesta.");
  assert.deepEqual(describeChatError("Thread not found", true), {
    text: "No se pudo abrir la conversación. Vuelve a abrirla o crea una nueva.", detail: "Thread not found",
  });
  assert.equal(describeChatError("503", false).detail, "503");
});

test("una conversación creada mientras llegaba la lista no desaparece ni pierde el foco", () => {
  const a = { id: "a" }, b = { id: "b" }, nueva = { id: "nueva" };
  assert.deepEqual(reconcileThreads([a, b], [nueva], "nueva"), { threads: [nueva, a, b], activeId: "nueva" });
  assert.deepEqual(reconcileThreads([nueva, a], [nueva], "nueva").threads, [nueva, a]);
});

test("una selección que ya no existe pasa a la primera conversación disponible", () => {
  assert.equal(reconcileThreads([{ id: "a" }], [], "borrada").activeId, "a");
  assert.equal(reconcileThreads([], [], "borrada").activeId, null);
});

test("los reintentos se espacian y tienen tope", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(retryDelay), [5000, 10000, 20000, 40000, 60000, 60000]);
});
