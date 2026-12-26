// EXAMEN_MEMORIA_V1 - decisiones, riesgos y oportunidades también llegan a la memoria, como propuesta y sin autoridad.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mundo } from "./mundo.ts";

test("una decisión y un riesgo pasan a la memoria de la persona y salen en otro chat", async () => {
  const m = await mundo((input) => {
    const said = input.context!.map((c) => c.body).find((b) => /imprenta|proveedor/.test(b));
    return !said ? null : /imprenta/.test(said) ? { title: "Imprenta elegida", body: said, family: "decision" } : { title: "Proveedor en duda", body: said, family: "risk" };
  });
  try {
    await m.di("Hemos decidido trabajar con la imprenta Roca", "uno"); await m.di("El proveedor de papel puede cerrar en marzo", "dos"); await m.reposo();
    const yo = await m.identity(), recuerdos = await m.runtime.context.projections.latest("A", 100, yo.actorId, { memoryKind: "semantic" });
    const de = (texto: RegExp) => recuerdos.filter((r) => r.title === "semantic memory" && texto.test(r.body));
    assert.equal(de(/imprenta Roca/).length, 1, "la decisión"); assert.equal(de(/cerrar en marzo/).length, 1, "el riesgo");
    for (const r of [...de(/imprenta Roca/), ...de(/cerrar en marzo/)]) { assert.equal(r.epistemic, "inference", "sigue siendo lo que entendió Slow"); assert.equal(r.visibility.scope, "private"); }
    const { contexto } = await m.pregunta("¿Con qué imprenta trabajamos?", "tres");
    assert.match(contexto, /imprenta Roca/); assert.equal(contexto.split('"title":"Imprenta elegida"').length, 2, "una sola vez");
  } finally { await m.close(); }
});
