// Prueba cuándo sale la portada de elmundodesol.agntiapro.com.
import assert from "node:assert/strict";
import { test } from "node:test";
import { esPuertaSol, SOL_HOST } from "../src/portada-sol/puerta";

test("la portada sale en su dominio y, para verla antes, con ?portada=sol", () => {
  assert.equal(SOL_HOST, "elmundodesol.agntiapro.com");
  assert.equal(esPuertaSol({ hostname: SOL_HOST, search: "" }), "puerta");
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "?portada=sol" }), "muestra");
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "?acceso=1" }), null);
});

test("el enlace de descarga abre la puerta de El Mundo y la marca la recuerda", () => {
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "?puerta=mundo" }, false), "puerta");
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "" }, true), "puerta");
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "?acceso=1" }, true), null);
  assert.equal(esPuertaSol({ hostname: "app.agntiapro.com", search: "" }, false), null);
});
