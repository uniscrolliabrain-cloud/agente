import assert from "node:assert/strict";
import { test } from "node:test";
import { viewAsk } from "@agente/domain/view-actions";
import { leaveDraft, onDraft, takeDraft } from "../src/lib/app-bridge.ts";
test("el borrador avisa, se recoge una sola vez y uno vacío no molesta", () => {
  let calls = 0; const off = onDraft(() => { calls++; });
  leaveDraft(" Hola "); assert.equal(calls, 1); assert.equal(takeDraft(), "Hola"); assert.equal(takeDraft(), "");
  leaveDraft("  "); assert.equal(calls, 1); off(); leaveDraft("x"); assert.equal(calls, 1); takeDraft();
});
test("pedir una vista en el chat la abre; una conversación normal no", () => {
  assert.deepEqual(viewAsk("Enséñame las oportunidades de La Laguna, por favor"), { workspaceId: "cartera", viewId: "oportunidades", filter: "La Laguna" });
  assert.deepEqual(viewAsk("¿Qué proyectos tenemos?"), { workspaceId: "cartera", viewId: "proyectos" });
  assert.deepEqual(viewAsk("Marcos, muéstrame las oportunidades en Santa Cruz"), { workspaceId: "cartera", viewId: "oportunidades", filter: "Santa Cruz" });
  for (const t of ["He perdido dos oportunidades en Santa Cruz", "Dame ideas para el lunes", "Enséñame oportunidades y proyectos", "Verás que hay oportunidades"]) assert.equal(viewAsk(t), null, t);
});
