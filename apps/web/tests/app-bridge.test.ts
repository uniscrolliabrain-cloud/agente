import assert from "node:assert/strict";
import { test } from "node:test";
import { findLeads, webLink } from "../src/api/leads.ts";
import { leaveDraft, onDraft, takeDraft } from "../src/lib/app-bridge.ts";
test("el borrador avisa, se recoge una sola vez y uno vacío no molesta", () => {
  let calls = 0; const off = onDraft(() => { calls++; });
  leaveDraft(" Hola "); assert.equal(calls, 1); assert.equal(takeDraft(), "Hola"); assert.equal(takeDraft(), "");
  leaveDraft("  "); assert.equal(calls, 1); off(); leaveDraft("x"); assert.equal(calls, 1); takeDraft();
});
test("solo se abren páginas web; la búsqueda ignora acentos", () => {
  assert.equal(webLink("javascript:alert(1)"), null); assert.equal(webLink(undefined), null); assert.equal(webLink("https://a.test/"), "https://a.test/");
  const l = (name: string) => ({ ref: name, name, address: "La Laguna", acceptedAt: "" });
  assert.deepEqual(findLeads([l("Peluquería Sol"), l("Bar")], "peluqueria").map((x) => x.name), ["Peluquería Sol"]);
});
