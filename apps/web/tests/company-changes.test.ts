import assert from "node:assert/strict";
import { test } from "node:test";
import { latestChanges } from "../src/components/command-center/company-changes.ts";
import { professionalOf } from "../src/workspaces/agenda-v1/model.ts";
test("las novedades salen solo de lo guardado y cambian cuando cambia el origen", () => {
  assert.deepEqual(latestChanges({ projects: [], documents: [], leads: [] }), []);
  const p = { id: "p", name: "La Laguna", createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z" };
  const documents = [{ id: "d", name: "Oferta.pdf", createdAt: "2026-12-02T10:00:00Z" }], leads = [{ ref: "l", name: "Bar Sol", acceptedAt: "" }];
  assert.deepEqual(latestChanges({ projects: [p], documents, leads }).map((c) => c.kind), ["Documento guardado", "Proyecto nuevo"]);
  assert.equal(latestChanges({ projects: [{ ...p, updatedAt: "2026-12-03T10:00:00Z" }], documents, leads })[0]!.kind, "Proyecto actualizado");
});
test("la identidad publicada y el nombre de trabajo son la misma persona", () => {
  assert.equal(professionalOf("agntia-juan-gestoria")?.id, "juan"); assert.equal(professionalOf("marcos")?.id, "marcos"); assert.equal(professionalOf("otra"), undefined);
});
